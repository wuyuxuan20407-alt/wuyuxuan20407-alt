import * as THREE from "./vendor/three.module.min.js";

(function () {
  "use strict";
  const wrap = document.getElementById("planet-3d-wrap");
  const canvas = document.getElementById("planet-3d");
  const home = document.getElementById("home");
  if (!wrap || !canvas || !home) return;

  const motionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileMQ = window.matchMedia("(max-width: 760px)");
  const fineMQ = window.matchMedia("(pointer: fine)");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch (err) {
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 8.6);

  // Sun direction in world space (lit from upper-left-front so sunlit face greets the text)
  const sunDirWorld = new THREE.Vector3(-0.78, 0.34, 0.52).normalize();

  // Planet container positioned in right third on desktop, upper sky on mobile
  const saturnAnchor = new THREE.Group();
  scene.add(saturnAnchor);

  const saturnTilt = new THREE.Group();
  saturnTilt.rotation.order = "YXZ";
  saturnTilt.rotation.z = -0.34; // ~-19.5 deg cinematic tilt
  saturnTilt.rotation.x = 0.27;  // ~15.5 deg ring elevation
  saturnAnchor.add(saturnTilt);

  const OBLATE = 0.905;
  const R_INNER = 1.24;
  const R_OUTER = 2.38;

  // Load real Solar System Scope CC BY 4.0 textures
  const loader = new THREE.TextureLoader();
  let loadedCount = 0;
  let dirtyStatic = true;

  function onTexLoaded() {
    loadedCount++;
    dirtyStatic = true;
    renderOnce();
  }

  const planetTex = loader.load("assets/saturn-2k.jpg", onTexLoaded);
  planetTex.colorSpace = THREE.SRGBColorSpace;
  planetTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  planetTex.wrapS = THREE.RepeatWrapping;
  planetTex.wrapT = THREE.ClampToEdgeWrapping;

  const ringTex = loader.load("assets/saturn-ring-alpha.png", onTexLoaded);
  ringTex.colorSpace = THREE.SRGBColorSpace;
  ringTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  ringTex.wrapS = THREE.ClampToEdgeWrapping;
  ringTex.wrapT = THREE.ClampToEdgeWrapping;

  const isMobileInit = mobileMQ.matches;
  const segW = isMobileInit ? 48 : 76;
  const segH = isMobileInit ? 36 : 56;

  // 1) Saturn Globe with analytical ring shadow + sunset terminator + subtle Fresnel limb scattering
  const planetMat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: planetTex },
      uRingMap: { value: ringTex },
      uSunWorld: { value: sunDirWorld.clone() },
      uSunLocal: { value: new THREE.Vector3() },
      uInnerR: { value: R_INNER },
      uOuterR: { value: R_OUTER },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vRingSpacePos;
      void main() {
        vUv = uv;
        // Position in saturnTilt space (before globe axial spin, with oblateness)
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vRingSpacePos = position;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform sampler2D uRingMap;
      uniform vec3 uSunWorld;
      uniform vec3 uSunLocal;
      uniform float uInnerR;
      uniform float uOuterR;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vRingSpacePos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunWorld);

        // Sample equirectangular Saturn map
        vec3 albedo = texture2D(uMap, vUv).rgb;
        // Subtle warm-gold & deep-space contrast tuning (avoid any green/teal cast)
        albedo = pow(albedo, vec3(1.06));
        albedo *= vec3(1.05, 0.99, 0.93);

        // Soft atmospheric diffuse wrap for realistic gas giant terminator
        float NdotL = dot(N, L);
        float diffuse = smoothstep(-0.16, 0.85, NdotL);
        diffuse = pow(diffuse, 0.92);

        // Analytical ring shadow cast onto Saturn's cloud tops
        float ringShadow = 1.0;
        if (abs(uSunLocal.y) > 0.001) {
          float t = -vRingSpacePos.y / uSunLocal.y;
          if (t > 0.0) {
            vec3 hit = vRingSpacePos + uSunLocal * t;
            float r = length(hit.xz);
            if (r >= uInnerR && r <= uOuterR) {
              float u = (r - uInnerR) / (uOuterR - uInnerR);
              float ringAlpha = texture2D(uRingMap, vec2(u, 0.5)).a;
              // Soft fade near shadow boundaries
              ringShadow = 1.0 - ringAlpha * 0.84;
            }
          }
        }

        // Warm atmospheric scattering band right along the terminator
        float terminator = exp(-pow((NdotL - 0.04) / 0.16, 2.0)) * ringShadow;
        vec3 sunsetTint = vec3(0.42, 0.23, 0.11) * terminator * 0.28;

        // Very dark obsidian-indigo night side ambient so the globe has volume against #08090d space
        vec3 nightAmb = albedo * vec3(0.024, 0.030, 0.052);
        vec3 lit = albedo * (diffuse * ringShadow * 1.18) + sunsetTint;

        // Subtle Fresnel atmospheric rim scattering (sunlit side only, no fake neon)
        float NdotV = max(dot(N, V), 0.0);
        float fresnel = pow(1.0 - NdotV, 4.0);
        float sunMask = smoothstep(-0.22, 0.55, NdotL);
        vec3 atmoColor = mix(vec3(0.36, 0.52, 0.86), vec3(0.95, 0.84, 0.68), smoothstep(0.0, 0.7, NdotL));
        vec3 rim = atmoColor * fresnel * sunMask * (0.34 + 0.16 * ringShadow);

        vec3 color = nightAmb + lit + rim;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const planetGeo = new THREE.SphereGeometry(1, segW, segH);
  planetGeo.scale(1, OBLATE, 1);
  const planetMesh = new THREE.Mesh(planetGeo, planetMat);
  saturnTilt.add(planetMesh);

  // 2) Ultra-delicate outer atmospheric scattering shell (BackSide, strictly sunlit limb)
  const atmoGeo = new THREE.SphereGeometry(1.045, 48, 36);
  atmoGeo.scale(1, OBLATE, 1);
  const atmoMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uSunWorld: { value: sunDirWorld.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunWorld;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunWorld);
        float rim = pow(clamp(0.68 - dot(-N, V), 0.0, 1.0), 3.6);
        float sunMask = smoothstep(-0.18, 0.62, dot(N, L));
        vec3 col = mix(vec3(0.32, 0.50, 0.90), vec3(0.92, 0.78, 0.60), smoothstep(0.05, 0.75, dot(N, L)));
        float alpha = rim * sunMask * 0.36;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `,
  });
  const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
  saturnTilt.add(atmoMesh);

  // 3) 3D Saturn Rings with radial UVs + analytical oblate-planet shadow on rings
  const ringSegs = isMobileInit ? 96 : 160;
  const ringGeo = new THREE.RingGeometry(R_INNER, R_OUTER, ringSegs, 1);
  // Remap UVs radially: u = (r - R_INNER) / (R_OUTER - R_INNER)
  const posAttr = ringGeo.attributes.position;
  const uvAttr = ringGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const r = Math.hypot(x, y);
    const u = (r - R_INNER) / (R_OUTER - R_INNER);
    uvAttr.setXY(i, u, 0.5);
  }
  ringGeo.rotateX(-Math.PI / 2);

  const ringMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uRingMap: { value: ringTex },
      uSunLocal: { value: new THREE.Vector3() },
      uOblate: { value: OBLATE },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vLocalPos;
      void main() {
        vUv = uv;
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uRingMap;
      uniform vec3 uSunLocal;
      uniform float uOblate;
      varying vec2 vUv;
      varying vec3 vLocalPos;

      void main() {
        vec4 tex = texture2D(uRingMap, vec2(vUv.x, 0.5));
        if (tex.a < 0.01) discard;

        // Ray-ellipsoid intersection from ring point toward Sun to cast planet's shadow on rings
        vec3 ro = vec3(vLocalPos.x, vLocalPos.y / uOblate, vLocalPos.z);
        vec3 rd = normalize(vec3(uSunLocal.x, uSunLocal.y / uOblate, uSunLocal.z));
        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;

        float shadow = 1.0;
        if (b < 0.0 && disc > -0.04) {
          // Smooth penumbra edge across Saturn's limb
          shadow = smoothstep(0.035, -0.035, disc);
          shadow = mix(0.055, 1.0, shadow);
        }

        // Warm sunlit icy ring color, crisp Cassini division
        vec3 col = tex.rgb * vec3(1.12, 1.04, 0.95) * (shadow * 1.42);
        // Very faint warm-blue space bounce in shadow so dark ring side still reads subtly
        col += tex.rgb * vec3(0.04, 0.055, 0.095) * (1.0 - shadow);

        float alpha = clamp(tex.a * 0.92, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  saturnTilt.add(ringMesh);

  // Responsive layout & camera framing
  let W = 1;
  let H = 1;
  function resize() {
    const rect = wrap.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    const isMob = W < 760;
    const dpr = Math.min(window.devicePixelRatio || 1, isMob ? 1.25 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();

    if (isMob) {
      camera.position.set(0, 0, 10.6);
      saturnAnchor.position.set(0.28, 1.28, 0);
      saturnAnchor.scale.setScalar(0.82);
    } else {
      camera.position.set(0, 0, 8.6);
      // Place Saturn in the right third, large bleeding composition
      const xOffset = Math.min(2.05, Math.max(1.25, camera.aspect * 0.96));
      saturnAnchor.position.set(xOffset, 0.02, 0);
      saturnAnchor.scale.setScalar(1.16);
    }
    dirtyStatic = true;
    renderOnce();
  }

  // Update sun direction in saturnTilt-local space for analytical shadows
  const invQuat = new THREE.Quaternion();
  const sunInTilt = new THREE.Vector3();
  const sunInPlanet = new THREE.Vector3();

  function syncUniforms() {
    saturnTilt.updateMatrixWorld(true);
    saturnTilt.getWorldQuaternion(invQuat).invert();
    sunInTilt.copy(sunDirWorld).applyQuaternion(invQuat).normalize();
    ringMat.uniforms.uSunLocal.value.copy(sunInTilt);

    // For planetMat, vRingSpacePos is in planetMesh local space (which spins around Y)
    planetMesh.getWorldQuaternion(invQuat).invert();
    sunInPlanet.copy(sunDirWorld).applyQuaternion(invQuat).normalize();
    planetMat.uniforms.uSunLocal.value.copy(sunInPlanet);
  }

  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  if (fineMQ.matches) {
    window.addEventListener(
      "pointermove",
      (e) => {
        ptr.tx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
        ptr.ty = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
      },
      { passive: true }
    );
  }

  let paused = false;
  let visible = true;
  let rafId = 0;
  let lastFrame = 0;

  const pauseBtn = document.getElementById("pause");
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      queueMicrotask(() => {
        paused = pauseBtn.getAttribute("aria-pressed") === "true";
        if (!paused) start();
      });
    });
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !paused) start();
      },
      { threshold: 0.02 }
    );
    io.observe(home);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible && !paused) start();
  });

  function renderOnce() {
    syncUniforms();
    renderer.render(scene, camera);
  }

  function tick(now) {
    rafId = 0;
    if (paused || !visible || document.hidden || motionMQ.matches) {
      if (motionMQ.matches && dirtyStatic) {
        dirtyStatic = false;
        renderOnce();
      }
      return;
    }

    const isMob = W < 760;
    // Cap mobile at ~30fps to save battery/heat
    if (isMob && now - lastFrame < 33) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) * 0.001) : 0.016;
    lastFrame = now;

    ptr.x += (ptr.tx - ptr.x) * 0.045;
    ptr.y += (ptr.ty - ptr.y) * 0.045;

    // Slow axial rotation of Saturn's cloud bands
    planetMesh.rotation.y += dt * 0.065;

    // Subtle 3D tilt parallax on mouse move
    saturnTilt.rotation.z = -0.34 + (isMob ? 0 : ptr.x * 0.045);
    saturnTilt.rotation.x = 0.27 + (isMob ? 0 : ptr.y * 0.04) + Math.sin(now * 0.00022) * 0.015;
    saturnTilt.rotation.y = isMob ? 0 : ptr.x * 0.06;

    renderOnce();
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (motionMQ.matches) {
      renderOnce();
      return;
    }
    if (!rafId) {
      lastFrame = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  window.addEventListener("resize", resize);
  motionMQ.addEventListener?.("change", () => {
    if (motionMQ.matches) renderOnce();
    else start();
  });

  resize();
  start();
})();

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
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 8.6);

  // Sun behind and to the upper-left so ~85% of the visible Earth is the night side,
  // with only a razor-thin sunlit atmospheric arc along the left limb
  const sunDirWorld = new THREE.Vector3(-0.81, 0.22, -0.54).normalize();

  const planetAnchor = new THREE.Group();
  scene.add(planetAnchor);

  const planetTilt = new THREE.Group();
  planetTilt.rotation.order = "YXZ";
  planetTilt.rotation.z = -0.32; // ~-18.3 deg axial tilt
  planetTilt.rotation.x = 0.34;  // tilt northern hemisphere city belts slightly toward viewer
  planetAnchor.add(planetTilt);

  const loader = new THREE.TextureLoader();
  let dirtyStatic = true;

  function onTexLoaded() {
    dirtyStatic = true;
    renderOnce();
  }

  const nightTex = loader.load("assets/earth-night-2k.jpg", onTexLoaded);
  nightTex.colorSpace = THREE.SRGBColorSpace;
  nightTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  nightTex.wrapS = THREE.RepeatWrapping;
  nightTex.wrapT = THREE.ClampToEdgeWrapping;

  const cloudTex = loader.load("assets/earth-clouds-2k.jpg", onTexLoaded);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  cloudTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  cloudTex.wrapS = THREE.RepeatWrapping;
  cloudTex.wrapT = THREE.ClampToEdgeWrapping;

  const isMobileInit = mobileMQ.matches;
  const segW = isMobileInit ? 52 : 84;
  const segH = isMobileInit ? 38 : 64;

  // 1) Night Earth Globe: warm-gold city lights on obsidian-midnight surface,
  // subtle cloud veiling, desaturated silver-blue sunlit crescent edge (zero green), tight blue Rayleigh rim
  const planetMat = new THREE.ShaderMaterial({
    uniforms: {
      uNightMap: { value: nightTex },
      uCloudMap: { value: cloudTex },
      uSunWorld: { value: sunDirWorld.clone() },
      uCloudShift: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uNightMap;
      uniform sampler2D uCloudMap;
      uniform vec3 uSunWorld;
      uniform float uCloudShift;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunWorld);

        float NdotL = dot(N, L);
        float NdotV = max(dot(N, V), 0.0);

        // Sample night lights and subtle drifting clouds
        vec3 nightRaw = texture2D(uNightMap, vUv).rgb;
        float cloud = texture2D(uCloudMap, vec2(fract(vUv.x + uCloudShift), vUv.y)).r;

        // Extract city-light intensity cleanly from dark ocean/land background
        float lum = dot(nightRaw, vec3(0.30, 0.59, 0.11));
        float cityMask = smoothstep(0.022, 0.22, lum);

        // Deep obsidian-midnight globe base (slightly lighter dark slate on continents, zero green)
        vec3 baseSurface = vec3(0.012, 0.016, 0.028) + vec3(0.014, 0.018, 0.030) * smoothstep(0.01, 0.05, lum);

        // Rich warm-gold city lights, gently veiled by thin clouds for real orbital depth
        float cloudVeil = 1.0 - cloud * 0.22;
        float nightSide = smoothstep(0.14, -0.16, NdotL);
        vec3 goldTint = mix(vec3(1.05, 0.68, 0.30), vec3(1.22, 0.96, 0.66), smoothstep(0.18, 0.72, lum));
        vec3 cities = goldTint * pow(max(lum, 0.0), 0.78) * cityMask * cloudVeil * nightSide * 2.95;

        // Faint twilight cloud catch + desaturated silver-indigo sunlit crescent (strictly no green land)
        float dayWrap = smoothstep(-0.10, 0.55, NdotL);
        vec3 daySurface = vec3(0.06, 0.09, 0.17) * dayWrap;
        vec3 litClouds = vec3(0.66, 0.74, 0.92) * cloud * smoothstep(-0.08, 0.45, NdotL) * 0.68;

        // Subtle warm-indigo twilight band right along the terminator
        float terminator = exp(-pow((NdotL - 0.02) / 0.13, 2.0));
        vec3 twilight = vec3(0.14, 0.24, 0.52) * terminator * (0.28 + cloud * 0.35);

        // Faint moonlight/starlight on night clouds so cloud swirls subtly read
        vec3 nightClouds = vec3(0.022, 0.030, 0.055) * cloud * nightSide;

        // Crisp, thin Rayleigh blue atmospheric rim (pure royal blue, zero cyan/teal)
        float fresnel = pow(1.0 - NdotV, 5.2);
        float sunRimMask = smoothstep(-0.32, 0.42, NdotL);
        vec3 dayAtmo = vec3(0.24, 0.48, 1.00) * fresnel * sunRimMask * 1.15;
        // Whisper-thin dark sapphire rim on the night side so the sphere silhouette reads cleanly
        vec3 nightAtmo = vec3(0.10, 0.22, 0.56) * pow(1.0 - NdotV, 6.2) * (1.0 - sunRimMask) * 0.32;

        vec3 color = baseSurface + nightClouds + cities + daySurface + litClouds + twilight + dayAtmo + nightAtmo;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const planetGeo = new THREE.SphereGeometry(1, segW, segH);
  const planetMesh = new THREE.Mesh(planetGeo, planetMat);
  // Start with East Asia + Europe golden city belts facing the viewer
  planetMesh.rotation.y = -1.62;
  planetTilt.add(planetMesh);

  // 2) Razor-thin outer Rayleigh atmospheric shell (BackSide, strictly sunlit crescent arc)
  const atmoGeo = new THREE.SphereGeometry(1.045, 56, 40);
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
        // BackSide normal points outward; dot(-N, V) is 0 at outer silhouette edge
        // BackSide normal faces outward; dot(-N, V) is 0 at outer edge -> fades smoothly to 0 in space
        float viewFade = clamp(dot(-N, V), 0.0, 1.0);
        float rim = pow(viewFade, 4.6) * 2.8;
        float sunMask = smoothstep(-0.22, 0.48, dot(N, L));
        vec3 col = mix(vec3(0.14, 0.34, 0.88), vec3(0.44, 0.66, 1.00), smoothstep(0.0, 0.65, dot(N, L)));
        float alpha = clamp(rim * (sunMask * 0.55 + 0.04), 0.0, 0.75);
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `,
  });
  const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
  planetTilt.add(atmoMesh);

  // Responsive layout & cinematic framing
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
      camera.position.set(0, 0, 10.2);
      planetAnchor.position.set(0.0, 1.08, 0);
      planetAnchor.scale.setScalar(1.08);
    } else {
      camera.position.set(0, 0, 8.6);
      // Large, cinematic framing on the right without touching the left typography
      const xOffset = Math.min(2.32, Math.max(1.52, camera.aspect * 1.16));
      planetAnchor.position.set(xOffset, 0.06, 0);
      planetAnchor.scale.setScalar(1.76);
    }
    dirtyStatic = true;
    renderOnce();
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
    if (isMob && now - lastFrame < 33) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) * 0.001) : 0.016;
    lastFrame = now;

    ptr.x += (ptr.tx - ptr.x) * 0.045;
    ptr.y += (ptr.ty - ptr.y) * 0.045;

    // Slow axial rotation + subtle differential cloud drift
    planetMesh.rotation.y += dt * 0.052;
    planetMat.uniforms.uCloudShift.value = (planetMat.uniforms.uCloudShift.value + dt * 0.0035) % 1.0;

    planetTilt.rotation.z = -0.32 + (isMob ? 0 : ptr.x * 0.04);
    planetTilt.rotation.x = 0.34 + (isMob ? 0 : ptr.y * 0.038) + Math.sin(now * 0.00022) * 0.012;
    planetTilt.rotation.y = isMob ? 0 : ptr.x * 0.055;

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

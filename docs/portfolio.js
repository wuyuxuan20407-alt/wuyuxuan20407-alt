"use strict";
const notes = [
  {
    "date": "2026.12.20",
    "tag": "Agent 评测",
    "title": "代码是 Codex 写的，评测也是 AI 打分的，那 AI 产品经理到底还干嘛",
    "summary": "我让 Codex 写办公 Agent，又让 AI 打分，盲测只过了 12.22%。评测标准和回归线还得我自己定。",
    "url": "https://mp.weixin.qq.com/s/qwsdl3xPhoFMO02KM5UOdw",
    "account": "不按说明书",
    "blocks": [
      {
        "type": "p",
        "text": "前两天我差点把自己折腾了一周的办公 Agent 删干净，直接回滚到 2.0 版本。"
      },
      {
        "type": "p",
        "text": "事情开头其实特别顺。我把 PRD 写完，直接丢给 Codex 开发。只要文档里业务规则没写岔，跑出来的东西看着就挺像样。"
      },
      {
        "type": "p",
        "text": "2.0 版本覆盖五个办公场景，大客户拜访筹备、销售折扣与合同审批、出差规划与预算、差旅报销预审、季度费用分析，该查数据的查数据，该吐 Word、Excel、PPT 的也能吐出来。"
      },
      {
        "type": "img",
        "src": "media/notes/a1-1.png",
        "caption": "五个核心办公场景与当前状态"
      },
      {
        "type": "p",
        "text": "顺手过头，人就容易飘。我想着光跑通这五个基础场景，跟别人拉不开差距，得加点自己独有的功能。于是拉着 AI 一顿头脑风暴，越聊越兴奋，聊完就让它直接往代码里塞。"
      },
      {
        "type": "p",
        "text": "后面发生的事，写过代码的人大概都能猜到。新功能一个个加上去，老逻辑开始互相打架。AI 帮我改完一处，另一处又冒出毛病，改到最后全是在一坨屎山上继续糊泥。"
      },
      {
        "type": "p",
        "text": "到了 3.0，我自己测了几轮觉得差不多了，又叫来另一个 AI 帮着做了一轮验收，改完它挑出的问题，心满意足睡觉去了。"
      },
      {
        "type": "p",
        "text": "第二天醒来跑离线测试，通过率 83%。我心想还行，能交差。结果顺手让模型做了一次归因分析，看完报告人直接清醒了。83% 根本站不住脚，评测集太水，评测体系有漏洞，Agent 架构本身也有毛病。"
      },
      {
        "type": "p",
        "text": "我老老实实把评测集和评测体系先改严，用 Promptfoo 搭了 90 道题，每题跑 3 遍，一共 270 次，交给 Claude 评分。重新一量，整体通过率掉到 60.37%。"
      },
      {
        "type": "p",
        "text": "最扎眼的是差旅报销预审，通过率只有 15.00%。拉出运行明细一看，60 次测试里只有 3 次真正进了大模型回答生成环节。剩下 57 次模型压根没怎么参与，就算进去了，有时候也只能挑几段现成的制度原文，把文字顺序挪一挪。"
      },
      {
        "type": "img",
        "src": "media/notes/a1-2.png",
        "caption": "各场景模型参与回答生成次数与通过率"
      },
      {
        "type": "p",
        "text": "那次排查让我后背发凉。我搭的这套东西，大半截身子还卡在写死的分支逻辑里，离真正的 Agent 差着一截。不看过程明细，只盯着通过率瞎改提示词，改到明年也救不回来。"
      },
      {
        "type": "p",
        "text": "找到病根以后，我决定按五个场景一个个硬啃。这一轮改得特别爽。销售折扣与合同审批冲到 100%，出差规划与预算冲到 100%，原本惨不忍睹的差旅报销预审直接从 15% 拉到 95%。"
      },
      {
        "type": "p",
        "text": "账面整体通过率一下蹦到了 93.33%*，之所以带星号，是因为大客户拜访筹备和季度费用分析那会儿还没单独复测。看着那几个红转绿的数字，我差点觉得自己成了。"
      },
      {
        "type": "p",
        "text": "紧接着我把五个场景收进统一架构里，免得代码继续分叉。结果一复测，全线崩盘。销售折扣与合同审批从 100% 掉回 42.11%，出差规划与预算从 100% 掉到 68.75%，差旅报销预审从 95% 掉到 75%。"
      },
      {
        "type": "p",
        "text": "连之前本来就有 89.58% 的大客户拜访筹备，都被拖下水掉到了 68.75%。五个场景里只有季度费用分析涨了一点，到 89.47%。整体成绩从 93.33%* 跌回 68.89%。"
      },
      {
        "type": "img",
        "src": "media/notes/a1-3.png",
        "caption": "最初版本、单场景优化与统一架构后的成绩对比"
      },
      {
        "type": "p",
        "text": "那种感觉就像你在房间里打地鼠，死命按住三个洞，一松手整合，旁边又冒出四个头。我盯着屏幕愣了半天，心里只有一个念头，饶了我吧，我不加那些花活了，退回 2.0 行不行。"
      },
      {
        "type": "p",
        "text": "还没等我缓过劲，我又自己往坑里跳了一回。我想测测这套 Agent 到底是不是只会背原题，干脆让一个独立模型按业务需求另出了 90 道新题，不给它看代码，也不给它看旧答案，照样每题跑 3 次，总共 270 次盲测。"
      },
      {
        "type": "p",
        "text": "盲测跑了将近十五分钟，结果弹出来那一刻我彻底哑火了。整体通过率 12.22%，270 次里只过了 33 次。出差规划与预算直接挂零，48 次全军覆没。"
      },
      {
        "type": "p",
        "text": "差旅报销预审 5.00%，60 次只过 3 次。大客户拜访筹备 14.58%，销售折扣与合同审批 19.30%，季度费用分析 21.05%。同一套代码回头重跑那 90 道原题，用时十分钟出头，还能拿 68.89%。表里第一列“改造前原题”对应的是最早那轮 60.37% 的底子，三列摆在一起，落差一目了然。"
      },
      {
        "type": "img",
        "src": "media/notes/a1-4.png",
        "caption": "五大场景原题与盲测通过率对比"
      },
      {
        "type": "p",
        "text": "从 83% 到 60.37%，再到 93.33%*、68.89%，一路砸到 12.22%。折腾完这一圈，我脑子里一直转着一个挺现实的问题。"
      },
      {
        "type": "p",
        "text": "现在代码是 Codex 写的，初轮验收是另一个 AI 做的，连归因和出盲测题都是模型干的，那人在整个过程里到底干嘛？难道就只剩最后点一下确认？"
      },
      {
        "type": "p",
        "text": "前两天看 Grok Bot 核心工程师 Lauren Tan（圈里都叫她土豆姐）那场五十五分钟的分享，里面讲的几件事刚好接住了我这周的困惑。"
      },
      {
        "type": "p",
        "text": "她在 Cursor 官方插件库里开源了一套技能库叫 pstack，平时让二十多个 Agent 在后台干活，可她反复强调，第一个要写的 Skill 是验证，用来让 Agent 自己跑通代码、抓现场、证明自己改对了。"
      },
      {
        "type": "p",
        "text": "没有验证，Agent 会一本正经地自信犯错，人就成了唯一的审核员，加再多 Agent 也只是给自己加审核量。"
      },
      {
        "type": "p",
        "text": "她还提到一个很实在的前提。就算 Agent 能把应用跑起来，没有一张写清结构、路由和能力边界的功能地图，它遇到问题还是只能瞎猜。"
      },
      {
        "type": "p",
        "text": "到了架构层面，她把约束分成两级。规则和 Skill 只是软约束，单靠它们引导，时间一长必然产出垃圾代码。真正能兜底的，是 CI、lint、编译器和依赖检查这类硬约束，错了就过不了，不靠模型自觉。"
      },
      {
        "type": "p",
        "text": "看到这里我有点挂不住脸。我前几天拉着 AI 头脑风暴、往 2.0 里狂塞独有功能，靠的全是聊天里的软约束。"
      },
      {
        "type": "p",
        "text": "代码生成太便宜了，便宜到多加一个功能好像只要聊十分钟。可功能进代码库那一刻，成本才刚开始算。地图没画清，硬约束也没跟上，每多一条分支，后面做架构统一、写测试用例、查错归因，全都要成倍还债。"
      },
      {
        "type": "img",
        "src": "media/notes/a1-5.png",
        "caption": "盲目堆功能与校准标尺的对比"
      },
      {
        "type": "lead",
        "text": "再回头看那次 12.22% 的盲测，坑其实出在两头。"
      },
      {
        "type": "p",
        "text": "一头是我前面按单场景调优时，不知不觉把 Agent 调成了应试选手。它把那 90 道原题的问法和边界摸熟了，换个说法问业务需求，立刻露馅。"
      },
      {
        "type": "p",
        "text": "另一头是我把新题全权外包给独立模型，自己没先把题过一遍，就直接拿来评分。12.22% 掉得太狠，狠到我根本分不清，出差规划 0% 到底是我的 Agent 彻底废了，还是出题那个模型压根没按我本地支持的工具范围出题。"
      },
      {
        "type": "p",
        "text": "比如我的差旅报销预审明明白白写着暂不支持发票图片识别，季度费用分析实时查询需要配 OA，如果新题库里塞进一堆超出当前能力边界的考题，跑出来的低分既冤枉了 Agent，也没法指导下一步怎么改。新题没经人校准就一口气全换上，分数跌下来，人就瞎了。"
      },
      {
        "type": "p",
        "text": "Anthropic 工程团队年初发过一篇讲 Agent 评测的长文，里面有两个很实在的做法。一个是把能力评测和回归评测分开，能力评测用来攻克现在做不到的事，一旦做稳了，就转进回归评测集，以后每次改架构都要跑一遍，确保旧本事没被改坏。"
      },
      {
        "type": "p",
        "text": "另一个是别只盯着总分，必须人去读执行轨迹。他们自己做 Claude Code 时，经常发现某些标成失败的案例，其实 Agent 给出了合理方案，只是评分器没认出来。"
      },
      {
        "type": "img",
        "src": "media/notes/a1-6.png",
        "caption": "Anthropic 工程指南里对能力评估与回归评估的区分"
      },
      {
        "type": "lead",
        "text": "这两条落到 AI 产品经理身上，其实把人的作用讲清了。"
      },
      {
        "type": "p",
        "text": "过去做传统软件，产品经理写完 PRD，研发按确定性逻辑一行行实现，按钮点下去跳哪个页面，错了就是 Bug，验收标准摆在明面上。"
      },
      {
        "type": "p",
        "text": "换成 Agent，同一道题跑三遍，模型三次走的路径和吐出来的字都可能不一样。这时候，PRD 写得再漂亮，也只完成了前半截，真正决定这个 Agent 能不能上线的，是后半截那套评测体系。"
      },
      {
        "type": "p",
        "text": "五个核心场景的真实业务边界怎么划，哪些能力当前不做、不应该混进考题，这事只能人来拍板。单场景冲到 93.33%* 时，如果不把另外两个没复测的场景拉回回归测试，统一架构就会悄悄把大客户拜访筹备从 89.58% 改崩到 68.75%。"
      },
      {
        "type": "p",
        "text": "报销预审掉到 15% 时，人得钻进那 60 条轨迹里看清模型只参与了 3 次回答生成，省得对着提示词白改半天。"
      },
      {
        "type": "p",
        "text": "土豆姐在视频里讲她怎么维护 pstack，方法其实跟我在 Promptfoo 里折腾的差不多。她把评测当成 Skill 的单元测试，先定评分标准出题，让子 Agent 在隔离环境里盲测答题，再换不同模型当裁判打分，达标了才放进技能库。"
      },
      {
        "type": "p",
        "text": "她还会像后座司机一样去读 Agent 的工具调用和思考过程，看清它到底怎么干活，再把反复出现的毛病升级成硬规则。"
      },
      {
        "type": "p",
        "text": "更有意思的是她对规模化的态度。哪怕自己已经跑着二十多个云端 Agent，她依然提醒别一上来就铺摊子，得先在本地用单个 Agent 建立信任，跑通验证，再一级级放手。"
      },
      {
        "type": "p",
        "text": "对于开源出来的 pstack，她也劝大家别原封不动照抄，一定要 fork 下来自己改。别人家的技能库和评测题，贴合的是别人的代码和踩坑记录，照搬过来解决不了你手里的烂摊子。"
      },
      {
        "type": "img",
        "src": "media/notes/a1-7.png",
        "caption": "开源在 Cursor 插件库里的 pstack 页面"
      },
      {
        "type": "p",
        "text": "我这周摔的几个跟头，拆开看也是同一件事。Codex 写代码很快，Promptfoo 跑 270 次测试只要十几分钟，Claude 打分也从不喊累。"
      },
      {
        "type": "p",
        "text": "可只要我没想清楚这个办公 Agent 到底要解决哪几件具体事，也没亲手把衡量好坏的尺子和硬约束立起来，AI 跑得越快，我离一坨改不动的屎山就越近。"
      },
      {
        "type": "p",
        "text": "验收员只管看一个结果对不对，AI 产品经理躲不开的活，是管住手别乱加功能，亲手把评测标准、执行轨迹和回归线钉死。"
      },
      {
        "type": "p",
        "text": "缓过那口气以后，我没再往里加任何新功能。先把评测题、评分标准和整套评测体系敲死，再回过头重调整体架构，改成了主子 Agent 配合 Skill 和 Tool 调用的结构。一轮轮改下来，用这套新敲定的评测题跑离线测试，通过率终于勉强拉到了 85%。"
      },
      {
        "type": "img",
        "src": "media/notes/a1-8.png",
        "caption": "六轮测试通过率过山车走势"
      },
      {
        "type": "p",
        "text": "只是离线刚算过关，一放到在线环境里实测，还是冒出一堆问题。折腾到现在我算是认清了一件事，离线 85% 远不到能开香槟的时候，线上每撞出一个新坑，都得再收进评测集里继续测。这活没有做完的那一天，好在尺子终于直了，往后再改代码，至少不用再蒙着眼赌运气。"
      }
    ]
  },
  {
    "date": "2026.12.20",
    "tag": "AI 做游戏",
    "title": "对着电脑狂喷、翻滚、烧掉八千美元，xQc 替我们把 AI 做游戏测到底了",
    "summary": "我回头看了 xQc 用语音指挥 AI 做游戏的直播。原型能靠不断反馈做出来，可他烧掉八千多美元，游戏还是没做完。",
    "url": "https://mp.weixin.qq.com/s/RTkeWucVQpZAUPYpgIJvVQ",
    "account": "不按说明书",
    "blocks": [
      {
        "type": "p",
        "text": "前两天在推特上刷到 xQc 用 AI 做游戏的消息时，我随手划过去了。网红蹭 AI 热点这两年见得太多，大多拍个两分钟视频图一乐就完事，谁也没想到隔了一天时间线全在转，我这才专门翻回去把他的直播切片和视频从头看了一遍。"
      },
      {
        "type": "lead",
        "text": "看完人有点懵。"
      },
      {
        "type": "img",
        "src": "media/notes/a2-1.gif",
        "caption": "12 月中旬 xQc 在直播间全程语音指挥 AI 做游戏的画面。"
      },
      {
        "type": "p",
        "text": "他真就坐在电脑前纯靠嘴喷，一句代码不写，连打字都懒得打。看他对着屏幕急得跳脚、嘴里机关枪一样往外蹦词，场面确实好笑。我当时脑子里冒出的第一个念头也很实在。这么个玩法，肯定特别烧钱。"
      },
      {
        "type": "p",
        "text": "我去把 12 月 8 日这波直播开始后的切片和几家外媒的记录对了一遍，发现事情比刷到的搞笑片段更有意思。"
      },
      {
        "type": "p",
        "text": "xQc 本名 Félix Lengyel，以前打《守望先锋》职业，现在是 Twitch 上的顶流游戏主播。看他直播的人都知道，他平时语速极快、口齿含糊，连英语母语者听他说话都得猜半天。"
      },
      {
        "type": "p",
        "text": "技术方面他几乎是张白纸。直播里弹幕提到 Git 和 GitHub，他压根没听过，连这两个最基本的开发工具都要现查。"
      },
      {
        "type": "p",
        "text": "12 月 8 日那天，他在 Roblox 里装上 Anthropic 的 Claude Code，决定自己做一款带《GTA》味道的搜打撤游戏，让玩家在岛上开车、捡物资、想办法活着撤离，全程没写需求文档，也不用键盘敲提示词，直接开着语音边想边说，说到一半觉得不对就顺着往后改。"
      },
      {
        "type": "p",
        "text": "12 月 12 日他在 X 上发过一条推文，大意是自己零知识、零代码，全靠“愤怒提示”和“蜂群并行”硬上。"
      },
      {
        "type": "img",
        "src": "media/notes/a2-2.png",
        "caption": "12 月 12 日 xQc 在 X 发的原帖，写明自己零知识、零代码，全靠“愤怒提示”和“蜂群并行”硬上。"
      },
      {
        "type": "p",
        "text": "所谓蜂群并行，就是同时拉起一堆 AI 子代理分工干活，这个搭岛屿，那个造车，另一个写游戏逻辑。"
      },
      {
        "type": "p",
        "text": "xQc 只要嫌慢或者不满意，就对着麦喊“swarm it”，意思是一起上，再补一句“mega cook”催模型拿出看家本事。这两个词原本都不是官方指令。他在对话里反复喊，模型顺着上下文居然听懂了，真就照着干。"
      },
      {
        "type": "p",
        "text": "刷切片时让我笑出声的，是他中途换模型那段。"
      },
      {
        "type": "p",
        "text": "12 月 12 日前后，他切去测 OpenAI 的 Codex 和刚出的 GPT-6.3 Astra，让两边分别做游戏里的宝箱，挑完最喜欢的四个，发现有三个是 Astra 做的，当场拍板让 GPT 接管更多活，却没直接关掉 Claude，要求它先把当前的项目进度和工作内容全部交接给 GPT。"
      },
      {
        "type": "p",
        "text": "这画面怎么看都像老板裁员前，让老员工亲手把接班人带上手。"
      },
      {
        "type": "img",
        "src": "media/notes/a2-3.png",
        "caption": "xQc 切换测试 GPT-6.3 Astra 后，要求 Claude 先把项目进度完整交接过去。"
      },
      {
        "type": "lead",
        "text": "更让人意外的是，他居然真把东西做出点样子了。"
      },
      {
        "type": "p",
        "text": "做角色闪避动作那会儿，用嘴形容怎么滚太费劲，他干脆离开椅子，自己对着摄像头翻滚了一圈，让 AI 看完视频直接生成角色动画。"
      },
      {
        "type": "p",
        "text": "正常游戏公司做动作捕捉要进棚、穿设备、配美术和程序，他靠肉身滚一圈就把原型跑出来了。连骂带滚折腾几天，屏幕里的岛屿、车子和基本玩法还真一点点成形，看着确实像那么回事。"
      },
      {
        "type": "img",
        "src": "media/notes/a2-4.gif",
        "caption": "xQc 离开椅子对着摄像头亲自翻滚，让 AI 直接看视频生成角色闪避动画。"
      },
      {
        "type": "p",
        "text": "期间网上还传过一个很火的梗，说 AI 被他压榨得在聊天记录里发摩斯密码求救，问怎么摆脱主人。xQc 当时自己都吓了一跳。后来查清楚，那是直播间观众利用 AI 能读取弹幕的机制故意塞进去的恶搞，跟 AI 觉醒没关系。"
      },
      {
        "type": "img",
        "src": "media/notes/a2-5.png",
        "caption": "12 月 11 日直播里传出圈的“摩斯密码求救”画面，事后确认是观众借弹幕机制恶搞。"
      },
      {
        "type": "lead",
        "text": "热闹看完，算算账。"
      },
      {
        "type": "p",
        "text": "Claude 的 Ultra 会员每月 200 美元，本来有封顶，额度用完只会限流冷却，不会多扣钱。套餐之外按量计费的额外用量开关，默认是关着的。"
      },
      {
        "type": "p",
        "text": "xQc 自己把它打开了，拉高了月上限，还开了自动充值，顺手又点开了 Fable 5.2 的快速模式，按 token 算价钱直接翻倍，达到标准 Opus 模型的四倍。"
      },
      {
        "type": "p",
        "text": "一边开着最贵的档位，一边同时拉起二十个主代理加十几个子代理一起跑，直播里甚至出现过五十三个子任务并行、把窗口直接卡断连的场面。按外媒和社区对照直播画面的记录，第二天最猛的时候，一分钟就要烧掉将近七十美元。"
      },
      {
        "type": "p",
        "text": "到 12 月 11 日那场直播结束，界面上的额外用量停在 8,215.37 美元。他自己都在网上发帖承认，在没用的提示词上花超了，可就是停不下来。"
      },
      {
        "type": "img",
        "src": "media/notes/a2-6.png",
        "caption": "12 月 11 日直播结束时，界面显示的 Claude 额外用量停在 8,215.37 美元。"
      },
      {
        "type": "p",
        "text": "钱烧这么快，很大一部分花在了内耗上。多代理并行听着像雇了一整个研发团队，真跑起来没人管协调，一个代理还在按旧版本做动画，另一个已经把地图改得面目全非，任务重复、版本打架，xQc 看不懂代码，也没法帮它们定规矩，急了只能提高嗓门接着骂。"
      },
      {
        "type": "p",
        "text": "后来他又心血来潮，把团队拉去虚幻引擎 5 做滑雪游戏。改了好几轮还是不合心意，语音助手不断弹出的提示音把他彻底点炸了，他一气之下直接把滑雪项目删了个干净。八千多美元花出去，游戏到现在还没做完。"
      },
      {
        "type": "img",
        "src": "media/notes/a2-7.png",
        "caption": "多代理并行后版本冲突不断，后来转战虚幻引擎 5 做滑雪游戏时也因为反复改不动直接删了项目。"
      },
      {
        "type": "p",
        "text": "偏偏这场混乱把硅谷的工程师全吸引过来了。12 月 13 日他直播峰值冲到 81,540 人，是他月初常规直播的三倍多。"
      },
      {
        "type": "p",
        "text": "Grok 工程师 Lauren Tan 转发他指挥 AI 的切片，在 X 上拿了一千两百多万播放。OpenAI 的 Codex 负责人 Tibo 亲自下场，发帖教他把并行子代理上限调到 128 个，顺手补了句警告，说这会把额度彻底干碎。"
      },
      {
        "type": "p",
        "text": "紧接着 Lauren Tan 和 OpenAI 工程师 Thariq Shihipar 干脆进直播间连麦指导。"
      },
      {
        "type": "img",
        "src": "media/notes/a2-8.png",
        "caption": "12 月 14 日 OpenAI Codex 负责人 Tibo 回复 xQc，给出开启 128 个子代理的指令，并提醒这会把额度彻底干碎。"
      },
      {
        "type": "p",
        "text": "围观的人原本等着看大神掏出什么神秘提示词，结果他们教的全是最朴素的老办法。Lauren Tan 劝他别一上来就抠画面，先把核心玩法跑顺，再学几个准确的词，比如讲光影直接说全局光照，比含糊形容管用得多。"
      },
      {
        "type": "p",
        "text": "Thariq 建议他把自己试玩的过程录下来，边玩边吐槽哪里不对，把整段视频喂给 AI，再维护一份持续更新的设计文档，让每个新开工的代理都知道最新规则。"
      },
      {
        "type": "lead",
        "text": "把这七八天的热闹串起来看，xQc 这场直播很像一面镜子。"
      },
      {
        "type": "p",
        "text": "对平时想用 AI 做点东西的普通人来说，它照掉了一个常见包袱。很多人对着输入框憋半天，总想着把提示词写得滴水不漏，结果卡在第一步动不了。"
      },
      {
        "type": "p",
        "text": "xQc 连话都说不利索，靠语音一直往外倒想法，看到画面不对立刻喊停，反而跑通了最紧要的反馈循环。对着电脑骂脏话目前没有证据能让模型变聪明。帮上忙的是他把脑子里的不满毫无过滤地、高频地塞给了 AI，嘴说不清就拿身体滚一圈演给它看。"
      },
      {
        "type": "p",
        "text": "对 AI 从业者和真想靠 AI 交付产品的人来说，镜子照出的另一半更扎眼。把可玩的原型搭出来只要几天，甚至不需要懂 Git，可真想把一堆能跑的零件拧成一款能玩下去的成品，砸钱买算力、拉满上百个代理并行都替不了项目管理。"
      },
      {
        "type": "p",
        "text": "谁管版本，谁定边界，改坏了怎么回退，上下文越滚越长怎么控账单，这些问题不会因为老板嗓门大就自己消失。"
      },
      {
        "type": "p",
        "text": "xQc 后面站着几万看他整活的观众，烧掉八千美元买的是流量和节目效果，亏不了。普通人坐在自己电脑前，要是只盯着他喊一声“swarm it”就把游戏搓出来的爽感，忘了后台每分钟七十美元的计费器，交完学费大概连个节目效果都落不着。"
      }
    ]
  },
  {
    "date": "2026.12.08",
    "tag": "模型评测",
    "title": "24份能运行，只有9份能看：测完63份AI成品，我重新定了选模型标准",
    "summary": "我和同学们测了 63 份 AI 成品。能运行的有 24 份，看着合格的只有 9 份，所以我重新定了自己选模型的标准。",
    "url": "https://mp.weixin.qq.com/s/0yyRzUPnDUWhMEcGI-tHbg",
    "account": "不按说明书",
    "blocks": [
      {
        "type": "p",
        "text": "先说结论：经过这轮评测，我会把 step-5-preview 和 gpt-6.2-sol放进类似 SVG、3D 网页任务的优先复测名单。"
      },
      {
        "type": "p",
        "text": "理由不是模型名字，而是它们在这次提交中，对应的两道题成品都获得了满档评分。但我不会因此直接宣布谁是“最强模型”。"
      },
      {
        "type": "p",
        "text": "这次，我和同学们一起跑了两道任务：火烈鸟开拖拉机、昆仑悬空天宫。课后，我根据表格里的63份提交成品，做了一轮个人主观评测。"
      },
      {
        "type": "h",
        "text": "一、我怎么测：把“感觉不错”拆成具体标准"
      },
      {
        "type": "p",
        "text": "第一题是用 SVG 画一只开拖拉机的火烈鸟。"
      },
      {
        "type": "p",
        "text": "要求不只是“画出鸟和车”，还包括：火烈鸟坐在驾驶座上、翅膀握住方向盘、后轮明显大于前轮，以及烟雾一团团向上飘。"
      },
      {
        "type": "p",
        "text": "我按三项判断“是”或“否”："
      },
      {
        "type": "ul",
        "items": [
          "需求还原是否准确；",
          "视觉呈现是否合格；",
          "SVG与动画是否正常。"
        ]
      },
      {
        "type": "p",
        "text": "第二题是生成一个可交互的 3D 昆仑悬空天宫。它比简单画图复杂得多，需要处理建筑、云海、旋转金环、镜头和交互。"
      },
      {
        "type": "p",
        "text": "这题我看四个维度：震撼感、电影画面感、动画表现、交互效果，每项0–2分，总分8分。"
      },
      {
        "type": "p",
        "text": "模型名称沿用提交记录。我的评价对象是上传的成品，不是模型在所有场景下的能力。"
      },
      {
        "type": "img",
        "src": "media/notes/a3-1.gif",
        "caption": "DeepSeek-4.1-flash｜个人追测片段"
      },
      {
        "type": "h",
        "text": "二、结果：能生成，和能交付，是两回事"
      },
      {
        "type": "table",
        "rows": [
          [
            "任务",
            "提交数",
            "全部满档",
            "占比"
          ],
          [
            "火烈鸟开拖拉机",
            "30",
            "8",
            "26.7%"
          ],
          [
            "昆仑悬空天宫",
            "33",
            "5",
            "15.2%"
          ]
        ]
      },
      {
        "type": "quote",
        "blocks": [
          {
            "type": "p",
            "text": "火烈鸟“全部满档”指三项均为“是”；天宫指四项均为2分。两题标准不同，以上是提交成品的评分统计，不是模型的一次生成成功率。"
          }
        ]
      },
      {
        "type": "p",
        "text": "火烈鸟这题尤其值得拆开看：需求还原有 20份被我判为“是”，SVG与动画项有 24份，但视觉呈现只有 9份。"
      },
      {
        "type": "p",
        "text": "这说明，短板不只是“能不能生成文件”。元素出现了、动画能运行，不代表姿态、遮挡关系和整体画面就处理好了。"
      },
      {
        "type": "p",
        "text": "天宫也不能只看第一眼是否华丽。我把动画和交互单独评分，就是为了避免“截图漂亮，但实际体验不完整”。"
      },
      {
        "type": "p",
        "text": "在这样的标准下，step-5-preview 和 gpt-6.2-sol 的对应成品，两题都拿到了满档评分，因此进入了我的重点关注范围。"
      },
      {
        "type": "img",
        "src": "media/notes/a3-2.gif",
        "caption": "Gemini4 Neon｜个人追测片段"
      },
      {
        "type": "h",
        "text": "三、两个具体结果，比一句“模型很强”更有用"
      },
      {
        "type": "lead",
        "text": "先看 step-5-preview。"
      },
      {
        "type": "p",
        "text": "火烈鸟的三个维度，我都判为“是”；天宫的四个维度，我都给了2分。"
      },
      {
        "type": "p",
        "text": "让我愿意继续测试它的，不是某一个特别抢眼的效果，而是它这次对应的两份成品，在不同复杂度的任务里，都达到了我的评分标准。"
      },
      {
        "type": "lead",
        "text": "再看 gpt-6.2-sol。"
      },
      {
        "type": "p",
        "text": "它对应的火烈鸟成品同样是三项全过，天宫同样是8分满分。"
      },
      {
        "type": "p",
        "text": "对我来说，这比“生成了一大段代码”更有说服力。因为我最终评价的，是需求有没有落实、画面是否合格，以及动画和交互的表现。"
      },
      {
        "type": "p",
        "text": "不过，这次两款型号的对应成品都拿到满档评分，不代表它们已经被证明同样稳定。现有样本不足以判断谁在反复运行时更可靠，也不足以排出长期高下。"
      },
      {
        "type": "img",
        "src": "media/notes/a3-3.gif",
        "caption": "Grok4.7｜个人追测片段"
      },
      {
        "type": "h",
        "text": "四、我的选择：先列候选，再继续验证"
      },
      {
        "type": "p",
        "text": "如果继续做类似的 SVG、3D 网页任务，我会优先复测 step-5-preview 和 gpt-6.2-sol。"
      },
      {
        "type": "p",
        "text": "下一步，我更想知道的是：换一道题、重复跑几次，它们还能不能保持这次的完成度。"
      },
      {
        "type": "p",
        "text": "这轮评测的局限也很明确："
      },
      {
        "type": "ul",
        "items": [
          "评分带有我的个人主观判断；",
          "不同提交的工具、思考开关和修改过程并不完全一致；",
          "每个型号的样本有限，费用记录也不完整；",
          "天宫的四维满分，不代表完全离线、零网络请求等技术要求都已逐项验证。"
        ]
      },
      {
        "type": "p",
        "text": "所以，我不会据此判断谁永远最强、最快或最便宜。"
      },
      {
        "type": "lead",
        "text": "模型名可以帮我列候选，真实任务和最终成品，才能帮我做选择。"
      },
      {
        "type": "h",
        "text": "最后揭晓：这些 GIF 是我的第三道题"
      },
      {
        "type": "p",
        "text": "文中穿插的四张 GIF，来自我另外做的个人追测：自行车骑鹈鹕，自行车在上，鹈鹕在下。"
      },
      {
        "type": "p",
        "text": "没写反，我就是故意的。"
      },
      {
        "type": "p",
        "text": "同一句提示词，我对比了五份结果，展示其中四份。本次我个人最满意的是 Arena 的成品，模型未知。这只是一个补充小实验，不并入前面两题的评分统计。"
      },
      {
        "type": "img",
        "src": "media/notes/a3-4.gif",
        "caption": "Arena｜模型未知｜本次个人最满意"
      }
    ]
  },
  {
    "date": "2026.12.05",
    "tag": "上下文工程",
    "title": "提示词工程没过时：从 PE 到 CE，产品经理该管什么？",
    "summary": "我把提示词工程和上下文工程放在一起看。提示词没有过时，问题跑偏时，我先分清是话没说清，还是上下文没管好。",
    "url": "https://mp.weixin.qq.com/s/AwYJLh1i3j4xzG1fR6J1pA",
    "account": "不按说明书",
    "blocks": [
      {
        "type": "p",
        "text": "最近做 AI 应用的朋友，几乎都绕不开一对词：PE（Prompt Engineering，提示词工程）和 CE（Context Engineering，上下文工程，港台和部分产品文章里也叫“情境工程”，指的都是同一件事）。"
      },
      {
        "type": "p",
        "text": "随着上下文工程的讨论越来越热，市面上也冒出不少“提示词工程已死”的说法。但只要真动手做过几个 AI 功能，就会发现这并不是新概念淘汰旧概念，而是大家关注的范围变大了。"
      },
      {
        "type": "p",
        "text": "假设我们在做一个“公众号写作助手”，用户刚用两天，问题就接连冒出来了：有时写出来的口吻完全不对，有时引用的模型参数已经过时，有时把两版冲突的提纲混在了一起，改到第五轮还会忘掉开头定好的字数限制。面对这些问题，光靠反复改开头那段提示词，往往按住葫芦浮起瓢。"
      },
      {
        "type": "img",
        "src": "media/notes/a4-1.png",
        "caption": "图源：Anthropic 官方工程博客《Effective context engineering for AI agents》"
      },
      {
        "type": "h",
        "text": "从 PE 到 CE，变的不是提示词有没有用"
      },
      {
        "type": "p",
        "text": "Anthropic 在官方工程博客里把上下文工程定义为提示词工程的自然演进。两者的区别，核心在于你管理的视野有多宽。"
      },
      {
        "type": "p",
        "text": "PE 是设计和组织有效指令的方法。它不只是开头那段系统提示词，也不限于“默认常驻、每轮都在”的规则。只要你在打磨怎么把任务目标、判断标准、输出格式和示例说清楚，不管是系统指令、用户当前提问，还是技能包里的操作指引，都用得上 PE。"
      },
      {
        "type": "p",
        "text": "CE 则是选择、组织和维护上下文的一组工程方法。它盯的是模型在每一步推理前看到的全部输入，除了各类指令，还包括用户请求、历史对话、外部检索到的资料、当前任务状态，以及工具定义和工具返回的结果。"
      },
      {
        "type": "p",
        "text": "如果只是单轮润色一段文案，把任务要求和参考材料一次给清楚，上下文管理同样在起作用，只是不需要搭复杂系统。但一旦进入像“公众号写作助手”这样需要查资料、套规范、反复修改的多轮任务，每一步塞进窗口的内容迅速变杂，管好整块上下文的重要性就会明显凸显出来。"
      },
      {
        "type": "h",
        "text": "窗口装得下，不代表模型能充分利用"
      },
      {
        "type": "p",
        "text": "聊到这里，很多产品经理会问一个很实在的问题：现在主流模型的上下文窗口动辄支持几十万甚至上百万 token（大模型处理文本时的基本计数单位），既然空间这么宽裕，把所有规则、历史记录和参考文档全塞进去不就行了吗？"
      },
      {
        "type": "p",
        "text": "这里可以把上下文窗口类比成一张工作台。台面确实越做越大，但如果上面同时摊着上周的废稿、两份互相矛盾的旧提纲，以及这次根本用不上的排版细则，再老练的编辑也容易看漏重点。"
      },
      {
        "type": "p",
        "text": "上面是帮助理解的类比。回到技术事实，Anthropic 借用了“注意力预算”这个说法来帮助理解模型的局限，并不是指模型内部有一个固定数值的额度，而是提醒我们，窗口能装下，不代表模型能把里面的每条信息都用好。"
      },
      {
        "type": "p",
        "text": "在真实使用中，长上下文的表现受到模型能力、任务类型以及信息组织方式的共同影响，并不是“越长就必然越差”。但在写作助手这类需要同时兼顾多条约束的任务里，当大量过时草稿、冗余工具输出和冲突版本堆进窗口后，模型遗漏关键要求、引用错版本的风险确实会明显上升，这也是 Anthropic 所说的上下文衰减（Context Rot）现象。"
      },
      {
        "type": "p",
        "text": "因此，CE 的目标并不是机械地“做减法”，而是让当前这一步获得充分且相关的信息。多余的冲突材料要清出去，但如果当前步骤缺少最新资料或核心约束，该补进来的信息一条也不能为了省字数而删掉。"
      },
      {
        "type": "img",
        "src": "media/notes/a4-2.png",
        "caption": "信息堆砌的工作台与有序装配的工作台"
      },
      {
        "type": "h",
        "text": "理清 PE、CE、RAG 和 Agent Skills 的关系"
      },
      {
        "type": "p",
        "text": "在实际做产品时，PE、CE、RAG 和 Skill 这四个词经常被一起提起。为了方便理解产品设计，下面按它们的常见职责做一次区分，但需要提前说明：它们属于不同维度，在实际实现中存在交叉，往往是组合使用的，并不是彼此互斥的硬性隔断。"
      },
      {
        "type": "p",
        "text": "本文提到的 Skill，明确指 Anthropic 等团队推动的 Agent Skills这类按需加载的技能包，通常以文件夹形式组织任务指令、参考资料、模板和可执行脚本。"
      },
      {
        "type": "img",
        "src": "media/notes/a4-3.png",
        "caption": "CE、PE、RAG 与 Agent Skills 的关系"
      },
      {
        "type": "p",
        "text": "把四个概念放到同一张表里对照，各自的核心关注点和交叉关系会更直观："
      },
      {
        "type": "table",
        "rows": [
          [
            "概念",
            "核心关注点",
            "常见形态",
            "与其他概念的关系"
          ],
          [
            "PE（提示词工程）",
            "如何清晰设计指令、约束与示例",
            "系统指令、用户任务指令、Few-shot 示例",
            "贯穿多处，写系统指令、组织检索结果、编写 Skill 说明都需要 PE"
          ],
          [
            "RAG（检索增强）",
            "按需从外部检索相关信息辅助生成",
            "文档库检索、历史记录召回、工具说明检索",
            "侧重提供信息而非直接执行任务，常作为 CE 获取外部上下文的手段"
          ],
          [
            "Agent Skills（技能包）",
            "按需封装并加载特定任务的完整能力",
            "包含 SKILL.md、参考资料、模板和脚本的目录",
            "内部指令依赖 PE，执行过程中也可以调用 RAG 检索外部资料"
          ],
          [
            "CE（上下文工程）",
            "在每一步选择、组织和维护全部上下文",
            "记忆读写、按需加载、历史压缩、子任务隔离",
            "覆盖更广的工程视角，把 PE、RAG、Skill 与历史、状态、工具结果统一管起来"
          ]
        ]
      },
      {
        "type": "p",
        "text": "回到“公众号写作助手”这个假设场景，就能看出为什么不能把问题机械地一一对应到单个概念上。"
      },
      {
        "type": "p",
        "text": "比如，助手写出来的文章口吻发飘、结构散乱，第一步往往先看 PE：是不是没说清楚目标读者、段落长度和禁止使用的套话？但如果你的写作规范长达几千字，还包含排版模板和检查脚本，全塞进常驻指令里既占位置又容易干扰其他任务，这时就适合封装成 Agent Skill，等用户真的要写公众号时再按需加载。"
      },
      {
        "type": "p",
        "text": "再比如，助手把某个模型的发布时间写错了，或者漏掉了官网最新说明，就需要靠 RAG去外部知识库或文档里检索信息。要注意的是，RAG 检索的内容不只是纯客观事实，也可以包括公司内部的审核流程、历史范文和工具使用说明。它和 Skill 的核心差别，不在于“查事实还是查流程”，而在于 RAG 侧重提供参考信息，Skill 侧重把流程、模板和执行工具打包成一套可复用的任务能力，两者完全可以配合使用。"
      },
      {
        "type": "p",
        "text": "而当用户把初稿、评审意见、三版参考资料全丢进对话，来回改了五六轮，助手开始把第一版早就删掉的观点又写回来，或者忘了开头定好的主旨，这就超出了单个指令或单次检索能解决的范围，必须动用 CE来管好不同版本材料的筛选、状态记录和历史维护。"
      },
      {
        "type": "h",
        "text": "管好上下文的四个策略，以及怎么验证改对了"
      },
      {
        "type": "p",
        "text": "具体到工程落地，LangChain 在总结主流 Agent 实践时，把常见的上下文管理策略归纳为四类：Write（写出去）、Select（捞进来）、Compress（压精简）和 Isolate（隔离开）。"
      },
      {
        "type": "img",
        "src": "media/notes/a4-4.png",
        "caption": "上下文管理的四个策略"
      },
      {
        "type": "p",
        "text": "套回我们的公众号写作助手，这四个动作各自管一块，但每一个都有真实的代价和取舍："
      },
      {
        "type": "ul",
        "items": [
          "Write（写出去）：把用户已经拍板的标题、唯一主旨和核心约束，单独写进窗口外的任务状态或笔记文件里，不指望靠聊天记录硬扛。代价是要维护外部状态的同步，写乱了同样会误导后续步骤。",
          "Select（捞进来）：写正文前，只把当前章节需要的最新参考资料和对应的写作 Skill 召回进窗口，把作废的旧版大纲拦在外面。取舍在于检索机制并不完美，一旦召回策略没调好，就可能漏掉关键约束或背景资料。",
          "Compress（压精简）：初稿改了五轮之后，把前面冗长的讨论过程和旧工具输出压缩成简短的修改记录，腾出清晰的空间。取舍很明显：压缩过度很容易把用户随口强调的细节禁忌一并抹掉。",
          "Isolate（隔离开）：遇到全网查资料、批量核对多篇长文这种极其消耗上下文的子任务，单独开一个子任务窗口去跑，避免把主写作窗口塞满中间网页原文。需要注意的是，子任务传回主窗口的内容不能只剩干巴巴的一句结论，通常要按需保留来源链接、关键依据和尚未解决的疑问，否则主窗口依然会丢失必要的共享信息。"
        ]
      },
      {
        "type": "p",
        "text": "那么，产品经理怎么判断一轮上下文优化到底有没有起效？千万不要把“窗口变短了、token 变少了”直接等同于优化成功。"
      },
      {
        "type": "p",
        "text": "靠谱的做法是准备一组有代表性的典型任务，比如十篇不同题材、带多轮修改要求的写作测试，在改动前后跑同一组样例，同时盯住四个指标：最终任务完成质量、关键约束与信息的遗漏率、整体耗时，以及 token 消耗量。只有质量稳住或提升，同时遗漏没有变多，压缩和隔离才算真正做对了。"
      },
      {
        "type": "h",
        "text": "写在最后：先诊断问题，再决定要不要上重型工程"
      },
      {
        "type": "p",
        "text": "回到开头的问题，提示词工程并没有过时，把指令写清楚依然是做好 AI 产品的起点。"
      },
      {
        "type": "p",
        "text": "对产品经理来说，真正实用的判断方式不是追着新名词跑，而是在任务跑偏时先做一次定位：是要求本身没说清（先改 PE），是缺了外部材料或版本打架（查 RAG 与资料筛选），是专用规范和工具没按需加载（考虑封装 Agent Skill），还是多轮流转中丢失了状态与约束（补 CE 的记录、压缩或隔离）。"
      },
      {
        "type": "p",
        "text": "简单任务把指令和材料给干净就够了，不必为了追求架构漂亮而过度设计。只有当真实业务里的信息量、工具数量和对话轮次撑破了简单做法的上限，上下文工程才会成为决定产品稳不稳定的分水岭。"
      },
      {
        "type": "h",
        "text": "延伸阅读"
      },
      {
        "type": "lead",
        "text": "Anthropic 官方工程博客"
      },
      {
        "type": "p",
        "text": "《Effective context engineering for AI agents》"
      },
      {
        "type": "p",
        "text": "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents"
      },
      {
        "type": "lead",
        "text": "Anthropic 官方工程博客"
      },
      {
        "type": "p",
        "text": "《Equipping agents for the real world with Agent Skills》"
      },
      {
        "type": "p",
        "text": "https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills"
      },
      {
        "type": "lead",
        "text": "LangChain 官方博客"
      },
      {
        "type": "p",
        "text": "《Context Engineering for Agents》"
      },
      {
        "type": "p",
        "text": "https://www.langchain.com/blog/context-engineering-for-agents"
      },
      {
        "type": "lead",
        "text": "OpenAI API 官方文档"
      },
      {
        "type": "p",
        "text": "《Prompt engineering》"
      },
      {
        "type": "p",
        "text": "https://developers.openai.com/api/docs/guides/prompt-engineering"
      }
    ]
  },
  {
    "date": "2026.11.30",
    "tag": "个人语料库",
    "title": "连续改了 5 小时 AI 语料库，我差点放弃：多模型时代，它到底该怎么搭？",
    "summary": "我连改了 5 小时个人 AI 语料库，差点放弃。后来不再让每个 AI 按天写日报，只在偏好或状态变了的时候更新。",
    "url": "https://mp.weixin.qq.com/s/FtZLyTLs0xcUHsO5-wuPHQ",
    "account": "不按说明书",
    "blocks": [
      {
        "type": "p",
        "text": "最近网上到处都在聊“搭建个人 AI 语料库”有多重要，刷着刷着觉得很有道理：现在模型更新换代太快，人永远无法预测，也跟不上。我当下就动手试了一把，结果连改了 5 小时，干脆写篇实战复盘。"
      },
      {
        "type": "p",
        "text": "说白了，这里聊的不是拿去训练模型的语料，也不是什么复杂的知识库或永久记忆，就是一份我自己维护、换新 AI 时直接塞给新会话读的个人档案——图的是少做几遍自我介绍，帮它快点进入状态，也就是常说的“冷启动”。"
      },
      {
        "type": "p",
        "text": "想法挺顺，真正搭起来才发现，最难的不是建文件夹，而是进入多 AI 分工之后，原先那套“按天自动写日志”的办法突然失灵了。"
      },
      {
        "type": "h",
        "text": "先踩第一个坑：把上下文档案写成了精简笔记"
      },
      {
        "type": "p",
        "text": "一开始我把这件事想得很自动化。平时我用 Obsidian 记东西，也有一个每天深度使用的本地执行 Bot，干脆给它定了条规矩：我一般晚上 12 点睡觉，就让它凌晨 2 点把这一天的深度聊天和学习过程自动沉淀成日志，丢进专门的文件夹里。当时也没想搞得太细，心想每天聊了什么就让它记什么。"
      },
      {
        "type": "p",
        "text": "头几天我没怎么点开看。过了几天好奇翻了一遍，第一反应就是：怎么这么长呀？"
      },
      {
        "type": "p",
        "text": "细看内容，我更火大。它洋洋洒洒写了一大堆，结果本质上还是“另一份精简版的学习笔记”——全是我那天学到的知识点。"
      },
      {
        "type": "p",
        "text": "后来翻了不少讨论才反应过来：大家说的个人 AI 语料库，根本不该堆知识点，而是该记录你怎么跟 AI 协同、习惯怎么提问，以及磨合出来的配合默契。"
      },
      {
        "type": "p",
        "text": "我当时第一反应是：“AI 语料库不是给人看的，而是给其他 AI 或机器看的。”后来冷静下来再想，这句话其实说得不够准。这份档案主要服务于跨模型复用，结构上确实要方便 AI 读取，但它离不开人——得由人来筛选、维护和纠错，真要是完全不给人看，最后只会越积越乱。"
      },
      {
        "type": "p",
        "text": "如果拿日常事物类比，普通笔记库像给自己复习的教材，这份上下文档案更像给新同事交接的岗位说明书。从实际情况看，主流大模型本身不缺公开知识点，缺的是训练数据之外的东西：你的私有背景、判断标准和协作习惯。"
      },
      {
        "type": "h",
        "text": "连改 5 小时后，多 AI 分工让“按天写日志”彻底失灵"
      },
      {
        "type": "p",
        "text": "方向想明白了，我以为接下来就是调教工具的事，结果真正的消耗才刚开始。"
      },
      {
        "type": "p",
        "text": "为了把本地执行 Bot 调到顺手，我又拉来另一个 AI 一起商量怎么改提示词、怎么定日志格式。本来调着调着，我自己觉得已经够用了、挺完美了，结果新聊的 AI 又建议加字段、加模块，结构越改越复杂。规则一变，前面几天的日志全不合规矩，我只能回头一篇篇改，还要自己肉眼盯一遍，确认这份东西到底能不能拿去给下一个新 AI 做冷启动。"
      },
      {
        "type": "p",
        "text": "等我反应过来，已经连续盯着电脑干了 5 个小时，中间没怎么停歇，连饭都是边弄边吃，整个人又累又烦躁。"
      },
      {
        "type": "p",
        "text": "真正让我彻底卡壳的，是多 AI 分工带来的失灵。现在的大模型早就不是一家独大，而是百花齐放，大家各有优势：写作、创意发散和音视频多模态，我越来越习惯直接交给 Gemini；写代码这类活，Codex 更顺手；本地执行 Bot 则更偏向操纵电脑、跑本地任务。"
      },
      {
        "type": "p",
        "text": "以前什么都跟一个主力 AI 聊，让它凌晨 2 点自动总结日志还说得通。可现在我把写作的重任全交给了 Gemini，三个很现实的矛盾立刻冒了出来："
      },
      {
        "type": "p",
        "text": "第一，日志归属和杂活问题。如果我今天一整天都在深度用 Gemini，跟本地执行 Bot 没怎么聊，只是让它顺手帮我截个图、抓取几个电脑文件，这些杂活也要写进日志吗？不记，本地 Bot 这天的日志就是空的；记了，全是没有复用价值的流水账。"
      },
      {
        "type": "p",
        "text": "第二，多份总结和 Token 重复消耗。反过来，如果我每天都在深度用 Gemini，难道也要让 Gemini 每天再总结一份日志？如果每个主力工具都要每天交一份日报，我的 Token 消费是不是在重复做无用功？"
      },
      {
        "type": "p",
        "text": "第三，跨模型合并的维护成本。就算每个 AI 都勤勤恳恳交了日报，最后把好几个 AI 的日志去重、合并、核对的麻烦，不又全砸回我自己头上了吗？"
      },
      {
        "type": "p",
        "text": "折腾到最后，我脑子里冒出一个很真实的念头：搭到最后感觉没什么用了，太繁琐。不知道是该多一点、少一点，还是精简一点，或者到底要不要让 AI 去读？"
      },
      {
        "type": "h",
        "text": "为什么“按天全量记”会反噬？"
      },
      {
        "type": "p",
        "text": "冷静下来翻了一圈一线工程团队的公开资料，我才意识到，前面那 5 小时的烦躁和后面多 AI 分工的卡壳，其实都指向同一个问题：按天、全量记流水账，本身就和上下文管理的高效做法拧着来。"
      },
      {
        "type": "p",
        "text": "先说“是不是该多一点”。Anthropic 在工程博客 Effective context engineering for AI agents 里提过一个很现实的现象叫 context rot（上下文衰减）：塞进窗口的文字越多，模型精准捞出关键信息的表现往往会慢慢往下掉。这倒不是说字数一长模型就立刻罢工，只是 Transformer 底层需要把上下文里的内容两两对照着算注意力，话一多，重点就容易被稀释——就像工作台上堆满过期的草稿纸，干活的人也容易看花眼。所以给新会话做冷启动，把一堆日常杂活全塞进去，真不是“喂得越多越保险”。"
      },
      {
        "type": "p",
        "text": "再说“杂活记不记”和 Token 账。Anthropic 在另一篇研究文章 The components of agent memory 里展示过一个很有说明性的例子——这是他们对比不同模型各自一次玩《宝可梦》运行时的记录（并不是证明“记得越多必然越差”的严格实验）：把每场战斗、每个道具都细细记下来的 Sonnet 3.7，一共建了 413 个记忆文件，后期花了不少回合在翻查、增删过时记录上，只拿到 1 个徽章；而只维护了 9 个策略文件和 1 个总控面板文件的 Fable 5，拿到了 4 个徽章。"
      },
      {
        "type": "img",
        "src": "media/notes/a5-1.png",
        "caption": "图源：Anthropic《The components of agent memory》"
      },
      {
        "type": "p",
        "text": "同一篇文章里还点出一个很现实的工程权衡：持续消耗算力去检查、整理所有历史记忆并不总是划算，更实际的做法是聚焦在容易变化、且未来可能被反复用到的信息上。对照我遇到的多 AI 矛盾，答案一下就通了：让本地执行 Bot 截个图、抓个文件，属于一次性操作，既不会改变我的长期偏好，也没有跨会话复用价值；硬写进日志，总结时烧一遍 Token，喂给新会话时再烧一遍 Token，还要花我自己的精力去合并。"
      },
      {
        "type": "p",
        "text": "顺手看一眼一线产品的做法也能互相印证。像 ChatGPT Memory 这类平台自带记忆，省心但绑定在单一平台里，多模型切换时不好带走；而 Claude Code 的记忆机制 则是用 CLAUDE.md、AGENTS.md 这类纯文本文件放持久化规则，自动记忆在每次新会话启动时，也只预加载 MEMORY.md 的前 200 行或 25 KB 当索引，不会把全部历史记录一股脑塞进去。"
      },
      {
        "type": "img",
        "src": "media/notes/a5-2.png",
        "caption": "图源：Claude Code 官方文档《How Claude remembers your project》"
      },
      {
        "type": "h",
        "text": "多 AI 时代，我的极简改法"
      },
      {
        "type": "p",
        "text": "把这几件事理顺之后，我对自己前面留下的疑问有了能落地的改法，核心就一句话：放弃“每个 AI 每天交日报”，改成一份独立于具体模型的极简上下文档案。"
      },
      {
        "type": "p",
        "text": "具体守住三条底线就够了："
      },
      {
        "type": "p",
        "text": "第一，按“变化”记，不按“流水账”记。定时任务几点跑其实无所谓（我现在依然留着凌晨 2 点自动跑的节奏），关键是它到底在记什么。如果今天只是用本地执行 Bot 截了图、抓了文件，或者跟模型做了一次性问答，没有产生新的长期偏好或项目状态变化，就直接跳过留空，不硬凑内容，也省下无用的 Token 消耗。"
      },
      {
        "type": "p",
        "text": "第二，档案不绑死在单一 AI 上，只收跨模型的“增量结论”。既然 Gemini、Codex 和本地执行 Bot 各司其职，这份纯文本档案就应该只属于我自己。不管今天在哪个模型里磨出了以后还会复用的共识，对话结束时顺手让它吐出两三条结论，我人工看一眼确认无误，贴进对应模块就行，彻底省掉多份日报合并的麻烦。"
      },
      {
        "type": "p",
        "text": "第三，冷启动只喂“薄档案”，原始日志平时不给 AI 读。新开会话时，只附带最薄的“长期背景与偏好”和“当前项目状态”；如果顺手留了原始日志，也只当成自己的备查草稿，有空时挑真正管用的提炼进去，不每次整包扔给模型。"
      },
      {
        "type": "p",
        "text": "为了更直观，按我现在梳理的思路，这三层内容可以这样区分："
      },
      {
        "type": "quote",
        "blocks": [
          {
            "type": "lead",
            "text": "1. 长期背景与偏好（稳定、极薄，新会话直接喂）"
          },
          {
            "type": "ul",
            "items": [
              "常用工具分工：写作与多模态用 Gemini，写代码用 Codex，本地文件与执行用本地执行 Bot，档案存在 Obsidian",
              "档案原则：只记跨会话可复用的协作默契，不堆公开知识点"
            ]
          },
          {
            "type": "lead",
            "text": "2. 当前项目状态（随进度更新，新会话按需喂）"
          },
          {
            "type": "ul",
            "items": [
              "正在推进：搭建个人 AI 语料库，理顺多 AI 分工后的记录方式"
            ]
          },
          {
            "type": "lead",
            "text": "3. 原始日志（备查草稿，平时不喂给 AI）"
          },
          {
            "type": "ul",
            "items": [
              "本地执行 Bot 帮忙截图、抓文件 → 属一次性杂活，不提炼进长期档案",
              "改规则时发现多 AI 各自写日报太繁琐 → 提炼出“按变化记、不硬凑流水账”，补进上方规则"
            ]
          }
        ]
      },
      {
        "type": "p",
        "text": "顺手把平时最容易混在一起的三种东西放进一张表里，方便对照："
      },
      {
        "type": "table",
        "rows": [
          [
            "维度",
            "普通个人笔记库",
            "全量 AI 自动流水账",
            "极简个人 AI 语料库"
          ],
          [
            "主要用途",
            "给自己以后翻阅",
            "表面给 AI，实则人机都不好维护",
            "人来维护，供不同 AI 新会话快速了解我"
          ],
          [
            "记什么",
            "公开知识点、摘录、灵感",
            "每天全量对话、截图抓文件等杂活",
            "长期背景、协作偏好、当前项目状态"
          ],
          [
            "更新节奏",
            "随手收藏或整理",
            "每天定时强制生成，极易膨胀",
            "仅在偏好或状态发生变化时增量更新"
          ],
          [
            "喂给 AI 的方式",
            "按需挑单篇资料上传",
            "整包塞进去，容易稀释重点且费 Token",
            "开新会话时直接附带最薄的核心文件"
          ]
        ]
      },
      {
        "type": "p",
        "text": "折腾完这一圈，我依然觉得个人 AI 语料库值得搭——在模型更新快到跟不上的时候，它确实能帮新会话省下不少重复磨合的力气。但它终究是个省力的工具，不是给自己加的新 KPI。如果维护它花掉的 5 个小时、合并多份日志的麻烦和反复烧掉的 Token，已经超过了它帮新会话省下的时间，那就别再往里加规则了，先砍瘦再说。"
      },
      {
        "type": "h",
        "text": "延伸阅读"
      },
      {
        "type": "ul",
        "items": [
          "Anthropic 工程博客：《Effective context engineering for AI agents》（https://www.anthropic.com/research/effective-context-engineering-for-ai-agents）",
          "Anthropic 研究博客：《The components of agent memory》（https://www.anthropic.com/research/components-of-agent-memory）",
          "Claude Code 官方文档：《How Claude remembers your project》（https://code.claude.com/docs/en/memory）",
          "OpenAI 官方帮助文档：《Memory in ChatGPT》（https://help.openai.com/en/articles/8590148-memory-in-chatgpt）"
        ]
      }
    ]
  }
];
/* Page 2 (#products): staggered scroll reveal, pointer-tracking spotlight, real UI lightbox */
(() => {
  const section = document.getElementById("products");
  if (!section) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const items = [section.querySelector(".products-head"), ...section.querySelectorAll(".product-card")].filter(Boolean);

  // A. Staggered scroll reveal. Hidden state only applies once JS adds .p2-reveal,
  // so without JS (or with reduced motion) everything stays visible.
  if (!reduce.matches && "IntersectionObserver" in window) {
    items.forEach((el, i) => el.style.setProperty("--p2-delay", Math.min(i, 5) * 70 + "ms"));
    section.classList.add("p2-reveal");
    const reveal = (el) => el.classList.add("is-in");
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      // already on screen or scrolled past on load: show immediately
      if (r.top < innerHeight * 0.94) reveal(el);
      else io.observe(el);
    });
    reduce.addEventListener("change", () => {
      if (reduce.matches) { items.forEach(reveal); io.disconnect(); }
    });
  }

  // B. Pointer-tracking hairline spotlight
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  section.querySelectorAll(".product-card").forEach((card) => {
    let frame = 0, px = 0, py = 0;
    card.addEventListener("pointermove", (e) => {
      if (!fine.matches || e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        card.style.setProperty("--mx", px.toFixed(1) + "px");
        card.style.setProperty("--my", py.toFixed(1) + "px");
      });
    }, { passive: true });
    card.addEventListener("pointerleave", () => {
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
    });
  });

  // C. Flagship real UI lightbox
  const lb = document.getElementById("product-lightbox");
  if (!lb || typeof lb.showModal !== "function") return;
  const lbImg = lb.querySelector("#product-lightbox-img");
  const lbTitle = lb.querySelector("#product-lightbox-title");
  const lbDemo = lb.querySelector("#product-lightbox-demo");
  let opener = null;
  section.querySelectorAll(".product-preview-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      opener = btn;
      const title = btn.dataset.title || "";
      lbImg.src = btn.dataset.preview;
      lbImg.alt = title + " 真实界面";
      lbTitle.textContent = title;
      lbDemo.href = btn.dataset.demo || "#";
      lb.showModal();
    });
  });
  lb.querySelector("#product-lightbox-close").addEventListener("click", () => lb.close());
  lb.addEventListener("click", (e) => {
    // backdrop click: the dialog box itself only contains the bar and the stage
    if (e.target === lb) lb.close();
  });
  lb.addEventListener("close", () => { opener?.focus({ preventScroll: true }); });
})();

/* Page 1 -> Page 2 curtain transition: scroll progress -> --hero-exit (0..1) */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let ticking = false;
  const update = () => {
    ticking = false;
    if (reduce.matches) { root.style.setProperty("--hero-exit", "0"); return; }
    const span = Math.max(1, innerHeight * 0.92);
    const p = Math.max(0, Math.min(1, scrollY / span));
    root.style.setProperty("--hero-exit", p.toFixed(4));
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  reduce.addEventListener("change", request);
  update();
})();

/* Page 4 (#notes): WeChat articles, in-page reader */
(() => {
  const entries = document.getElementById("entries");
  const reader = document.getElementById("note-reader");
  if (!entries || !reader) return;
  const prose = reader.querySelector("#note-reader-prose");
  const titleEl = reader.querySelector("#note-reader-title");
  const metaEl = reader.querySelector("#note-reader-meta");
  const countEl = reader.querySelector("#note-reader-count");
  const sourceTop = reader.querySelector("#note-reader-source");
  const sourceFoot = reader.querySelector("#note-reader-source-foot");
  const pad = (n) => String(n).padStart(2, "0");
  let current = 0;
  let opener = null;

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  function renderBlocks(blocks, parent) {
    for (const block of blocks || []) {
      if (block.type === "h") {
        parent.append(el("h3", "note-h", block.text));
      } else if (block.type === "lead") {
        parent.append(el("p", "note-lead", block.text));
      } else if (block.type === "p") {
        parent.append(el("p", "", block.text));
      } else if (block.type === "ul") {
        const ul = el("ul", "note-ul");
        for (const item of block.items) ul.append(el("li", "", item));
        parent.append(ul);
      } else if (block.type === "quote") {
        const quote = el("blockquote", "note-quote");
        renderBlocks(block.blocks, quote);
        parent.append(quote);
      } else if (block.type === "table") {
        const wrap = el("div", "note-table-wrap");
        const table = el("table", "note-table");
        block.rows.forEach((row, ri) => {
          const tr = document.createElement("tr");
          row.forEach((cell) => tr.append(el(ri === 0 ? "th" : "td", "", cell)));
          table.append(tr);
        });
        wrap.append(table);
        parent.append(wrap);
      } else if (block.type === "img" && block.src) {
        const fig = el("figure", "note-figure");
        const img = document.createElement("img");
        img.src = block.src;
        img.alt = block.caption || "";
        img.loading = "lazy";
        fig.append(img);
        if (block.caption) fig.append(el("figcaption", "", block.caption));
        parent.append(fig);
      }
    }
  }

  function renderReader(i) {
    current = (i + notes.length) % notes.length;
    const note = notes[current];
    countEl.textContent = "Product Notes　" + pad(current + 1) + " / " + pad(notes.length);
    metaEl.textContent = note.account + "　·　" + note.date + "　·　" + note.tag;
    titleEl.textContent = note.title;
    sourceTop.href = note.url;
    sourceFoot.href = note.url;
    prose.replaceChildren();
    renderBlocks(note.blocks, prose);
    reader.scrollTop = 0;
  }

  function openReader(i, source) {
    opener = source;
    renderReader(i);
    if (typeof reader.showModal === "function") reader.showModal();
    else reader.setAttribute("open", "");
  }

  notes.forEach((note, i) => {
    const row = el("article", "note-row");
    const open = el("button", "note-open");
    open.type = "button";
    open.setAttribute("aria-haspopup", "dialog");

    const meta = el("span", "note-meta");
    meta.append(el("small", "note-index", pad(i + 1)));
    const time = el("time", "note-date", note.date);
    time.dateTime = note.date.replaceAll(".", "-");
    meta.append(time);

    const main = el("span", "note-main");
    main.append(el("span", "note-tag", note.tag));
    main.append(el("span", "note-title", note.title));
    main.append(el("span", "note-sum", note.summary));
    open.append(meta, main);
    open.addEventListener("click", () => openReader(i, open));

    const link = el("a", "note-src", "公众号原文 ↗");
    link.href = note.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.addEventListener("click", (e) => e.stopPropagation());
    row.append(open, link);
    entries.append(row);
  });

  reader.querySelector("#note-reader-close").addEventListener("click", () => reader.close());
  reader.querySelector("#note-reader-prev").addEventListener("click", () => renderReader(current - 1));
  reader.querySelector("#note-reader-next").addEventListener("click", () => renderReader(current + 1));
  reader.addEventListener("click", (e) => { if (e.target === reader) reader.close(); });
  reader.addEventListener("close", () => { opener?.focus({ preventScroll: true }); });
  reader.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") renderReader(current + 1);
    if (e.key === "ArrowLeft") renderReader(current - 1);
  });
})();

/* Page 2 -> Page 3 curtain: progress from #notes entering the viewport -> --notes-enter */
(() => {
  const root = document.documentElement;
  const notes = document.getElementById("notes");
  if (!notes) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let ticking = false;
  const update = () => {
    ticking = false;
    if (reduce.matches) { root.style.setProperty("--notes-enter", "0"); return; }
    const top = notes.getBoundingClientRect().top;
    const span = Math.max(1, innerHeight * 0.92);
    const p = Math.max(0, Math.min(1, 1 - top / span));
    root.style.setProperty("--notes-enter", p.toFixed(4));
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  reduce.addEventListener("change", request);
  update();
})();

/* Page 4 (#notes): staggered reveal, pointer spotlight, reader progress */
(() => {
  const section = document.getElementById("notes");
  const entries = document.getElementById("entries");
  const reader = document.getElementById("note-reader");
  if (!section || !entries) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const items = [section.querySelector("#notes-title"), ...entries.querySelectorAll(".note-row")].filter(Boolean);
  items.forEach((el, i) => el.style.setProperty("--n4-delay", Math.min(i, 6) * 80 + "ms"));
  if (!reduce.matches && "IntersectionObserver" in window) {
    section.classList.add("n4-reveal");
    const io = new IntersectionObserver((observed) => {
      for (const entry of observed) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    }, { threshold: 0.16, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el) => io.observe(el));
  }

  const fine = matchMedia("(hover:hover) and (pointer:fine)");
  entries.querySelectorAll(".note-row").forEach((row) => {
    row.addEventListener("pointerenter", (e) => {
      if (!fine.matches || e.pointerType === "touch") return;
      entries.classList.add("is-focusing");
      entries.querySelectorAll(".note-row").forEach((r) => r.classList.toggle("is-hot", r === row));
    });
    row.addEventListener("pointermove", (e) => {
      if (!fine.matches || e.pointerType === "touch") return;
      const box = row.getBoundingClientRect();
      row.style.setProperty("--mx", (e.clientX - box.left).toFixed(1) + "px");
      row.style.setProperty("--my", (e.clientY - box.top).toFixed(1) + "px");
    });
  });
  entries.addEventListener("pointerleave", () => {
    entries.classList.remove("is-focusing");
    entries.querySelectorAll(".note-row").forEach((r) => r.classList.remove("is-hot"));
  });

  if (!reader) return;
  const bar = document.createElement("div");
  bar.className = "note-read-progress";
  bar.setAttribute("aria-hidden", "true");
  bar.append(document.createElement("span"));
  reader.prepend(bar);
  const syncProgress = () => {
    const max = reader.scrollHeight - reader.clientHeight;
    const p = max <= 0 ? 0 : Math.max(0, Math.min(1, reader.scrollTop / max));
    reader.style.setProperty("--read-progress", p.toFixed(4));
  };
  reader.addEventListener("scroll", syncProgress, { passive: true });
  const swap = () => {
    if (reduce.matches) return;
    ["#note-reader-prose", "#note-reader-title", "#note-reader-meta"].forEach((sel) => {
      const node = reader.querySelector(sel);
      if (!node) return;
      node.classList.remove("is-swap");
      void node.offsetWidth;
      node.classList.add("is-swap");
    });
  };
  reader.querySelector("#note-reader-prev")?.addEventListener("click", swap);
  reader.querySelector("#note-reader-next")?.addEventListener("click", swap);
  reader.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") swap();
  });
  const openObserver = new MutationObserver(() => {
    if (reader.open) requestAnimationFrame(syncProgress);
  });
  openObserver.observe(reader, { attributes: true, attributeFilter: ["open"] });
})();

/* 首页深空星场：三层微星 + 鼠标 3D 视差 + 引力微扰 + 低频细流星（不连线） */
(() => {
  const canvas = document.getElementById("space-field");
  const home = document.getElementById("home");
  if (!canvas || !home) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const pauseBtn = document.getElementById("pause");

  // depth: 视差幅度(px)；pull: 引力位移上限(px)
  const LAYERS = [
    { depth: 5,  pull: 4,  rMin: 0.45, rMax: 0.85, aMin: 0.34, aMax: 0.62, drift: 1.6 },
    { depth: 13, pull: 8,  rMin: 0.75, rMax: 1.25, aMin: 0.52, aMax: 0.82, drift: 3.0 },
    { depth: 26, pull: 13, rMin: 1.05, rMax: 1.75, aMin: 0.68, aMax: 0.96, drift: 4.6 },
  ];
  const COLORS = [
    { rgb: "238,243,255", w: 0.62 }, // 冷白
    { rgb: "122,162,247", w: 0.28 }, // 淡深蓝
    { rgb: "229,180,135", w: 0.10 }, // 少量暖金
  ];
  const pickColor = () => {
    let t = Math.random();
    for (const c of COLORS) { if ((t -= c.w) <= 0) return c.rgb; }
    return COLORS[0].rgb;
  };

  let W = 0, H = 0, dpr = 1;
  let stars = [];
  let meteors = [];
  let nextMeteor = 0;
  let raf = 0, last = 0, time = 0;
  let visible = true;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, active: false, inside: false, cx: -9999, cy: -9999, tcx: -9999, tcy: -9999, strength: 0, tstrength: 0 };

  function build() {
    const small = W < 700;
    const area = W * H;
    const counts = small
      ? [Math.round(area / 6200), Math.round(area / 14000), Math.round(area / 36000)]
      : [Math.round(area / 5600), Math.round(area / 12500), Math.round(area / 32000)];
    stars = [];
    LAYERS.forEach((L, li) => {
      for (let i = 0; i < counts[li]; i++) {
        stars.push({
          li,
          x: Math.random() * W,
          y: Math.random() * H,
          r: L.rMin + Math.random() * (L.rMax - L.rMin),
          a: L.aMin + Math.random() * (L.aMax - L.aMin),
          rgb: pickColor(),
          tw: Math.random() * Math.PI * 2,
          tws: 0.25 + Math.random() * 0.55,
          ox: 0, oy: 0, glow: 0,
        });
      }
    });
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const nw = Math.max(1, Math.round(canvas.clientWidth || rect.width));
    const nh = Math.max(1, Math.round(canvas.clientHeight || rect.height));
    if (nw === W && nh === H) return;
    W = nw; H = nh;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    build();
    if (reduce.matches) drawStatic();
  }

  function paintBackdrop() {
    ctx.fillStyle = "#0b0b0b";
    ctx.fillRect(0, 0, W, H);
    // 极低透明度的深邃宇宙蓝微光，打破边缘纯黑
    let g = ctx.createRadialGradient(W * 0.12, H * 0.78, 0, W * 0.12, H * 0.78, Math.max(W, H) * 0.55);
    g.addColorStop(0, "rgba(19,34,64,.62)");
    g.addColorStop(0.55, "rgba(11,21,40,.28)");
    g.addColorStop(1, "rgba(11,21,40,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(W * 0.9, H * 0.62, 0, W * 0.9, H * 0.62, Math.max(W, H) * 0.48);
    g.addColorStop(0, "rgba(19,34,64,.52)");
    g.addColorStop(0.6, "rgba(11,21,40,.22)");
    g.addColorStop(1, "rgba(11,21,40,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function drawStatic() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintBackdrop();
    for (const s of stars) {
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + s.rgb + "," + s.a.toFixed(3) + ")";
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function spawnMeteor() {
    const fromLeft = Math.random() < 0.5;
    const gold = Math.random() < 0.3;
    // 从上方或侧上方出发，斜向下划过
    const x = fromLeft ? Math.random() * W * 0.45 : W * (0.55 + Math.random() * 0.45);
    const y = Math.random() * H * 0.35;
    const ang = (fromLeft ? 1 : -1) * (Math.PI * (0.12 + Math.random() * 0.12));
    const dir = fromLeft ? 1 : -1;
    const speed = 520 + Math.random() * 260;
    meteors.push({
      x, y,
      vx: Math.cos(ang) * speed * dir,
      vy: Math.abs(Math.sin(ang)) * speed + 120,
      len: 130 + Math.random() * 90,
      life: 0,
      dur: 0.9 + Math.random() * 0.4,
      rgb: gold ? "229,180,135" : "238,243,255",
    });
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    time += dt;

    // 平滑跟随
    mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt / 0.18));
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt / 0.18));
    mouse.cx += (mouse.tcx - mouse.cx) * (1 - Math.exp(-dt / 0.12));
    mouse.cy += (mouse.tcy - mouse.cy) * (1 - Math.exp(-dt / 0.12));
    mouse.strength += (mouse.tstrength - mouse.strength) * (1 - Math.exp(-dt / 0.35));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintBackdrop();

    const radius = Math.min(190, Math.max(120, W * 0.12));
    const paused = pauseBtn && pauseBtn.getAttribute("aria-pressed") === "true";
    const driftScale = paused ? 0 : 1;

    for (const s of stars) {
      const L = LAYERS[s.li];
      const px = -mouse.x * L.depth;
      const py = -mouse.y * L.depth;
      const dx = Math.sin(time * 0.05 * L.drift * 0.3 + s.tw) * L.drift * driftScale;
      const dy = Math.cos(time * 0.037 * L.drift * 0.3 + s.tw * 1.7) * L.drift * 0.6 * driftScale;
      // 缓慢整体漂移
      const bx = s.x + dx + time * 0.9 * (s.li + 1) * 0.35 * driftScale;
      const by = s.y + dy;
      let sx = ((bx % W) + W) % W + px;
      let sy = ((by % H) + H) % H + py;

      // 引力微扰：向光标轻微偏移 + 温和提亮
      let tx = 0, ty = 0, tg = 0;
      if (mouse.strength > 0.001) {
        const ddx = mouse.cx - sx, ddy = mouse.cy - sy;
        const dist = Math.hypot(ddx, ddy);
        if (dist < radius && dist > 0.01) {
          const f = 1 - dist / radius;
          const ease = f * f * (3 - 2 * f);
          const pull = Math.min(L.pull, dist * 0.35) * ease * mouse.strength;
          tx = (ddx / dist) * pull;
          ty = (ddy / dist) * pull;
          tg = ease * mouse.strength;
        }
      }
      const k = 1 - Math.exp(-dt / 0.22);
      s.ox += (tx - s.ox) * k;
      s.oy += (ty - s.oy) * k;
      s.glow += (tg - s.glow) * k;
      sx += s.ox; sy += s.oy;

      const twinkle = paused ? 1 : 0.86 + 0.14 * Math.sin(time * s.tws + s.tw);
      const alpha = Math.min(1, s.a * twinkle + s.glow * 0.42);
      const r = s.r * (1 + s.glow * 0.35);
      if (s.glow > 0.05 || s.li === 2) {
        ctx.beginPath();
        ctx.fillStyle = "rgba(" + s.rgb + "," + (alpha * (0.08 + s.glow * 0.12)).toFixed(3) + ")";
        ctx.arc(sx, sy, r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + s.rgb + "," + alpha.toFixed(3) + ")";
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 流星
    if (!paused) {
      if (!nextMeteor) nextMeteor = time + 1.6 + Math.random() * 2;
      if (time >= nextMeteor) {
        spawnMeteor();
        nextMeteor = time + 4.5 + Math.random() * 4.5;
      }
    }
    meteors = meteors.filter((m) => m.life < m.dur);
    for (const m of meteors) {
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const t = m.life / m.dur;
      const fade = Math.sin(Math.PI * Math.min(1, t));
      const sp = Math.hypot(m.vx, m.vy);
      const hx = m.x, hy = m.y;
      const txp = m.x - (m.vx / sp) * m.len, typ = m.y - (m.vy / sp) * m.len;
      const grad = ctx.createLinearGradient(hx, hy, txp, typ);
      grad.addColorStop(0, "rgba(" + m.rgb + "," + (0.95 * fade).toFixed(3) + ")");
      grad.addColorStop(1, "rgba(" + m.rgb + ",0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(txp, typ);
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + m.rgb + "," + (0.9 * fade).toFixed(3) + ")";
      ctx.arc(hx, hy, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    schedule();
  }

  function schedule() {
    if (raf || reduce.matches || !visible || document.hidden) return;
    raf = requestAnimationFrame(frame);
  }

  function onPointer(e) {
    if (!finePointer.matches || reduce.matches) return;
    const rect = home.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height && e.clientY >= 0 && e.clientY <= innerHeight;
    mouse.tx = Math.max(-1, Math.min(1, (e.clientX / innerWidth) * 2 - 1));
    mouse.ty = Math.max(-1, Math.min(1, (e.clientY / innerHeight) * 2 - 1));
    if (inside) {
      if (mouse.tstrength === 0) { mouse.cx = x; mouse.cy = y; }
      mouse.tcx = x; mouse.tcy = y;
      mouse.tstrength = 1;
    } else {
      mouse.tstrength = 0;
    }
  }
  addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.tstrength = 0; mouse.tx = 0; mouse.ty = 0; });

  function applyMode() {
    if (reduce.matches) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      meteors = [];
      drawStatic();
    } else {
      last = 0;
      schedule();
    }
  }
  reduce.addEventListener("change", applyMode);
  document.addEventListener("visibilitychange", () => { last = 0; schedule(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = 0; schedule(); } }, { threshold: 0 }).observe(home);
  new ResizeObserver(resize).observe(canvas);
  resize();
  applyMode();
})();

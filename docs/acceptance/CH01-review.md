# IDE Hub — CH01 独立代码审查报告

审查日期：2026-12-10
权威基线：用户已批准的设计 v0.2、AGENTS.md、docs/plans/CH01.md；当前实际工作目录 D:/WorkSpace_myself/utools-ide-hub。
审查性质：独立静态代码/架构/安全/许可审查及本地工程自检，不修复，不实施 CH02。
最终结论：**CH01 工程复核 FAIL；宿主实测 NOT RUN；暂不建议进入 CH02。** 四项工程命令及重复构建均通过；FAIL 来自两个已实现工程边界的 P1 问题，而非未获授权的宿主实测或项目 MIT 未签发。

## 1. 审查范围与基线

- Remote Desktop Commander 实际连接在线设备 lbq，并读取本目录实际文件。当前无 .git（Test-Path False，根目录 Force 枚举一致），因此无可供比较的 Git SHA，不进行 Git 操作。
- 独立读取 Superpowers requesting-code-review、verification-before-completion；本会话自身即独立 reviewer，当前工具没有可派发的独立 subagent，未声称另有代理复审。按用户指定范围进行直接审查、重新运行工程命令，不能用实施报告代替独立证据。
- AGENTS 与用户本轮指令优先。README/ROADMAP/ADR 的“待复核”“待执行”等设计快照文字不改变用户已明确批准 v0.2 的事实。未追溯修改设计文档。
- 初始目录仅含设计文档、此前 npm ci 成功等历史事实仅可由 CH01-result.md 提供；本轮没有重演初始状态或重装依赖。
- 分级：P0 严重阻断；P1 重要工程/安全边界偏差；P2 健壮性；P3 非阻断优化。缺证据与确认缺陷区分；不将未来章节功能缺席视为当前缺陷。

## 2. 实际文件检查范围

| 文件/目录 | 核查内容 |
|---|---|
| AGENTS.md、README.md、docs/DECISIONS.md、docs/ROADMAP.md | 全文阅读，权威顺序、阶段、独立开发限制 |
| docs/PRODUCT.md、docs/ARCHITECTURE.md、docs/SECURITY-LICENSE.md、docs/REFERENCES.md | 全文阅读，模型/ports、宿主假设、权限与发布门禁 |
| docs/plans/CH01.md、docs/acceptance/CHECKLIST.md、DESIGN-REVIEW.md、CH01-result.md | 全文阅读，9 项任务、历史设计修订、实施证据 |
| package.json、package-lock.json（557 行）、tsconfig.json、.npmrc、.gitignore、plugin.json | 完整内容；锁文件与已安装包元数据交叉验证 |
| scripts/lint.mjs、build.mjs、check-dist.mjs | 完整内容，逐项审查 AST、构建、白名单及校验条件 |
| src/domain/models.ts、src/application/ports.ts | 全部类型与 ports |
| src/host/utools/contracts.ts、preload.ts | 完整代码，固定标记、路径边界、权限 |
| src/ui/index.ts、index.html、ui.css | 完整代码，生命周期、DOM、CSP |
| src/providers/jetbrains/README.md、src/platform/windows/README.md、src/infrastructure/README.md | 完整内容，均为占位 |
| assets/README.md、assets/logo.png、THIRD_PARTY_NOTICES.md | 来源声明、PNG 签名/尺寸/哈希及通知；未独立证实创作历史 |
| dist/ | 枚举全部 7 个文件，完整阅读 6 个文本产物；PNG 签名、256×256、与源图哈希相同；两次构建全部哈希相同 |
| node_modules 中实际安装的 7 个包 | 包版本、声明许可证、根级许可文件，saxes doctype 类型定义；不声称完成第三方全部源代码安全审计 |

## 3. CH01 逐项任务核查

| 任务 | 独立结论 | 证据/说明 |
|---|---|---|
| 1 新目录、环境 | PASS（当前状态）；初始状态未重演 | Windows NT 10.0.26300.0、Node v24.12.0、npm 11.6.2、Git 2.42.0.windows.1；无 .git。uTools 8.0.2.0 仅实施报告中的文件版本证据，未重新查宿主安装目录 |
| 2 官方规范、编译目标 | PASS（静态文档） | 新版官方 Runtime 表、manifest、preload、事件和存储 API，见 §6；宿主实际版本未证实 |
| 3 工程工具链 | FAIL（约束不足） | 精确锁定、strict、命令均可执行；lint 关键依赖边界漏检，见 R01 |
| 4 领域/应用骨架 | PASS（当前代码） | models 与 ports 符合 CH01 最小范围，当前实际 imports 无反向/平台依赖 |
| 5 HTML/preload、smoke | FAIL（固定标记安全边界） | 双入口、受限桥、合成 UI、构建通过；父目录与读文件 TOCTOU，见 R02；不判定宿主加载通过 |
| 6 项目许可/第三方声明 | PASS（当前记录）；项目 LICENSE NOT RUN | private=true、UNLICENSED；实际许可证记录匹配；公开发布仍阻断 |
| 7 工程自检 | PASS（本轮命令）；完整工程复核见 R01/R02 | lint/typecheck/build/check:dist、重复构建、npm audit 均 0；npm ci 不重跑，业务测试 NOT RUN |
| 8 独立宿主加载与标记跨重启 | NOT RUN | 用户禁止加载或安装；真实宿主兼容待验证 |
| 9 报告与停止 | PASS（报告交付） | CH01-result.md 已存在；本报告仅审查，不修复，不进入 CH02 |

## 4. 独立验证命令及结果

所有项目命令在指定工作目录运行，使用已有 node_modules；退出码为本轮实际命令输出（不是引用实施报告）。

| 命令 | 退出码/状态 | 实际结果 |
|---|---:|---|
| node -v / npm -v / git --version / [Environment]::OSVersion.VersionString | 有版本输出 | v24.12.0 / 11.6.2 / 2.42.0.windows.1 / Windows NT 10.0.26300.0 |
| Test-Path -LiteralPath .git；Get-ChildItem -Force | False / 正常枚举 | 未见 .git；未写 Git |
| npm run lint | 0 | Lint passed: 5 TypeScript files; layer imports and prohibited APIs. |
| npm run typecheck | 0 | tsc --noEmit 无诊断 |
| npm run build | 0 | Build complete: dist/plugin.json (engineering-only, not for release) |
| npm run check:dist | 0 | exact 7-file allowlist, manifest, HTML/CSP, PNG dimensions, JS syntax, narrow smoke bridge |
| 第二次 npm run build | 0 | 同样成功 |
| 第二次 npm run check:dist | 0 | 同样成功 |
| Get-FileHash + Compare-Object（两次构建全部文件） | 一致 | DIST SHA256 IDENTICAL；7 文件逐一匹配 |
| npm ls --all --depth=2 | 0 | 7 个已安装包，其他 OS/CPU 平台 optional 未安装属预期 |
| npm config get ignore-scripts / save-exact | true / true | 项目级安装策略有效 |
| Node 内联只读 JSON 检查（PowerShell here-string 管道到 node） | 0 | lockfile v3，32 个非根条目、32 个 sha512 integrity；根 dependencies/devDependencies 匹配；resolved 均 registry.npmmirror.com |
| npm audit --registry=https://registry.npmjs.org --audit-level=high --json | 0 | info/low/moderate/high/critical/total 均 0；仅该次数据库已知漏洞 |
| npm ci / 业务测试 / 宿主实测 | NOT RUN | 按用户限制，不重装、不添加或运行测试、不加载插件 |

过程偏差：首次使用 Windows PowerShell ConvertFrom-Json 解析锁文件时因 packages 中空字符串根键报错，后续输出的 packages=1/integrity=0 无效；首次 node -e 内联重试因 PowerShell 引号丢失而 SyntaxError，退出 1。最终改用 here-string 管道到 Node 的 JSON.parse，独立验证退出 0、计数如上。两次失败属于审查命令写法，不是工程失败；未修改文件以规避失败。其他平台 optional 缺失不是依赖错误。

### 构建产物指纹（两次一致）
| 文件 | 字节 | SHA-256 |
|---|---:|---|
| index.html | 1189 | EF0574E6B5BFC2A2DD22A847D5856CB05A0156FF4FB7DEE0F2914359DE465E64 |
| logo.png | 1679 | 5F5446FACF00A5695514767017B182659A1659A637AC8E3E3EE69CC402B0C49B |
| plugin.json | 498 | 1FBB54FC51B344CE8C2F17A7C8C7BDCFDFED80BADA727AB1B208F8CC7CE84EAB |
| preload.js | 2383 | 8F8104FF9A2502CE2FBB4EFC1911D7AE5A641EADC0565E9AADAE7D313430846F |
| THIRD_PARTY_NOTICES.md | 1488 | 94F06F33EAA15DDFE573D17FA7F9DD6946DBB5B93ED5FB72FD09F14639393130 |
| ui.css | 540 | F4362477C6671B5FF4D4CC69AA93A939BDE771BE5137B4D923425DE0A52C1339 |
| ui.js | 1825 | 1B22245EE2FA1F840117298379CEE6732CC0A86F0A5E782C425758D2CC3F06C2 |

这是当前依赖、当前环境下连续两次构建的字节一致性，不等于跨机器、跨版本或离线 clean install 已独立验证。

## 5. P0/P1/P2/P3 问题清单

### R01 — P1：lint 不能可靠约束下一阶段的依赖方向

- 文件：scripts/lint.mjs:6–34，特别是 13–29；tsconfig.json:6–12。
- 要求：ARCHITECTURE §2、CH01 任务 3/4、验收中的核心与宿主解耦，SECURITY-LICENSE 的窄接口控制。
- 实际：core 正则把 domain/application 合为同一允许集合，domain 可反向依赖 application；providers/platform/infrastructure 没有依赖方向规则；仅遍历普通 ImportDeclaration/ExportDeclaration 的字符串模块说明符，不处理动态 import、import-equals 等形式。TS 全局同时开放 DOM 与 Node 类型，不能补足此缺口。危险 API 检查仅覆盖若干点号属性、直接 eval/require 与 new Function，不覆盖计算属性、全局对象调用、Function 普通调用、动态导入等。
- 可复现证据（源码条件推导，未写入 fixture 或执行危险代码）：以 domain 文件中的静态相对 import 指向 application 为例，core=true 且目标满足同一正则，两个错误条件均不触发；provider 文件静态引入 host 时 core=false、ui=false，依赖条件不触发；动态 import 节点是 CallExpression 而非 ImportDeclaration，且表达式不是被禁止的 Identifier，因而漏检。UI 的计算属性访问不属于 PropertyAccessExpression。当前 5 个 TS 文件的实际 imports 均正常，lint 返回 0 不能证明规则覆盖这些情况。
- 影响：CH02 新增 provider/platform 实现后可能出现反向依赖、平台权限渗入 UI/核心而仍通过静态检查。并非声称当前存在这些反向引用或可利用 XSS。
- 建议：建立明确的逐层允许依赖矩阵，解析真实模块目标（含扩展名、重导出等）；处理或明令禁止无法静态解析的动态模块加载；区分 type-only；对 UI/核心限制 Node/宿主全局及明显危险 API 形式。明确自定义 lint 只是有限护栏，不做任意 JS 的完备安全证明；验证规则时按用户授权安排，不擅自添加测试。
- 阻断 CH01 工程复核：是；阻断 CH02：是（应先建立有效边界再增加平台层）；公开发布门禁：是，后续复核规则与实际依赖。

### R02 — P1：固定合成标记的目录及文件身份未安全约束

- 文件：src/host/utools/preload.ts:9–19、29–41；对应 dist/preload.js:8–40。
- 要求：CH01 任务 5；ARCHITECTURE §7 的插件专属本地目录；SECURITY-LICENSE 的本地隐私、无任意文件权限。此项仅要求现有 smoke 功能自身守住目录边界，不要求提前完成 CH02 全部 Windows 路径策略。
- 实际：localRoot 只校验绝对路径，Windows 的 isAbsolute 不是本地卷/真实目录校验。mkdir recursive 与 open(wx) 会沿父目录解析；没有检查宿主目录及祖先是否为重解析点或网络路径。读标记先 lstat 后 open(r)，两者间文件可能被替换，且未对已打开句柄执行 fstat 或文件身份复核。wx 确实避免普通现有文件覆盖；固定文件名、固定内容、最多 marker 长度+1 的读取量和只返回布尔/固定文案显著降低风险。
- 可复现证据（静态条件推导，实际宿主未运行）：如果具有本机目录修改能力的进程使宿主返回目录/其祖先指向别处，绝对路径检查仍可能通过，join 后的固定文件会在解析后的目录被访问；若在 lstat 验证后而 open 前替换同名文件，检查和打开对象可能不同。未创建链接、未读取其他目录、未执行宿主或模拟攻击。
- 影响：条件性本地文件越界、错误写入固定合成标记、读取非预期文件或可能等待慢目标。不是任意路径/任意内容写入，不返回文件正文，无远程触发或提权证据；需要本机目录异常/并发修改前提，故非 P0。宿主 API 是否在内部额外保证路径身份尚未实测。
- 建议：只在确认宿主专属真实本地目录满足安全条件时才读写，异常目录 fail closed；拒绝链接/重解析点，避免盲目递归创建，wx 保持；对读取使用打开后句柄身份、普通文件及长度复核，并采取 Windows 能保证不跟随重解析点的机制或明确受控前提及剩余竞态。不能仅用 realpath 或二次 lstat 宣称消除所有 TOCTOU。可选更简单方案为移除/禁用临时文件能力直至受控验证机制可用，保留宿主 smoke 设计待用户授权。
- 阻断 CH01 工程复核：是（当前已存在的文件能力须安全）；阻断 CH02：按 CH01 gate 是，技术上与隔离 XML 开发无直接依赖；阻断宿主标记实测：是。公开发布门禁：是（正式设置存储另行审查）。

### R03 — P2：构建不清理旧文件，产物校验需与成功构建绑定

- 文件：scripts/build.mjs:5–15；scripts/check-dist.mjs:6–9、20–32；package.json:10–15。
- 要求：CH01 任务 7、ARCHITECTURE §8、A02，产物白名单及可复现。
- 实际：build 仅 mkdir 后覆盖固定文件，无清理/暂存发布；check:dist 精确比较顶层文件名并 lstat 普通文件，能发现额外文件/目录，不能保证同名文件均来自本轮成功构建。
- 可复现证据（静态推导）：已存在不在清单的文件时 build 不删除该文件，check:dist 的 deepEqual 将拒绝；若 build 中途失败，部分旧的同名产物仍可能存在。当前实际目录恰好七项，两轮成功且哈希一致，并无已发现残留或校验实际失败。未人为投放多余文件。
- 影响：仅执行 build 或忽略失败后误用 dist，可能交付混合代次文件；当前按顺序执行成功的 build + check:dist 可避免明显残留。
- 建议：采用明确、安全的受控输出目录清理或新 staging 目录成功后切换；统一工程构建+校验入口并在失败时禁止交付；后续对 dist 根本身及必要资源一致性加校验。避免清理不受控重解析目录。
- 阻断 CH01/CH02：否；发布门禁：是，至少保证发布输入为新成功构建且校验通过。

### R04 — P2：check:dist 的安全语义强于其实际检查能力

- 文件：scripts/check-dist.mjs:14–32；src/ui/index.html:6。
- 要求：CH01 任务 5/7、A11/A12、SECURITY-LICENSE 的 UI 安全及离线。
- 实际：HTML 用 includes 检查引用及 CSP 的 connect-src 片段，远端资源正则仅覆盖特定 script/link 写法；preload 仅匹配两个必要字符串、排除有限命令字符串；UI JS 只做 --check，没有针对权限桥或网络 API 的语义检查。PNG 验证签名及尺寸并非完整文件解码。
- 可复现证据（静态推导）：脚本最后的窄桥正则只匹配 node:child_process、eval(、execSync(；不等于识别全部模块导入、桥成员或网络访问。HTML 只要保留匹配字符串，即使其他 CSP 指令发生变化也可能通过。当前逐字检查实际 HTML/CSS/JS，无发现 XSS、外部网络请求或任意命令桥；不认为实际产物存在所述注入。
- 影响：将输出的 narrow smoke bridge 等语义当作完整安全证明，会对后续功能造成虚假信心。
- 建议：校验解析后的 manifest/HTML/CSP 关键字段、检查本地资源映射，检查实际桥契约和构建依赖清单；把命令输出描述收窄为实际验证范围，保留人工代码审查。不要依靠黑名单声称阻止所有动态代码。
- 阻断 CH01/CH02：否（R01 另行阻断）；发布门禁：是，届时需完整安全审查证据。

### R05 — P3：锁文件 registry 绑定影响未来跨环境可重复安装

- 文件：package-lock.json:19–555（全部 32 项 resolved）、.npmrc:1–2。
- 要求：PRODUCT §4、CH01 任务 3/7、A02。
- 实际及证据：全部 resolved 指向 registry.npmmirror.com，32 项均有 SHA-512 integrity；根依赖一致，当前已有安装和构建成功。实施报告记录镜像 audit 404，官方 registry audit 本轮 0。未独立重装，未证明跨网环境镜像始终可用。
- 影响：新环境依赖镜像可达性；单次官方 audit 并不改写 tarball 下载地址。不是已发现的供应链攻击或锁文件损坏。
- 建议：发布前明确统一 registry 与可重复安装策略；如需迁移锁文件应由用户授权并验证 integrity，不在 Review 中修改。
- 阻断 CH01/CH02：否；发布门禁：可重复 clean install/离线构建仍需证据，registry 选择本身不是门禁。

问题统计：P0=0，P1=2，P2=2，P3=1。另有已知宿主/许可发布门禁，见 §8–9，不重复计作工程缺陷。

## 6. 设计一致性及 uTools 规范结论

- 当前 domain 只定义类型，application 仅 type-import domain；ports 五项方法签名、Read/Discovery/Launch Result、SearchSnapshot generation/stale/progress 与设计匹配。Version、可选时间、availability/reason、安装来源与验证状态、手动绑定等已具备基础形态。后续发现源端口、刷新用例、匹配、持久化、完整桥接均为后续任务，当前不要求实现。未见 CH02 真实扫描或启动代码。
- TypeScript strict、noUncheckedIndexedAccess、exactOptionalPropertyTypes、verbatimModuleSyntax、noEmit 生效；ESNext/Bundler + esbuild 的 Node CJS / browser IIFE 分别产出，未见模块格式冲突。构建目标 node20/chrome132，TS ES2022；本机 Node24 构建不是宿主 Node20 的执行证明。
- 独立检索新版官方文档（2026-12-10，直接打开网页工具不可达，使用官方域名索引返回的正文片段）：[插件应用架构](https://www.u-tools.cn/docs/development/plugin-architecture.html) 的 Runtime 表列 Electron 34.5.8、Chromium 132、Node 20.19.1，且说明前端经 preload 或 window.utools 调用，Node 依赖可构建合并。[plugin.json](https://www.u-tools.cn/docs/development/plugin-json.html) 明确 main 是相对 HTML，logo/preload 相对路径，feature.description、platform（win32）、cmds 的字符串指令有效；当前两个不同 code、各两条命令符合静态约束。[新版 preload](https://www.u-tools.cn/docs/development/preload.html) 及其 [新版镜像](https://next.u-tools.cn/docs/development/preload.html) 支持 CJS/require 和 window 暴露接口；[事件](https://next.u-tools.cn/docs/api-reference/events.html) 描述 onPluginEnter 及 code；[系统 API](https://www.u-tools.cn/docs/api-reference/system.html)、[本地存储](https://next.u-tools.cn/docs/development/storage.html) 支持 getPluginLocalDataPath 返回插件数据目录，文档描述目录不存在自动创建。
- 历史旧版 preload 文档（https://www.u-tools.cn/docs/developer/information/preload.html）曾要求禁止打包/压缩/混淆并描述 Node16；与当前新版架构的允许构建合并表述不同。本轮以新版 Runtime 文档作为初始技术依据，实际 preload 产物仅 62 行、未压缩混淆、无第三方 JS；是否符合当前市场审核对打包/第三方源码的具体要求仍应在 CH05 核实，不能以旧规则直接判定 CH01 构建非法。
- 实际 manifest、HTML、CJS preload、两入口 code 与 UI 的 onPluginEnter 回调一致；宿主初次进入事件时序、window 桥是否可见、真实 Node/Electron/Chromium 版本与 CSP file 协议行为均 NOT RUN。新版文档只支持实现方案，不证明宿主行为。
- 根 README 保留设计快照的“待执行”描述，实际实施状态以用户批准及 acceptance 记录为准；无需为此阻断工程，不在本轮修正文档。

## 7. 安全审查结论

- 现有 bridge 仅 info/writeMarker/readMarker，方法无需输入路径或命令；对象 freeze 且 window 属性不可写、不可配置。未见 child_process、exec、任意读取/写入 API 暴露或真实 IDE 启动。
- 固定 markerName 与固定内容，无来自 UI 的路径拼接或普通路径遍历输入；wx 防止覆盖已存在的普通文件，读取有界、关闭句柄，返回固定消息而非路径、堆栈、内容。父目录及读文件身份问题仍为 R02，不能将这些保护等同于完整重解析点/TOCTOU 控制。
- 当前 UI 使用 textContent、无 innerHTML/插入 HTML、无外部 URL、无网络代码；CSP default-src none、script/style/img self、connect-src none、base-uri none、form-action none，不使用 unsafe-inline/eval。未在真实宿主测试 CSP；preload 的 Node I/O 不受页面 CSP 代替控制。实际源码没有危险 DOM 行为；lint 和产物校验的有限覆盖见 R01/R04。
- 实际 dist 仅七文件，文本内容均已审查，未见个人路径、真实 XML、token、无关源码、node_modules、旧插件文件或 source map。PNG 与源图一致且尺寸/签名符合预期；未完整解析图像元数据或独立验证作者历史，不作绝对无隐私数据断言。
- 当前没有生产配置、XML 或 launcher，XXE/资源限额、Windows 卷检查、启动快照与用户授权等正式安全验收属后续章节；不作通过声明。
- 安全结论：当前暴露面小，未发现 P0 或远程命令执行；R02 及 R01 尚须处理。未实际访问宿主数据目录、未触发读写或验证链接竞态。

## 8. 许可证及独立开发审查结论

| 实装依赖 | 版本 | 声明许可 | 根目录许可文件 |
|---|---|---|---|
| typescript | 5.9.3 | Apache-2.0 | LICENSE.txt |
| esbuild | 0.25.12 | MIT | LICENSE.md |
| @esbuild/win32-x64 | 0.25.12 | MIT | 未发现 |
| @types/node | 20.19.43 | MIT | LICENSE |
| undici-types | 6.21.0 | MIT | LICENSE |
| saxes | 6.0.0 | ISC | 未发现 |
| xmlchars | 2.2.0 | MIT | LICENSE |

- 与 THIRD_PARTY_NOTICES.md 及 package-lock 相符。声明准确记录 saxes、平台 esbuild 包未发现独立许可文件，需分发前补上确切上游许可/归属；本章 dist 不包含这些依赖代码。开发/构建依赖也需在分发源码或相应组件时核实许可文本。当前只核验安装元数据与许可文件存在性，未审阅全部上游原文。
- saxes 类型声明含 doctype 事件，engines >=v12.22.7，具备 CH02 选型依据；没有解析实现或恶意样例验证，不证明 DTD 拒绝已经实现。CH02 应独立实现并在分发前补许可文本。
- package.json private=true、license=UNLICENSED；没有 LICENSE，未确定实际授权人前保留合理。MIT 方向不等于已授予许可，不代用户签发。通知文案明确不得分发本工程包。
- 根目录无 Git 元数据；当前源码小且仅为新设计的 smoke 和类型，未发现旧 Fork 引用、旧资产或历史引入的明显迹象。按用户指令不访问旧 Fork，不能进行相似性比对，也不能证明绝对独立或洁净室开发。assets/README.md 记录本地几何占位图；源图/产物 SHA-256 一致，未取得创作原始过程独立证据。
- 工程内部开发不因未确认权利人而阻断；公开发布须取得权利确认、项目 LICENSE、适用第三方许可原文/通知、最终原创图标及名称/商标复核、市场条款核查。上述门禁尚未解除。

## 9. 未执行事项及影响

| 未执行项 | 影响 |
|---|---|
| uTools 开发者工具加载、双入口、CJS preload、窗口事件、实际 runtime | 宿主兼容 NOT RUN，不声明兼容版本或插件实际可用 |
| 标记文件写入、完全重启后读回 | NOT RUN；R02 先处理，再获用户授权验证 |
| npm ci、重新安装/升级、跨机器或离线 clean install | 本轮依赖不变；历史安装有实施报告，当前验证不能代替独立 fresh install |
| 新增或运行测试代码、业务测试、恶意输入/文件链接实验 | NOT RUN；风险证据为实际源码静态推导，不称已运行攻击或测试 |
| 真实 IDE、历史数据、注册表及旧 Fork 比对 | 不访问、不启动、不修改；对应功能及来源历史不能判定实测通过 |
| LICENSE 正式签发、市场审核、离线包安装 | 公开发布门禁未解除 |
| 独立 reviewer subagent | 当前无派发工具；本会话直接执行独立审查，没有冒称多代理审查 |

宿主未获授权本身不阻断 CH02/CH03 隔离开发；本次 FAIL 是 R01/R02 的实际工程问题，不是把 NOT RUN 当 FAIL。

## 10. 建议修复清单

1. 先处理 R01：逐层依赖约束、模块加载和危险 API 静态护栏，重新审查实际源码和规则；在用户许可下再决定是否加入相应规则验证样例。
2. 处理 R02：修复或暂时移除未安全限定的临时 marker 文件能力，保留明确宿主实测待办；不得为本章提前实现完整业务路径探测。
3. R03/R04：建议趁工程骨架较小时改善构建输出和校验范围；非阻断，但发布前必须完成等效控制。
4. R05：后续复核下载源/clean install 策略；保留锁文件，未获授权不变更。
5. 由主开发会话处理修复，重新运行 lint/typecheck/build/check:dist、重复构建，独立 Review 复核 R01/R02 后再请求用户批准 CH02。宿主实测单独授权。许可与品牌门禁在公开分发前解决。

## 11. 最终审查结论

| 决策项 | 结论 |
|---|---|
| CH01 工程复核 | **FAIL** |
| 工程命令 | PASS（四项退出 0，重复构建字节一致） |
| 宿主实测 | **NOT RUN** |
| P0/P1/P2/P3 | 0 / 2 / 2 / 1 |
| 阻断 CH02 | **有：R01、R02**（R02 属 CH01 工程门禁，不代表 CH02 XML 技术上依赖宿主） |
| 公开发布门禁 | **有**：项目授权、第三方许可补齐、原创品牌/市场要求、宿主/离线包实测、正式安全及发布复核 |
| 是否建议用户批准后进入 CH02 | 当前否。先修复 P1 并独立复核通过，再由用户决定进入 CH02；无需等待未获授权的宿主实测本身完成 |

本轮仅执行只读检查、允许的工程命令及官方 npm audit（无 fix）；工程命令正常生成 dist；仅新增/更新本审查报告。不修复源码，不更改配置、锁文件、实施报告或其他文档，不进行 Git 写操作，不安装插件、不启动 IDE、不修改旧 Fork、不开始 CH02。报告写入后应重新读取确认，停止等待主开发会话复核。


---

## 12. 2026-12-11 — 修复后独立复核（最新结论）

**最新 CH01 工程复核：PASS；宿主实测：NOT RUN；当前无阻断 CH02 的问题。** 原 §§1–11 为 2026-12-10 初次审查历史，原 FAIL 与问题分级原样保留。本节是修订后的最新独立结论，不追溯覆盖旧记录。进入 CH02 仍须用户另行批准。

### 12.1 复核范围及依据

- Remote Desktop Commander 连接实际设备 lbq，在 D:/WorkSpace_myself/utools-ide-hub 原目录核查。读取 CH01-result.md 最新 §9（共 124 行文件中的追加内容）、完整原 CH01-review.md（206 行）、AGENTS.md、CH01/CH02 计划、ROADMAP。
- 重新读取 scripts/lint.mjs、build.mjs、check-dist.mjs、.gitignore、package.json、tsconfig.json、.npmrc、plugin.json、THIRD_PARTY_NOTICES.md，实际五个 TS 文件及 UI HTML，枚举 src，重读两次成功构建后的全部六个文本产物。PNG 由实际产物校验及 SHA-256 证实，与源资源一致。
- 使用 Superpowers verification-before-completion、receiving-code-review，按原问题逐条核查实际修改，重新执行自检；未单独派发 subagent。本轮为独立复核，不承担修复。
- 用户明确同意 R02 移除临时文件读写能力并延期正式存储验证。该裁决作为复核依据，不要求提前实现 CH02/CH03，不把延期实测当作 PASS。

### 12.2 原问题逐项复核

| 编号 | 原级别 | 最新状态 | 是否阻断 CH01/CH02 |
|---|---|---|---|
| R01 | P1 | RESOLVED | 否 |
| R02 | P1 | RESOLVED（移除风险能力） | 否 |
| R03 | P2 | RESOLVED | 否 |
| R04 | P2 | RESOLVED | 否 |
| R05 | P3 | DEFERRED（非阻断） | 否 |

#### R01 — RESOLVED：模块依赖及危险 API 静态约束

实际证据：scripts/lint.mjs:6–20 建立真实源码根、TS 配置及七层矩阵；21–38 定义危险标识符、宿主全局、路径归属和链接检查；45–61 按层检查授权外部模块，使用 ts.resolveModuleName 与真实路径校验相对模块，UI 仅允许 type-only host/utools/contracts.ts 特例；62–80 处理静态 import/export、import type、拒绝 import-equals/dynamic import、识别危险标识符和字面量计算属性。

对原报告反例逐项静态对照：domain 导入 application 将不满足 domain 白名单；provider 导入 host 将不满足 providers 白名单；dynamic import 命中拒绝规则；字面量计算属性及直接 Function/eval/require 命中禁止规则。五个实际 TS 文件当前通过 lint 和 typecheck。未发现现存反向依赖、跨层 I/O 或提前实现后续功能。

剩余边界：静态 AST 不是完备安全分析，不能穷尽别名、运行时计算、间接全局访问或任意语言扩展；未执行负向规则样例。当前矩阵是有意义的工程护栏，非沙箱。CH02 需按核心 ports 注入 Windows 路径检查及 I/O，避免直接打破 providers/platform 边界；随实际模块增多有依据地复核规则及构建输入，不为未来假设阻断当前工程。现有 CH01 代码与原始漏检已获实质性改善，关闭原 P1。

#### R02 — RESOLVED：原临时标记文件访问能力已移除

实际证据：src/host/utools/contracts.ts:1–21 仅声明只读 SmokeBridge.info；src/host/utools/preload.ts:1–12 无 fs/path 导入、无文件路径获取、无读写、仅冻结 info 桥并暴露运行时元数据；src/ui/index.ts:1–23 无读写按钮绑定、仅 textContent；src/ui/index.html:16–18 明确本地目录验证 NOT RUN。重新构建的 dist/preload.js 全部 13 行，dist/ui.js 全部 25 行，均已阅读，确认原 writeMarker/readMarker/getPluginLocalDataPath、文件 I/O 及 markerName 已不存在。info 返回的 marker: CH01 是纯运行时标识，不是文件操作。

结论：原父目录重解析点、lstat/open TOCTOU 风险随对应 I/O 路径移除而消失，原 P1 关闭。不宣称 Windows 重解析点或 TOCTOU 已有通用解决方案；未实现生产 SettingsStore。CH01 任务 8 的本地目录写入/跨重启读回仍 NOT RUN，待安全路径和存储机制具备并获授权后补齐，双入口及 runtime 实测也未执行。用户已明确接受该延期，不阻断 CH02。

#### R03 — RESOLVED：构建输出清理与发布边界

实际证据：scripts/build.mjs:7–23 对旧 dist 根先检查实际目录身份，枚举所有直接子项后才删除允许清单内的普通文件，未知文件、目录或链接拒绝并保留供人工检查；24–47 采用 mkdtemp 创建独立 .dist-build-*，生成文件使用排他写入/复制，validateDist 成功后 rename 到 dist，finally 清理已知暂存文件。scripts/check-dist.mjs:16–29 校验输出根的直接子目录归属与普通文件、七文件清单。.gitignore:11 忽略构建暂存目录。

实际正常构建及第二次构建均成功，每次构建内置校验，随后独立 check:dist 均成功；7 个产物 SHA256 完全一致，暂存残留为 0。原同名旧产物混合代次问题在正常受控构建流程已解决。异常处理及拒绝未知文件依据静态代码推导，不人为创建多余文件/链接进行实验。旧 dist 清理后若构建失败，可能没有可用产物；遇未知内容则保留旧目录并失败，必须遵守退出码、禁止误用旧产物。受控构建目录的检查不等于通用 Windows 重解析点/并发攻击防护。当前无须为此新增阻断问题。

#### R04 — RESOLVED：产物校验实际能力与表述一致

实际证据：scripts/check-dist.mjs:7–29 校验七文件、输出根和复制资源字节一致；30–38 检查 manifest 入口、双 feature、平台、描述、命令数量和内容；39–46 校验当前受限 CSP 模板、唯一 script/link 及若干危险 HTML；47–56 核对 PNG 签名/IHDR/尺寸、JS 语法和有限 smoke 字符串，明确 not a security proof。scripts/build.mjs:26–36 使用 esbuild metafile 验证各自单源入口、单输出、无运行时 imports，实际两轮均有 Bundle input verified 输出。

重新读 dist 文本，CSP 保持 default-src none、script/style/img self、connect-src none、base-uri/form-action none；UI 仍使用 textContent，未见外部请求、命令或文件桥；manifest 入口及通知内容正确。当前方案满足原 P2 的改进目标。HTML 检查针对 CH01 小模板而非通用解析器，JS 字符串及 PNG header 不构成完整安全或图片解码证明。后续实际增加 bundle 输入和第三方代码时应更新白名单并核查授权；未执行负向样例或宿主验证。无新增阻断。

#### R05 — DEFERRED：延期处理合理

本轮实际读取 package.json、.npmrc、通过 Node JSON.parse 只读检查 lockfile：lockfile v3、32 个非根依赖条目、32 个 sha512 integrity，根 dependencies/devDependencies 均匹配，resolved 仍全部指向 registry.npmmirror.com；npm ls --all --depth=0 退出 0，直接依赖 @types/node 20.19.43、esbuild 0.25.12、saxes 6.0.0、typescript 5.9.3 与声明一致。锁文件当前 SHA256 C16911CF641EC27728B8AF126C95BF5D58E1936664D4DFBF3F742F9BA65A418C；初审未记录锁文件整体哈希，不能据此独立证明历史字节不变，但可核对当前结构及依赖版本与初审一致。

不重装、不升级、不迁移 registry 符合当前约束，当前构建正常，保留 R05 作为发布准备阶段可移植 clean install 待办。初审官方 npm audit 结果保留，本轮未重做，不能将历史审计称作本轮新审计结果。

### 12.3 本轮独立工程验证

环境：Node v24.12.0、npm 11.6.2；工作目录为项目原目录；使用已有依赖。

| 命令/核对 | 退出码或实际结果 |
|---|---|
| npm run lint | 0；5 TypeScript files; static layer and selected API guardrails (not a security proof) |
| npm run typecheck | 0；tsc --noEmit 无诊断 |
| npm run build | 0；两入口 Bundle input verified / no runtime imports；暂存产物校验及发布成功 |
| npm run check:dist | 0；seven regular files, copied resources, manifest, restricted HTML/CSP template, PNG header, JS syntax and selected smoke strings |
| 第二次 npm run build | 0；同样成功 |
| 第二次 npm run check:dist | 0；同样成功 |
| Get-FileHash SHA256 + Compare-Object | DIST SHA256 IDENTICAL；全部七文件一致 |
| dist 枚举 / .dist-build-* 枚举 / Test-Path .git | 7 / 0 / False |
| Node 内联只读锁文件 JSON 检查 | 0；32/32 integrity，根依赖匹配 |
| npm ls --all --depth=0 | 0；直接依赖版本一致 |

两轮产物 SHA256（本轮）：

| 文件 | SHA-256 |
|---|---|
| index.html | 5A04A3ECB55951D437A2A9E7DE6F63685A9B4F2B5CEB1A8F6B6CA2727634F1CD |
| logo.png | 5F5446FACF00A5695514767017B182659A1659A637AC8E3E3EE69CC402B0C49B |
| plugin.json | 1FBB54FC51B344CE8C2F17A7C8C7BDCFDFED80BADA727AB1B208F8CC7CE84EAB |
| preload.js | 9554233F5365FD282545575414CCB9BD7C8324F34834B8CCE99C13B3F7D665FA |
| THIRD_PARTY_NOTICES.md | 94F06F33EAA15DDFE573D17FA7F9DD6946DBB5B93ED5FB72FD09F14639393130 |
| ui.css | F4362477C6671B5FF4D4CC69AA93A939BDE771BE5137B4D923425DE0A52C1339 |
| ui.js | 14DBFAE0579BF75650665726D9859E7C33EAE252B6E5936004575AF3AB9AFEB7 |

当前生成产物中 index.html、preload.js、ui.js 相对初审哈希改变符合修复范围，其余四项与初审指纹一致。未发现临时构建目录残留；没有独立 fresh install 或跨机可复现证据。

### 12.4 最新工程门禁及后续事项

- CH01 任务 3、5 的原 FAIL 项经修订后工程层面 PASS；任务 7 本轮自检 PASS。任务 8 仍 NOT RUN，存储子项明确延期。原先已通过的工程骨架保持，src 枚举仍仅五个 TS 文件，未见真实 IDE 发现、XML 解析、注册表访问或正式存储/启动功能。
- R01/R02 原 P1 阻断解除，R03/R04 原 P2 关闭。未发现新增 P0/P1/P2；剩余 R05 为 P3 延期待办（未关闭）。
- 公开发布门禁仍保留：项目权利人及正式 LICENSE，saxes/平台 esbuild 等适用第三方许可原文，最终资产/名称及市场要求，正式路径/存储/启动安全，宿主及离线包实际验收、可重复 clean install。项目仍 private/UNLICENSED。通知中关于 CH01 使用宿主 Node built-ins 的旧泛化表述可在后续更新时收窄为当前仅 process 元数据，不影响当前依赖许可结论。
- 未执行 npm ci、依赖审计重跑、负向 lint/构建实验、业务测试、宿主加载、持久化、真实 IDE 启动或旧 Fork 比对；本轮仅静态检查和正常工程自检，未新增测试或测试依赖。不将任何未执行项目标 PASS。无 Git 元数据，不存在独立 Git diff/SHA 证据；不执行 Git 写操作。

| 最终复核项目 | 最新结论 |
|---|---|
| CH01 工程复核 | **PASS** |
| 宿主实测 | **NOT RUN**（存储验证延期） |
| 原 P1/P2 | 4 项 RESOLVED |
| 尚未关闭问题 | P3=1（R05 DEFERRED）；当前 P0/P1/P2=0 |
| 阻断 CH02 | **无** |
| 公开发布门禁 | **仍存在**，不得公开发行 |
| CH02 开始建议 | **工程前置条件已满足，用户批准后可开始 CH02 隔离实施**；本会话不进入 CH02 |

本轮仅追加本报告 §12，保留原审查 §§1–11；未修复源码、修改工程配置/锁文件/设计或实施报告，正常自检生成 dist。报告追加后回读确认即停止。

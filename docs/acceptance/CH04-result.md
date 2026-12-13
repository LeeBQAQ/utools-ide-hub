# CH04 — uTools 界面与集成实施报告

日期：2026-12-11
基线：用户已批准 v0.2；CH01/CH02 独立复核 PASS；CH03 实施及工程自检完成，独立复核未执行。用户本轮明确“继续开发，后续一起review”，故例外批准先执行 CH04、将 CH03 与 CH04 合并独立审查，不代表 CH03 已独立通过，也不解除宿主、启动、测试或发布门禁。
状态：CH04 界面、宿主组合及工程构建代码已实施，工程自检 PASS；本机正常应用只读扫描 PASS。真实 uTools 宿主、键盘/主题/窗口视觉行为、设置保存/跨重启、fake host/fake launcher、真实 IDE 启动与异常隔离测试均 NOT RUN。真实启动 bridge 设编译期禁用门禁；待联合安全 Review 与获准的隔离/宿主验证后另行决定解锁。未进入 CH05。

## 1. 执行约束与设计

实际目录 D:/WorkSpace_myself/utools-ide-hub。读取 AGENTS.md、README、DECISIONS、CH04.md、PRODUCT、ARCHITECTURE、SECURITY-LICENSE、CH03-result、现有 preload/contracts/UI/build/check-dist/lint、CH01 最新相关宿主/构建记录及资产来源。使用 Superpowers executing-plans 和 verification-before-completion（技能已读取）；用户禁止 Git 写操作与新增测试，故不执行 Git worktree/commit/TDD 脚本，用本报告记录裁决和证据。未访问旧 Fork，不改注册表、IDE 历史、原插件或真实设置。未安装插件、启动 IDE、发布或重装/升级依赖。仅按计划实施 CH04。
公开 API 核对（uTools 8 官方文档，文档支持不等于实际运行证据）：
- https://www.u-tools.cn/docs/development/plugin-architecture.html
- https://www.u-tools.cn/docs/api-reference/events.html （onPluginEnter、onPluginOut）
- https://next.u-tools.cn/docs/api-reference/system.html （getPluginLocalDataPath：不存在会自动创建；showOpenDialog：选中路径数组，取消 undefined；主题推荐 prefers-color-scheme）
- https://www.u-tools.cn/docs/development/storage.html （插件本地目录持久化且卸载后可能保留）
- https://www.u-tools.cn/docs/api-reference/window.html （outPlugin）
实际 uTools 8.0.2 行为、内置 Electron/Node 及 API 运行环境仍需授权实测，保留 Node20/Chrome132 初始构建目标。

## 2. 任务逐项状态

| 任务 | 实施 | 验证 |
|---|---|---|
| T01 列表/设置/诊断静态布局 | 已实现：双页面、加载/空/失败/过期/无安装 | DOM 引用、静态构建 PASS；实际视觉、辅助技术 NOT RUN |
| T02 原创 256x256 PNG | 已生成：项目文件夹+终端路线几何标识 | PNG RGBA、透明角、中心不透明、尺寸 PASS；市场名称/商标审查延期 |
| T03 宿主组合与窄 bridge | 已实现：可信本地目录、生命周期、输入约束与失败归一 | typecheck/lint/bundle PASS；实际宿主 API、非法 payload 隔离 NOT RUN |
| T04 搜索/键盘/安装选择 | 已实现：多词、筛选、选择、轮询、代次与过期状态 | 正常应用扫描增量 PASS；实际 DOM 交互/焦点/宿主键盘 NOT RUN |
| T05 手工选择、确认、来源管理、保存/重置 | 已实现：源文件/根目录 picker、可信预览 token、设置草稿/修订号与确认 | 设置只读缺省加载 PASS；写入、确认持久化、重启及异常 NOT RUN |
| T06 UI 检查/错误反馈 | 已实现响应式 CSS、ARIA、焦点/滚动逻辑、中文和长路径容纳 | 源码与静态产物核对；fake host、真实界面/缩放/焦点 NOT RUN |
| T07 构建及授权宿主验证 | dist 九文件构建 PASS；首次集成真实 runtime 依赖和许可证 | uTools 开发项目加载 NOT RUN（未授权），真实启动 NOT RUN |
| T08 结果记录 | 本报告 | 联合 Review 待执行，不实施 CH05 |

## 3. 界面及交互

src/ui/index.html、ui.css、index.ts：采用原生 HTML/CSS/TypeScript，不引入 UI 框架、远端字体、图标或网络资源；原 CSP 保留 default-src none、script/style/img self、connect-src none、base-uri/form-action none。两 feature 均进入同一页面，通过宿主事件切换项目/设置。
项目页：品牌区、双入口导航、重扫、名称/路径/IDE 多词搜索，产品筛选、仅隐藏明确 missing；按应用已排序的快照显示名称、原路径、IDE、活动时间和目录状态；状态未知保留原因、过期快照仅供查看。每批最多先渲染 100 项，“显示更多”扩展，方向键可跨批次移动；以项目 ID 保持选择，回车使用显示代次和选中项目、双击或按钮同一流程；无候选导向设置，冲突可选择安装。项目行和动作采用按钮、aria-pressed、焦点/scrollIntoView；搜索防抖 100ms，轮询 400ms，完成或退出停止，显示成功/失败/待处理数量和安装发现状态。保留实际宿主 Esc 优先级、IME、双击与焦点待实测的限制。
设置页：按产品展示自动与手工历史来源、来源路径、读取状态/数量/时间/诊断；选择 recentProjects.xml、启禁用、手工来源移除、配对到同产品已验证候选；手工配对采用 CH03 的手工来源覆盖契约。已知 auto 可禁用而非从 IDE 删除。安装列表显示产品、版本、路径、启动器、来源和状态，候选预览/明确确认、选择非默认安装根、撤销已保存确认。按产品设置默认启动器，保留失效偏好提示；默认隐藏缺失设置、诊断、运行时信息、草稿保存/放弃与清理确认。对安装确认即时持久化与普通草稿保存分开，存在草稿时禁止另行确认，防止旧草稿覆盖新增确认。普通保存与清理通过 revision 防止过期草稿，成功后旧快照失效并重扫；设置冲突/不确定/未来版本保护仍由 CH03 store 执行，UI 显示反馈。损坏但可安全重置时才允许确认清理，未知未来 schema 不覆盖。
全部外部项目/路径/诊断用 DOM textContent/createTextNode 和 createElement 构造，禁止 HTML 注入 API。无 inline script/event、远端网络。CSS 使用 prefers-color-scheme、响应式布局、可换行长路径、focus-visible 和 reduced-motion；实际 Windows/uTools 主题、分辨率、字体、缩放、键盘/辅助技术和焦点保留效果未运行，不宣称通过。
普通浏览器无真实 bridge 时明确显示“未连接 uTools 宿主”，不伪造可用数据或自动启动。未在真实浏览器/宿主执行 UI 或 fake-host 测试。

## 4. 宿主桥接和安全边界

src/host/utools/contracts.ts：类型契约 HubBridge、生命周期、运行时信息、SettingsView、产品及预览等。UI 唯一跨层依赖为该文件 type-only import；不 import Node、Provider 或平台。preload.ts 以 Object.freeze 与不可写、不可配置的 window.ideHub 暴露：
info/lifecycle/subscribe/products/search/listSources/listInstallations/getSettings/refresh/chooseHistory/chooseInstallation/previewCandidate/confirmInstallation/updateSettings/resetSettings/launch/exit。
- 真实 host API 由 preload 捕获，UI 不直接调用通用 uTools 文件/进程接口。getPluginLocalDataPath 仅从可信宿主取得，不接收 renderer 提供数据目录；按官方说明不存在时宿主自动创建。当前本地存储仍由 CH03 句柄相对 SettingsFile 执行，不另加任意 fs API。
- 仅识别 openProjects/manageSources 事件；enter 初始化/恢复应用与扫描，out 增 session、清除选择/预览 token、停止 UI 轮询、suspend。修改 ide-hub.ts 加 suspend/resume，取消扫描、预览和未发起的启动，阻止退出后的保存成功继续启动新轮；重新进入再刷新。逻辑扫描 pending/running 纳入 progress，避免新轮尚未开始时过早停止轮询；代次/设置失效依旧在应用层。正在落盘的已批准保存操作不能假称撤销；保存完成后不在隐藏状态重新扫描。宿主回调时序和关闭/隐藏语义未实测。
- search 校验 query 长度 2048、严格筛选字段/布尔/已知产品；ID 长度与控制字符、整数 generation/token/revision；设置入口只收有界 JSON 文本（最多 1 MiB UTF-8），严格解码后由应用再校验。普通 updateSettings 不接受伪造新手工身份；新增手工来源必须是本 session 固定 picker 选出的本地 recentProjects.xml，或当前已知/保存来源；不可任意读写文件。picker 固定单文件/目录模式与产品，取消明确返回 null，不传入任意 options。候选预览只能经 picker 或按当前候选 ID 查表，真实身份由 Provider 获取并重新检查，确认须本 session token、明确 true、设置 revision；并发 mutation 通过 busy/串行 store 控制，设置 revision 变化拒绝旧草稿。
- 窄桥不是 JS 沙箱或对已控制宿主的安全保证；uTools 本身公开 API 的隔离范围由实际宿主决定。独立 Review 需检查恶意 payload、prototype/属性边界、token/会话竞态、信任模型及本地数据隐私。
- 实施裁决：CH03 未独立审查且原生 held launch lease 尚未验证执行阶段风险与 GUID 参数兼容性，因此 CH04 集成 launch 的完整安全契约与应用调用路径，但 LAUNCH_ENABLED=false 为编译期门禁，UI 明示真实 IDE 启动待联合 Review，bridge 返回 LAUNCH_REVIEW_REQUIRED，产物检查要求门禁 false。renderer 无法修改此常量。无实际启动；待独立审查、获准 fake launcher/隔离测试及适当宿主验证后再决定解锁。未擅自放宽可信启动或使用 shell；不把代码路径已接入当作真实启动通过。
- 实施裁决：正式工程预览暂选 CH03 建议的 maxReadBytes=64 MiB、maxRecords=10,000 逻辑累计预算，由 preload 固定，保留原单文件 8 MiB、单源 10,000、候选 200、物理并发 4，超限按 CH03 partial 诊断；本轮仅正常数据扫描，正式发布限额及极端内存/性能待用户和 reviewer 确认。

## 5. 资产、构建与许可

assets/logo.png：原创 256x256 RGBA PNG，几何圆角渐变底、文件夹与终端路线标记；assets/generate-logo.mjs 用 Node 标准 zlib/fs、4 倍采样抗锯齿和原创几何形状生成，无第三方素材、字体或品牌标识。assets/README.md 记录创作来源、权利边界。首次尝试本地 PowerShell 图形脚本被当前执行策略拒绝（UnauthorizedAccess），未修改执行策略，移除本轮新增的未运行 ps1，改用 Node 生成；最终生成 4828 bytes，透明四角、中心不透明、PNG 尺寸/色型验证通过。
plugin.json 保留原双 feature code/cmds 与 win32 平台，不新建远端/修改原插件身份；更新两入口描述。项目仍 private、UNLICENSED，用户尚未确认实际 MIT 权利人，禁止公开分发。THIRD_PARTY_NOTICES.md 更新运行时实际依赖；dist 新增 LICENSE-saxes.txt 和 LICENSE-xmlchars.txt，完整原文与 docs/third-party 归档逐字节一致，未新增或升级依赖。开发依赖 esbuild/TS/@types 不随包分发。保留 CH01 镜像、clean install、audit 和 CH05 权利/发布门禁。
scripts/build.mjs 将旧 smoke 单源限制调整为 CH04 精确 preload 20 输入白名单（16 工程 TS + saxes 1 + xmlchars 3），仅允许外部 node:child_process、node:path，UI 仍单一源码、无 Node/runtime imports；静态构建验证，不能代替运行时安全审查。check-dist.mjs 白名单九个普通文件，复制资源及两许可证字节比对，manifest、CSP/script/link、PNG header、JS syntax、窄桥标记、启动门禁及允许的 runtime require 检查；继续沿用 CH01 安全清理及暂存 rename 机制。旧 smoke 构建自动替换成 CH04 工程产物，不修改已安装插件。

最终 dist（仅工程包，未安装/发布）：
| 文件 | 字节 |
|---|---:|
| plugin.json | 498 |
| index.html | 4205 |
| ui.css | 4843 |
| ui.js | 33367 |
| preload.js | 190544 |
| logo.png | 4828 |
| THIRD_PARTY_NOTICES.md | 1978 |
| LICENSE-saxes.txt | 3011 |
| LICENSE-xmlchars.txt | 1086 |

## 6. 本地自检与实际证据

| 命令/检查 | 结果 |
|---|---|
| node assets/generate-logo.mjs | 0，256x256 PNG、4828 bytes |
| npm run lint | 0，21 TypeScript files；静态层依赖及选定 API |
| npm run typecheck | 0，tsc --noEmit |
| npm run build | 0，preload 20 输入，仅两类允许 runtime imports；UI 1 输入无 runtime imports；九文件暂存校验通过 |
| npm run check:dist | 0，九普通文件、源资源和完整许可证、manifest、受限 HTML/CSP、PNG、JS 语法、工程 launch 门禁 |
| Node 内联静态核对 | 0，HTML 40 个唯一 ID，38 个字面引用均存在；PNG RGBA、四透明角/中心不透明；dist 文件大小及 SHA256、锁文件和无残留 |
| CH04 配置下正常应用独立 bundle/只读扫描 | 0，临时 Node20/CJS、实际 Node24；见下文 |
| npm ci/npm audit/业务或安全隔离测试/fake host/fake launcher/真实宿主 | NOT RUN，未获授权或未改变依赖 |

锁文件 SHA256 c16911cf641ec27728b8af126c95bf5d58e1936664d4dfbf3f742f9ba65a418c，与 CH01–03 一致。最终 dist preload SHA256 021365ea66a13dcadeb7cf882713ed8b47523e5cce3108301486b8e39a9a97c0；UI JS 00827faf5c636e1aa934a4091b23cf74e020ce5a49ce7b7f806e21f542613d06；logo fee750514f8dc097e7eaab13b6a819e2c5f6b9362d810cb1ff769ac4b2bbf204。实际 .git=false，.dist-build-* 残留 0。
自检方法：以 src/host/utools/application.ts 为入口，用既有 esbuild 临时构建到受控 .dist-build-* 下；createIdeHub(该临时根,{maxReadBytes:64*1024*1024,maxRecords:10000})，initialize、refresh、400ms 轮询 search，90s 外部 cancelRefresh 上限，完成后 suspend 并清理临时 bundle 与目录。正常只读检查没有执行 preload、DOM、真实 host API、settings save、reset、preview/confirm 或 launcher。仅脱敏记录数量、状态和诊断 code。
- 缺省设置：schemaVersion=1、writable=true、无诊断（仅逻辑可编辑，不证明实际可写）。
- 2030ms：24 项，generation 1，scanning；2438ms：42 项，scanning；完整 9922ms：progress completed，6 成功/0 失败/0 待处理，stale=false，installationStatus=complete，diagnostics=[]。
- 82 原始历史记录、42 聚合项目、36 exists、6 missing、默认可见 36；3 安装候选，0 verified。无真实项目路径/名称/原始 XML 输出；只探测项目目录，不读项目文件内容。结果与 CH03 正常扫描一致。整个命令 exit 0，10.56s；临时目录结束时只含 bundle（1 文件），已清理，未写入设置文件。400ms 轮询观测不等于精确首源耗时，不宣称满足 A13；完整项目探测约 10s 仍应优化。
过程：首次查找 CSS 时误用 styles.css，实际为 ui.css，随后读取；PowerShell 图标生成被签名策略拒绝，改用 Node，不改变系统策略。最终工程命令和正常只读扫描均成功。未执行真实 UI 验证、业务测试或安全负向输入，不把静态检查误报为这些验收通过。

## 7. 变更与遗留事项

修改：src/host/utools/contracts.ts、preload.ts，src/application/ide-hub.ts（生命周期及进度），src/ui/index.html、ui.css、index.ts，plugin.json、scripts/build.mjs、scripts/check-dist.mjs、THIRD_PARTY_NOTICES.md、assets/logo.png、assets/README.md；新增 assets/generate-logo.mjs 与本报告；dist 由构建再生成。未修改权威 v0.2 设计、前章 Review、package.json/lockfile、tsconfig、lint 规则，未新增依赖/测试。CH03 原生设置与启动实现其余部分保持原样。
遗留 CH02-R05/R09：完整进程树控制、异常 helper close 槽位恢复、SystemRoot/PowerShell/编译组件可信身份及临时环境保护仍需联合审查，不宣称已解决。R07 本轮临时集成 64 MiB/10,000 预算正常扫描，无极端量测；R08 A13 首次/完整扫描与性能基准待验证；R10 ID/偏好、设置存储/启动 lease 等 CH03 实现待独立审查。真实 launch 仍编译期禁用，不执行实际 IDE；正式宿主发布前不得忽略这些安全问题。
用户未单独确认的实施决策：预览包累计预算 64 MiB/10,000；界面 400ms 轮询、100ms 搜索防抖、每批 100 项展示；使用原生 DOM、主题 CSS、原创几何图标；安装确认独立立即保存，普通编辑采用草稿；联合审查前关闭真实启动且产物强制检查此门禁。若 reviewer 认为风险/交互不合要求，先修订再解锁；不改变既有 v0.2 产品范围。正式预算、实际版权权利人、公开兼容范围与发布尚待用户明确批准。

## 8. 联合 Review 与后续验收

按用户安排，将 CH03、CH04 一并交独立会话审查。阅读 CH03-result、CH04-result、CH02-review 最新结论及实际源码/构建产物，重点审查 Windows 句柄级设置写入与原子替换、真实启动 lease/竞态与临时 gate、SettingsStore/代次失效/桥接 revision 和 session、picker 与确认 token 信任边界、所有外部文本 DOM 渲染、生命周期暂停/轮询/迟到任务、累计预算/异常进程及依赖/许可证。真实宿主及 fake host/launcher 业务、安全隔离测试本轮未授权，全部 NOT RUN。独立 Review 报告可采用 CH03-review.md、CH04-review.md 或一个联合 CH03-CH04-review.md（建议联合文档，待审查会话明确章节结论），分别给出两个章节 PASS/FAIL、阻断项和允许进入 CH05 的条件，不自行把 CH03/04 标为已审查。
后续如用户授权：先运行合成/隔离 fake host 和 fake launcher 检查、设置临时根写入/重启/冲突/未知 schema、Windows 负向安全场景；再以独立 uTools 开发项目加载 dist/plugin.json，验证双入口、实际 runtime、焦点/键盘、主题、缩放、设置和诊断，仍不触发真实 IDE。真实启动解锁需独立安全结论与用户确认；公开发布、正式许可证及 CH05 待另行批准。本轮停止，不进入 CH05。

## 9. 联合 Review 修订一（2026-12-11）

依据实际 CH03-CH04-review.md（229 行）；原 CH03/04 均 FAIL，原报告不修改。CH03 修订及本轮完整自检证据见 CH03-result.md §11。CH04 问题均经源码核实；当前为实施者修订，独立复核待执行。

| 问题 | 本轮处理 | 状态 |
|---|---|---|
| CH04-R01 P1 | 原 renderer 自报 true 不构成人类授权。核对 uTools 官网 changelog（https://www.u-tools.cn/changelog/）确认已移除 showMessageBox，system API 仅提供已核对的文件选择等能力，不假设有可信 confirm API。新增固定 native helper consent 操作，只允许 installation/reset 两类，System.Windows.Forms.MessageBox YesNo 默认 No，确认正文由可信预览对象/固定文字生成，不接受任意 renderer message；路径显示拒绝控制字符及 bidi override/isolate，预览数据在 preload 私有拷贝中保存，消费 token 后请求独立 Windows 对话框，返回后再校验 session、revision、AbortSignal 并由原应用重新 inspect/绑定身份。进入/退出时 abort 会话并清 preview。reset 亦使用固定原生确认。 | 候选实现，未实测；独立对话框与宿主/同用户执行环境边界需复核。**SETTINGS_WRITE_ENABLED=false** 新增工程门禁：普通 update、confirm、reset 均在 action 前被拒绝，getSettings 返回只读，UI 提示并禁用编辑/清理，check-dist 强制 false。没有持久化授权或实际对话框。不得认为 P1 已验证关闭。 |
| CH04-R02 P2 | 项目列表 renderKey 不再包含 selectedId；纯选择变化只更新既有按钮 tabindex/aria-pressed，不因第一次点击销毁节点；实际可见数据变化仍重建。settings 自动轮询重绘在 select 持有焦点时暂缓；用户主动编辑/强制刷新仍允许重建。 | 部分修订；增量数据时双击/焦点、编辑控件交互仍须真实 UI 验证；未实现完整 keyed DOM diff。 |
| CH04-R03 P2 | Escape 异步确认捕获并验证原 session；生命周期外部退出/切换造成草稿丢弃时记录并于下次 ready 提示；同会话 loadSettings 不反复覆盖临时 hideMissing 筛选。恢复入口调用 CH03 recoverSettings。 | 实现修订；宿主真实 enter/out/重入/焦点行为 NOT RUN。 |

当前预览 **真实启动与设置写入均禁用**。两项 false 常量为工程阶段的保护，不是 renderer 沙箱，不自动授权加载宿主，不控制 uTools 其他公开 API。CH03-R02 的底层默认真实执行器已移除，实际执行方案仍阻断，详见 CH03-result §11.2。原生对话框方案依赖可信本机 PowerShell/WinForms 环境，不宣称可抵抗同用户 UI 自动化或被控制的宿主；用户批准且独立审查确认后才考虑启用写入。不可仅改常量解锁真实启动。

修改 src/host/utools/contracts.ts、preload.ts、src/ui/index.ts、scripts/check-dist.mjs，以及 CH03 跨层修订文件。最终 lint/typecheck/build/check:dist 全部成功，仍为9个产物文件；20 preload inputs、UI 1 input，许可证随包，两个 gate false。独立正常只读扫描：82→42，36 exists/6 missing，6来源成功，3安装、0 verified；完整10567ms。未执行真实设置、对话框、宿主、fake host/launcher、真实 IDE、异常测试；不将这些验收写为 PASS。当前不修改用户已安装插件、不安装、不发布、不进入 CH05。后续联合独立复核应区分代码整改、只读预览门禁、安全方案设计及实际验证，不要求 reviewer 擅自解锁或执行未授权测试。

## 10. 联合复核后二次修订（2026-12-11）

依据联合审查 §18 及用户明确批准的本地威胁模型、执行契约、预算与设置恢复规则，详见 DECISIONS、SECURITY-LICENSE、ARCHITECTURE §9 和 CH03-result §12。

- CH04-R01：保留 OS 原生确认候选，不改为普通 renderer 自报确认。固定中文文案、默认 No；路径显示拒绝 Unicode Cc/Cf 控制/格式字符，用户 No/取消/失效时清除内部 preview。手工来源文件选择与已有来源授权使用精确规范路径+产品绑定，词法显示 ID 不作为授权证据。confirm/reset/update 仍 gated，SettingsView 的 writable/resettable 均与门禁相与；UI 根据显式 resettable 区分可识别损坏 V1 与不可读/不可识别配置。实际 ownerless WinForms 对话框、宿主失焦/取消/会话行为均 NOT RUN。
- CH04-R02：项目列表复用同项目 ID 的 li/button，更新内容和位置，而非全表 replaceChildren；保留选择、scroll、focus。设置 select 暂缓更新后 focusout 安全补一次 render，避免结束轮询后永不刷新。数据变化时仍可能更新按钮子节点，不能据静态修订声称所有双击/焦点情况通过。实际键盘、鼠标、IME、主题/缩放仍待宿主授权验证。
- CH04-R03/R09：应用层在队列操作进入时捕获 sessionEpoch，在实际操作开始前拒绝已经 suspend/过期的未提交任务；已开始物理写入不假称撤销。UI 展示本轮与快照安装发现状态，pending 旧候选标仅供查看；路径冲突展示完整变体，搜索匹配变体。设置恢复临时失败可重新进入重试，根变化要求重新创建宿主实例。
- LAUNCH_ENABLED、SETTINGS_WRITE_ENABLED 均 false。组合工厂默认无真实执行器，即使已有新标准 spawn 代码；仅批准未来启用后由可信 preload 参数注入。没有任何实际启动、设置写入、reset 或 native dialog。

最终四项工程命令和正常只读回归成功（见 CH03-result §12.2），82→42、36 exists 含身份、6 missing、6 源成功、3 安装0 verified、完整10366ms；当前九文件 dist 已更新。首次正常回归因中文智能引号使 helper 解析失败，修复后成功，未更改系统执行策略。UI/宿主、原生确认、写入、启动、异常测试均 NOT RUN。保留独立 Review 原报告，等待再次独立复核；不进入 CH05。

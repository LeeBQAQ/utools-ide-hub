# CH05 — 发布准备预检（未放行）

2026-12-13 用户明确要求停止首屏性能优化、继续发布流程。当前仅启动发布准备预检；不将该指令解释为自动解除安全门禁、跳过独立复核、许可授权或提交市场审核。

## 当前基线与证据

H:/VibeCodingSpace/utools-ide-hub，DESKTOP-9KTS5OA，feat_v0.1 / HEAD 50d58df；保留现有未提交源码、独立审查报告及新 project-cache.ts。版本 package.json 0.1.0 / private / UNLICENSED；目标首次正式版本待批准，README 原立项状态尚未更新。
- 独立审查最新 §21：V01 21/21、V02 18/18，V03 只读准入通过；V03-R01–R04 新增改动不在该复审的通过范围。
- CH03-result §16–18、CH04-result §15–17：实施者专项与原隔离回归累计84/84（不同最终小改动之前/之后的执行边界按原记录，不冒充最新整轮独立验证）。
- 用户真实宿主反馈：新版无用安装已不可见，加载较之前明显改善但仍有初始化延迟。按用户要求不再优化首屏；该体验遗留延期，不宣称原性能目标达成、不取消 A13 测量。尚未单独确认磁盘文件实际命中、彻底重启恢复、双入口/键盘等全部交互。
- 本轮 npm ci --ignore-scripts --no-audit --no-fund（7 包）、npm run lint（22 TS）、npm run typecheck、npm run build、npm run check:dist 全部成功；preload 21 inputs，内置 child_process/path/crypto，UI 1 input 无运行导入；实际工程 dist 9 文件，双门禁 false。
- 锁文件 SHA256 71443a2eaf45e3f86e5b09fb61fe47034052af6b76c635784c7e18d729c38a38；preload d90ed51ab8a698a073b23c6bd022f815a2b651cc365bac9b1f46127120f5758e；ui 3f7cf222a45ceebce95cb124eee69c81a959430793d1afa5d019429ef403a1f0；均与上轮一致。首次 git diff --check 发现 ARCHITECTURE §11 自有记录末尾空格，仅清理该节尾部空白并复查。未执行 Git 写操作、未修改生产代码。
- 本轮未执行新增测试、84 项复跑、npm 漏洞审计或 1k/10k 性能基准；不将静态产物检查替代这些项目。

## 发布门禁及执行顺序

| 项目 | 状态 | 下一步 |
|---|---|---|
| 首屏速度 | 延期优化 | 记录现状及性能测量，不作为单纯体验整改循环的理由 |
| V03-R01–R04 | 待集中独立复核 | 聚焦版本、缓存生命周期、固定文件槽、隐私、权限、来源变化、桥与产物 |
| V03 宿主 | 部分通过 | 双入口、搜索/键盘、断网及彻底退出重进缓存；记录实际运行时 |
| V04/V05 | 未执行 | 单独授权后分阶段开启设置写入/原生确认及用户指定真实项目启动；验证保存、重启、拒绝确认、失效候选及退出 |
| A01/A12/A15 | 阻塞公开发布 | 权利人及许可授权、名称市场可用性、隐私政策及用户明确同意机制（按开发者协议核验）、本地缓存保留和删除说明、素材来源、依赖许可 |
| A13 | 待测 | 既定 1k/10k 基准和已知首屏偏差；不以优化替代测量 |
| 离线包 | 未执行 | 最终复核/授权后，用开发者工具生成 .upxs，检查文件范围/哈希、实际离线安装及回滚 |
| A16 市场提交 | BLOCKED | 完整验收及独立安全复核、用户明确批准后提交 |

官方核对：市场发布 https://www.u-tools.cn/docs/developer/basic/publish-plugin.html；离线包 https://www.u-tools.cn/docs/developer/basic/offline-plugin.html；开发者协议 https://www.u-tools.cn/docs/dev.html（隐私政策、必要数据、明确同意及权利责任）。离线打包与市场发布版本号各自独立。正式包目录仅经确认的 dist 运行产物，不能选择仓库根或用户数据目录；禁止捆绑真实缓存/设置、测试、Git、node_modules 或旧 Fork。当前工程检查硬性要求双 false，正式验收构建须显式调整构建模式及匹配的验证规则，不能直接跳过检查。

结论：发布准备已开始，正式 CH05 验收及市场放行尚未完成。优先完成一次 V03 累积变更独立复核，之后集中 V04/V05 功能验收，不再追加首屏优化。待明确授权再执行真实设置/启动、许可变更、正式包生成、安装、市场提交。


## 性能诊断补充（2026-12-13 用户授权）

用户要求加日志定位性能问题；暂不改加载算法、缓存/安全策略或正式门禁。新增 application/performance.ts，preload 启用有界 console.info [IDEHub:perf]（每实例最多400条核心事件），UI 每会话最多100条，单调时钟毫秒。固定阶段名、数字/布尔指标（含会话、PID、代次、计数），无路径、项目名称、查询词、配置内容、stderr、网络或额外日志文件。记录 host enter/composition/init/recovery/ready/notify/out，设置/缓存并行初始化命中，指定原生IO排队/逻辑结果/物理结束，根发现/历史枚举与读取/安装发现/首次来源发布/项目检查/最终发布/缓存写入/整轮扫描，UI生命周期、首次搜索/首次行DOM与后续帧近似时间。UI时间从可观察的进入通知起算，双requestAnimationFrame仅为帧近似，不等于真实屏幕呈现时间。增加构建精确模块清单一项，无依赖变化，不改变桥契约。最初 Windows cmd 单次编辑脚本超长未执行，改用忽略目录脚本后成功，未修改半套源文件。

实际诊断：复用既有 v03-persistent-process-probe.cjs 的内存变体，显式开启日志，两个独立 Node 进程、随机临时设置根，真实正常只读扫描，仅写隔离缓存，不写真实设置。原脚本未改。退出0，15.25s，清理成功。seed PID3836：init 616.76ms、首来源2016.89ms、发现5476.05ms、探测1076.45ms、发布6552.60ms、缓存写494.28ms、整轮7047ms。reopen PID23400：设置辅助进程504.12ms、缓存辅助进程511ms、设置并行初始化549.29ms、缓存命中511.92ms、完整初始化549.64ms，5条缓存恢复（含Node/esbuild开销626ms）；排队0.03–0.20ms；枚举1014.15ms、历史读取619.18ms、安装发现5104.51ms、发现整体5424.46ms、探测1137.22ms、最终发布6561.78ms、未变化缓存写路径0.32ms（未发起写helper）、整轮6562.22ms。部分阶段并行，不累加为总耗时。初步瓶颈为初始化原生读取及后台安装发现；未细分PowerShell启动/编译/文件操作，不断言具体内部原因。真实宿主窗口、首屏及多次测量尚未执行；未复跑84项全回归或正式1k/10k基准。

工程命令 lint（23 TS）、typecheck/build/check:dist 均退出0，preload22输入、UI1输入，原运行依赖列表不变；git diff --check通过（换行提示），九文件及双false门禁校验，临时目录残留0。preload SHA256 cd1468ea5a3b8508f6524137600b9b1ea4062718600a30b43bcc187fce9c036e，UI 8e668275be8c99f25c02d9533bb7c1e59845883b2f3f4228b76b63b0fe357558；lock与独立报告hash保持。无Git写操作、不覆盖已加载插件、不启动IDE。请用户重新加载后用Ctrl+Shift+I打开开发者工具Console，筛选IDEHub:perf，记录首次/重进两种情形。正式发布前复核并关闭或移除工程诊断默认启用，现阶段不改变发布门禁。官方运行调试文档：https://next.u-tools.cn/docs/getting-started/run-debug.html 。


## V03-PERF-01 有界只读 I/O 集中优化（2026-12-13）

用户“确定优化”，依据前一性能排查，实施一轮原生只读批处理及安装发现优化，不解锁发布门禁。H:/VibeCodingSpace/utools-ide-hub，DESKTOP-9KTS5OA，feat_v0.1 HEAD 50d58df，保留既有修改。使用 executing-plans 指导本会话；无 Git 写操作/独立 reviewer 调度（按原项目流程用户另开独立会话）。仅本轮新增生产diff四文件：application/discovery-ports.ts、platform/windows/local-access.ts、platform/windows/windows-query.ts、providers/jetbrains/discovery.ts。无新运行依赖、缓存/设置schema、renderer或实际启动策略改动。

实施与裁决见 ADR-18/ARCHITECTURE §12：只读微任务合并，同一取消信号，最多4项，预留inspect/settingsRead内容6MiB；设置/缓存用共同内部读信号但各自绑定身份；固定安装根以 listGroup 最多8根按原顺序扣减共享200原始名称预算，耗尽不访问剩余根；系统根检查有界并行。组内逐项 Run、独立句柄打开/关闭、Add-Type在单进程只编译一次，验证结果数和序号/格式后走原字段校验。保持原4物理槽、8秒逻辑超时、实际close释放槽及输出限制，XML独立，写/确认/launchCheck不批处理。裁决：独立根列表以顺序批处理替代无限并行，避免预算超额；某一批传输级失败/超时会使同批项失败或未知（无自动重试），保留失败诊断、部分结果及旧快照降级，不以性能优化换取安全信任。无常驻服务。Windows命令行编码长度预检26112（首次编辑版本），最终实际 PowerShell 批调用已运行通过。

### 实测前后对比

同一台电脑、同一既有真实只读应用组合的内存变体 .superpowers/perf01-baseline.cjs，每轮先独立临时目录seed，再三个独立 Node 进程reopen，共前后各四次；原脚本不改，仅开启已有性能日志，真实只读发现、临时缓存写入，不接触真实设置。优化前运行27.25s exit0、后16.61s exit0，均恢复5条、扫描正常、临时目录清理。日志 .superpowers/perf01-before.log / perf01-after.log；数据为三次reopen中位数，部分阶段并行，不可相加。非uTools真实UI耗时，样本小，不是A13正式1k/10k p95基准。

| 阶段 | 优化前3次(ms) | 优化后3次(ms) | 中位数前→后(ms) |
|---|---|---|---|
| 进程恢复 | 581/578/582 | 557/592/553 | 581→557 |
| 初始化 | 502.83/504.20/504.49 | 485.42/517.26/482.81 | 504.20→485.42 |
| 历史枚举 | 932.30/921.40/946.86 | 1016.01/951.13/954.84 | 932.30→954.84 |
| 历史读取 | 569.76/586.69/554 | 726.47/599.75/595.92 | 569.76→599.75 |
| 安装发现 | 4623.93/4601.84/4664.58 | 2209.21/1988.01/1998.29 | 4623.93→1998.29（-56.8%） |
| 项目探测 | 978.93/999.49/1024.93 | 933.79/928.87/908.50 | 999.49→928.87 |
| 完整刷新 | 5890.62/5899.95/5977.83 | 3446.06/3222.27/3195.63 | 5899.95→3222.27（-45.4%） |

首屏恢复仅约4.1%改善，仍高于拟定200–400ms；项目探测未达300–500ms；整体3.22s略高于2–3s目标，安装发现约2s。历史枚举/读取轻微波动，不宣称全部阶段加速。真实宿主需重载测量，暂不为目标扩展架构。

### 回归、自检与边界

完整复跑原探针（未改断言）：持久缓存15、内存缓存13、UI3、版本14、V01/V02真实30、会话4、故障5，共84/84 exit0（44.26s）。另使用Git忽略目录诊断探针 .superpowers/perf01-batch-probe.cjs 9/9 exit0（5.11s）：真实混合存在/缺失/junction与单调用一致、4安装检查按6MiB拆3+1、真实共享目录预算/缺失根、真实设置与缓存配对/独立写、不同信号不合并、微任务前取消不启动、畸形序号拒绝、四槽占满时排队取消、运行中取消物理结束前不释放槽。新增探针是本轮隔离诊断，非交付测试依赖；未执行恶意同用户、完整子进程树、实际宿主、全量压力与发行验收。
最终 npm run lint（23 TS）、typecheck/build/check:dist 均成功，preload22输入，原3内置依赖不变，UI1输入，九文件、双false gate、git diff --check（换行提示）、隔离临时目录残留0。lock SHA256 71443a2eaf45e3f86e5b09fb61fe47034052af6b76c635784c7e18d729c38a38，review 01cd71ea411f16b40f15164c99cb55fa3c9aea8c85344a4ea3cad5f0fcdea805 未改；preload 4c0362c80ebf03a57948564a861b8a89398d14d895209921789b7777e21e0006，UI 8e668275be8c99f25c02d9533bb7c1e59845883b2f3f4228b76b63b0fe357558（未变）。探针hash baseline 38c58aa7744093879f4a89bfcc9dba7fb1165be29ee8820dadf6bd786c83c193、batch c25d0054d3c8db35fb066b2f6cbd85c5dfbe8599fda87ee07cca292ce182a6a1；前日志 380c52e167445878df4b023a5442e3a1345e6f12873d36dfe9c015519a9b90ea、后日志37e080a8b0f7284462e293746d21e874d75e455b557f52e27df32b48bf1464f8。

当前实施及隔离验证通过，真实uTools新版性能仍待用户确认，新增批处理和累计V03变更待集中独立复核。两功能门禁未解除，不修改真实用户配置、注册表、真实IDE、已加载插件或Git，不打包、不发布；正式发行前关闭默认工程日志，继续CH05剩余授权与验收。


## 2026-12-15 V03 宿主交互确认、V04 专用构建及隔离预检

当前设备 lbq，项目 D:/WorkSpace_myself/utools-ide-hub，feat_v0.1，HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，初始工作区干净。原 H 设备离线，不能将另一机器结果当作当前实测。当前终端 Node24.12.0/npm11.6.2，实际 uTools 8.0.2.0（文件版本）；重建实施前 engineering preload/ui/lock hash 与独立报告 §22.6 一致。用户明确反馈 V03 八项交互全部通过（搜索、筛选/隐藏缺失、上下键、Enter/双击不启动、刷新、退出重进缓存、设置独立入口、禁用控件）；截图作为补充，未可靠转录宿主内嵌 Node/Electron 版本具体值。远程 UIAutomation 只见 uTools Chrome_WidgetWin_1 窗口，不能独立读取 Electron DOM；八项属用户实测，非 Agent 独立 UI 实测。V03 交互通过，不宣称额外断网、故障或正式性能基准通过。

V04 用户明确授权专用构建和设置功能验收。执行 ADR-19，变更 .gitignore、package.json、scripts/build.mjs、scripts/check-dist.mjs、src/application/ide-hub.ts、src/host/utools/preload.ts、src/ui/index.ts（7文件），并记录架构、决策及本节。默认工程 dist 仍双 false；npm run build:v04 -> dist-v04，settings true/launch false；npm run check:dist:v04 匹配；不实现 V05/Release，未知参数拒绝。编译期 flag，未定义时 fail closed，无运行时开关。CH04 P2 旧候选操作限制采用当前发现状态贯穿应用与 bridge；保留已有偏好或清除偏好、撤销确认、手工目录检查。未改变设置文件 schema、原生读写/CAS、启动授权或缓存格式。仍需要实际宿主交互及独立复核，未声称 P2 已独立关闭。V03-PERF-01-A/REL-PRIVACY-01/REL-LOG-01/REL-BUILD-01 正式发行部分等仍待闭合。

最终实际工程命令 lint（23 TS）、typecheck、build、check:dist、build:v04、check:dist:v04 全部 exit0，preload22输入、UI1输入、每模式9文件，既有内置导入白名单不变。6/6 反向模式检查通过（两个产物交叉模式拒绝；--v05、--release、重复--v04、未知参数拒绝）。实际产物门禁：dist false/false（launch/settings），dist-v04 false/true。SHA256 engineering preload e0bbae4e3c3b277ce04d4d59634b80bbc78fba4ae314c9319be807e2c9e6f565；V04 preload 8ff1b23a31906df37407554fa7409f7cdf3e305f46b8e746232fbed052369c3f；两端 ui 735b245dbe97f700778350450c6918f06dee7b56c005b3de0adf1385cd93e09b。package-lock 71443a2eaf45e3f86e5b09fb61fe47034052af6b76c635784c7e18d729c38a38，独立报告 61b0e7f13c4ffeb97a52fe59992039684632876ffbfae0bb027320553d4ef536 均未改。

实际产物隔离预检（Node执行真实 bundle、合成 host 生命周期及 mkdtemp 插件根，真实原生设置读写，正常只读发现；仅写临时设置/缓存，不触发原生对话框或真实IDE）：4/4 exit0，38.93s，临时目录清理 true/残留0。原工程 bridge 写入和 launch 拒绝；V04 launch 拒绝、非法候选偏好和伪造预览 token 拒绝；V04 原生保存 hideMissing 并核对固定设置文件；重新加载独立 bridge/应用组合后实际读回。日志 .superpowers/v04-isolated.log。当前设备没有之前八个 Git 忽略探针文件（计数0），本轮没有复跑93项，不冒用 §22 旧证据为新实现全回归；无新增交付测试/测试依赖。实际扫描44项目，非真实宿主 UI 性能验收。本轮通过的是工程构建/受控隔离预检，不是V04完整宿主验收。

下一步用户手工在开发者工具切换到 D:/WorkSpace_myself/utools-ide-hub/dist-v04/plugin.json，仅在开发验收项目测试。核对 V04 验收提示、设置可写、真实启动禁止；测试默认隐藏缺失项保存/彻底退出重进/恢复原值，来源禁用/恢复，确认可信安装时先拒绝再主动确认，等待刷新后偏好选择及撤销/重新确认，发现期间旧候选只读，取消/失焦/会话退出/60s原生确认超时和实际原生窗口行为。重置仅在确认专用验收设置内容可清理时由用户主动执行，不清除现有真实设置，不修改 IDE 文件；不要把 reset 宣称为清理展示缓存。记录宿主实际内嵌 runtime、当前数据保存结果及验收模式 hash。真实宿主完整通过前不得进入 V05。未自动加载/替换宿主插件、未写真实用户设置、未启动 IDE、未执行 Git 写入、不打包或发布。


### V04 界面反馈整改（2026-12-15）

用户实际宿主截图反馈：默认启动器下拉框宽度不一致、确认记录与对应 IDE 重复分行、IDE 安装名称容易误解为安装软件。截图同时显示用户已确认若干 IDE，不能据此认定整个 V04 矩阵通过。补充前次截图运行时：Node 20.19.1、Electron 34.5.8、win32/x64。

本轮仅调整 src/ui/ui.css、index.html、index.ts、src/host/utools/preload.ts 的目录选择标题、src/platform/windows/windows-query.ts 固定原生确认文案及 plugin.json 功能描述。默认启动器采用统一 grid 列宽，窄窗口单列；按产品+原始精确目录键合并候选与保存确认，同行提供撤销，撤销待保存显示提示；无对应有效候选的已保存记录仍可见、可撤销，身份变化提示重新确认，失效候选诊断保留。只合并展示，不以路径大小写或别名推断授权，不修改确认身份、设置格式、原生文件访问或启动安全规则。用户可见标题改为 IDE 可执行路径确认，选择已有 IDE 目录后仍通过原有产品元数据/固定启动器/身份检查核验可执行文件，非任意 exe 选择；原生确认强调不会安装/卸载软件。未读取旧 Fork 源码，仅依据用户反馈和本项目实现。

实际 lint、typecheck、build、check:dist、build:v04、check:dist:v04 全部 exit0，git diff --check 通过（文档换行提示）；每模式9文件、preload22输入、原导入白名单保持。工程双 false，V04 launch=false/settings=true。SHA256 engineering preload fb5a4d415e1ea89cd266c33a3a26eb3c3c240976dcd65fcf49103b0eefdf0a01，V04 preload c704e419eb2d378716601df7cb2bbe2253ee88fd950aae5960761ebe4abbc9e4，两模式 ui.js 9c28a1f92e149ce37eee5d0eacfb3d62cfa7bd4f409a3ab90e7444f3288308a7，ui.css 6a6b33b8b742593fcf860f7d47e2adc21959cb54682a7879bebfa7555e47a527，index.html a76f0f8654e3c4b1871c5172091c228ca9cb1823ccbccc2731ee1e1f49066841，plugin.json 64e68d4281b45977325f563713b41395ef2c53173665ad57c02a04cb2d361939。lock 和独立报告 hash 未变。本轮未重新执行完整回归、未操作真实宿主界面或设置/确认、未启动真实 IDE、无 Git 写操作。需重新加载 dist-v04 复核三项 UI 反馈及实际 V04 剩余功能，正式发行仍阻塞。


### V04 设置分组与批量操作（2026-12-15）

用户追加历史来源下拉框宽度统一、各设置大项可折叠默认收起、批量自动配置/全部确认要求。本轮仅修改 src/ui/index.html、ui.css、index.ts。历史来源、IDE 可执行路径确认、默认启动器、显示设置、扫描诊断五组使用原生 details/summary，无 open 初值；新宿主会话全部收起，同会话扫描更新不替换分组节点。历史来源操作区固定网格列宽，窄屏移除按钮换行。历史来源/默认启动器分别提供“全部自动匹配”，清除相应手动启动器偏好，保留历史文件、启停状态、已保存路径确认及其他设置，经保存生效。没有手动偏好时禁用。IDE 路径“全部确认”仅枚举当时可用的待确认双身份候选，先展示完整路径清单，再逐项复用原 previewCandidate/confirmInstallation 和原生确认；不新增信任通道，不扩大到 invalid、未发现或新出现候选。每次保存触发现有刷新，下一项等待当前轮发现可用（最多60秒），重新校验候选与预览的产品、根、启动器及双身份；拒绝、超时、错误、失效或退出停止后续，已成功保存项保留，不声称批量原子事务。只读/脏草稿/忙/候选未就绪时禁用。裁决：本轮使用逐项原生确认而非单次授权整个批次，避免修改安全桥与原生授权协议；批量配置含义是恢复自动匹配，不自动启用禁用来源或猜测未发现的路径。

初次 typecheck 报 TS2488 NodeList 不可迭代，改用 Array.from；最终 lint、typecheck、build、check:dist、build:v04、check:dist:v04 全部 exit0，git diff --check 通过（既有文档换行提示）。产物两模式均五组无 open 属性、门禁保持工程 false/false、V04 launch=false/settings=true；preload hash 保持前一节，UI js ab3d9ac8bb3e2722d14a9712968b6dd4316fe6544c32234a07d206efb4697120，CSS 9cc0a79bfbd957a48aa0699081f42f1504fe5214d75ec311c443fccb8267d2d6，HTML 1fc0de57cf3e52f37afcf7d32f0e785ae887a738db74c6acff5620b335b93d0f。lock/独立报告未改，无 Git 写操作。本轮未执行真实 UI/批量原生确认、未运行旧全量隔离回归或新增交付测试。需用户重载 V04 并实际验证折叠、批量自动匹配保存/重进、逐项确认成功及拒绝停止等；正式发行仍阻塞。


### V04 用户验收通过与项目页视觉调整（2026-12-15）

用户明确反馈“v04验收完成”，记录 V04 用户宿主验收通过（未由 Agent 独立操作宿主、未逐项取得额外日志，不推定单独清理设置等未明确证据事项通过）。用户追加参考 JetHistory 截图简化项目页及调整配色。仅参考用户提供的视觉截图，不访问或复制旧 Fork 的代码、图标、素材。当前项目 D:/WorkSpace_myself/utools-ide-hub，HEAD 4b0e466，保留既有 V04 工作区修改。

本轮仅变更 src/ui/index.html、index.ts、ui.css：缩小标题栏及验收状态提示，正常扫描详细信息移至既有设置诊断区（项目页保留扫描中/异常/旧快照提示与完整 tooltip），项目列表平铺紧凑行（最小46px，原64px），采用独立设计的文字产品标识，突出名称与路径，右侧仅显示目录异常或旧记录；完整路径、产品、最近活动及可用状态在 tooltip/无障碍标签或选中项信息保留。项目区按窗口剩余高度滚动，底部操作条压缩。浅色使用低饱和灰白与灰蓝选中态，深色跟随系统，状态语义色保留。设置分组/批量操作、查询筛选、键盘、选中项启动与候选安全逻辑不变，不新增快捷键或宿主 API，不开启 V05。

实际 lint/typecheck/build/check:dist/build:v04/check:dist:v04 均 exit0，git diff --check 通过（既有换行提示），preload 两模式 hash 保持上一节；两模式 ui.js 13c1db1f69d857f526c1b4991ec52ebd288290409a93dae9f34a51698bc126cb、CSS a262c095055baa52846185fc7862d1375acc04c013de86d69b9bb849b8747486、HTML 2fc7a836bf90b7be3911eabe29e8982d08d96073bf1cda7cb0e6805f148e9606；lock 与独立报告未变。默认工程双 false、V04 settings=true/launch=false。未新增测试或复跑旧93项，未实际渲染或操作宿主新界面、真实配置、IDE，未执行 Git 写操作。V04 已有用户验收结果保留；本轮视觉修改仍待用户重载确认，随后进行 V04 变更独立复核和 V05 准入，不宣称正式发布通过。


### V04 项目页视觉收尾（2026-12-15）

基于 feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684 的原有未提交工作区，按用户本轮要求仅修改 src/ui/index.html、src/ui/ui.css、src/ui/index.ts。项目页以搜索为主，IDE 筛选、隐藏缺失、设置、重新扫描合入紧凑工具栏；项目页隐藏重复品牌标题和常态宿主提示，保留简短 V04 启动禁止标识、扫描中/异常/本地缓存及旧快照仅供查看提示，设置诊断仍展示完整信息。保留原创 IDE 字母标识和平铺列表，Windows 字体 Segoe UI / Microsoft YaHei UI / Microsoft YaHei，项目名 15px/500、路径 13px/400，长文本省略、完整信息 tooltip 与无障碍标签（含最近活动时间），灰蓝选中/悬停与清晰焦点样式，深浅色及窄窗口响应布局。底部移除重复项目名，保留选中项目状态、选择启动器、打开项目/配置路径入口和键盘提示。保留现有单双击、Enter、方向键、Esc 行为及设置功能，不新增 Alt 数字快捷键，不变更宿主桥接、扫描、授权或构建门禁；未访问旧 Fork 源码、图标或素材。

实际本地自检（最终版本）：npm run lint（23 个 TS 文件）、npm run typecheck、npm run build:v04、git --no-pager diff --check 均 exit 0。构建输出 dist-v04/plugin.json，产物校验通过（9 个文件、preload 22 输入、UI 1 输入、V04 门禁检查通过）；diff 检查仅有既有文档 LF/CRLF 提示。未重新构建默认工程版，未新增依赖、未新增或执行测试、未操作真实宿主或 IDE、未执行外部审查、Git 写操作及发布。V04 设置可写、真实启动仍禁止。

待用户宿主确认：重新加载 V04 后核对工具栏与列表实际观感、深浅色及窄窗口、长项目路径 tooltip、扫描中/异常/缓存只读提示、设置页往返及既有分组/批量操作、键盘与鼠标选择、打开项目禁用状态。已有 V04 用户验收结论保留，本轮视觉调整尚未宿主实测。完成后停止，等待用户审核。


### V04 项目页第二轮视觉调整（2026-12-15）

基线 feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，保留原有未提交修改。已阅读 AGENTS、SECURITY-LICENSE、上一节视觉收尾及相关实现，使用 executing-plans 的原位实施思路，按用户明确约定不新增或执行测试、不创建工作树、不提交、不发起审查。仅修改 src/ui/ui.css、src/ui/index.html、src/ui/index.ts；本节为验收记录。

保留当前布局及原创字母映射/data-product，采用固定深色标识底与浅色字（蓝、绿、紫、暖灰四组），无新图标或第三方素材。浅色白底、正文 #1F2328、路径 #6B7280、分割线 #E5E7EB，焦点及选中左线 #3574F0，浅蓝选中底；主按钮 #2864D7/白字以提升文字对比。深色跟随 prefers-color-scheme，背景 #1E1F22、控件和面板 #2B2D30、正文 #DFE1E5、选中 #2E436E，焦点采用更亮的 #82AAFF。共用主题变量也作用于设置页外观，设置功能不变。禁用按钮使用显式背景/文字色而非整体低透明度。固定项目行高 46px、保留项目名 15px/500 与路径 13px/400、Windows 字体与长路径 tooltip；搜索占位“搜索项目或路径”，不改 IDE 名称检索，控件边界与搜索焦点加强，保留窄屏布局，底部键盘提示 12px。选择启动器的按钮、对话框与提示统一为“选择 IDE”；项目启动门禁相关提示改为“当前版本暂未开放项目启动”（顶部短提示），保留原候选选择与错误处理。未改变启动禁用条件：已有候选时 V04 打开项目不可用；无候选时原配置路径入口仍可用，不会启动 IDE。未加入 Alt 数字快捷键、密度切换、新依赖或任何宿主桥接/扫描/设置/构建门禁修改。

基于 CSS 色值计算（非宿主实测）：普通路径文字浅/深 4.83:1 / 8.06:1，选中路径 5.11:1 / 6.23:1，主按钮白字 5.39:1，禁用按钮文字浅/深 4.59:1 / 5.85:1，焦点对背景/控件 4.28:1 / 6.01:1，四组字母标识文字 9.38:1 以上。仅为指定颜色组合的静态计算，不宣称完整无障碍验收。

实际命令 npm run lint（23 TS）、npm run typecheck、npm run build:v04、git --no-pager diff --check 全部 exit 0（命令链 V04_ROUND2_SELFCHECK_OK）；构建输出 dist-v04/plugin.json，9 文件、22 preload 输入、1 UI 输入、V04 门禁校验通过，真实启动仍禁止。diff 仅既有文档 LF/CRLF 提示。未重新构建默认工程版，未新增/运行测试，未访问或移植旧 Fork 代码或素材，未操作实际宿主、真实 IDE、设置、Git 写操作、推送或发布。

待宿主确认：实际浅/深主题下标识、选中及键盘焦点、搜索边界、禁用按钮可读性；46px 行密度、长路径 tooltip、窄窗口工具栏、底部提示；IDE 名称搜索、筛选、扫描/缓存提示、选择 IDE、方向键/Enter/Esc/单双击及设置页往返仍正常，V04 真实启动保持禁止。完成实施后停止等待用户审核，不视为新视觉版本已经宿主验收或正式发布。


### V04 项目页第三轮细节收敛（2026-12-15）

用户反馈第二轮实际观感改善，追加七项微调。基线 feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，原工作区继续原位修改，未覆盖既有 V04 成果。本轮仅变更 src/ui/ui.css、src/ui/index.ts、src/ui/index.html：浅色选中 #E8F0FE、2px 左侧强调线、较浅灰 hover 且选中优先；独立键盘焦点轮廓；搜索及筛选/工具按钮统一 36px 高度、7px 圆角、1.5px 边框，输入焦点去除粗双环改为蓝色边框及低透明外发光；重新扫描默认中性色、hover 蓝色；浅色外框 #F2F3F5、白色项目区，深色对应分层；保留 46px 行高，强化 flex/grid 最小宽度和溢出约束，tooltip 包含完整项目名称、路径、类型、时间与可用状态；项目页右上仅保留 V04/只读预览短标签，原底部启动说明和详细宿主状态仍保留。已有 aria-pressed 选中逻辑存在，无法从截图确认实际不明显的根因，故除强化 CSS 外，仅在项目页首次渲染或原选中项不再存在时保证当前选中行滚入视区，不改变键盘/点击选择语义，不在普通后台刷新强制滚动。未改桥接、扫描、候选确认、设置或启动门禁，无第三方素材、新依赖、Alt 数字快捷键或密度切换。

实际 npm run lint（23 TS）、npm run typecheck、npm run build:v04、git --no-pager diff --check 均 exit 0（V04_ROUND3_SELFCHECK_OK，7.35s）；构建内置检查通过，9 文件、22 preload 输入、1 UI 输入，V04 设置可写、真实 IDE 启动仍禁止。diff 仅既有文档 LF/CRLF 提示。未执行测试、外部审查、真实宿主或 IDE 操作、Git 写操作、推送、发布；未重建默认工程版。待用户重载 dist-v04/plugin.json 验证首次进入及上下键选中态、hover/焦点、36px 控件、窄屏长文本及 tooltip、深浅主题、扫描/缓存/设置交互与启动禁用状态。实施后停止等待复核。


### V04 原创 IDE 徽章与列表滚动边界（2026-12-15）

用户反馈第三轮选中态、焦点和文案已满意，原深色徽章产品区分不足，列表顶部存在半行裁切。基线 feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，保留原工作区修改；本轮只改 src/ui/ui.css、src/ui/index.ts。依据 AGENTS 与 SECURITY-LICENSE 原创资产约束，保留原字母映射和 data-product，不采用 JetBrains 官方、旧插件图标或仿制产品 Logo。十种产品分别指定更鲜明的独立色板，蓝色 IJ、黄绿 PY、青色 WS、紫色 GO、金色 CL 等，使用原创非对称圆角及小几何角标。字母 14px/800，窄屏 13px/800，保留 30px/26px 徽章尺寸、46px 项目行高，深浅主题共用高对比徽章。按色值静态计算 10 种产品及未知产品字母与底色对比度 5.11:1–9.00:1，非实际渲染验收。

列表上下增加 4px 内边距及滚动留白。原 scrollIntoView 改为 revealSelected 仅调整列表 scrollTop，首次/选中项变化、方向键与点击选择时确保所选行尽量完整可见，不连带滚动外层页面，不强制鼠标滚轮逐行吸附，也不以遮罩覆盖文字。普通手动滚动中边界仍可能出现部分行；未从实际宿主定位原裁切根因，待验证首项和键盘导航。未改变选择语义、搜索、扫描、设置、桥接或启动门禁。未新增快捷键、素材、依赖或测试。

实际 npm run lint（23 TS）、npm run typecheck、npm run build:v04、git --no-pager diff --check 均 exit 0（V04_BADGE_SELFCHECK_OK，3.06s），构建内置产物检查通过，9 文件、22 preload 输入、1 UI 输入，输出 dist-v04/plugin.json；V04 设置可写、真实 IDE 启动仍禁止。diff 仅既有文档 LF/CRLF 提示。未执行测试、外部审查、实际宿主、真实 IDE、Git 写操作、推送或发布，未重建默认工程版。待用户重载核验不同 IDE 徽章辨识度、窄窗口字母和角标、深浅主题、列表首项、上下键跨视区及手动滚动。实施停止，等待用户审核。


### V04 应用图标最终微调（2026-12-15）

用户要求保留原创 IDE Hub 应用图标，仅优化暗色边缘、小尺寸状态灯及终端符号。基线 feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，保留原工作区修改。实际查看 assets/logo.png 及 assets/generate-logo.mjs，直接调整原有无依赖几何图形生成器，保持文件夹/终端图案、外形、透明角及 256x256 RGBA 格式。藏蓝渐变稍提亮，增加 4px 柔和内侧轮廓；绿点半径 11.5→13，移近窗口右上方且保持间隙；终端符号胶囊线宽 12→16，窗口及原构图不变。未加入多窗口层叠或其他复杂元素，不使用第三方图标、字体或旧 Fork 素材。源图没有 dev 角标，本轮不处理宿主开发标识或正式发布。

实际 node assets/generate-logo.mjs 生成 6742 字节 PNG，npm run lint、npm run typecheck、npm run build:v04、git --no-pager diff --check 全部 exit 0（V04_LOGO_SELFCHECK_OK，3.21s），构建产物内置检查通过。assets/logo.png 与 dist-v04/logo.png SHA256 一致：4c33919df773cbe3c61bc197d96b07029f8089109a77af4d811d266396d4563e。使用 Windows System.Drawing 从新 PNG 缩小至 16/24/32/48px，生成 Git 忽略目录 .superpowers/v04-logo-preview.png 并目视检查浅灰和暗色背景；终端轮廓清楚，16px 状态灯仍较小，属静态预览而非真实宿主效果。未修改 UI、扫描、设置、桥接、构建模式或门禁，未新增依赖、执行测试或 Git 写操作，未重新构建默认工程版，未启动真实 IDE、打包或发布。待用户重新加载 V04 检查 uTools 主入口及小图标实际表现，确认后冻结视觉设计，后续仍按原独立复核与 V05 准入流程执行。


### V04 最终用户验收与视觉冻结（2026-12-15）

用户在应用图标最终微调后明确回复“完成验收”。结合此前 V04 设置功能及多轮实际视觉反馈，记录 V04 用户宿主验收及最终视觉验收通过，V1.0 界面/原创徽章/应用图标作为冻结候选，不再开展非必要视觉迭代。该结论为用户反馈，不冒称 Agent 独立宿主验收、逐项额外测试或未单独验证的清理设置/完整兼容矩阵均已通过。

当前 lbq 原工作区 D:/WorkSpace_myself/utools-ide-hub，feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，16 个既有受控文件未提交修改，未暂存。实际执行 npm run check:dist:v04 及 git --no-pager diff --check 均通过（V04_FREEZE_CHECK_OK，只有既有 LF/CRLF 提示）。未重建用户已验收产物；本次核验九文件、V04 门禁 settings=true / launch=false 及既有产物规则。当前验收产物 dist-v04/plugin.json；以下为本次读取到的磁盘产物 SHA256，不是从 uTools 运行实例独立提取的哈希。

| 文件 | 字节 | SHA256 |
|---|---:|---|
| LICENSE-saxes.txt | 3075 | db2d2bd81e3a00ba917a9274ead0d1c70daccb57256153b0a4500c4d24d76f79 |
| LICENSE-xmlchars.txt | 1104 | 34c5712a97ed26788028028d90a760adabc83c0090953ca1aea1fa016e03b428 |
| THIRD_PARTY_NOTICES.md | 1998 | b38a80165e7e0ef4ada17b5540edf5c37d24337eb44b4914bb3b76d52d3e24f6 |
| index.html | 5361 | 13c2d02f250095aa43b10c921a7a48ae87fe007bd139f1316d62907556cedabe |
| logo.png | 6742 | 4c33919df773cbe3c61bc197d96b07029f8089109a77af4d811d266396d4563e |
| plugin.json | 532 | 64e68d4281b45977325f563713b41395ef2c53173665ad57c02a04cb2d361939 |
| preload.js | 225182 | c704e419eb2d378716601df7cb2bbe2253ee88fd950aae5960761ebe4abbc9e4 |
| ui.css | 13195 | c74bea597530e5d107df1713a718c366bb0a4b3c9ea5c890cac2e7ae1cceaec4 |
| ui.js | 51124 | 675bd8bef1e139c82c9588288c9080527ad0d7f27296b371d98950410fe0c523 |

package-lock.json SHA256 71443a2eaf45e3f86e5b09fb61fe47034052af6b76c635784c7e18d729c38a38，原独立报告 SHA256 61b0e7f13c4ffeb97a52fe59992039684632876ffbfae0bb027320553d4ef536，均未改变。

下一步：独立复核当前 V04 累积未提交变更，重点核对受控构建门禁、CH04 P2 旧候选操作限制、批量确认的逐项原生授权与停止条件、设置及 UI 交互不回退、原创资源与最终产物一致性；由用户复核结果后明确授权 V05 专用模式和真实启动项目。既有93项结果不得冒充当前版本复跑；V03-PERF-01-A、REL-PRIVACY-01、REL-LOG-01、REL-BUILD-01 正式构建部分、许可及其他发行前置仍待闭合。V05 尚未实施或授权真实启动，正式发布 BLOCKED。本次只补记验收及只读产物校验，未修改源码、执行测试、独立审查、Git 写操作、真实 IDE 或发布。停止等待用户审核。


### V04 独立审查报告回读（2026-12-15）

用户通知审核完成，实际完整读取 docs/acceptance/V04-review.md（172行），核对当前 lbq 工作区 feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684 一致，原16个受控文件未提交修改及新增未跟踪审查报告保留。报告裁决 V04 累积变更 PASS、V05 准入 PASS（须另行用户授权）、正式发布 BLOCKED。报告为静态审查和只读现存产物核对，冻结 V04 九文件哈希9/9一致；未执行新测试、重新构建或旧93项回归，不将历史证据当本轮功能验证。默认 dist 实际校验 Source mismatch: index.html，门禁仍双 false。

建议下一阶段先处理 V04-R01 P2（单项自动候选原始 ID/产品/根/launcher/双身份与实际预览及原生同意前后当前候选精确绑定，变化取消预览并要求刷新，手工目录链保持）、V04-R02 P2（重建并校验默认工程 dist，保留冻结 dist-v04），随后实施明确独立 V05 构建目录和编译门禁；V04-R03 P3 单项清除偏好等待发现的 UI 限制建议延后，保留冻结设计。上述为回读后的拟议实施安排，尚待用户确认，不视为已经修复或授予 V05 启动权限。V03-PERF-01-A、REL-LOG-01、REL-PRIVACY-01、REL-BUILD-01 正式构建部分、许可、兼容性及离线包等发行前置仍未闭合。真实 IDE 仅在 V05 构建及自检通过、用户指定可信安装/项目并明确批准后操作；当前不修改源码、审查报告或门禁，不运行测试、重建、Git 写操作或发布，等待授权。


### V04-R01/R02 修复与 V05 专用构建实施（2026-12-15）

用户确认此前回读后的 R01/R02 修复及 V05 专用构建实施计划。实际工作区 lbq D:/WorkSpace_myself/utools-ide-hub，feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，原16个受控修改与未跟踪 V04-review.md 保留，未暂存。依据 V04-review §7、ADR-19、既有 launcher 授权契约，新增 ADR-20。变更 .gitignore、package.json、scripts/build.mjs、scripts/check-dist.mjs、src/host/utools/preload.ts、src/ui/index.ts 及记录文档；未改冻结视觉布局、资产、领域设置格式、原生存储/launcher 或扫描代码。

R01：CandidateIdentity 绑定原自动发现 ID、产品、精确安装根、launcher、非空双身份，使用私有冻结值；实际可信预览返回前与原候选及当前可操作发现比较，原生同意前后比较私有预览和当前发现，变化清除/取消 token 并拒绝；手工选择目录仍独立走真实预览、原生同意与应用 fresh inspect/CAS。设置修改成功或不确定结果时同时清除私有旧预览。R01 代码整改完成，身份替换/原生拒绝等功能回归未执行，需获准后验证及复核。R02 默认工程 dist 已按当前源码重新生成并通过校验，旧 Source mismatch 问题消除。R03 P3 延后，不修改已冻结 UI。

构建模式：无参 engineering -> dist（settings=false/launch=false）；--v04 -> dist-v04（true/false）；--v05 -> dist-v05（true/true）；--release/未知/重复模式仍按源码拒绝。固定编译 define，未注入直接源码 bundle 保守关闭，原组合与 bridge 双门禁、最终 launch 安全链不放宽。新增 npm run build:v05、npm run check:dist:v05。UI 只调整 V05 模式显示，不修改视觉。实际产物仅获准生成，未加载宿主或真实启动；V05 具备既有授权下的正常启动功能，不是硬编码单项目白名单，用户须另行指定真实验收项目及可信安装。

实际执行 npm run lint（23 TS）、npm run typecheck、npm run build、npm run check:dist、npm run build:v05、npm run check:dist:v05、npm run check:dist:v04、git --no-pager diff --check 均 exit 0（V05_PREP_SELFCHECK_OK，5.65s）。构建检查九文件、22 preload 输入、1 UI 输入、原导入/CSP/复制资源/语法及对应实际门禁均通过。随后读取三套实际 bundle 唯一门禁和全部磁盘产物 SHA256；V04 9/9 与冻结记录相同，未重建或覆盖；其仍是旧验收基线，不含 R01 改进。工程及 V05 其余七资源文件 SHA256 与 V04 冻结表完全一致（LICENSE-saxes、LICENSE-xmlchars、THIRD_PARTY_NOTICES、index.html、logo.png、plugin.json、ui.css）；变动的 JS 指纹：

| 模式 | preload.js SHA256 | ui.js SHA256 |
|---|---|---|
| dist | feccf810fcaf74e0df375392773609c3f73ad82426377798c9f682165205051a | 7e7b0899c58c541d00db40e4a187ff4dcea63f255735d740a536904ec3ed4d94 |
| dist-v04（冻结，未改） | c704e419eb2d378716601df7cb2bbe2253ee88fd950aae5960761ebe4abbc9e4 | 675bd8bef1e139c82c9588288c9080527ad0d7f27296b371d98950410fe0c523 |
| dist-v05 | d30d5b2117d514b07b16c3d3c36aa06236c4c64cb96ebbda9121964df6e22baf | 7e7b0899c58c541d00db40e4a187ff4dcea63f255735d740a536904ec3ed4d94 |

lock 71443a2eaf45e3f86e5b09fb61fe47034052af6b76c635784c7e18d729c38a38、CH03-CH04-review 61b0e7f13c4ffeb97a52fe59992039684632876ffbfae0bb027320553d4ef536、V04-review 90e0634aa1ee7dd48290b15a5375b500ae3f3b5e594a2ae0f6356ef79654d032。未新增依赖或测试，未执行负向模式探针、旧93项或新隔离回归，未改历史审查、未执行 Git 写操作、真实设置/IDE、打包或发布。仅已完成工程自检，不代表 V05 功能或发行通过。

待用户审核并授权下一阶段：先获准 R01 身份替换/候选过期等隔离验证（当前设备历史探针缺失，不冒称复跑）；真实宿主使用明确指定项目与可信已确认同产品 IDE，等待完整扫描、验证旧缓存/不可用目录拒绝、真实主动启动及结果，区分 Windows 接受进程与 IDE 打开项目，避免重复/批量启动。实际 V05 路径 D:/WorkSpace_myself/utools-ide-hub/dist-v05/plugin.json。V03-PERF-01-A、REL-LOG-01、REL-PRIVACY-01、REL-BUILD-01 发行部分及许可、兼容和离线包仍待闭合。正式发布 BLOCKED，停止等待授权。


### V04-R01 与 V05 启动安全隔离回归（2026-12-15）

用户明确批准 R01 修复及 V05 启动安全隔离回归，本次仍不启动真实 IDE。实际设备 lbq，工作区 feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，Node v24.12.0。原8个历史探针在当前设备不存在，H 设备离线，未复跑历史93项。按本次明确测试授权，临时诊断脚本 .superpowers/v05-isolated-probe.cjs（Git 忽略，未新增交付测试、依赖或更改源码）使用已有 esbuild/Node vm 装载实际当前 preload 源码、IdeHub、LocalProjectCache、WindowsProjectLauncher、spawnVerifiedProcess；仅在测试 bundle 中替换 host composition 与原生同意，并注入合成 scanner/probe/inspector/store/native launchCheck/revalidator/fake executor。所有路径为合成字符串、设置和缓存为内存对象，未访问实际用户设置、项目、注册表或文件身份；子进程模块被替换为仅返回模拟 EventEmitter 的实现，未执行 PowerShell 或真实外部进程。未把 fake Yes 当作实际原生确认。三个现存真实 bundle 另在隔离 VM 中执行定义/只读 info，未触发 host enter 或真实组合。

实际命令：node .superpowers/v05-isolated-probe.cjs > .superpowers/v05-isolated.log 2>&1。日志实际 RESULT 46/46 PASS; failed=0; mockSpawnCalls=2; forbidden=0，脚本按 failed=0 设置退出码0。分类：三构建实际 gate/bridge冻结及未激活启动拒绝3/3；R01 18/18（原身份同意保存一次/重放拒绝、launcher/root更替、路径别名、launcher路径/产品变化、缺身份、预览中/同意前/同意中发现变化、模拟拒绝/超时/取消、同意后 fresh inspect 变化、host退出、renderer篡改预览不影响私有身份、手工路径独立确认、revision/token拒绝）；V05 25/25（当前合法选择/精确EXE和单参数及env、错误代次/缺失项目ID/目录缺失/未确认/跨产品/部分发现旧快照、实际缓存解码丢弃授权且generation0拒绝、模拟撤销登记/新鲜根变化/非白名单exe、最后root/launcher/project身份变化及元数据错误、模拟原生reparse拒绝传播、系统祖先不匹配、最后检查期间刷新/设置revision变化/退出、并发单飞、结果不确定不重试、实际spawn wrapper的模拟child_process成功/拒绝）。两个 mockSpawnCalls 为模拟事件，不是真实 OS 进程；只验证代码对注入端口的处理，非原生固定NTFS句柄、真实注册表、原生窗口超时计时或实际 IDE 启动的重新实测。

探针 SHA256 faaea08e7e42db5156f8c2275be1401d041d616bd64eebf5546a4e1dc5db74d2；日志 SHA256 a86a56e68a73c21dbcc42dff3aa59825d102a7101379df217a7228a04b2dee61。追加核验 npm run check:dist:v05、git --no-pager diff --check 均 exit0（V05_ISOLATED_VERIFICATION_OK，既有 LF/CRLF 提示），V05 preload d30d5b2117d514b07b16c3d3c36aa06236c4c64cb96ebbda9121964df6e22baf、ui 7e7b0899c58c541d00db40e4a187ff4dcea63f255735d740a536904ec3ed4d94；V04 preload/ui 仍为冻结指纹，未重建产物。R01 在本轮隔离覆盖范围通过，待独立复核；R02 保持已解决。V05 真实宿主及实际启动 NOT RUN，需用户另行明确指定项目、可信同产品安装与启动授权。未改真实设置、未执行 Git 写操作/打包/发布。发行前置问题保持 OPEN，正式发布 BLOCKED。本轮测试完成后停止，等待用户审核。


### V05-HOST-R01 首次真实启动失败与诊断补充（2026-12-15）

用户在实际 uTools V05 界面尝试打开项目后反馈失败，截图显示已匹配默认 IntelliJ IDEA、打开按钮可用、错误 LAUNCH_FAILED。该实际用户尝试不通过，V05 真实启动仍未验收。只读检查所选项目目录存在，查询当时未观察到 idea64 进程；不能由此断定 Windows 拒绝原因。源码 LAUNCH_FAILED 同时来自 spawn 同步异常、child error 事件及应用层意外异常，原始错误均被隐藏，现有证据不足以定位根因。

本轮仅在 launcher.ts、ide-hub.ts、ui/index.ts 增加受限脱敏诊断，不改变真实启动策略、安全校验、spawn 参数、受控环境或授权范围。保留 LAUNCH_FAILED，追加固定阶段标记：LAUNCH_SPAWN_SYNC/EVENT 加白名单 Node error.code 和有限整数 errno；未知码 UNCLASSIFIED；LAUNCH_REVALIDATE_EXCEPTION、LAUNCH_FINAL_CHECK_EXCEPTION、LAUNCH_PIPELINE_EXCEPTION 区分复核阶段。UI 仅提取白名单格式标记，不显示原始错误、路径、堆栈或环境变量；无自动重试。已验收 V04 产物未覆盖。

实际执行 npm run lint、npm run typecheck、npm run build:v05、npm run check:dist:v05、git --no-pager diff --check 均 exit0（V05_DIAGNOSTIC_SELFCHECK_OK，3.54s，既有 LF/CRLF 提示）；新 V05 preload SHA256 3269adf089ec4070fb2355d741536f040dfb5f28e4a66048c3a78af83752ea52，ui 86484b9c7835405d99319bc33407d433d3e0dcd97f1ef62828a88fa9d66afc78；V04 preload/ui 冻结指纹未变。本轮未重跑46项、未实际启动 IDE、未读取或修改用户设置、未执行 Git 写操作、未重建默认工程版。等待用户在完全重新加载 dist-v05/plugin.json 后，确认 IDE 未打开，再主动重试一次并反馈完整脱敏错误标记，依据实际原因整改。仅诊断能力已补齐，不能将其记为启动故障已解决。


### V05-HOST-R01 Windows 管理员兼容性修复实施（2026-12-15）

用户第二次宿主启动截图显示 LAUNCH_SPAWN_EVENT:EACCES:-4092，实际只读核查对应 IDEA exe 在 HKCU AppCompatFlags/Layers 存在 ~ RUNASADMIN；符合 CreateProcess 不能处理所需 UAC 的情况，仍需实际重试确认。此前用户明确指定另一个本地仓库对比 JetHistory 的 select 启动机制（exec 字符串）；本次实施未再读取、移植其代码或素材，依据微软公开 ShellExecuteEx/UAC 文档独立实现（https://learn.microsoft.com/en-us/windows/win32/api/shellapi/nf-shellapi-shellexecuteexw 及 https://learn.microsoft.com/en-us/windows/security/identity-protection/user-account-control/how-user-account-control-works）。用户确认 Windows Shell 兼容调整，新增 ADR-21、安全例外及架构§15。当前 lbq 原工作区 feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，保留既有改动及审查报告。

本轮源码变更 src/platform/windows/launcher.ts、local-access.ts、windows-query.ts、native-path.ts、src/ui/index.ts。普通 spawn 保持；最终 launchCheck 精确只读查 RUNASADMIN，明确存在才进入固定 shellLaunch 请求，非任意 EACCES fallback。沿用原四槽并在物理开始前再次校验 stillCurrent；helper 重查 flag、固定 NTFS/no-reparse、双安装/项目身份、卷/系统祖先和已验证原始 metadataBase64，释放句柄后用 .NET ProcessStartInfo.UseShellExecute=true / Verb=open 交接给 Windows Shell，绝对 EXE、固定 bin 工作目录、单独编码项目参数（含盘根末尾反斜杠双写），不执行 cmd/exec 字符串、不设置 runas、不提升宿主/helper，不修改注册表/IDE。UAC取消、拒绝、文件缺失、管理员设置变化及不确定均有固定错误提示。物理开始后可能已进入 UAC，session 退出/60秒逻辑超时不 kill helper；pending 至实际物理结束阻止其他启动，无自动重试。OS broker 可能重构最终环境，UAC 等待使名称式竞态区间可能延长，记录为明确限制；不是原子映像绑定或原生实测通过。

工程自检中发现初次把 Shell 逻辑置于 PS 后编码命令达37100字符，超过 Windows 上限；将固定函数收敛至既有 C# native source 传输，未执行过超长命令。最终以 TypeScript transpile 提取固定源码至 .superpowers/v05-shell-static.ps1/.cs（忽略目录），实测 WINDOWS_QUERY 11720 字符 / 编码31256，WINDOWS_NATIVE_SOURCE 22076 字符；Windows PowerShell Parser.ParseInput 无错误，Add-Type -TypeDefinition 编译通过（POWERSHELL_PARSE_OK、NATIVE_CSHARP_COMPILE_OK，仅编译不调用方法/执行请求）。实际 npm run lint（23 TS）、npm run typecheck、npm run build、npm run check:dist、npm run build:v05、npm run check:dist:v05、npm run check:dist:v04、git --no-pager diff --check 全部 exit0（V05_HOST_R01_SELFCHECK_OK，5.18s，原LF/CRLF提示）。三模式真实产物读取：engineering false/false、V04 true/false、V05 true/true（settings/launch）；V04 九文件9/9哈希与冻结记录一致，未覆盖。当前工程 preload SHA256 73df51f5c22accba12658c3002dae405875f1594b18f98def4d1e92f14388b58，V05 preload eeabe585a0110459fb547150590e97ffce848680bd621b96f80af7e153a8105b，二者 ui 699f1696bd72671573ee2568acdc23ce0ea5076e9dc7a04edbccd61aba66450a，其他七资源与冻结V04相同；package-lock/历史V04-review保持原指纹。未新增依赖、测试或运行46项及新Shell功能探针，未执行实际UAC/IDE启动、设置修改、Git写操作、打包或发布。现有结果仅代码与静态/编译自检通过；Shell 实际兼容、取消、重复请求/超时、原普通spawn无回归待获准隔离验证及用户实际宿主验收。V05 路径 dist-v05/plugin.json，V05 功能验收与正式发布仍未通过，实施后停止等待用户。

### V05-HOST-R01 用户启动复验与性能反馈（2026-12-15）

用户明确反馈管理员模式 IDE 已能打开，但 UAC 弹窗前约 2–3 秒，且点击宿主 X 后再次进入显示本地缓存仅供查看、扫描中、37 项旧记录及启动禁用。记录为用户报告的管理员兼容启动成功，不代表 V05 全部验收通过；UAC 取消、普通启动及新增 Shell 隔离回归尚待验证。只读核对现有实现：composition 每次 revalidate 请求 roots，手工候选再 inspect，最终 launchCheck，管理员再 shellLaunch，多个串行 helper 为待测耗时因素；尚无分段实测。refreshOnEnter 同实例、完整、同修订、非 stale、无在途、60 秒内才复用；冷实例磁盘缓存刻意不保存启动授权。截图证明展示缓存存在，尚不能确定 X 后宿主销毁的具体原因。建议核对 uTools 开发者工具「退出到后台立即结束运行」设置（https://next.u-tools.cn/docs/getting-started/run-debug.html），短时间复开比较 host.enter 的 reusedHub 和 entry.memoryHit。拟议 V05-HOST-R02：测量并合并重复启动复核，保持最终原生身份/授权校验；V05-CACHE-R01：区分隐藏与销毁，冷启动时优先重建当前来源、候选及被选项目的真实证据，不把磁盘展示缓存直接升级为可信授权。待用户确认方案及验证范围，尚未修改代码、配置、构建产物或执行新测试/实际启动，正式发布仍 BLOCKED。


### V05-HOST-R02 / V05-CACHE-R01 性能优化实施（2026-12-15）

用户确认针对管理员启动前约2–3秒等待及 X 后缓存恢复的优化。工作区 lbq D:/WorkSpace_myself/utools-ide-hub，feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684，保留原有未提交修改和 V04-review。修改 src/host/utools/application.ts、src/platform/windows/launcher.ts、src/application/ide-hub.ts、src/ui/index.ts；新增 ADR-22/架构说明。使用 executing-plans 思路，遵守 AGENTS 不新增或执行测试、不提交及真实启动的约束。已手工确认的精确当前绑定由最终原生检查承担实际身份与产品复核，不再额外 roots/inspect；管理员链设计上的串行 helper 从4到2（不含项目按需探测及队列等待），自动系统登记仍走原复核链，不承诺实际耗时。新增脱敏分段耗时指标，shellResult 包含用户 UAC 等待。

同实例完整60秒内快照可在缓存写入尚未结束时复用。冷缓存仍仅展示；仅当前来源与安装均 complete 后，以当前真实来源 accumulator 替换缓存行，允许当前代次待探测项目按需检查全部变体，与后台共享同一在途 probe；只走现有有界 FIFO，不抢占物理 helper，不等待所有项目探测完成。不对缓存 ID、路径或历史安装授权直接放行。当前选中项在 cache→fresh 时按精确产品及规范路径唯一匹配新 ID（仅 UI 选择）；selectedProbeReady 明确控制按需校验按钮，缓存等待显示更准确文案。设置、退出、刷新、修订、代次和当前候选校验保持，刷新请求立即使旧快照 stale；普通/管理员最终启动门禁保持。冷启动仍须等当前历史读取和安装发现完成，尚不能保证立即启动；未定位宿主 X 是否每次销毁进程。

实际最终执行 npm run lint（23 TS）、npm run typecheck、npm run build、npm run check:dist、npm run build:v05、npm run check:dist:v05、npm run check:dist:v04、git --no-pager diff --check 全部 exit0（FINAL_SOURCE_PATCH_OK / V05_PERF_FINAL_SELFCHECK_OK，6.14s；既有 LF/CRLF 提示）。首次远程应用层 write_file 回执长期 executing，但随后 findstr、read_file 确认实际369行完整新源码，最终本地补丁、类型检查和完整构建均通过；未重复原写请求。未新增依赖、改变缓存 schema、修改真实设置或启动 IDE，未执行46项/新功能回归或外部审查、Git写操作/发布。待获准后重点隔离验证手工绑定不匹配及原最终检查、系统路径复核无回归、冷缓存不可直接授权、当前来源部分失败、按需全部变体/身份碰撞、刷新/保存/退出/代次竞态、后台 probe 去重、同实例缓存写中重进、普通与管理员启动；宿主需重新加载 dist-v05/plugin.json 验证实际弹窗前耗时、X 后复开及选择保持。正式发布仍 BLOCKED。

### V05 前台启动与后台扫描解耦（2026-12-16）
用户要求移除等待扫描按钮及项目行扫描标签，后台扫描不得作为启动门禁。新增独立前台项目证据解析、同产品当前历史读取、安装候选复核、会话及设置修订绑定的一次性启动票据（60秒），前台原生查询优先排队但不抢占运行中的检查；保留最终原生身份校验及构建启动门禁。UI 固定打开项目，扫描状态仅顶部/诊断，冷缓存不直接授权。修改 hub-ports、ide-hub、local-access、discovery、application-scan、application、contracts、preload、ui/index.ts。上轮 UI 补丁锚点失败及远程断线，本轮恢复后修正锚点并成功落盘。实际 lint、typecheck、build、check:dist、build:v05、check:dist:v05 通过。待验证冷缓存点击、来源失效、设置/退出竞态、票据重放、候选选择、后台队列及真实 UAC 延迟；未执行功能测试或真实启动，不承诺消除2–3秒延迟，正式发布仍 BLOCKED。

### V05 轻量启动（2026-12-16）
用户确认扫描不再影响打开项目，但 UAC 仍延迟2–3秒，批准轻量启动安全取舍。修改 launcher.ts、application.ts、build.mjs、check-dist.mjs，增加 node:fs 受控导入。固定 CMD /d /v:off /s /c start，检查手工绑定和固定产品路径，拒绝 shell 特殊字符及根目录参数，保留票据和构建门禁。旧原生 launcher 保留但不接入当前组合。首次 lint 因平台依赖 provider 失败，改由组合层注入固定产品映射后 lint/typecheck/build:v05/check:dist:v05/diff --check 通过。未启动真实 IDE、未执行功能测试；待确认 UAC 延迟、取消、普通启动、特殊路径、冷缓存及 CMD 返回语义。V04 冻结产物未重建。正式发布仍 BLOCKED。

### V05 冷缓存轻量启动（2026-12-16）
用户反馈首次3–5秒、后续基本秒开，批准缓存路径参与轻量启动。复用现有7天TTL、设置摘要匹配的持久缓存，不新增文件/schema；仅 V05 启动开启时保留原始缓存行，精确匹配 ID/产品/规范路径且原记录 exists、当前唯一手工确认 IDE、无来源级启动偏好且产品偏好无冲突时，从当前设置重建安装匹配，跳过前台历史读取和原生探测；最终轻量 launcher 仍检查授权、文件目录、shell 字符及会话票据。不伪造项目身份。其他情况走原前台解析。设置修订或完整扫描完成清除快速索引。风险：缓存可陈旧或被本地篡改，当前历史成员资格不再逐次复核，接受用户批准的弱化；未新增缓存身份授权。修改 ide-hub.ts、application.ts；lint/typecheck/build:v05/check:dist:v05/diff --check 执行结果见本轮工具记录。未执行测试、真实启动、Git写操作；待宿主验证冷启动耗时及设置失效、多安装回退。正式发布仍 BLOCKED。

### V05 冷启动宿主验收结论（2026-12-16）
用户明确反馈“验收通过”。本轮冷缓存快速启动宿主验收通过；此前扫描不影响启动、轻量启动后常态基本秒开的用户反馈一并保留。未提供最终冷启动量化耗时，不填写推测值。工程自检已通过，独立安全复审及功能回归仍待执行，正式发布门禁仍 BLOCKED。未提交或发布。

### 2026-12-16 V05 收尾修复（V05-FINAL-review / ponytail-review）

用户明确要求“对这两次 review 的问题进行修复”。本轮在 feat_v0.1 / HEAD 4b0e466bcc5366cadf450e885dd0c5b9530e9684 的未提交工作区上整改；未执行 Git 写操作、未启动真实 IDE、未打包、未发布。隔离诊断探针结果见下文（位于 Git 忽略目录，不新增交付测试或依赖）。

代码与构建整改：
- 删除旧原生/Shell 启动链：`launcher.ts` 移除 `WindowsProjectLauncher`、`spawnVerifiedProcess`、`sameIdentity`、`InstallationRevalidator`、`LaunchProcess`；`local-access.ts` 移除 `LaunchCheck`/`ShellLaunchRequest`、`checkLaunch`/`shellLaunch` 及 shell 专用超时/中止/错误分支；`windows-query.ts` 移除 `launchCheck`/`shellLaunch` 操作与 admin 分支；`native-path.ts` 移除 `IdeHubNativeLaunch`、`VerifyFixedNtfs` 与不再使用的 P/Invoke；UI 删除相关死错误文案。
- 删除旧 bridge `launch` 与 `IdeHub.launch` 包装；删除 `selectedProbeReady`；冷缓存开关重命名为 `coldCacheLaunchEnabled`；`launchDiagnostic` 改为通用 marker 匹配。
- `LightweightWindowsLauncher`：手工绑定缺失返回 `INSTALL_CONFIRMATION_REQUIRED`；`pending` 改为 token + 60 秒超时（超时返回 `LAUNCH_ACCEPTANCE_UNKNOWN` 并释放）；新增 `resetPending` 并在 `IdeHub.suspend` 调用；并发启动仍返回 `BUSY`。
- 自动发现 `verified` 但未手工确认的候选：设置页显示“自动发现，待确认路径”，提供“确认路径”按钮并纳入“全部确认”；仍逐项走现有 preview/confirm/原生同意/fresh inspect/CAS。
- R06：`listDirectories` 及分组结果返回过滤前原始 `visited` 名称数，`discovery.ts` 单目录预算扣减改用 `visited`。
- R05/P1-3：构建新增 `--release`（`dist-release`）；编译期四闸门 `SETTINGS_WRITE_ENABLED`、`LAUNCH_ENABLED`、`RELEASE_ENABLED`、`DIAGNOSTICS_ENABLED`；release 启动/设置写入 true、诊断 off，v05 启动/设置写入 true、诊断 on，engineering 双 false；UI 增加 `UI_PERF_ENABLED` 编译期开关和 `bridge.info().release` 标识；`check-dist` 校验唯一闸门、探针产物清单（新构建 10 文件含 LICENSE）、桥标记与导入白名单；V04 改为冻结哈希只读校验，不再提供 `build:v04`。
- R03：重建 engineering `dist` 与 `dist-v05`；新增并校验 `dist-release`；冻结 `dist-v04` 未改动并通过 `check:dist:v04`。
- P1-1/缓存清理：`package.json` 版本 1.0.0、license MIT、移除 private；更新 `package-lock.json`；新增根 `LICENSE`（MIT，Copyright (c) 2026 LeeBQAQ，发布前请用户确认权利人署名）；更新 `README.md`、`THIRD_PARTY_NOTICES.md`；`resetSettings` 成功后将展示缓存重写为空投影，native/UI 清理提示同步说明。按用户 2026-12-16 纠正，本插件为离线本地工具，不收集/不上传数据，不保留 `PRIVACY.md` 与 Release 首次隐私同意门禁（曾短暂加入，已撤回）。
- 文档同步：`DECISIONS.md` 增加 2026-12-16 ADR-24 记录；`ARCHITECTURE.md` 增加 §17–§18 并修订旧节冲突表述；`SECURITY-LICENSE.md` 增加 2026-12-16 轻量启动/缓存修订与旧链历史标注；`RELEASE-PREPARATION.md` 更新构建/本地数据说明/交付步骤；`CHECKLIST.md` A10 更新；`src/platform/windows/README.md` 更新；修正 application-scan/ide-hub 过时安全注释。

实际命令与结果（2026-12-16，当前设备 Node v24.12.0 / npm 11.6.2）：

| 命令 | 退出码 | 实际结果 |
|---|---|---|
| npm run lint | 0 | Lint passed: 23 TypeScript files；静态层与选定 API 守卫，非安全证明 |
| npm run typecheck | 0 | tsc --noEmit 通过 |
| npm run build | 0 | dist；22 preload/1 UI 输入；10 文件；engineering 闸门通过 |
| npm run check:dist | 0 | engineering 产物校验通过 |
| npm run build:v05 | 0 | dist-v05；10 文件；V05 闸门通过 |
| npm run check:dist:v05 | 0 | V05 产物校验通过 |
| npm run build:release | 0 | dist-release；10 文件；release 闸门通过 |
| npm run check:dist:release | 0 | release 产物校验通过 |
| npm run check:dist:v04 | 0 | 冻结 V04 九文件按记录哈希及旧规则校验通过，未重建 |
| node .superpowers/v05-isolated-probe.cjs | 0 | RESULT 8/8 PASS；隔离诊断脚本，不替代真实宿主/IDE 复验 |
| git --no-pager diff --check | 0 | 仅既有 LF/CRLF 提示 |

新构建关键指纹（SHA256，读取磁盘）：

| 模式 | preload.js | ui.js |
|---|---|---|
| engineering | 23c228de60a3dd12a23ed702a0268533774eb85706ffa17407eda94cc288a9e9 | fc0cd75b7ce8307a01d2adf828a48ad0cb02f1aef49ffb3c695512f5c4fb5363 |
| v05 | 0569fc5faee380deeeb5ef1a7215db157121fc1953b5a3adafbb57ea9fb443dc | fc0cd75b7ce8307a01d2adf828a48ad0cb02f1aef49ffb3c695512f5c4fb5363 |
| release | 11a2f2d64ccd22a31c31b0d869bbc5bf23f38e5087b06451fc69133c2092965c | 7ecbe473c8724b70c29755a06633828c87dfd38e1ec41d394fbcfa463553c207 |
| 冻结 v04（未改） | c704e419eb2d378716601df7cb2bbe2253ee88fd950aae5960761ebe4abbc9e4 | 675bd8bef1e139c82c9588288c9080527ad0d7f27296b371d98950410fe0c523 |

隔离探针（Git 忽略，未新增交付测试或依赖）：新增 `.superpowers/v05-final-isolated-probe.cjs`，原 `.superpowers/v05-isolated-probe.cjs` 入口改为转调新探针，旧脚本保留为 `v05-isolated-probe-legacy.cjs`。实际执行 `node .superpowers/v05-isolated-probe.cjs`：8/8 PASS，退出码 0；覆盖 settings 默认 v1 解码、缓存快速路径、缓存清理、设置变更清快速索引与票据、轻量 launcher 参数/环境/拒绝项、pending 超时与 resetPending、R06 原始 visited 预算。探针 SHA256 36ee1021d249d5a9df1c5c644d1e92c834adf927814b5c61988c90174188d830，日志 SHA256 45c456aa3cf89a46beaf0e99ad52f3558baf4f123c9ef71d90574a4f049e8e66。该探针为隔离诊断，不替代真实宿主/IDE 复验。

未闭合/待办：R07 cmd `/c start` 退出码/UAC 语义仍未实测，仅将成功文案改为“已提交启动请求，请确认 IDE 是否打开”；R08 保持保守枚举失败关闭；P1-2：按用户 2026-12-16 纠正，本插件离线本地运行、不收集/不上传数据，不设隐私同意入口或独立隐私文件（缓存清理与本地数据说明保留）；正式发布仍需真实宿主/IDE 复验、市场名称/商标核对、离线包验收与用户发布授权。正式发布仍 BLOCKED。

### 用户 uTools 开发模式实测确认（2026-12-16）

用户明确反馈“实测已经完成了，我在 utools 开发模式已经完成了”（截图显示 IDE Hub 与 IDE设置 的 dev 图标）。该结论为用户宿主实测反馈，非 Agent 独立复验；未单独记录 Release 构建加载、离线 `.upxs` 安装/升级/回滚或市场发布。V05 私有验收据此记为完成；正式对外发布仍需用户确认 release 包与打包发布步骤。

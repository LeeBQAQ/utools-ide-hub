# CH03 / CH04 联合独立代码审查报告

审查日期：2026-12-11；审查对象：D:/WorkSpace_myself/utools-ide-hub 当前实际工作目录；设计基线：v0.2（已批准）。
结论：CH03 FAIL；CH04 FAIL。工程自检及本机正常只读扫描 PASS 不等于章节验收 PASS。P0=0，P1=5，P2=7，P3=0。当前 LAUNCH_ENABLED=false 必须保持；不得进入 CH05、公开发布或启用真实 IDE 启动。仅可在另行明确授权后考虑限定范围的宿主只读 smoke，不批准当前包进行完整交互/设置写入/启动验收。当前包并非技术上强制只读。

## 1. 审查范围、依据和约束
- 使用 Remote Desktop Commander 实际连接 Windows 开发机，核对真实文件、执行允许的工程命令；读取 Superpowers requesting-code-review、verification-before-completion，按独立 reviewer 方式开展审查。本会话即独立审查者，未声称调用不存在的第二个 reviewer/subagent。
- 依据 AGENTS.md、README.md、DECISIONS、ROADMAP、PRODUCT、ARCHITECTURE、SECURITY-LICENSE、REFERENCES、CH03/CH04 计划、验收 CHECKLIST / DESIGN-REVIEW、CH01/CH02 已有审查及 CH03-result、CH04-result。前章历史问题及延期事项按最新复核结论处理，不重新推翻已通过章节。
- 用户授权 CH03/04 合并审查，授权范围只有本报告、正常工程构建、独立应用模块构建和正常本机只读扫描。无 Git 元数据，不能声称通过 Git diff 或提交签名确认来源。
- 不修复，不执行负向用例、fake host/fake launcher、设置保存/重置、真实 IDE 启动、宿主加载、依赖安装升级、Git 写操作或 CH05；不访问旧 fork；不输出真实项目路径、名称、文件身份或原始 XML。正常扫描只输出脱敏统计。所有异常路径推论明确标为静态审查，不能视为实际复现。
- 本报告中“宿主阻断”区分完整功能宿主验证和限定只读 smoke。后者不是自动授权，须用户另行批准并限制操作；若无法有效限制，则先修复再加载。启动禁用仅是 IDE Hub 自身桥的限制，不宣称限制宿主所有其他 API。

## 2. 实际审查材料及代码范围
- 21 个 TS 源文件：src/domain/{models,projects,settings}.ts；src/application/{ports,discovery-ports,hub-ports,ide-hub}.ts；src/infrastructure/settings-store.ts；src/providers/jetbrains/{discovery,history,products}.ts；src/platform/windows/{native-path,windows-query,local-access,launcher}.ts；src/host/utools/{application,application-scan,discovery,contracts,preload}.ts；src/ui/index.ts。
- 检查 UI HTML/CSS、plugin.json、图标生成器和图标说明、scripts/lint.mjs、build.mjs、check-dist.mjs、package.json、package-lock.json、tsconfig.json、THIRD_PARTY_NOTICES.md、docs/third-party 中三份许可文本；核对 dist 中实际入口、资源、生成桥代码尾部、运行时 import、门禁、文件清单及 SHA256。产物安全判断以源代码和可重复构建/关键生成代码为依据，并非声称逐行重新审计 190KB 的全部第三方生成代码。
- 公共规范用于核对：Microsoft Learn NullString、CreateFileW、FILE_RENAME_INFO、FILE_DISPOSITION_INFO、SetFileInformationByHandle、NtCreateFile、GetFinalPathNameByHandleW、CreateProcessW；Node.js 20 child_process；uTools 官方插件配置、preload、事件、系统及窗口 API；RFC 8259 §8.1。参考资料链接见第16节。公开文档不代替实际 Windows/uTools 兼容性实验。

## 3. CH03 架构、依赖与领域模型
- 领域聚合、设置解码、安装候选选择留在 domain；application 编排扫描/快照/存储/启动授权；infrastructure 封装 SettingsFile；provider 通过受限 ports；Windows 适配器集中 native helper、子进程与路径检查；host 负责组装。未发现新增第三方 runtime 依赖、前端框架、外部服务或绕过 ports 的正式 UI 调用。
- 单产品与规范化项目路径聚合，项目原始展示路径与代表规范路径分离，未知路径单独标识；默认只隐藏明确 missing，不隐藏 unknown；项目时间取正整数有效时间最大值，排序有稳定次级键。产品不同即使路径相同不合并。正常数据 82 条→42 项。边界：JS Unicode 折叠并不等于文件身份（CH03-R06）。
- 安装选择：先检查 verified、双身份、产品一致；存在有效来源偏好则优先，来源冲突要求用户选择；其次产品偏好，再按最近活动来源的稳定版本线、最高稳定补丁/最高稳定版本；仅 EAP/unknown 或同优先级多个候选需明确选择。旧偏好不可用显示而非直接授予启动。选择 ID 由 root/launcher 双身份稳定生成，CH02-R10 在实现层已处理；身份不是内容签名。
- 结论：架构及正常领域行为 PASS（工程/静态）；Unicode/身份边界和存储/启动授权仍须修复、验证；不判整个 CH03 PASS。

## 4. CH03 扫描、资源和快照
- host/application-scan.ts:27–61 实现每轮字节及记录预算、有限并发、逐源结果通知；所有正式扫描、状态探测及持久化/启动 helper 通过应用组装的共享 WindowsDiscoveryIO，旧 CH02 单独 discovery 入口未打入正式 preload。每次文件读取仍受 XML 单文件、entry 和原候选上限约束。
- 64 MiB / 10000 records 当前为工程预览常量，不是正式产品限额的用户批准记录。reservations 在分配前扣除，成功按实际 inputBytes 回退、缺失退回、其他失败保守计入；记录超额拒绝整源并产生诊断，而非静默截断成正常空。重读/物理 I/O、旧快照加新快照的内存不等价于预算。仍需极端规模的受控测量（R08）。
- ide-hub.ts:64–139 单飞式 refresh、AbortController、revision、generation、round 当前性检查、健康来源增量 publish、最后项目探测、suspend/cancel；刷新前保留旧快照，首次健康结果替换；整体失败无健康源保留 stale，健康空可发布空集合。成功保存同步失效旧快照并排队刷新；旧回调经 current(round) 拒绝。普通失败保留已知设置，冲突/不确定应转只读及失效（R04）。
- 正常扫描实际出现 generation 1、24 项、3 源成功/3 pending，而后42项，证明有真实增量，不证明慢源/失败源/旧代迟到等隔离场景已执行。安装发现状态与项目快照的展示可能不一致（R09）；物理槽位控制加强但 helper 不退出/lease 消费及进程树仍有限制（R07）。

## 5. CH03 设置存储与路径安全
- domain/settings.ts:14–45 对 schemaVersion、集合大小、字符串、布尔值、product/version/identity 等解码；1MiB UTF-8 字节上限也在 I/O 路径落实。正常未知版本直接只读；settings-store.ts 对缺失/损坏/未知版本区分，只有损坏可申请明确重置。BOM 和首次创建的空值边界存在阻断问题（R01、R03）。
- native-path.ts:229–280、windows-query.ts:67–72、local-access.ts:203–228：设置目录来自宿主，读取时取得根对象身份/卷设备，写入按绑定复核；固定文件名、根句柄相对打开、拒绝重解析点、create-only 独占锁且 delete-on-close、随机同目录临时文件、写入 Flush(true)、最终比较和同目录 FILE_RENAME_INFO rename；正常保存路径没有将 renderer 字符串作为任意目的路径写入，也不向原文件直接覆盖内容。
- 结构复核：NtCreateFile 请求读属性/同步及所需读写/DELETE 权限，非目录创建、share0、FileCreate=2，lock 使用 DeleteOnClose；FILE_RENAME_INFO 按指针宽度布置 ReplaceIfExists/RootDirectory/FileNameLength，文件名长度为字节，RootDirectory 持有实际目录句柄；FILE_DISPOSITION_INFO 使用 BOOLEAN，1字节并非明显结构错误。文档支持相对 rename，但目标目录权限、实际封送兼容及 crash/power-loss 语义没有本机写入实验；Flush(true) 不是目录元数据持久性的证明。不能仅凭 API 名称宣称已完成原子替换验收。
- 合作写入者受锁保护；外部非合作写入在最终比较与 rename 之间仍可能改变目标目录项。当前方案缩小窗口且 rename 并不按目标名称打开后写入，不能将其宣传为对抗同用户恶意并发的严格 CAS；需明确威胁模型、失败策略和隔离验证。清理异常覆盖冲突状态需修复（R04）。
- 本机本轮仅执行缺省设置读取，未创建设置文件；真实首次保存、覆盖、重启、冲突、回滚、锁清理、未来版本与损坏重置全部 NOT RUN。结论：存储实现部分具备，验收 NOT RUN，存在 P1 阻断。

## 6. CH03 启动授权及 Windows 原生链路
- ide-hub.ts:214–233 按当前可用 generation、project ID、snapshot revision、exists 状态、同产品候选归属和 verified 双身份授权；保存中、挂起及 stale 拒绝，保存时取消在途 launch controller，异步复核后再执行 stillCurrent。不是按 renderer 自报 exe/path 直接 spawn。
- provider discovery.ts:213–248 重新验证手工确认绑定或精确 HKLM 登记与真实 Program Files 祖先、卷及 launcher；launcher.ts:27–45 重新验证 root/launcher/project，核对 product metadata 和允许相对 launcher 路径。保持目录/metadata/exe/project 句柄，使用 Volume GUID 绝对路径减少盘符重映射风险；独立参数传递、shell:false、spawn/error 结果表示 Windows 接受启动而非 IDE 已打开项目。仍未执行任何进程启动验证。
- native-path.ts:214–228、windows-query.ts:74–87、local-access.ts:100–128：helper 向 Node 输出租约数据后等待 stdin，Node 调用 consumer 再 spawn；stillCurrent 到 JS spawn 调用无 await 的改进有效，但没有实现从已持有的 exe 对象直接创建进程/证实最终映像身份的绑定。helper 意外退出、已缓冲 stdout、允许属性访问及最终按名称打开均使安全保证不足，project 路径还会由 IDE 自行打开。详见 R02。
- 文件 ID 可随文件生命周期变化或复用，不是内容完整性凭证；用户确认可写目录内的安装应有明确的内容/权限威胁模型。spawn 继承 cwd/env 的默认行为亦需审查；避免未经验证的 DLL/运行时查找上下文。
- Volume GUID 路径能由 API 返回，不等于 Node20/Windows CreateProcess 与 JetBrains 对 exe/项目路径的组合全部兼容；必须独立验证，不得失败后静默回退到未锁定 DOS 路径。
- 结论：当前真实启动链路安全验收 FAIL（静态阻断），执行验收 NOT RUN，保持编译期 false，不能进入解锁阶段。

## 7. CH04 宿主协议、生命周期及桥
- manifest 维持相对 HTML main、preload、logo、两个 feature；官方 API 文档的 enter/out 事件、showOpenDialog、getPluginLocalDataPath、outPlugin 等提供接口依据，Node20/Chrome132 构建目标与当前宿主文档契约方向一致。具体返回值、执行上下文、生命周期及 Windows 文件选择仍需实际宿主验证。
- preload.ts:12,19,32–63,65–152：固定 LAUNCH_ENABLED=false；以 Object.freeze + 不可写不可配置 window.ideHub 暴露窄接口；输入 ID/产品/类型/长度、settings JSON、revision、session、busy、候选集合、dialog 返回路径校验；输出去异常栈的通用错误。手工来源必须已知或本 session 选择；updateSettings 不允许自报新安装身份；真实预览后确认重新验证并消费 token。
- enter/out 使用 session 切换、清理 chosenSources/preview、suspend/resume，初始化只一次，旧异步通知有 session guard；UI 停止轮询及 query 定时器。退出期间已提交写操作不应被误说为回滚；冲突后重新进入的恢复不完整（R05）。
- bridge 本身没有任意 fs、exec、shell、自由路径 launcher 入口；搜索、设置选择和确认均为特定能力。但冻结对象不构成 renderer 安全沙箱，也不能阻止 renderer 调用已暴露的合法方法。确认布尔值和 token 并不是独立的人类授权证明（CH04-R01）；不能将 UI modal 描述成安全边界。
- 构建后的 dist/preload.js 4038 行，实际核对末185行：action/preview/confirm/update/reset/launch/enter/out 与源一致，launch 分支先拒绝 disabled 再调用 h.launch。当前桥无法通过传入参数打开 gate。

## 8. CH04 界面与交互
- 实际检查 HTML 40 个唯一 id、TS 38 个字面 el 引用均存在。DOM 动态内容使用 textContent、元素构造及属性赋值，未发现 HTML 字符串注入、远程脚本、网络请求或不受信任的动态链接。UI bundle 无 Node imports，CSP 维持本地资源限制。
- 搜索 100ms debounce、扫描 400ms 轮询、列表每页100项和 more、方向键/Enter/Escape、选择详情、显式候选选择、源添加/禁用/移除/配对、设置保存/放弃/清理/预览确认等实现完整度较高。没有执行 fake DOM/host、人工键盘操作、可访问性或视觉验收。
- renderProjects 重建节点可能破坏双击/焦点，settings 重建会影响当前编辑控件；生命周期/草稿丢失反馈及 Escape 会话检查须改善（CH04-R02/R03）。源偏好和当前安装快照对齐还受 CH03-R09 影响。
- 当前真实启动 disabled，UI 提示待联合审查，候选确认/设置写入未禁用；完整宿主交互验收不批准。结论：界面静态实现及构建 PASS，CH04 安全/交互验收 FAIL。

## 9. CH01、CH02 回归及遗留
- CH01 lint/typecheck/build/check:dist 正常；manifest 双入口延续，临时 smoke 已替换为正式 bridge；第三方许可完整文件随包。无新依赖、锁文件不变；镜像绑定历史 P3 仍按原决定延后，发布前 clean install 复核。
- CH02 provider XML 安全解析/限制、安装发现、本地路径检查仍由原模块承担；只读链路继续使用 handle-relative no-follow，未观察到新增正式扫描入口绕开共享 I/O。
- CH02-R05：逻辑 timeout 与物理槽位分离有改善，helper 树/不退出剩余风险合并 CH03-R07。R07：累计预算工程实现已有，正式值/压力验收合并 CH03-R08。R08：首批和完整扫描未稳定满足目标，合并 CH03-R08。R09：系统组件与继承环境信任仍存在，合并 CH03-R07。R10：稳定对象 ID 已落实，身份变化、旧 ID 降级仍待获准隔离验证。不得把未运行的前章负向测试登记为通过。

## 10. 独立工程自检（实际执行）
环境 Node v24.12.0 / npm 11.6.2，现有 node_modules；未安装或升级。命令退出码均为 0：
- npm run lint：21 TS；npm run typecheck；npm run build：preload 20 个精确白名单输入，外部 runtime imports 仅 node:child_process/node:path；UI 1 输入，无 runtime import。
- npm run check:dist：九文件清单、相对入口、CSP、PNG、JS 语法、许可与门禁检查；npm ls --all --depth=0：依赖与既有锁定版本一致。
- 独立内联静态检查：40 个 HTML id 唯一、38 个 TS 字面引用存在；PNG IDAT 解压符合 256×256 8bit RGBA，透明角/不透明中心；没有重生成 logo 源资产。
- 独立应用构建：esbuild entry src/host/utools/application.ts，node20 CJS bundle，19 inputs；以实际 Node24 运行，不能等同宿主 Node20。临时目录 .dist-build-*，只生成 bundle；最终删除该 bundle 及空目录。没有持久化设置写入。
- 正常只读扫描使用 64MiB/10000 工程预算，90s 取消上限仅用于此次验证，400ms 轮询，initialize/refresh/search/listSources/listInstallations/suspend；进程退出0，实际 11.48s。未走 fake host、实际 preload 初始化或 launcher。

## 11. 独立本机正常只读扫描结果
| 项目 | 实际观测 |
|---|---|
| 设置 | 默认 schemaVersion=1，逻辑 writable=true；无设置文件生成 |
| XML 来源 | 6 成功 / 0 失败；82 条原始记录；诊断 HISTORY_HIDDEN=1 |
| 聚合 | 42 个：IDEA 24、PyCharm 16、CLion 2 |
| 状态 | exists=36，missing=6，unknown=0，默认可见36 |
| 安装 | IDEA 2026.3.0、PyCharm 2026.1.2、CLion 2025.3.2，均 HKCU needsConfirmation；verified=0 |
| 增量 | 2.419s 首批24项、3/6源；2.828s 全42项、6/6源 |
| 最终 | 10.664s；generation=1，stale=false，completed，installationStatus=complete，无全局失败诊断 |
| 现场清理 | 临时目录仅 bundle，已清理，.dist-build-* 残留0；.git 不存在 |
上述结果与实施报告口径一致。400ms 轮询观测不是精确首个 XML 完成时刻或标准性能基准；首次结果仍超过2s。无真实路径、名称、身份、XML 输出；没有设置写入或启动结果。

## 12. 实际产物、许可与指纹
| 文件 | bytes | SHA256 |
|---|---:|---|
| index.html | 4205 | 562FA72B56139D8BA6B052313D255A16DBFB32B350743970A8E9A3D438BBF9CD |
| LICENSE-saxes.txt | 3011 | 0FAC2374380621B22E6B50451057721A9C52935B02D16D106A9F04897F061D0E |
| LICENSE-xmlchars.txt | 1086 | 45D196313C2647D313CC65CA9B093D2D6974B64D35EE7346F2C60C9D518DFF2C |
| logo.png | 4828 | FEE750514F8DC097E7EAAB13B6A819E2C5F6B9362D810CB1FF769AC4B2BBF204 |
| plugin.json | 498 | 0A5CC1DD6CECC3DB902828ECC5DF41324DA5113F11C5C561442F765B24877155 |
| preload.js | 190544 | 021365EA66A13DCADEB7CF882713ED8B47523E5CCE3108301486B8E39A9A97C0 |
| THIRD_PARTY_NOTICES.md | 1978 | 5F085A5CAAE52429754141743B1AD43F96881464F35499E3C74A228CCDF72587 |
| ui.css | 4843 | A215EFB5B3F8676880E0E6F7ACC9932B96537A49691F2526D260DEC1FB164DAD |
| ui.js | 33367 | 00827FAF5C636E1AA934A4091B23CF74E020CE5A49CE7B7F806E21F542613D06 |

package-lock.json SHA256=C16911CF641EC27728B8AF126C95BF5D58E1936664D4DFBF3F742F9BA65A418C，与前章复核一致。TS 5.9.3、esbuild 0.25.12、@types/node 20.19.43、saxes 6.0.0；传递 xmlchars 2.2.0。两份运行时许可复制并经过产物校验，开发依赖许可归档。图标有独立生成器，不能仅凭 hash 证明权利来源；正式发布仍须确认权利、许可、干净安装及产物一致性。本轮未访问旧 fork。

## 13. 问题清单（CH03）
以下均为静态推导，除明确标注的正常性能观测外未进行问题触发实验。P1 为本轮阻断，P2 为已定位的后续整改/复核事项，非全部必须在只读 smoke 前完成。每项门禁按完整宿主功能验证/真实启动/发布与 CH05 区分。

### CH03-R01 [P1] 首次保存的 null 与空文件语义在 PowerShell/.NET 边界丢失
- 定位：src/platform/windows/local-access.ts:203–228；windows-query.ts:67–72；native-path.ts:229–233,254–263,276–280；settings-store.ts:17–43。
- 依据：v0.2 设置首次创建、CAS、缺失/损坏区分；PowerShell NullString 文档明确其用于向具有 string 参数的 .NET 方法传递真正 null。
- 证据：TS 用 expected=null 表示文件不存在，helper 对 req.expected null 赋 $null，再传给 C# ReplaceSettings(string expected,string content)。PowerShell 5.1 的 string 参数绑定存在将普通 null 转换为空字符串的语义；未显式传 NullString 或独立存在标志。ReadSettings 缺失时是 C# null，而存在零字节文件的 Base64 是空字符串。比较和 rename replace flag 使用 expected 是否 null，故首次写入可能被当冲突；若空文件和不存在被混用也会破坏 CAS。此为源码+公开绑定契约推导，不是已实际写入复现。
- 影响：新装用户可能不能首次保存，确认安装/来源设置无法持久化，冲突转只读并失效快照；基本设置闭环阻断。
- 修复：协议显式携带 expectedExists 布尔与内容，C# 内判断，或严格使用可保留真正 null 的封送并核验；不得以空字符串替代缺失。获准后在独立临时数据根验证缺失→创建、空文件、后续覆盖、冲突以及重启。
- 门禁：CH05 阻断；完整宿主/设置写入阻断；只读 smoke 不单独阻断；真实启动与发布阻断（设置授权无法闭环）。

### CH03-R02 [P1] 启动租约没有把最终执行对象与已复核对象绑定
- 定位：src/platform/windows/native-path.ts:214–228；windows-query.ts:74–87；local-access.ts:100–128；launcher.ts:19,27–45；provider discovery.ts:213–248。
- 依据：v0.2 安全启动、真实对象身份、禁止重解析点/不可信启动器、退出取消；CreateFileW share 属性访问规则、CreateProcessW、Node child_process。
- 证据：helper 复核并输出路径/身份后等待 stdin；Node 收到数据即消费，stdout 可能已经缓冲而 helper 已退出，close 回调晚于 data；没有一个能证明实际创建进程时目标对象仍与已复核对象绑定的原子机制。即便 helper 活着，ShareRead 主要限制普通读写/删除权限共享，不保证属性/扩展属性访问全部被禁止；no-follow 是打开/检查行为而非后续名称解析的永久属性。Volume GUID 解决部分盘符风险，不保证目录命名空间及 CreateProcess 最终映像对象不变。spawn 接受后释放租约，项目由 IDE 后续自己打开，不能声称其使用的就是已验证项目句柄。
- 影响：并发修改、异常终止、路径/属性变化或不可信执行环境下，最终运行/打开对象可能与验证对象不一致；是否可在当前机器触发未实验。当前 gate=false，因此未发现可通过现行 bridge 直接触发真实 IDE 的 P0 路径。
- 修复：在可审计的 Windows 执行方案中明确最终进程映像和对象身份保证、租约有效期及异常终止策略；在 spawn 前的同步 stillCurrent 基础上补齐 OS 边界。必要时限定受支持卷、安装目录权限/可信内容策略、受控 cwd/env；若无法给出严格保证，明确威胁模型及经用户批准的降级，不得静默回退。获准后用受控非 IDE 可执行文件验证租约/取消/路径兼容性，真实 IDE 启动另授权。
- 门禁：CH05、真实启动解锁、发布均阻断；当前 false 下只读 smoke 不单独阻断；不批准完整启动功能宿主验收。

### CH03-R03 [P1] BOM 可使可识别的未来 schema 降为可重置损坏
- 定位：src/platform/windows/local-access.ts:218；src/domain/settings.ts:42–45；src/infrastructure/settings-store.ts:23–29,45–53。
- 依据：v0.2 未知 schema 必须只读、不得被旧版本覆盖；RFC8259 §8.1 对 BOM 的解析兼容说明。
- 证据：TextDecoder(ignoreBOM:true) 保留 U+FEFF 用于原始字节 CAS；decodeSettingsText 直接 JSON.parse，带 BOM 的 JSON 即使含未来 schemaVersion 也会成为 SETTINGS_CORRUPT；store 对损坏允许确认重置。这样无法识别未来版本并可能覆盖。无 BOM 的未来版本分支本身正确。
- 影响：例如外部 Windows 工具保存带 UTF-8 BOM 的有效未来版本设置，旧插件可能把它当可清理损坏文件。当前未执行此数据的写入/重置。
- 修复：保留 CAS 原始字节或原文，在独立解析视图兼容 BOM，先识别 schema；未知/不可安全判定版本保持只读，损坏恢复需要明确区分，不覆盖未来设置。
- 门禁：CH05、完整设置宿主验证及发布阻断；只读 smoke 不单独阻断；真实启动解锁前必须修复设置授权边界。

### CH03-R04 [P1] 清理失败覆盖主冲突，失效保护可能未生效
- 定位：src/platform/windows/native-path.ts:234–242,276–280；local-access.ts:224–228；src/infrastructure/settings-store.ts:32–43；src/application/ide-hub.ts:149–176。
- 依据：v0.2 设置 CAS、冲突/状态不确定禁止继续授权、保守错误语义。
- 证据：写入临时文件后再次比较，检测变化抛 SETTINGS_CONFLICT；finally 中 MarkDelete 也可能失败并抛 SETTINGS_TEMP_CLEANUP_FAILED，C# finally 异常会覆盖原异常。随后 store/hub 仅对已识别的 SETTINGS_CONFLICT 或 SETTINGS_SAVE_UNCERTAIN 进入保护/失效。清理失败与已检测冲突组合时，返回值无法保证携带主冲突；同理应审计 commit 后任何异常是否正确归为不确定。
- 影响：外部设置变化已被检测但应用可能继续使用之前的可写状态/授权；临时文件遗留。当前 launch disabled；未触发外部并发写或清理故障。
- 修复：保留主错误及独立清理诊断；记录提交阶段和结果，无法证明未提交时归 SAVE_UNCERTAIN，检测到冲突必须失效而不是依赖最终异常名称；再执行受控故障注入验证。
- 门禁：CH05、完整设置宿主验证、真实启动解锁、发布阻断；只读 smoke 不单独阻断。

### CH03-R05 [P2] 冲突后的重新进入不能保证恢复
- 定位：src/application/ide-hub.ts:53–62,154–176；src/host/utools/preload.ts:128–152；settings-store.ts:17–43。
- 依据：v0.2 冲突/只读提示、宿主重新进入与可恢复生命周期。
- 证据：初始化任务缓存，preload 用 hub??= 并在 out suspend 而不销毁；冲突导致 writable=false 后普通 outPlugin(false)/enter 可能复用原 hub 与已完成 initTask，不重新读取设置，用户收到重新进入提示却仍无法恢复。属于静态生命周期推导，真实宿主是否重建 renderer 未实测。
- 影响：设置长期只读、需完整销毁/重启才能恢复。修复：明确 reload/reinitialize 的安全条件，等待不确定 helper 的物理结束后重读并重新绑定身份；不要清除不确定状态后立即重写。
- 门禁：不单独阻断 CH05/限定 smoke；正式宿主错误恢复验收、解锁/发布前应处理。

### CH03-R06 [P2] 词法 Unicode 折叠与真实路径身份不是等价关系
- 定位：src/domain/projects.ts:63–104；src/platform/windows/native-path.ts 的 case-sensitive/reparse 校验及项目探测。
- 依据：v0.2 同项目去重与不同对象不误授权；Windows 文件系统大小写规则。
- 证据：JS lower-case 作为聚合键，代表路径单独探测；一般 NTFS 忽略大小写场景符合预期，case-sensitive 路径被 native 检查保守拒绝。但 JS Unicode 折叠与 Windows 卷的名称比较规则并不保证相同，碰撞时只探测代表路径，会合并其他来源/活动时间/偏好，不能证明两个对象同一。不存在本轮真实碰撞证据。
- 影响：特殊 Unicode/别名项目可能误合并或选择与来源不同的代表；正常样本无此现象。修复：保留原路径变体及碰撞诊断，使用真实身份或受支持文件系统明确等价规则合并；身份无法确认的冲突不自动授权。无需改变常规词法键的 UI 用途。
- 门禁：不单独阻断 CH05/普通只读 smoke；边界须在真实启动/发布前明确处理或限定支持范围。

### CH03-R07 [P2] 进程树、租约消费及宿主执行环境仍未完整受控
- 定位：src/platform/windows/local-access.ts:43–139；launcher.ts:19；src/host/utools/application.ts；关联 CH02-R05/R09。
- 依据：v0.2 并发4、超时/取消、可信系统组件与环境、资源释放。
- 证据：共享 I/O 队列，逻辑超时立即返回，物理槽位直到 close 保留；此点优于前章。kill 未确认、子进程树或 close 永不发生时槽位可长期占用；租约 consumed 后取消监听/计时器解除，若 consumer 一直不 settle/helper 不退，仍可能卡槽。PowerShell/Add-Type 依赖 SystemRoot/系统组件及继承环境，未独立确认真实系统 helper 身份和完整子进程树；spawn 默认继承环境/cwd。
- 影响：异常情况下所有槽位被占导致后续探测/设置失败；启动环境可能不满足安全假设。正常扫描未观察到。修复：设计有界租约/consumer 完成、进程树终止与物理状态观测、不可恢复提示；可信系统目录/组件身份及最小必要环境核验；不要逻辑释放仍在运行的物理槽。
- 门禁：不单独阻断 CH05/可信本机限定 smoke；异常/完整宿主验收及解锁/发布前复核。真实 launch 相关部分与 R02 联动。

### CH03-R08 [P2] 预算和完整扫描成本待正式验收
- 定位：src/host/utools/application-scan.ts:27–61；preload.ts 工程预算常量；ide-hub.ts:64–139；CH02-R07/R08。
- 依据：v0.2 增量首屏性能、全轮有界、预算需批准。
- 证据：字节/记录 reservation 有逻辑上界和拒绝诊断，但不计全部重试物理字节、旧新快照、同时解码对象及最终每项目 helper 开销。当前 64MiB/10000 为工程预览设置；本轮观测首批2.419s、完整10.664s，首批尚超2s，实际只有42个聚合项目，不能推定10000项目压力可接受。
- 影响：大历史集合扫描时间/内存可能远超体验目标；本轮没有压力实验。修复：由用户批准正式预算，记录排队/IO/解析/探测/渲染耗时及内存，优化批处理、限时和优先级且不得降低安全检查，按 CH05 性能标准验证。
- 门禁：不单独阻断 CH05/限定 smoke；正式性能发布门禁，非直接启动安全阻断。

### CH03-R09 [P2] 旧项目快照与当前安装发现状态展示可能混淆
- 定位：src/application/ide-hub.ts:99–139，listInstallations/search；src/ui/index.ts 的 scanText/openSelected。
- 依据：v0.2 stale 旧结果提示、安装发现失败/partial/complete 明确区分。
- 证据：当新轮无健康源且失败时保留旧 stale 项目快照；search 返回快照中的 installationStatus，而 listInstallations 可能来自 latest round，导致当前安装发现失败却显示旧 complete，或项目中的候选 ID 与列表不是同一时点。启动仍以授权快照/复核为准，未发现此展示问题直接越权。
- 影响：用户误解当前扫描状态、候选选择不一致。修复：区分 currentRound.status 与 snapshot.installationStatus，并提供同代候选或明确标记旧/新来源。获准后验证整体失败/部分失败/刷新中。
- 门禁：不单独阻断 CH05/只读 smoke；正式交互及发布前处理，不是独立启动解锁阻断。

## 14. 问题清单（CH04）

### CH04-R01 [P1] 安装确认与重置的人类授权依赖 renderer 自报布尔值
- 定位：src/host/utools/preload.ts:59–63,93–105,118；src/application/ide-hub.ts:179–210；src/ui/index.ts:235–253,284。
- 依据：v0.2 手工安装用户确认、设置清理明确二次确认、renderer 不可信输入/窄桥。
- 证据：真实 preview token、session、revision、一次性消费及重新 inspect 均有价值，updateSettings 也阻止自报身份；但同一 renderer 可通过 previewCandidate 获得 token，再调用 confirmInstallation(token,true,revision)，无需独立可信人机确认，resetSettings(true,revision) 同理。正常 UI modal 只是调用方代码，不能证明恶意调用者确实经过人类确认。冻结 bridge 不限制对已暴露方法的合法调用。此问题不是说可传任意 exe 或当前 gate 可绕过。
- 影响：若 renderer 执行被控制或非 UI 调用者利用 bridge，可使已发现待确认安装获得持久授权，或清理已知可重置设置；即使当前禁止真实启动，持久确认会影响后续启用版本。是否发生未实验。
- 修复：在可信宿主/授权层提供真实用户确认并绑定实际预览对象、产品、session、revision、单次 nonce；reset 亦必须可信确认。或明确并经用户批准信任整个本地 renderer 的威胁模型，不能继续声称抵抗恶意 renderer 自报确认。保留现有 payload/身份复核，避免暴露任意对话框能力。
- 门禁：CH05、完整宿主设置/确认验证、真实启动解锁及发布阻断。仅另获授权、无设置变更的限定 smoke 可考虑；当前包没有全局只读门禁。

### CH04-R02 [P2] 列表与设置全量 DOM 重建影响双击和编辑焦点
- 定位：src/ui/index.ts:70–94,194–230,260–266。
- 依据：v0.2 双击/键盘选择、轮询不干扰编辑、可访问性。
- 证据：render key 包含 selectedId、可见项目等；首次点击未选项目触发 renderProjects 和 replaceChildren，原点击节点消失，后续 dblclick 对原目标的连续事件不可靠。设置列表在扫描状态改变/轮询重绘时也可能销毁当前焦点/select。已有选择焦点恢复降低问题，但不能保证双击和编辑控件保持。
- 影响：双击偶发失效、焦点跳动、编辑中断；未运行 DOM/fake host，实际表现待验证。修复：稳定 keyed DOM、只更新状态/文本、保留编辑控件及焦点；获准后验证双击、Enter、轮询中编辑和分页。
- 门禁：不单独阻断 CH05/限定 smoke/真实启动安全；完整 UI 及发布前处理。

### CH04-R03 [P2] 草稿与退出/重新进入的交互边界不足
- 定位：src/ui/index.ts:40–45,150–156,285–300；src/host/utools/preload.ts:128–152。
- 依据：v0.2 编辑草稿、切页/退出、旧 session 异步结果隔离。
- 证据：普通页面切换可保留 draft；onLifecycle 对 enter/out 清空草稿和对话框，宿主外部退出或 feature 切换可能无明确丢弃提示；Escape 异步确认后的 exit 调用没有像其他 modal 操作一样显式校验原 session。settings reload 会重置默认 hideMissing，临时筛选偏好也可能受轮询/切页影响。
- 影响：未保存编辑丢失、筛选跳变；极端会话切换可能把旧退出意图作用于新 session，未观察实际宿主触发。修复：清楚定义宿主不可拦截退出与内部切页的草稿策略，记录/提示丢弃；每个 await 后检查原 session，区分临时筛选与持久设置，确认关闭/重进不会复活旧操作。
- 门禁：不单独阻断 CH05/限定 smoke/真实启动安全；完整 UI 与发布前复核。

## 15. 分级裁决、整改顺序和未执行项
| 章节 | P0 | P1 | P2 | P3 | 章节结论 |
|---|---:|---:|---:|---:|---|
| CH03 | 0 | 4 | 5 | 0 | FAIL |
| CH04 | 0 | 1 | 2 | 0 | FAIL |
| 总计 | 0 | 5 | 7 | 0 | CH05 BLOCKED |

第一阶段：修复 R01/R03/R04 的存储协议与错误状态；R01(CH04) 可信确认；仍保持 LAUNCH_ENABLED=false。对本次静态发现逐项复核。第二阶段：R02 安全执行方案与明确可信系统组件、支持范围、威胁模型；R05–R09 和 CH04-R02/R03 分配明确整改与验收责任，保留先前 CH02 安全约束。第三阶段：只有用户另行批准才执行相应隔离/host/真实启动实验。不得把检查结果写成已执行验证。
NOT RUN：单元/负向/压力/故障注入、fake host/fake launcher、实际设置首次创建/覆盖/冲突/重置/回滚/重启持久化、未来 schema/BOM、Windows reparse/TOCTOU/lease 终止、实际 uTools 双入口和退出/重进、真实 UI 键盘/双击/焦点/视觉、真实 IDE 启动/映像及项目打开、Node20 宿主兼容性、依赖 clean install、最终发布验证。正常只读扫描和构建不替代这些证据。

## 16. 公开规范参考与设计影响
- https://learn.microsoft.com/en-us/dotnet/api/system.management.automation.language.nullstring
- https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilew
- https://learn.microsoft.com/en-us/windows/win32/api/winbase/ns-winbase-file_rename_info
- https://learn.microsoft.com/en-us/windows/win32/api/winbase/ns-winbase-file_disposition_info
- https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-setfileinformationbyhandle
- https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getfinalpathnamebyhandlew
- https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessw
- https://learn.microsoft.com/en-us/windows/win32/fileio/reparse-point-operations
- https://nodejs.org/docs/latest-v20.x/api/child_process.html
- https://www.rfc-editor.org/rfc/rfc8259#section-8.1
- uTools 官方文档 https://www.u-tools.cn/docs/ ：插件配置、preload、事件、系统对话框、窗口与本地数据目录；以实际宿主版本验证为准。
无需推翻已批准 v0.2 的分层、候选匹配、扫描与桥结构。需要补充或明确批准的事项：可支持的 Windows 启动对象绑定及剩余风险、对同用户并发/可写安装内容的威胁模型、可信确认边界、正式累计预算。任何削弱原安全要求的方案须先用户批准并更新设计，不能由 reviewer 静默改变。

## 17. 最终门禁与签署
| 验收事项 | 本轮裁决 |
|---|---|
| CH03 独立审查 | FAIL（4 P1） |
| CH04 独立审查 | FAIL（1 P1） |
| 工程自检/构建/正常本机只读扫描 | PASS |
| 当前工程预览包 | 不批准完整宿主功能验收；仅在另行授权、无写入/确认/重置/启动的受控范围内考虑只读 smoke；本轮未加载宿主 |
| 设置写入、原子替换及持久化 | NOT RUN，静态有阻断 |
| 实际 Windows 启动执行验证 | NOT RUN；安全实现审查 FAIL |
| LAUNCH_ENABLED=false | 保持，禁止解除 |
| CH05 | BLOCKED，不建议进入 |
| 公开发布 | BLOCKED |
本次审查只写本联合报告；允许的构建产生 dist，受控临时 bundle 已清理。未修改源码、计划、旧审查报告、实施结果、锁文件、配置与用户数据；未执行设置写入、重置、宿主加载、真实/假启动、负向测试或下一章节。待用户与实施会话依据本报告整改后再独立复核，停止。


## 18. 第一轮联合整改独立复核（2026-12-11）

### 18.1 范围、基线及复核口径
实际连接原 Windows 开发机 lbq、原工程目录；核对 CH03-result.md §11、CH04-result.md §9、原报告 §§1–17（229 行）、AGENTS、ADR 和 SECURITY-LICENSE，检查修改后的 settings/projects/models/ports/ide-hub/settings-store/native-path/windows-query/local-access/launcher/application/contracts/preload/UI/check-dist，复查 provider/discovery 的安装身份及复核授权逻辑，并核对重新生成的 preload.js 实际分支。使用 Superpowers receiving-code-review、verification-before-completion；本会话为独立审查者，未使用第二个 reviewer/subagent。没有 Git 元数据，不以历史 Git diff 证明所有未列文件字节不变。
本节只追加复核，原问题编号、原 FAIL 与历史证据保留。区分“原缺陷静态整改成立”“仍需修订/决策”“实际验收 NOT RUN”；双门禁只是预览隔离，不将 disabled 当成正式功能已实现。复核未获授权的写入、对话框、假执行器、真实宿主、真实 IDE、安全负向、压力测试不执行。本轮执行四项普通工程自检和产物静态核对，不重复正常本机扫描（实施者已记录本轮整改后的只读结果，非本 reviewer 新证据）。

### 18.2 原 12 项问题逐项裁决
| 原问题 | 原级别 | 最新复核状态 | 是否还阻断只读宿主 smoke | 后续门禁 |
|---|---|---|---|---|
| CH03-R01 | P1 | STATIC RESOLVED，写入 NOT RUN | 否 | 首次创建/覆盖/空文件与 CAS 隔离验收 |
| CH03-R02 | P1 | OPEN，真实执行设计待用户决定；已隔离 | 否 | 阻断真实启动、CH05、发布 |
| CH03-R03 | P1 | STATIC RESOLVED，保护更保守 | 否 | BOM/schema/reset 隔离验收，损坏恢复规则确认 |
| CH03-R04 | P1 | STATIC RESOLVED，保留清理诊断待办 | 否 | 写入故障/冲突/提交不确定验收 |
| CH03-R05 | P2 | PARTIAL，恢复机制已加，恢复重试仍须完善 | 否 | 存储写入/恢复前复核 |
| CH03-R06 | P2 | PARTIAL，碰撞时已禁止启动，展示及最终身份待完善 | 否 | 真实启动前复核 |
| CH03-R07 | P2 | PARTIAL，物理占用及写入恢复加固 | 否（可信本机限定范围） | helper 终止/可信环境/启动执行生命周期 |
| CH03-R08 | P2 | DEFERRED | 否 | 正式预算批准、压力与性能验收 |
| CH03-R09 | P2 | STATIC RESOLVED（主契约），UI 展示待完善 | 否 | 旧新轮/失败/部分结果 UI 验收 |
| CH04-R01 | P1 | PARTIAL，原生确认候选成立，双门禁可靠；确认/写入验收未闭环 | 否 | 阻断启用设置写入、完整 CH04 与发布 |
| CH04-R02 | P2 | PARTIAL，纯选择不再重建，增量及编辑焦点待验证 | 否 | UI 交互验收 |
| CH04-R03 | P2 | STATIC RESOLVED（原主要问题），宿主生命周期 NOT RUN | 否 | 草稿/退出/重入真实验证 |
合计：5 项静态整改（R01/R03/R04/R09、CH04-R03），5 项部分整改（R05/R06/R07、CH04-R01/R02），1 项未关闭（R02），1 项延期（R08）。原 P1 中 3 项静态整改成立，不再要求重复修同一缺陷；R02、CH04-R01 仍保留开放门禁。P0=0；不把未获验证的实际存储/确认能力计为验收通过，也不因普通性能待办而拒绝当前只读 smoke。

#### CH03-R01：首次保存协议
实际 local-access.ts:198–233 固定设置根及 pendingWrite，expectedExists=expected!==null；缺失时 expected 为空占位，存在文件则传原文 UTF-8 Base64。windows-query.ts:84–90（settingsReplace 分支）检查真实 bool/string 类型；native-path.ts:254–281 在 C# 内以 expectedExists?expected:null 进行两次 String.Equals，RenameSettings(temp,expectedExists) 决定 replace。缺失与零字节文件的 CAS 含义不再依赖 PowerShell 的字符串 null 转换；原问题静态成立修复。仍需在获准临时目录验证首次创建、已存在空文件的底层 CAS（应用层空文件当前因 schema 不明拒绝重置）、覆盖、文件在读写间出现/删除、原子替换与跨重启。实际写入 NOT RUN。

#### CH03-R02：执行器与启动安全
launcher.ts:16–22 不再 import spawn，processLaunch 为可选注入，未注入直接返回 LAUNCH_REVIEW_REQUIRED；application.ts:20–26 仅注入 io/revalidator，没有真实执行器；preload.ts:12,135–139 gate=false。dist/preload.js:3264、3846、3862–3863 对应代码与源一致。当前正式路径不能借开关误改为 true 就直接恢复 IDE 执行，原风险已隔离而非解决。已有 lease 的路径级检查、helper 活性及名称执行竞态仍存在，禁止仅把旧 spawn 注入回来。具体建议见 18.4。

#### CH03-R03：BOM、未来版本和损坏恢复
settings.ts:15–18 对不可判定 schema 返回 SETTINGS_SCHEMA_UNDETERMINED，正安全整数非1返回 SETTINGS_VERSION_UNSUPPORTED，只有识别为1且结构无效才返回 SETTINGS_CORRUPT；42–46 仅解析副本去除一个 BOM。local-access.ts:219–222 仍保留 BOM 原文并严格 UTF-8/Base64；store:15–30 用原文 expected，只有已成功读到且确定为损坏 v1 的设置可 reset；读取失败、无效编码、超限、无法解析或未知 schema 均拒绝覆盖。原 BOM 未来版本绕过已静态修复。比 v0.2 的损坏配置可清理更保守，合理且无需为满足 UI 功能而放宽；建议用户确认：无法识别版本的文件只能由用户明确在插件外备份/移走，插件不自动猜测和清理。不是要求现在操作。解锁写入前补齐 UI 区分已知损坏可重置与读取失败/不可恢复（目前 invalid UTF-8 等也可能显示 SETTINGS_CORRUPT，但 store.resettable=false；建议返回显式 resettable 或独立诊断码），明确中文提示。未执行坏文件/BOM/schema 用例。

#### CH03-R04：异常分类及 CAS
native-path.ts:263–281 保留两次比较、同根相对原子 rename、Flush(true)；catch 中清理失败只向 stderr 写固定 SETTINGS_TEMP_CLEANUP_FAILED，随后重新抛主异常，主冲突不再被 cleanup 覆盖；local-access.ts:82–139 对实际 settingsReplace 运行异常、超时、非法响应及非明确 conflict 的返回一律保守归 SAVE_UNCERTAIN；已知排队取消/超时未启动 helper 可返回确定失败。settings-store.ts:32–43、ide-hub.ts:163–168,216–221 对 replace/save/reset throw 和 conflict/uncertain 转只读并 invalidate；已知失败保留原设置。原 P1 的主错误保护静态成立。stderr 当前 resume 丢弃，未对 cleanup marker 暴露独立诊断；建议仅解析固定 marker/计数，不传敏感 stderr，不改变原冲突分类。不得自动广泛清扫 tmp。仍属合作锁/CAS；外部非合作写者最终比较与 rename 之间的竞态及崩溃后的目录元数据持久性不能宣称解决。实际写入、异常、磁盘/断电未验证。

#### CH03-R05：恢复流程
local-access.ts:37–63,205–231 pendingWrite 在入队前设置，仅排队取消/超时/拒绝或实际 execute 结束时清除；逻辑 timeout 返回不意味着物理 helper 已结束，恢复读取若 pending 则 SETTINGS_RECOVERY_PENDING；store 保留只读；ide-hub.ts:64–68 recoverSettings 单飞，等待 saveTail，按冲突/不确定/恢复待定重置 initTask、invalidate 后重读；preload.ts:154–155 在 re-enter 调用。原永久使用 initTask 的问题得到实质改善。剩余：恢复这次 load 如果转为 IO_QUEUE_TIMEOUT、PATH_BUSY/其他暂时读取失败，下一次 enter 因诊断不在三值白名单可能不再重试，需完整重启；建议显式 recoveryRequired 状态保持到安全重读成功，不把一般永久不支持 schema 纳入盲目重试。根身份重新绑定属于重新加载授权，不能无条件相信被替换的宿主数据根；对根变更单列诊断、明确是否需要宿主新实例/用户确认，后续仍逐段安全检查。当前设置写入门禁 false，不影响只读 smoke。恢复/超时/迟到验证 NOT RUN。

#### CH03-R06：路径变体与安装身份
projects.ts:63–112 保存所有精确规范路径，probe key 由组ID+原路径构造，逐变体使用 CH02 句柄级 check；local-access.ts:153–157 的 exists 带真实 identity；多变体必须全 exists 且 identity 一致，否则 pending 或 PATH_IDENTITY_COLLISION unknown，碰撞清除默认和可启动安装；unknown 本身不能 launch。单变体沿用原 missing/unknown。对全部变体 missing 仍保守显示 unknown 是合理安全取舍，但可改善诊断。尚未按真实对象拆分冲突组；UI/搜索只用代表名称/路径，未展示全部 pathVariants（projects.ts:119–122/UI renderProjects），用户不能完整定位哪个变体冲突，建议展示诊断详情及支持变体搜索。不需为只读阶段引入复杂全局 identity 索引。
provider/discovery.ts:194–208,213–248,288–302 仍按产品+root/launcher 身份去重、HKLM 真实祖先或精确手工确认重新核对；stableInstallationId 仍双身份稳定键，非授权 token。没有发现新增按词法安装 ID 自动授予 verified 的回归。最终启动前应绑定并重查已选项目的扫描身份（当前 ProjectItem 无 projectIdentity，lease.projectIdentity 有值却未比较）；普通文件 ID 不是内容签名，变体 probe 非同时持有，也不保证之后对象不变。未来若发现不同对象/身份变化应拒绝旧选择、重扫。手工历史来源 picker 仍用 lower-case sourceKey，建议在开放写入前把实际选择路径精确绑定，避免特殊 Unicode 折叠别名被误用；读仍走统一安全路径。特殊 Unicode、别名及身份变化用例 NOT RUN。

#### CH03-R07：进程/环境
共享4槽物理队列和8s queue/一般执行 timeout 保留；新增 consent 运行上限60s、同队列、session abort；settings pendingWrite 到物理结束是正向加固。仍有 lease consumed 后取消 timer、consumer 永不 settle 或 helper 不 close 挂槽问题，Add-Type 编译器子进程树及 SystemRoot/继承环境可信性未解决；默认 IDE executor 删除后当前正式只读路径不会进入 lease/consent/settingsReplace。普通扫描仍启动固定 PowerShell helper，可产生编译临时资源；不将预览“只读”解释成全 OS 无任何写入/无进程启动。未来执行方案优先简化/移除不再需要的跨进程 lease，保持进程实际结束前不释放槽，明确无法终止的用户提示和恢复；可信系统组件路径、cwd/env 明确限制。无需为了可信本机 smoke 引入服务、全局 Job 管理器或提权。helper 异常及进程树实测 NOT RUN。

#### CH03-R08：累计预算与性能
当前正式预览仍 64MiB/10000（preload.ts:14），未改原单源8MiB/10000、候选及并发4限制；多路径变体可能增加探测数，仍受接纳记录总预算。实施者 CH03-result §11 记录 82→42、36 exists、6 missing、3安装0 verified、2030ms 首批、2434ms 全42项、10567ms 完整，本轮没有重复扫描，不作为独立新运行证据。预算是逻辑输入/记录限制而非精确物理 I/O、总内存或总轮次时限。建议用户批准64MiB/10000作为 V1 初始正式预算；压力/异常性能 A13 留待授权验证，达到目标或记录明确接受的偏差。可延期不阻断只读 smoke，不得声称性能 PASS。

#### CH03-R09：扫描状态与候选一致性
ide-hub.ts:14,146–157，search 返回最新轮 installationStatus 与快照 snapshotInstallationStatus，listSnapshotInstallations(generation) 仅匹配显示代次返回快照候选，UI openSelected:141 改用该入口，同产品及候选校验保留。原错误来源的核心契约已修复。UI scanText:48–51 只展示当前轮安装状态与 stale 提示，未展示 snapshotInstallationStatus；设置页 listInstallations 在 pending 时可回退旧快照，建议明确“旧候选，仅供查看”并在诊断区显示两者，最终失败不要看起来是旧轮成功。应用 current/abort/revision/generation 防迟到逻辑保留；取消/全失败/partial/同代快照变化隔离测试 NOT RUN。

#### CH04-R01：独立确认和只读门禁
preload.ts:13,32–50,65–80,105–133：三类写入 confirmInstallation/updateSettings/resetSettings 全部通过 action(...,base,true)，mutates 在执行回调前检查 SETTINGS_WRITE_ENABLED，getSettings.writable 与 gate 相与；UI 依据 writable 禁用来源/安装编辑、save/reset；check-dist.ts（实际文件 scripts/check-dist.mjs:59–60）检查两个 false。真实产物 dist/preload.js 复读末225行、3862–3863 常量及 action/三调用，确认不是仅 UI 禁用；当前桥的实际代码没有从任意输入解除门禁或调用 settingsFile.replace 的其他入口。chooseHistory/chooseInstallation/previewCandidate 仍可只读选择/检查，不授予持久授权；宿主可能创建专属目录。本轮未执行桥方法验证，不把静态证明当成负向测试结果。
原生 consent：application.ts:16–18 私有组合固定请求；local-access.ts:89,236–241，windows-query.ts:9–25 固定两种文案，数据经 JSON stdin，路径拒绝 C0、部分 bidi 控制字符，WinForms MessageBox YesNo、默认 No，只有实际 helper bool true/正常退出才算同意；preload 私有 preview 拷贝、消费 token、检查 session/revision/abort，再由 hub.inspect 重核真实双身份，reset 同样依赖真实回答，不再仅信 renderer true。enter/out 取消 session、清预览；当前 false 不会弹窗。固定脚本没有把路径拼入可执行代码。方案在可信宿主、可信本机系统组件模型下合理；不宣称 Windows MessageBox 是安全桌面、可抵御同用户自动化或已被攻陷的 renderer/host。
仍须确认 ownerless WinForms 窗口的前后台、焦点、uTools onPluginOut 因焦点离开触发取消、60s 超时、No/关闭/迟到结果、长路径完整可读且用户看得到真实对象。Microsoft MessageBox.Show 有支持 owner 的重载，但不自行增加宿主任意 HWND 输入/通用代理；若当前窗口失焦必然导致 session abort 或无法完成操作，先修复交互再考虑写入解锁。建议成功授权仅用于绑定的具体对象与当前设置修订，错误码归一，原生文案中文化；可选明确拒绝/可视化其余不可见控制字符；取消/拒绝后清除内部预览而不留可复用状态。renderer true 保留为请求意图而非用户授权证明。该候选实施没有运行证据，原 P1 保留完整写入门禁；只读预览 PASS。

#### CH04-R02：DOM 焦点及双击
UI index.ts:70–100 renderKey 不含 selectedId，仅纯选择改变更新现存 button 的 tabIndex/aria-pressed，首次点击不会因自身选择重建；190–192 非 force 且 select focused 暂缓设置重绘。改善成立。但扫描过程中实际数据变化仍 replaceChildren，双击跨重绘/焦点可能受影响；select 持焦时若最后一轮 tick 停止轮询，暂缓的最终数据可能一直未刷新到界面，建议 blur 或结束后安全补一次 render、保留稳定行节点/焦点，不要求本轮引入框架。双击、方向键、IME、编辑 select、扫描中切换及窄窗口实测 NOT RUN。只读 smoke 可观察，非阻断。

#### CH04-R03：草稿与生命周期
UI index.ts:150–156 同会话 loadSettings 不再反复覆盖 hideMissing，285–303 Escape 捕获原 session、await 后 active(session)；onLifecycle 记录 discardedDraft，下次 ready 提示并清理计时器/对话框；preload enter/out abort session、清 preview、suspend/resume。原主要问题静态已修订。关闭导致宿主销毁 renderer 时内存丢弃提示无法跨销毁保留，不为此引入未授权持久草稿；应明确这是宿主外部关闭的限制。应用层设置保存一旦进入实际物理写入不能假称撤销，恢复须等待物理结束；未来写入开启时还应验证提交开始前 session 校验和新会话 busy/版本反馈。真实宿主 onPluginOut/重入/切 feature 行为仍 NOT RUN。

### 18.3 独立工程自检与实际预览包指纹
Node v24.12.0 / npm 11.6.2。npm run lint（21 TS）、typecheck、build、check:dist 均 exit 0；命令整体 exit 0（3.22s）。实际 preload 20 inputs、runtime imports 仅 node:child_process/node:path，UI 1 input 无 runtime imports，九文件精确资源和许可检查通过。复读实际 dist/preload.js（4104 行）关键末225行，并用静态搜索定位两常量及无默认执行器拒绝分支，未 require/运行 preload。
- package-lock SHA256 C16911CF641EC27728B8AF126C95BF5D58E1936664D4DFBF3F742F9BA65A418C，与原审查一致。
- preload.js 196037 bytes，SHA256 391B28274FAB859B3B5C0D8C06FDF83FEB506A7B45EEB9D3FE64872F78562968。
- ui.js 34193 bytes，SHA256 9DD5F59B3A53664A41D7700A2FBABB39AA7FF0F8C8690A65503C6ED8FFC89211。
- 其余七文件（index.html、LICENSE-saxes.txt、LICENSE-xmlchars.txt、logo.png、plugin.json、THIRD_PARTY_NOTICES.md、ui.css）的实际 SHA256 与原 §12 一致；.dist-build-* 残留0，.git=false。未重装/升级/audit；未重生成资产；正常构建以当前源码生成产物，未改源码。

### 18.4 CH03-R02：建议批准适合本地桌面插件的安全模型（提案，非已批准 ADR）
原 v0.2 ADR-07/08/14 以及 SECURITY-LICENSE 要求统一安全路径检查、同产品可信安装、绝对 exe+独立参数+shell:false、当前快照和启动前复核，未要求抵抗已控制当前 Windows 用户权限的进程或内核级攻击。原审查指出租约不能等价于最终映像认证，这一技术结论仍成立；但不应把不可实现/高成本的完全同用户攻击防护提升为普通桌面启动器的无条件发布前提。建议明确 v0.2 威胁模型而非取消原安全要求。

建议纳入保护：恶意/损坏 XML、注册表非可信候选、product-info 自报、错误手工路径/伪造 bridge 输入、shell/参数注入、网络盘/重解析点、陈旧快照、普通升级/卸载/目录变化、正常并发设置与恢复。明确可信前提：用户主动选择，当前 OS/uTools/插件包/系统组件及用户账户未被攻陷，安装内容由可信供应商或用户信任来源维护；HKLM+系统目录与允许 launcher 或用户明确确认的身份绑定。用户可写的 Toolbox/非默认安装不自动可信；身份变化需重新确认。排除：具有同用户或管理员任意执行/修改能力的恶意软件、内核/驱动攻陷、恶意用户自行替换已确认安装内的内容/依赖、控制宿主或 UI 自动化。普通文件 ID 不提供内容签名，不保证第三方 IDE/JVM/插件或项目本身安全；IDE 打开项目后的行为由 IDE 自己的项目可信机制负责。本插件不执行额外命令、不提权、不打开未获授权的项目。

推荐 V1 实施方案（优先简单、可验证，不新增服务/驱动/复杂 PE 映射、进程注入或未公开执行 API）：
1. 保留现有 domain/application/Windows provider 分层、generation/projectId/installationId 的查表授权。当前扫描项目保存真实代表目录 identity，碰撞/缺失/unknown 拒绝。设置保存立即失效，保存期间拒绝、旧回调拒绝，用户主动触发才进入 launch。
2. 在执行前重新读取当前 HKLM 登记/手工绑定与真实祖先/卷/双身份、产品 allowlist、项目目录及已选项目 identity；尽量一次最终原生检查（复用 CH02 handle-relative/no-reparse 检查），发现不匹配、正在变化、不可核验就拒绝并重扫/重确认。保留真实对象身份与产品约束，不用目录名称、metadata 自报的命令、历史路径直接作为执行器。路径由受控产品映射生成、允许的绝对本地普通 DOS 路径，仅接受已明确支持的 Windows 固定本地卷/文件系统。若最终选择 Volume GUID 路径，则必须先明确实测支持，不静默 fallback 到未重新验证的路径。
3. 推荐正常 Windows 名称启动：Node child_process.spawn(受控绝对 exe, [复核后的绝对项目目录], {shell:false, windowsVerbatimArguments:false, cwd:已复核安装 bin 或可信安装根, ...})。不从用户/XML/注册表/metadata接受命令行、exe 参数、cwd 或环境变量覆盖；审查继承环境，特别是 PATH/系统目录、IDE/JVM 启动相关变量和 DLL 搜索上下文；保留 IDE 正常运行需要的可信本机环境，不盲目清空。无需强制每次哈希整个 IDE 或自建代码签名链；可使用官方签名作为额外诊断，不能单独代替产品/身份授权。仍需最末 stillCurrent 同步检查，之后不 await、不排队后再 spawn。采用普通路径而非复杂跨进程持有租约是有意识的保证范围选择；如果保留租约，只作为缩小竞态窗口的尽力防护，设置明确生存/超时/异常终止策略，不能宣称消除 TOCTOU。移除已无用的 lease 分支，不保留两套生产执行路径。
4. Windows CreateProcessW 使用名称/命令行及 cwd；官方 JetBrains CLI 文档使用 Windows bin 下的 exe/普通路径。实际 Node20/uTools+Windows/IDE 支持须验证（参考下方链接）。error、spawn 和 IDE 自行打开项目分开定义；spawn 仅代表系统接受请求，失败保留界面，不承诺后续 IDE 已打开特定项目。对启动次数/并发、重复点击、取消、超时及句柄回收明确行为；未调用系统启动前可取消，已接受的执行不假称撤销。
5. 接受的剩余风险（须用户批准）：最终检查到 Windows 名称启动存在短竞态窗口，项目可在 IDE 后续解析时发生变化，卷映射/目录属性/同用户可写安装内容不具密码学绑定；普通共享模式不覆盖所有属性访问，文件 ID 可复用。对检测到的替换或无法确认状态继续失败关闭。该方案没有对抗已控同用户进程的安全边界、不作为企业应用控制/防病毒。若用户确实要求强对抗，应另立需求重新评估平台支持与专门执行设计，而非给当前桌面插件无限加码。

用户须明确批准上述保证范围，主开发会话再补充 ADR-07/08/14 与 SECURITY-LICENSE 中的威胁模型/执行契约（不改本轮文档），并决定项目身份变化及支持范围。无需推翻 v0.2 设计或 CH02 句柄级只读防护。不得只改 LAUNCH_ENABLED 或注入原已删除执行器来关闭 R02。推荐仍保留候选原生确认用于安装确认/重置；若真实 uTools 焦点行为不适配，可在同一可信本地插件模型下由用户另行批准使用可信本地 UI 明确确认（明确不抵抗被控制 renderer，不得描述为 OS 安全授权），保持 token/身份/session/revision 与一次性确认。不要把普通 UI 设计强行变成安全桌面认证系统。公开依据：
- https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessw
- https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilew
- https://nodejs.org/docs/latest-v20.x/api/child_process.html
- https://www.jetbrains.com/help/idea/working-with-the-ide-features-from-command-line.html
- https://support.jetbrains.com/hc/en-us/articles/40502120460946-How-to-start-IDE-from-the-command-line
- https://learn.microsoft.com/en-us/dotnet/api/system.windows.forms.messagebox.show?view=netframework-4.8
本轮公开检索核对 CreateProcessW、CreateFileW、JetBrains CLI 及 MessageBox.Show 文档；这些是接口契约，不是本机执行验证。

### 18.5 只读工程预览准入与后续授权顺序
最新只读预览裁决：**PASS（工程门禁与静态可达性范围）**。当前正式应用没有真实 IDE 执行器，两个 gate 都 false；三类写入在 bridge 回调之前拒绝；无已知阻断只读 smoke 的 P0/P1。与原报告相比，不再仅依赖人工避免可用写入功能。建议用户现在可以单独批准：使用独立 uTools 开发者项目加载当前 dist/plugin.json，确认两 feature、真实 runtime、正常项目扫描、搜索/筛选、诊断只读展示、键盘/主题/窗口、进入/退出/重进、刷新和禁用按钮。不得开启设置写入/确认/重置/真实启动；不执行未批准负向 bridge 操作、不覆盖已安装插件、不发布。加载宿主可能创建插件专属目录、宿主自己的元数据或 PowerShell 编译临时文件，“只读”仅指本插件不写业务/IDE/设置数据、不启动 IDE，不代表无任何系统磁盘写入或 uTools 通用 API 被沙箱化。真实宿主本轮 NOT RUN。
后续顺序：
1. 用户批准只读宿主 smoke；记录实测版本及交互，必要时修复生命周期/展示，不解除双门禁。
2. 用户批准隔离设置验收：独立临时根、不用真实用户设置，缺失→首次保存→覆盖→重启，空文件/未来 schema/BOM/不可判定 schema、CAS 与写入异常、锁/清理、物理 timeout/恢复、真实根变化，确定恢复 retry 和 resettable 反馈；原生确认需单独批准隔离验证 Yes/No/关闭/超时/宿主失焦/session/token/身份变化。通过后独立决定设置门禁，不直接修改当前预览包。
3. 用户批准 18.4 威胁模型与启动契约；实施者据此完善受控执行器及项目身份复核、cwd/env、超时/资源处理并独立 Review；获准后 fake launcher/非 IDE 受控执行（独立参数、同产品、stale/unknown/重解析、身份变化、禁用后旧选择、异步取消、普通路径/Unicode/空格、错误和真实进程接受语义），真实 IDE 启动另行授权；不在本轮执行任何一项。
4. 用户明确正式预算与损坏配置恢复策略，完成剩余 UI/资源及发布前验证；依赖 clean install/audit、许可和权利人、正式宿主及离线包、市场规范等前章门禁保留。

### 18.6 最新独立结论（覆盖 §17 当前裁决，不改历史）
| 事项 | 最新状态 |
|---|---|
| CH03 完整工程复核 | FAIL（真实执行设计/实现未闭环；写入验收未执行） |
| CH04 只读预览工程复核 | PASS |
| CH04 完整工程复核 | FAIL / 未关闭（可信确认和写入验收门禁保留） |
| 本轮普通工程自检 | PASS |
| 是否允许获准后只读宿主 smoke | 是，限 18.5 范围，需用户单独授权 |
| 实际宿主、真实设置保存/重启、原生确认、真实/fake launcher、负向/压力测试 | NOT RUN |
| SETTINGS_WRITE_ENABLED | 必须保持 false，未经批准不解除 |
| LAUNCH_ENABLED | 必须保持 false，未配置真实执行器 |
| CH03-R02 | OPEN，建议按 18.4 确认现实威胁模型再实现 |
| CH05 | 仍阻断，不进入；不因允许只读预览而放行 |
| 设计调整 | 不重构整体架构；需用户明确安全威胁/支持范围及预算，批准后更新 ADR |
| 公开发布 | BLOCKED |

本轮仅追加本联合审查报告，保留原 §§1–17 及全部12个编号；无源码/设计/实施报告/依赖配置改动。仅普通自检生成 dist，无设置写入、确认、插件加载、真实或假执行、负向测试、Git 写入、旧 Fork 访问、CH05 或发布。报告追加回读后停止，等待用户决定与主开发会话处理。

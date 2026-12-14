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


## 19. 第二轮整改独立复核（2026-12-13，迁移后工程）

### 19.1 复核基线与环境阻塞
前两次尝试原 D: 工程及 H: 首次克隆仅有 dist/node_modules/README，缺失源码和历史报告，未修改或重建历史文档。本次用户要求重试，实际连接 DESKTOP-9KTS5OA（8ce3381e-c5a4-461a-864d-03b5a88dc0fb），H:/VibeCodingSpace/utools-ide-hub 已恢复完整源码、设计及原 346 行审查报告。Git feat_v0.1，HEAD 50d58df11c7b74835fe8ad087790af58ffb6c8ef（feat:清理编译文件），与 origin/feat_v0.1 一致，复核开始工作区干净。仅执行 Git 只读查询。读取最新 DECISIONS（ADR-07/08/14/15/16）、SECURITY-LICENSE、ARCHITECTURE §9、AGENTS、CH03-result §12、CH04-result §10、原报告 §18；复查 Windows native/query/local-access/launcher、provider revalidate、domain projects/settings、application hub/ports/scan、settings-store、preload/UI 及产物检查脚本。按已批准可信本机模型裁决，不再以抵抗已控制同用户进程为无条件要求。本对话为独立 reviewer，未派第二个 Agent。
实际运行 node v26.2.0/npm 11.13.0，node_modules=false、dist=false。四项命令均真实尝试，结果如下（非源码编译失败证据）：
| 命令 | 退出码 | 原因 |
|---|---:|---|
| npm run lint | 1 | ERR_MODULE_NOT_FOUND: typescript |
| npm run typecheck | 1 | tsc 命令不存在 |
| npm run build | 1 | ERR_MODULE_NOT_FOUND: esbuild |
| npm run check:dist | 1 | ENOENT: dist 不存在 |
锁文件原始 SHA256=71443A2EAF45E3F86E5B09FB61FE47034052AF6B76C635784C7E18D729C38A38；557 处 CRLF，内存中归一化 LF 后 SHA256=c16911cf641ec27728b8af126c95bf5d58e1936664d4dfbf3f742f9ba65a418c，与上轮完全一致（未写回）。锁内 TS5.9.3、esbuild0.25.12、saxes6.0.0、xmlchars2.2.0、@types/node20.19.43 与历史一致。暂存目录0。未擅自 npm ci/install/升级或修改锁文件；缺 esbuild，无法复现正常应用扫描或核对本次实际 dist 双门禁、hash、许可。实施者 §12.2 的旧设备四命令成功及82→42（36 exists 均有 identity、6 missing、6来源成功、3安装0 verified、首批2031ms、完整10366ms）仅历史实施者证据，不当作新机器独立通过。Node26 也不等于实际 uTools Node20 兼容。需要用户恢复依赖或另行授权按锁文件安装，然后重新运行四命令与脱敏正常只读扫描。禁止拿前一提交中的交付包代替当前源码重建。

### 19.2 原12项逐项裁决（静态，不等同运行验收）
| 原编号 | 最新状态 | 证据及剩余 |
|---|---|---|
| CH03-R01 P1 | STATIC RESOLVED，无回归 | explicit expectedExists 两次 CAS；写入未验证 |
| CH03-R02 P1 | STATIC RESOLVED（按新批准模型） | 名称式 spawn、最终固定 NTFS/身份、同步 guard、双层 gate；隔离执行 NOT RUN |
| CH03-R03 P1 | STATIC RESOLVED，无回归 | BOM原文、schema及resettable分离；异常数据 NOT RUN |
| CH03-R04 P1 | STATIC RESOLVED，无回归 | 保留主错误及固定清理 marker；故障 NOT RUN |
| CH03-R05 P2 | STATIC RESOLVED | recoveryRequired、初始根身份及 pendingWrite；隔离恢复 NOT RUN |
| CH03-R06 P2 | STATIC RESOLVED | 代表 identity、变体搜索/展示、最终比较、精确来源入口；特殊路径 NOT RUN |
| CH03-R07 P2 | PARTIAL（已批准剩余风险） | lease移除、环境白名单；helper子进程树/未close与兼容性待验收 |
| CH03-R08 P2 | POLICY RESOLVED / 验收 DEFERRED | 64MiB/10000/4 已批准，压力及首屏指标未验证 |
| CH03-R09 P2 | STATIC RESOLVED（主契约） | 两种安装状态、同代候选和 pending 标识；旧候选仅供查看的UI细节待完善 |
| CH04-R01 P1 | STATIC RESOLVED（实现候选） | 固定原生确认/精确来源/resettable及写入gate；真实确认、设置写入及会话队列子项未通过 |
| CH04-R02 P2 | STATIC RESOLVED（主改动） | keyed 行节点、focusout补绘；子节点与焦点实测待验收 |
| CH04-R03 P2 | PARTIAL，新增 R03-A P1 | 上层 epoch已加，但物理写入排队阶段取消缺口，见19.4 |
本轮 P0=0；新增1个P1（归在原 CH04-R03 下，不改旧编号/原历史级别）。R02 不再因要求原子映像绑定而阻断代码设计；实际执行、设置持久化、原生确认、宿主等仍 NOT RUN。所有结论受构建环境阻塞限制，不给完整代码/包 PASS。

### 19.3 针对性源码证据
**CH03-R02（原核心 P1）：** 现有 src 全树静态搜索 launchLease/withLaunchLease/VolumePath/LeaseConsumer 无匹配；local-access.ts:41–42,239–251 改为 launchCheck；windows-query.ts:93–99 同一 helper 中从已持根相对打开 product-info.json、允许的 bin launcher，独立安全打开项目目录，opened/project.VerifyFixedNtfs 及 meta/exe.Recheck，finally Dispose 后才输出 JSON，Node 等 child close，不再等待 stdin 的跨进程租约。native-path.ts:66–157 保留盘符设备根锚定、逐段相对 NtCreateFile、ObjDontReparse、属性、目录大小写语义、文件ID、同卷校验；218–234 的 VerifyFixedNtfs 对安装和项目各自核查 GetDriveType==3、实际映射一致、对持有卷根句柄 GetVolumeInformationByHandleW 文件系统名 NTFS，Recheck 全路径；不支持的卷直接失败，无名称 fallback。NTFS API 特定分支并未实跑，兼容性待验证。provider discovery.ts:213–248,288–302 重新读取当前 HKLM/精确手工确认、允许产品、系统根祖先和双身份；launcher.ts:34–61 对 verified 同产品候选、精确普通 DOS 规范根/项目、产品固定相对 launcher 派生 exe、匹配安装快照绝对路径，随后比 root/launcher/projectIdentity、真实系统祖先及 productCode，末尾同步 stillCurrent 和 signal 检查后直接 execute(exe,[path],cwd,env)，没有 await、shell 或排队。cwd 是同一已复核 bin。spawnVerifiedProcess:19–29 shell:false/windowsVerbatimArguments:false，独立唯一参数，8s 接受超时 LAUNCH_ACCEPTANCE_UNKNOWN、无自动重试、不杀已接受 IDE；ide-hub.ts:232–251 一次在途、代次/版本/设置/候选/身份/suspend/abort 复核，保存时 abort。在已批准可信本机模型下，普通名称执行的最终短竞态、文件ID非签名和 IDE 后续打开项目属于明确接受边界。项目身份变化返回 PROJECT_IDENTITY_CHANGED，UI提示刷新，不自动重复执行；建议后续明确可否自动使旧快照失效/重扫，现状再次执行仍须身份匹配。安装变化要求重确认。当前门禁: preload.ts:12–13,137–140,154；application.ts:18–25 enableLaunch=false 默认无 executor，可信 preload 传 false，底层拒绝无 executor；三类设置写入 action(...,base,true) 在执行回调前检查 false，getSettings writable/resettable 同时 gate。当前只做源码可达性分析，未生成新产物。原 R02 在批准模型下静态整改成立，无需回到 GUID/lease 或复杂进程注入。

**CH03-R01/R03/R04/R05：** settings.ts:15–18,42–46 保留先辨识 schema 与仅解析视图去一个 BOM；local-access.ts:198–231 原文严格 UTF8/Base64、ignoreBOM:true，expectedExists 显式布尔，native-path.ts:256–283 仍两次 CAS、Flush(true)、相对 rename、cleanup catch保留主异常。local-access.ts:93–135 收集固定 stderr marker，非明确冲突运行失败保守归不确定，不透传原始stderr；UI cleanupNote 展示，早期逻辑超时后可能拿不到 marker 是已知边界。settings-store.ts:17–42 明确 writable/resettable，读取/编码失败不允许 reset，只有读到已识别坏V1允许 reset，健康/缺失可按用户明确确认恢复默认。ide-hub.ts:57–76 recoveryRequired 区分永久schema/根/编码与暂时失败，saveTail 后 invalidate、重读，临时失败继续保留 recoveryRequired；local-access.ts:202–229 初次读取得的根身份保留，恢复不得重新绑定变化根，pendingWrite拒绝重读到实际物理结束；变化根先返回 conflict，后恢复读给 SETTINGS_ROOT_CHANGED，要求新实例。原设置问题静态无回归。真实首次创建、已有空文件底层CAS、正常覆盖、冲突、失败/不确定、物理写入、重启、原子性仍未验；合作锁不保证非合作写入者的原子 compare-and-rename，非已控本机防护的扩展要求。新增会话取消缺陷见19.4。

**CH03-R06：** domain/projects.ts:63–111 精确路径变体集合及每个独立 probe，全部 exists 且真实ID相同才接受多变体；冲突 unknown 并去候选/默认；exists 的代表 projectIdentity 持入快照，launch 对比快照与最终 native 证据。119–122 搜索包含各变体；UI launchReason 显示碰撞详情。多变体 probe 并非原子同时观察，普通身份变化由最终代表身份检查处理；不要求抵抗同用户恶意修改。preload.ts:30,86–93,119–128 以精确规范路径+产品 JSON tuple 记录 picker及已知来源，不再以小写显示ID授权不同路径；领域保留原词法去重/重复拒绝。确认最终启动身份缺失时拒绝；源读取仍统一安全路径。需隔离验证 Unicode折叠、别名、替换、来源选择、不同产品及关闭来源后的旧选择。

**CH03-R07：** local-access.ts:25–39 trustedWindowsEnvironment 收敛 SystemRoot/WINDIR、固定 PATH（已核验bin/System32/root）、ComSpec、常规用户目录和locale等明确白名单，不继承任意 PATH、NODE_OPTIONS、IDE/JVM 注入环境；helper 使用系统固定绝对 powershell、System32 cwd、固定 EncodedCommand/IDEHUB_NATIVE_SOURCE；IDE 使用同环境函数和可信bin。SystemRoot、系统组件、用户环境可信是已批准前提，不要求抵抗恶意同用户。临时目录/配置环境及缺自定义JDK/PATH可能影响IDE与工具，按实际兼容性决定，不默默放宽。4物理槽、200等待上限、8s排队/执行及60s consent，输出限额，取消/kill后必须等 close 才释放；旧 lease consumer 不存在，原无限 consumer 等待问题消除。完整编译子进程树及无法确认 close 的资源恢复仍未实现；不逻辑释放仍占用的槽，不在可信模型下强制为全部helper引入服务/驱动，隔离异常与兼容验收后决定是否需要进一步管理。

**CH03-R08/R09：** ADR-15 正式批准 64MiB/10000/4；preload.ts:14、discovery-ports.ts:46–52、application-scan.ts:27–60 实际累计预算 reservation/回收，超过余量整源省略并给诊断，保留单源8MiB/200候选和并发4。它是逻辑 XML/接纳记录预算，不是总物理I/O或总内存上限；原压力/首批2s等A13仍未验收。ide-hub.ts:146–157 当前轮状态与快照状态分离、代次匹配查候选，UI scanText 同时显示两种状态，settings页 pending标旧候选仅供查看。注意文案“仅供查看”与将来写入门禁开放后的控件实际行为需一致（目前 chooseOptions/待确认按钮未专门按pending禁用；旧候选经重新inspect仍不能绕过身份确认，不是直接越权，P2交互验收事项）。现行双门禁关闭。

**CH04-R01/R02/R03：** windows-query.ts:9–25 固定中文原生确认、YesNo默认No、路径拒绝 Cc/Cf；只有正常 helper close 后 bool true 才同意。preload 私有预览副本、session/token/revision、原生拒绝/过期取消应用preview、重新inspect，更新来源精确路径；resettable 与 gate 同时控制UI。可信模型下不将 MessageBox 当安全桌面；ownerless对话框在uTools失焦、取消、关闭、60s超时、长路径及输入法环境须实际验证；UI取消第一层modal虽未显式取消桥内preview，后续仍需独立native consent及token，建议清理一致，不认定越权。UI renderProjects:72–104 同 ID 复用 li/button、位置/选择、scroll/focus保留；实际数据变化仍替换按钮子节点，双击事件目标及重排焦点需宿主验证，不宣称完整 keyed diff。settings:195–199,279–281 select暂缓及focusout补绘，避免终轮后永不刷新；Escape session守卫、外部草稿丢弃提示、同会话hideMissing分离保留。hub suspend 递增epoch和取消preview/launch，三类修改在应用队列开始后检查epoch，但更深层待执行写入尚未绑定会话，见下一节。

### 19.4 新增阻断缺陷（保留原编号）
**CH04-R03-A [P1] 会话结束后仍可能启动尚未进入物理写入的旧设置任务。**
依据：最新 ARCHITECTURE §9 明确“过期未提交任务拒绝，已经进入物理写入的操作不能假称撤销”。静态证据链：ide-hub.ts:175–177,208–210,224–226 在应用 serializeSave 的回调入口检查 epoch；apply:168–172 调 store.save，reset直接调用store.reset；settings-store.ts:14–15,32–51 另有串行队列和异步 file.replace；hub-ports.ts:24–32 save/reset/replace 不携带会话信号或最终授权检查；local-access.ts:198–229 的 signal() 创建全新独立 AbortController（与宿主会话无关），replace 置 pendingWrite 后 request 可在 waiting 队列等待8s。request:48–75 只检查这一独立 signal，job 最终进入 execute:80–91 时也不检查原会话。例：正常刷新占满4个helper槽，用户已确认保存，应用epoch检查通过，settingsReplace 仅排队尚未启动；用户退出/切换入口使 suspend epoch++；随后空出槽，旧任务仍可启动PowerShell并改写设置。该情况属于普通操作/资源排队，无需恶意同用户或额外权限。preload 在 fn 返回后拒绝旧 session 仅遮蔽返回值，不防止写入；pendingWrite 保护恢复重读但不取消旧队列。三类写入共同受影响。当前 SETTINGS_WRITE_ENABLED=false，故预览没有可达写入路径，未实际触发，P1仅阻断开启设置写入/正式功能及CH05，不阻断获准后的双门禁只读 smoke。
建议：将原会话授权或取消令牌贯穿 application → SettingsStore/SettingsFile → helper排队，区分 queued、实际开始、结果确定/不确定状态。在入队、取得物理槽和实际提交启动前同步核验；过期尚未开始的任务移除、释放 pendingWrite 并返回明确取消，保留旧设置/有效授权边界。进入实际物理写入后不假称撤销，不因退出盲目kill写入；仍按物理完成与CAS/不确定处理，重进等待并正确反映结果。不能把置 pendingWrite 或调用 store.save 直接定义为物理写入开始。隔离验收需用户授权：填满4槽、排队保存/确认/重置、out/reenter后释放槽，断言未启动旧写入helper、设置原文不变；已进入物理写入的情形则正确等待/复核，不误报取消或成功。当前只做静态推导，未执行测试。

### 19.5 准入与授权顺序
1. 先恢复本工程依赖：用户自行按锁文件安装或明确授权 reviewer 执行 npm ci（保持 .npmrc、锁定版本、ignore-scripts 策略；如安装策略不兼容 esbuild 则报告，不擅自放宽）。重跑 lint/typecheck/build/check:dist，验证实际产物双false、默认无executor、无lease、九文件/许可与hash；可按原授权正常脱敏本机只读扫描。未成功前不能宣布当前新包已准入，因为尚无 dist。
2. 若构建和实际产物核验通过，源码静态无阻断双门禁只读 smoke 的P0/P1，建议用户单独批准在独立开发者项目加载当前 dist，验证双入口、版本、搜索/筛选/刷新/诊断、键盘/鼠标/主题、退出重进及禁用按钮。无真实设置写入/确认/启动，宿主自身元数据及系统临时文件不等于业务写入；不覆盖已装插件。
3. 实施者修复 CH04-R03-A 后独立复核；用户另授权临时目录/合成配置的设置存储、BOM/schema/resettable、CAS冲突与不确定、根替换、清理、恢复、队列会话取消及原生确认隔离验收。先不解除正式预览门禁，不对真实设置操作。
4. R02 已按批准设计静态通过，不需要再次批准同一威胁模型；用户仍须单独批准 fake launcher/受控非IDE执行及 launchCheck 固定NTFS、非固定卷拒绝、身份替换/卷映射/重解析、产品白名单、绝对路径及独立参数、cwd/env、取消/超时/并发；真实IDE另行授权。只有证据闭环后决定两门禁解锁。R07完整进程树/环境兼容、R08压力/性能、R09/R02/R03 UI真实行为、发行许可与干净安装等后续验收保留，不进入CH05。

### 19.6 最新独立结论
| 事项 | 最新结论 |
|---|---|
| CH03-R02 代码设计（批准模型） | STATIC RESOLVED，待隔离运行验证 |
| CH03 完整工程复核 | BLOCKED（依赖缺失，未完成工程/运行验证） |
| CH04 完整工程复核 | FAIL（CH04-R03-A P1），且工程验证阻塞 |
| 双门禁源码 | 静态检查保持 false |
| 本次构建、实际预览包 | BLOCKED，dist缺失，四项命令实际exit1 |
| 下一步只读宿主验证 | 有条件准入：先补齐依赖、构建/产物校验通过，再单独授权 |
| 隔离设置/确认/受控执行 | NOT RUN，分别授权；写入前需修复R03-A |
| 解除门禁、真实IDE启动、CH05、发布 | BLOCKED，不执行 |
仅追加原联合报告第19节；保留§§1–18、12个原问题编号与历史结论。未修改源码、设计、实施报告、依赖或锁文件；未执行Git写、真实设置写入、宿主加载、原生确认、fake/真实执行器、安全负向或压力测试，无旧Fork访问。四项工程命令因缺环境均失败，不能把失败包装为通过。追加后回读确认并停止，等待用户恢复依赖和处理新问题。


## 20. CH04-R03-A 定向整改独立复审（2026-12-13）

### 20.1 复审基线与范围
实际连接 DESKTOP-9KTS5OA，H:/VibeCodingSpace/utools-ide-hub，feat_v0.1 / HEAD 50d58df11c7b74835fe8ad087790af58ffb6c8ef。读取原报告 §19、CH03-result §13、CH04-result §11；核对实际四个改动源码文件的完整关键实现及相对 HEAD 的 Git 只读 diff，复读实际重建 preload 桥与生命周期。起始工作区有原报告追加、两份实施结果及四个源码文件的既有未提交修改，全部保留。原 414 行报告 SHA256 A287CFC02ED6027FCC49482D8F063EA7FC03FBEED76A1963CD9EA3649BD4672E，与实施记录一致。复审由本独立会话执行，无第二个 reviewer 子 Agent；不重开已批准启动威胁模型，不复用实施者 GREEN 结果作为独立证据。仅复跑用户获准的现有合成探针、工程命令、静态产物检查；无源码/探针修改、Git 写操作、依赖安装、真实用户设置操作、宿主加载或 IDE 执行。

### 20.2 CH04-R03-A P1 逐层复审
**结论：RESOLVED（代码及本轮合成隔离回归通过）。** 原 §19.4 的会话取消漏洞已关闭，不仅依赖旧会话返回值过滤。

| 检查点 | 实际证据 | 结果 |
|---|---|---|
| 保存入口 | ide-hub.ts:176–195 调用时捕获 epoch/settingsSession.signal，应用串行回调开始检查，两者传入 apply/store.save | PASS |
| 确认安装入口 | ide-hub.ts:209–223 捕获同信号；初检及 fresh inspect 后复核 epoch、signal、preview token/revision、独立 preview controller；传给 apply | PASS |
| 重置入口 | ide-hub.ts:225–231 捕获同信号，串行开始检查后传给 store.reset | PASS |
| 端口与存储 | hub-ports.ts:26–34 save/reset/replace 必传 AbortSignal；settings-store.ts:33–55 串行入口及 write 再检查，file.replace 使用原 signal | PASS |
| 底层等待队列 | local-access.ts:48–75 入队前取消、监听原 signal；cancelQueued 删除队列项、清理 timer/listener、settled 释放 pendingWrite，返回 CANCELLED | PASS |
| 物理启动交接 | local-access.ts:80–94 execute 入口及紧贴 spawn 的同步 guard；中间无 await，已失效任务不能启动 helper | PASS |
| 已启动写入 | local-access.ts:105–143 仅非 settingsReplace 注册/补查 abort；settingsReplace 不因会话结束 kill 或提前返回 CANCELLED，继续按 close/协议/超时判断 | PASS（合成成功场景实测） |
| 新会话 | ide-hub.ts:65–68,109–110 suspend abort 旧 signal，resume 仅创建新 controller；recoverSettings 等 saveTail，再按实际结果决定是否重读 | PASS（合成场景） |

详细判断：
- 保存、确认、重置三个入口没有在下游重新生成无关写入信号。设置读取仍用独立 signal 是合理设计：恢复读取不是旧会话写入授权，不应被已失效写入令牌一同取消。已消费安装 preview 不会因取消而复活，新会话必须重新确认。
- pendingWrite 在入队前置位，但不是物理开始标志；排队取消/超时/拒绝时 settled 同步释放，真正启动后则由 job finally 在 execute 结束（正常 close，或未创建进程时确定结束）后释放。普通 helper 的物理槽同样在 job 完成后释放，未为了取消而提前释放运行中槽位。队列移除与 spawn 前判断均在同步 JS 边界，旧信号不能被 resume 替换成新信号。
- 实施以实际调用 spawn 为保守交接界线（并非已经 rename/提交，也非 OS spawn 事件证明），符合本次不强制撤销已经启动的物理写入的要求。会话 abort 不会杀已启动设置 helper；独立 8s 超时、IO/协议失败仍可能终止 helper 并返回 SETTINGS_SAVE_UNCERTAIN，保留冲突分类及物理 close 前占用。没有承诺系统关闭/宿主销毁/异常进程树时也能保留确定结果。成功时应用设置和 CAS expected 更新并 invalidate；确定取消不修改原文/expected、不错误降级只读；冲突/不确定仍降级只读并触发恢复。原生实际超时、迟到 close 和 CAS 异常本轮未执行，仅复核保留的源码分支。
- 实际 dist preload 的 enter 先 suspend 旧会话，await initialize + recoverSettings 后核对当前 session 再 resume；out abort 原生确认 signal 并 suspend hub。旧 bridge action 返回 STALE_SELECTION 是 UI 会话隔离，不覆盖应用层已完成的实际保存结果；成功或冲突/不确定的 revision 更新保留。恢复等待旧 saveTail，若不确定且 physical helper 尚未 close，SettingsFile.read 仍以 SETTINGS_RECOVERY_PENDING 拒绝而非假称恢复，后续重进可重试。该部分实际 uTools 生命周期及异常分支仍待授权验收。

### 20.3 独立合成探针复跑（新证据）
先完整读取 .superpowers/r03a-probe.cjs（57 行），SHA256 2A6748916A2D0A5EA0F89FF0C0B8FBE866351672CB1E3B01F77B59962640E633，确认不访问真实用户配置、不运行 PowerShell/真实 IDE：esbuild write:false 内存编译当前真实 IdeHub、LocalSettingsStore、WindowsDiscoveryIO、defaultSettings，通过私有 Module.require 替换 child_process.spawn 为合成 EventEmitter/stream helper，合成原文、目录、安装身份，其他实际业务及队列代码保持真实。不是直接 mock 整个存储层或物理队列。原脚本、断言与 hash 未修改，实际运行 node .superpowers/r03a-probe.cjs：

| 场景 | 独立结果 | 断言覆盖 |
|---|---|---|
| queued-save | PASS | 四槽占满，旧保存排队，suspend 后释放槽，旧写 helper 0、原文不变、取消、保持 writable、新会话保存成功 |
| queued-confirm | PASS | 原生确认之后的应用确认入口，合成双身份 preview，同样旧写 helper 0、新会话保存成功 |
| queued-reset | PASS | 旧重置排队取消，原文不变、新会话保存成功 |
| started-write | PASS | 写 helper 已启动，suspend 后 recover 尚未返回、kill=0；模拟成功 close 后实际结果保留，新会话读取已更新设置 |
独立输出 PASS queued-save / queued-confirm / queued-reset / started-write；RESULT 4 / 4，exit 0。该结果与实施者 GREEN 一致，但为本次重新执行的证据。未重跑实施者 RED（不回退源码），不宣称新增全部边界用例：探针允许 CANCELLED 或 STALE_SELECTION，直接覆盖排队后不启动、重新保存间接证实 pendingWrite 已释放；pendingWrite 同步释放及精确 CANCELLED 分支还由源码复查确认；started-write 仅合成成功，不覆盖真实 rename、已启动确认/重置各自失败、真实 timeout/conflict/uncertain/host kill，不覆盖原生确认对话框或实际宿主焦点行为。新会话在已启动保存成功后读取实际结果通过，取消三个场景均另行实际模拟新会话保存通过。

### 20.4 工程自检与产物（新证据）
Node v26.2.0、npm 11.13.0，依赖已恢复，§19 的工程环境阻塞解除。实际运行 lint（21 TS）、typecheck、build、check:dist，全部 exit 0；Git 只读 diff --check exit 0（历史报告 LF/CRLF 提示非错误）。probe+四项工程命令/状态检查整体 3.71s，暂存构建目录0。preload 20 个白名单输入、runtime imports 仅 node:child_process/node:path；UI 1 input、无 runtime imports。实际 dist 九文件、复制资源和许可、CSP、manifest、PNG、JS语法通过检查。lock 原始 SHA256 71443A2EAF45E3F86E5B09FB61FE47034052AF6B76C635784C7E18D729C38A38，与 §19 一致；探针、原报告在追加前 hash 再次一致。实际产物（bytes / SHA256）：
- preload.js 201248 / CECE0803FF4081CB90FB45FA7B2ECD591A1DA85BE626C2F7F07021F3F6EA096B
- ui.js 37125 / 77E0B039FE96DF72018CF2E914653637DCC3478EC7736693F3329BCD1ECCFC45
- index.html 4265 / 2593B8641EE8AE1E4FC109D7E3EAC65CC5B8AD3AEFA692618AD49EECBE1BCCBE
- LICENSE-saxes.txt 3075 / DB2D2BD81E3A00BA917A9274EAD0D1C70DACCB57256153B0A4500C4D24D76F79
- LICENSE-xmlchars.txt 1104 / 34C5712A97ED26788028028D90A760ADABC83C0090953CA1AEA1FA016E03B428
- logo.png 4828 / FEE750514F8DC097E7EAAB13B6A819E2C5F6B9362D810CB1FF769AC4B2BBF204
- plugin.json 523 / A5C665960626E0A37C552815ABE6E0F6ED74318BBB4870555CBD45BD54D645B7
- THIRD_PARTY_NOTICES.md 1998 / B38A80165E7E0EF4ADA17B5540EDF5C37D24337EB44B4914BB3B76D52D3E24F6
- ui.css 4870 / 26A7D9F1AA02206247D9C70EC6AF29ADA7F23FDDA54E37B191B23661049351BC
独立静态搜索与末235行回读实际 preload.js（4167 行），3917–3918 两 false 常量；3960 mutates gate，4103 launch gate，3906 enableLaunch ? spawnVerifiedProcess : void 0 且工厂默认 false；enter 传 LAUNCH_ENABLED，getSettings 同时遮蔽 writable/resettable，三类 mutates=true 均在回调前拒绝。2539/2586 仅非设置写入绑定/补查 abort，2979 settingsSession.abort()；全产物无 launchLease/withLaunchLease/VolumePath/LeaseConsumer 标记。双门禁实际构建产物 PASS（静态），未执行 preload 或桥方法。依旧不将 Node26 环境视为 uTools Node20 兼容实测。

### 20.5 回归检查及最新裁决
相对 HEAD 仅四源码文件的定向差异（ports signal、hub session、store signal、local queue boundary）；native-path/windows-query/preload/launcher/UI、设计、锁文件没有本轮新增 diff。原 R01/R03/R04/R05 的 CAS、BOM、schema、根绑定、resettable、冲突/不确定逻辑仍在；R02/R06/R07/R08/R09 及 CH04-R01/R02 的原静态结论与未验收项保留，未发现此次定向改动导致的新阻断缺陷。非写入 helper 仍保留 session abort，不因设置写入的例外而取消原有扫描/确认/启动前复核的终止处理。复审不宣称全量安全/性能或真实系统存储已经验证；未重新执行新设备正常真实本机扫描（本轮不需要复现真实路径读取），留作获准宿主 smoke 或另行只读验收。P0=0，新增P1/P2=0（本定向范围）；§19.4 P1 CH04-R03-A 已关闭，CH04-R03 原生命周期整改代码通过，仍需真实宿主验收。§19 中工程 BLOCKED 与 CH04-R03-A FAIL 被本次新证据更新，历史报告保留。

| 事项 | 最新裁决 |
|---|---|
| CH04-R03-A 定向代码复审及合成隔离验证 | PASS / RESOLVED |
| 四项工程自检及实际产物双门禁 | PASS |
| CH03/CH04 工程代码复核（限现有约定和本轮范围） | PASS，可转入获准后的剩余隔离/宿主验证；非完整运行验收 |
| 只读工程预览宿主实测准入 | PASS，须用户单独授权后方可加载当前独立开发项目 |
| 真实存储/CAS/原生确认/真实宿主/受控执行及真实IDE/压力性能 | NOT RUN（保留 §19.5 的剩余项目） |
| SETTINGS_WRITE_ENABLED / LAUNCH_ENABLED | 均 false，禁止本轮解除 |
| CH05 / 公开发布 | 仍 BLOCKED，待剩余验证、复核及用户批准 |

建议下一阶段单独批准双门禁只读宿主 smoke（正常扫描、双入口、搜索、筛选、焦点及生命周期），并按 §19.5 申请真实隔离临时目录设置/CAS/恢复（重点包括已启动失败与迟到 close）、原生确认及 fake/受控非IDE执行；真实 IDE 另行授权。无需为已关闭 CH04-R03-A 再进行架构整改或重复运行同一探针。仅追加本报告 §20、正常构建更新忽略产物；不修改任何源码、实施报告、配置或探针，不执行 Git 写操作，不触碰真实用户设置，不加载宿主、不启动 IDE、不解除门禁、不进入 CH05。追加回读确认后停止。


## 21. V01-R01 定向整改独立复审（2026-12-13）

### 21.1 范围、基线与独立证据
实际连接 DESKTOP-9KTS5OA，H:/VibeCodingSpace/utools-ide-hub，feat_v0.1 / HEAD 50d58df11c7b74835fe8ad087790af58ffb6c8ef。完整读取 CH03-result §14–15、CH04-result §12–13、原联合报告 §20，检查当前 native-path.ts 全文及相对 HEAD 的 Git 只读 diff，完整审阅三个回归探针后独立执行原命令。原报告 479 行，追加前 SHA256 139D71060E63A8ABBB5C37870127E2E7133468C4F93A65DD043E701C4E35C160，与实施记录一致。起始工作区有原报告、两份实施报告、上一轮四个源码文件及 native-path.ts 共五个源码文件的既有修改，全部保留。native-path.ts 的 diff 仅为新增 NtSetInformationFile 声明及 RenameSettings 定向替换；未见为通过测试而放宽路径、共享模式或其他写入约束的改动。本会话是独立 reviewer，没有另派第二个 Agent。未将实施者 39/39 直接视为独立证据；本轮未回退生产源码重跑失败版本，也未运行旧诊断或内存变体实验，不重新断言历史 Win32 87 是所有 Windows 环境的普遍限制。

### 21.2 Native rename 安全性及正确性专项核查
**裁决：V01-R01 P1 的修复符合 Windows Native API 契约，并保留原有安全边界。**

独立核对 Microsoft Learn 的 FILE_RENAME_INFORMATION、FILE_INFORMATION_CLASS、IO_STATUS_BLOCK、ZwSetInformationFile（文档明确用户态使用 NtSetInformationFile）及 ZwCreateFile 文档；旧实施记录中的 ntsetinformationfile URL 本次不能直接读取，改用可读的 ZwSetInformationFile 官方页面核对签名及用户态入口。依据如下：
- https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/ns-ntifs-_file_rename_information
- https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ne-wdm-_file_information_class
- https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ns-wdm-_io_status_block
- https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-zwsetinformationfile
- https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-zwcreatefile

| 检查点 | 源码及契约判断 | 结果 |
|---|---|---|
| P/Invoke 签名 | native-path.ts:43–46，ntdll.dll / int NTSTATUS / SafeFileHandle / out IoStatus / IntPtr / uint ULONG / int FILE_INFORMATION_CLASS，默认 Winapi 调用约定；IoStatus 使用两个指针宽度字段对应 Status/Pointer union 和 ULONG_PTR Information | PASS |
| 信息类 | FileRenameInformation=10 是 Native 枚举，不是 Win32 FileRenameInfo=3；未使用 FileRenameInformationEx、绕过访问检查的类别或 POSIX/忽略只读标志 | PASS |
| 结构布局 | ReplaceIfExists 位于偏移0；x64 RootDirectory/FileNameLength/FileName 偏移8/16/20、sizeof=24；x86 偏移4/8/12、sizeof=16。依据 IntPtr.Size 选择，缓冲区为 sizeof+UTF-16 名字字节数，全部清零后填充，长度是字节数而非字符数，不把终止符计入名字长度；分配长度满足官方结构大小要求 | PASS（x64 运行实证，x86 仅静态） |
| 同目录语义 | RenameSettings 使用 NULL RootDirectory 和固定 SettingsName（单一简单文件名，无目录、盘符、分隔符或外部输入）；按 Native 文档在源文件所属目录改名，不依赖 CWD。源 temp 由已持且已检查的 final 设置目录相对创建 | PASS |
| 同步 I/O | OpenRelative 保留 Sync/SynchronousNonAlert，即 SYNCHRONIZE 与 FILE_SYNCHRONOUS_IO_NONALERT，正常操作同步完成；NtSetInformationFile 返回非零时保守抛 SETTINGS_RENAME_FAILED，不误报成功。不能把当前实现推广至未来异步句柄，若改成异步须处理 STATUS_PENDING、IoStatus 及缓冲区生命期 | PASS |
| 句柄/缓冲区生命周期 | temp SafeFileHandle 持有 DELETE+WriteData，P/Invoke 直接传 SafeFileHandle；FileStream 非拥有包装不提前关闭 temp，Flush(true) 后仍持有；祖先/root/gate/temp 在 rename 时未 Dispose，GC.KeepAlive 与 using/finally 保留；HGlobal 在调用结束后 finally 释放 | PASS |
| 首次创建与覆盖 | replace 仅来自 expectedExists；缺失时 false 防止意外覆盖，存在时 true 允许经 CAS 检查后的替换；单次同目录 rename 提交，无先删原文件、原地截断、跨卷复制或不受控路径回退 | PASS |
| CAS 与并发 | ReplaceSettings 保留固定 create-only 独占 gate、两次原字节 CAS、Flush、最终 Recheck、单一提交及释放；未修改 settingsRead/ReplaceSettings 其他逻辑和上层 conflict/uncertain 协议 | PASS |
| 路径及共享限制 | OpenRelative 的 OBJ_DONT_REPARSE、FILE_OPEN_REPARSE_POINT、逐段属性与真实身份核验、原目录句柄链均不变；两次读取目标均使用受控相对打开，非空 RootDirectory 改为 NULL 不取消这些检查。父目录 ShareRead、临时文件/gate share=0 均不变，无增加 share write/delete 或扩大权限 | PASS |
| 异常处理 | 非零 status 仍抛原错误，renamed 仅成功后置位；失败 MarkDelete 仅操作自身临时句柄，清理失败 marker 不覆盖主异常，using 关闭 temp/gate、固定锁 delete-on-close；未清扫任意外部文件 | PASS |

边界：保留合作写入者 CAS 语义和可信本机模型；第二次 CAS 与 rename 间仍可能存在非合作写入者竞态，不能称为对任意并发程序的严格原子 CAS。单次原生同目录替换及成功后内容验证不等于已经证明断电级持久性、所有文件系统的行为或持有句柄攻击防护。原子提交的源码机制未削弱，未专门进行断电/并发读者观察或实际重命名失败注入；正常成功、CAS、锁竞争和清理的实际证据见下。实际 Node x64 / PowerShell IntPtr.Size=8；其他位数和 Windows/文件系统组合未实测。原 CH04-R03-A 的取消边界未改动。

### 21.3 原有 39 项隔离验证独立复跑（39/39 PASS）
运行前完整核对 .superpowers/v01-v02-probe.cjs（121 行）、r03a-probe.cjs（57 行）、v01-v02-fault-probe.cjs（16 行）；确认原生矩阵使用独立 mkdtemp 合成根、固定合成文件名、仅合成安装与项目；原生 launcher 调用 fake callback，实际非 IDE 执行仅本机 Node 加自建临时脚本，缺失 exe 用例不执行其他程序。合成故障/会话探针替换 child_process.spawn，均无真实用户配置或 IDE/宿主操作。未修改任何测试断言或脚本；运行前后各自 SHA256 完全一致：
- v01-v02-probe.cjs：7691F163D34CE6590AA95AE648DBEA609CA1B7BF196709FB7A710DEF3484020E
- r03a-probe.cjs：2A6748916A2D0A5EA0F89FF0C0B8FBE866351672CB1E3B01F77B59962640E633
- v01-v02-fault-probe.cjs：72F06E70AA9BB90A01B4791AD21D4B608ACE9C836B47E625E3341698DCEB313E

| 实际命令 | 退出码 | 独立计数 | 时间 |
|---|---:|---:|---:|
| node .superpowers/v01-v02-probe.cjs | 0 | 30/30 | 22.264s |
| node .superpowers/r03a-probe.cjs | 0 | 4/4 | 0.155s |
| node .superpowers/v01-v02-fault-probe.cjs | 0 | 5/5 | 16.135s |
| 合计 | 全部0 | 39/39（失败0，阻塞0） | 各命令分别记录 |

独立运行输出逐项核对：
| 分组 | 通过用例（按原 probe 名称/编号） | 结果 |
|---|---|---:|
| V01 原生存储 | 01 缺失/首次创建/覆盖/重启/重置；02 缺失与已有空文件 CAS；03 外部修改冲突与重读；04 BOM CAS；schema-future/unknown/corrupt/invalid-utf8/oversize；10 根身份变化；11 锁占用及重读；12 两合作写入者；13 设置根 junction | 13/13 |
| V01 合成故障 | F01 conflict + cleanup marker；malformed；failure after helper start；F04 logical timeout / physical pending / late close | 4/4 |
| CH04-R03-A 合成会话 | queued-save、queued-confirm、queued-reset、started-write | 4/4 |
| V02 原生/受控执行 | 01 固定 NTFS 与 provider 确认；02 默认 gate；03 stale；04 abort；05 unknown；06 产品不匹配；07 未确认；08 项目身份变化；09 UNC；10 junction；11 launcher whitelist；12 最终 guard；13 metadata 变化；14 launcher 替换；15 hub BUSY/代次/suspend；16 真实非 IDE Node spawn 参数/cwd/env；17 缺失 exe | 17/17 |
| V02 合成故障 | F01 acceptance unknown，单次启动、不 kill、不自动重试 | 1/1 |

V01 总计21/21，V02总计18/18。原 §14 中七个原生存储失败（01/02/03/04/schema-corrupt/11/12）此次全部实际通过；未放宽原内容、错误码、身份、共享及清理期望。特别是两个合作写入者只允许一个成功，目标内容与成功者一致；设置根被替换拒绝且原/新根均不被覆盖；junction 目标未变化。原六项保护场景仍通过。探针输出 FIXTURE_CLEANUP true，运行前后 v01-v02-data-* 目录数均0；build 暂存目录残留0。故障探针的异常 cleanup marker、超时/迟到 close 仍是合成进程，不能冒充真实 OS 故障；V02 未启动真实 IDE，未验证真实 HKLM 系统安装授权、非固定卷和卷映射变化等剩余场景。无实际 uTools 宿主、原生确认窗口或真实用户设置测试。

### 21.4 独立工程自检与实际构建产物
Node v26.2.0/npm 11.13.0（x64，PowerShell 指针宽度8）。本轮实际 npm run lint（21 TS）、npm run typecheck、npm run build、npm run check:dist 各 exit 0；Git 只读 diff --check exit 0（既有历史报告 LF/CRLF 提示，不是空白错误）。三探针、四项工程命令、状态/hash 检查整体41.88s，FAILED COMMANDS=0，整个进程 exit 0。preload 20 输入、runtime imports 仅 node:child_process/node:path；UI 1 输入、无 runtime imports；实际 dist 精确九文件，manifest/CSP/PNG/资源许可/JS语法均通过。
- preload.js SHA256 2F4869219614FF4704F4A567FD82372E47F0C5BA20BA7415445834C2CA0AED32。
- ui.js SHA256 77E0B039FE96DF72018CF2E914653637DCC3478EC7736693F3329BCD1ECCFC45（与 §20 不变）。
- package-lock SHA256 71443A2EAF45E3F86E5B09FB61FE47034052AF6B76C635784C7E18D729C38A38（前后不变）；三个探针及原报告追加前后检查时 hash 未变。
实际 dist/preload.js 静态定位 2147 NtSetInformationFile 声明，2360 NULL RootDirectory，2364–2365 Native FileRenameInformation=10 调用；3915 仅 enableLaunch 注入执行器且默认 false，3926–3927 双门禁实际 false，3969 在 mutates 回调之前拒绝，4112 launch gate，4136 可信 preload 传 LAUNCH_ENABLED；全产物无旧 lease marker。没有执行 preload/桥或解除门禁。与 §20 已完整回读的桥及门禁一致，当前产物静态准入通过。未进行真实本机正常扫描、宿主 Node20 验收或压力验证。

### 21.5 最新独立裁决与 V03 准入
P0=0，本轮新增 P1/P2=0（定向复审范围）。V01-R01 P1 **RESOLVED**：原 Win32 提交失败现已通过受控 Native 同目录重命名定向修复和本轮真实隔离矩阵；CH04-R03-A 保持 RESOLVED。原 §20 工程代码通过结论保留，§14/§12 的 V01 失败由本次新证据更新为已执行隔离范围通过，不删除历史记录。

| 事项 | 最新裁决 |
|---|---|
| V01-R01 专项代码及原生隔离复审 | PASS / RESOLVED |
| V01 已授权隔离存储/故障/会话矩阵 | PASS（21/21） |
| V02 已授权原生/受控及合成执行矩阵 | PASS（18/18） |
| 四项工程自检及实际双门禁产物 | PASS |
| V03 只读宿主验收准入 | **PASS，允许进入，须按用户单独授权的只读宿主范围执行** |
| 真实用户设置写入、实际原生确认、真实 IDE 启动、正式门禁解锁 | NOT RUN / 未获授权，不执行 |
| CH05、公开发布 | BLOCKED，须完成剩余验收及用户批准 |

建议下一阶段以当前 dist/plugin.json 为独立开发项目入口，保持 LAUNCH_ENABLED=false、SETTINGS_WRITE_ENABLED=false，验证实际 uTools runtime、双入口、正常真实本机扫描、搜索筛选、诊断、键盘/双击/焦点、刷新和进入/退出/重进、禁用控件。仅作只读验收，不覆盖已装插件、不确认安装/重置/写真实设置、不启动 IDE；宿主自身元数据及系统编译临时文件不等于用户业务写入。V03 通过也不自动解锁设置或启动。仍需真实原生确认窗口失焦/超时/会话兼容、真实支持范围/IDE启动、异常资源及压力性能与发布前验收，按既定授权顺序执行。仅追加本报告 §21 并正常重建忽略产物，未修改源码、测试断言、依赖、实施报告或 Git 暂存/提交，不触碰真实用户设置，不启动真实 IDE，不加载宿主、不解锁、不进入 CH05。追加回读确认后停止。


## 22. IDE Hub V1.0 发布前最终集中独立审查（2026-12-13）

### 22.1 范围与基线

本轮按用户授权集中审查 V03-R01/R02/R03/R04、V03-PERF-01、正式功能及发布门禁。实际设备 DESKTOP-9KTS5OA，工程 H:/VibeCodingSpace/utools-ide-hub，feat_v0.1 / HEAD 50d58df11c7b74835fe8ad087790af58ffb6c8ef，与 origin/feat_v0.1 对齐。读取 AGENTS、DECISIONS、ARCHITECTURE、SECURITY-LICENSE、CH03-result §§16–18、CH04-result §§15–17、CH05-result、联合报告及 RELEASE-PREPARATION，结合实际版本模型、解析/排序/设置、发现器、应用服务、缓存、原生路径/查询/IO 队列、preload、UI、构建及实际产物复核。按 Superpowers requesting-code-review、verification-before-completion 执行独立审查与证据复核；当前会话本身为独立 reviewer，无另一个可调度 reviewer 子 Agent，不冒称交叉审查。
原报告 556 行，追加前 SHA256 01CD71EA411F16B40F15164C99CB55FA3C9AEA8C85344A4EA3CAD5F0FCDEA805。工作区已有实施者未提交的设计/验收/源码/构建配置变更及新增 project-cache.ts、performance.ts、CH05-result.md、RELEASE-PREPARATION.md；全部保留，未 Git 写入或修改生产代码。用户接受剩余首屏延迟，不以单纯延迟未达拟定目标为理由继续性能重构。原 §§1–21 的历史结论不改，本节仅更新当前裁决。

### 22.2 独立验证（实际运行，不引用历史通过替代）

Node v26.2.0 / npm 11.13.0；复读新增五个探针，核对原三个既有探针与先前独立复审时已核实的内容指纹。全部八个探针原样执行：真实原生操作限合成临时目录；受控非 IDE 执行限 Node 和自建脚本；异常与取消用合成 helper。无真实用户设置或真实 IDE 操作，不新增测试文件、不修改断言。每个命令独立核对输出、通过数和退出码。

| node .superpowers/ 下原有探针 | 通过 | exit | 秒 |
|---|---:|---:|---:|
| v03-version-probe.cjs | 14/14 | 0 | 0.198 |
| v03-ui-invalid-probe.cjs | 3/3 | 0 | 0.177 |
| v03-cache-probe.cjs | 13/13 | 0 | 0.151 |
| v03-persistent-cache-probe.cjs | 15/15 | 0 | 4.557 |
| perf01-batch-probe.cjs | 9/9 | 0 | 4.076 |
| v01-v02-probe.cjs | 30/30 | 0 | 23.232 |
| r03a-probe.cjs | 4/4 | 0 | 0.137 |
| v01-v02-fault-probe.cjs | 5/5 | 0 | 16.137 |
| 总计 | 93/93 | 全部0 | 各自记录 |

原39项（V01原生13、合成故障4、会话4；V02原生/受控17、合成超时1）全部通过，V01-R01 及 CH04-R03-A 保持 RESOLVED。新增54项覆盖版本、无效安装展示、内存、持久化和批处理。运行前后八个脚本 SHA256 一致，与历史已记录指纹一致：
- v03-version-probe.cjs 9FA51243F11D2F109D2B5041656720B8366ED38B2A6AC981DF446F9224608C43
- v03-ui-invalid-probe.cjs D9672FF78839CB2D450C2F5C01E84EDCC6368E37D8296572267207FE7D964732
- v03-cache-probe.cjs 35CFE467493A49BE81331B569C37A0B9512D7D1AE81C93461E0CA478BD0C5A3F
- v03-persistent-cache-probe.cjs A48BE3D3025BFD3988D26F595B6D95B992F3F283BD788053669E3C9062A5990D
- perf01-batch-probe.cjs C25D0054D3C8DB35FB066B2F6CBD85C5DFBE8599FDA87EE07CCA292CE182A6A1
- v01-v02-probe.cjs 7691F163D34CE6590AA95AE648DBEA609CA1B7BF196709FB7A710DEF3484020E
- r03a-probe.cjs 2A6748916A2D0A5EA0F89FF0C0B8FBE866351672CB1E3B01F77B59962640E633
- v01-v02-fault-probe.cjs 72F06E70AA9BB90A01B4791AD21D4B608ACE9C836B47E625E3341698DCEB313E

| 工程命令 | exit | 实际结果 |
|---|---:|---|
| npm run lint | 0 | 23 TypeScript files |
| npm run typecheck | 0 | PASS |
| npm run build | 0 | PASS |
| npm run check:dist | 0 | PASS |
| git diff --check（只读） | 0 | 仅历史 LF/CRLF 提示 |
| npm ls --depth=0 | 0 | @types/node 20.19.43、esbuild 0.25.12、saxes 6.0.0、typescript 5.9.3 |

八个探针、四项工程自检及该轮完整性检查进程实际52.19s、FAILED COMMANDS=0、exit0；隔离 fixture 与构建暂存目录残留0。未联网运行 npm audit；未在本轮重跑真实机器正常扫描或重新采集性能基准，比较现有性能原始日志并核对实现。93/93 不覆盖真实宿主所有交互、所有 OS 故障、恶意/并发场景及正式发布合规。

### 22.3 V03 专项源码裁决

**R01 — PASS，版本兼容。** models.ts 的 Version 增加可选 revision；providers/jetbrains/products.ts:25–29 解析2/3/4段各1–4位数字，保留已有预览后缀分类；metadata versionSuffix null 仍归空字符串。projects.ts 第四段按数字比较，缺省按0，等价版本须显式选择，不改变来源偏好、产品偏好、已验证同产品候选及身份约束。settings.ts 校验整数0–9999，显式存在才重建 revision，旧 V1 无字段不补写；UI 显示第四段包括0。14/14 通过。旧构建回退后再保存可能丢弃新增可选字段，正式升级/回退文档须说明，不声称旧解码器能无损理解未来字段。用户宿主反馈版本显示改善属历史用户实测，非本轮独立宿主复验。

**R02 — PASS，展示过滤。** ui/index.ts:198–255 排除 invalid 候选行，在诊断保留产品、来源、安装根及失效数量；合法 unknown 版本、needsConfirmation 继续显示，已保存确认及失效偏好可撤销。chooseOptions 只取 verified，preload.previewCandidate 排除 invalid；provider 不把 invalid 变为 verified，原始授权/发现语义不变。3/3 合成 DOM 通过；尚待真实键盘/焦点/双入口等 V03 剩余宿主验收。

**R03 — PASS，进程内缓存与生命周期。** ide-hub.ts:117–145 仅完整、同 revision、非 stale、未在途/排队且单调时间距完成少于60秒的快照复用；允许完整空快照，不常驻定时刷新。手动刷新、TTL 到期、设置变化立即使旧快照不可启动；暖刷新保留旧完整列表，成功后整体替换，失败/取消回到旧 stale 快照；冷轮可逐来源显示，未完成不可授权。current 同时检查 round/revision/signal；取消、迟到结果、saveTail 与新会话恢复不弱于 §20。13/13 通过。宿主是否保活不能由应用探针推断，用户每次冷启动反馈已用 R04 改善。

**R04 — PASS（展示缓存/授权隔离），正式隐私交付仍阻断。**
- infrastructure/project-cache.ts:7–55 固定1MiB、10000条、7天读取期限、24小时不变投影不重写；解析校验 schema、时间及字段类型/长度/控制字符，重新构造允许字段，丢弃额外身份/候选/授权字段。SHA256 对解码设置 JSON 做匹配，不是签名或信任证据；顺序变化造成缓存未命中属保守退化。
- native-path.ts:216–297、windows-query.ts 及 local-access.ts 固定缓存槽 ide-hub-project-cache-v1.json，独立锁/临时名前缀、固定布尔选槽，原句柄级 no-reparse、绑定目录身份、独占 create-only 锁、两次 CAS、Flush(true)、同目录原子替换保留；文件响应仍限制字节及校验 Base64/UTF8。缓存和设置读取可共用内部 signal，但 bound identity、原文、pendingWrite 分别管理。缓存失败不得覆盖设置或使健康扫描失败。
- ide-hub.ts:72、93–110、210 等，只有当前可读/可写设置、初始 revision/generation 且摘要一致才恢复；限定已知产品。恢复为代次0、stale、无启动候选/对象身份/来源授权的显示快照，ID 为 cache 展示 ID；磁盘字段不进入权威来源发现、OS 路径读取或启动链路。后台真实独立扫描，以产品+路径合并展示投影，限10000条；完整成功才删除已消失条目并替换权威快照，失败/取消恢复旧投影。只在完整、当前、可写的扫描完成时 best-effort 落盘，设置变化使摘要失配及代次失效；已物理启动的缓存写入可按既定边界完成，但不同设置不会恢复该旧投影。
- 合法格式的伪造缓存仍可能改变展示，这是非权威数据的剩余风险，不等于授权污染；已验收的本机模型不要求缓存签名抗同用户恶意写入。七天是读取期限，不是安全删除或磁盘自动删除；reset 不等于清理所有缓存，过期/卸载后仍可能留下本地路径。公开发行须提供清楚保留期限、实际可执行删除方法及用户同意，避免承诺完全无数据残留。
- 15/15（真实固定槽 CAS、junction、合成跨实例/冲突/污染/取消/增量回滚等）通过。不是实际宿主彻底销毁进程后的本轮实测。

**PERF-01 — 主体 PASS，存在一项 P2 边缘预算问题（§22.5）。**
- local-access.ts:51–91 只读微任务同一 AbortSignal 合并，最多4项，inspect按2MiB、settings/cache按1MiB预留，组内≤6MiB，单项走既有路径；XML read、写入、原生确认及最终 launchCheck 不批处理。PowerShell windows-query.ts:124–150 对批操作白名单、项数、类型、路径长度及预算验证，各项独立 Run/finally 释放句柄，Add-Type 单进程一次。
- batchResults 校验结果长度、连续位置索引、成功/失败结构和错误码，返回各原操作的字段校验；畸形整批拒绝。传输失败整组失败、不自动重试；正常各子项失败独立返回。固定目录组≤8根、顺序共享返回名称预算，原始名称长度先扣预算再过滤，剩余为0跳过根，provider 对 grouped visited 扣减。检查系统根有界 mapBounded，不降低身份授权。
- request/execute（local-access.ts:92–198）同一4物理槽、等待队列有界、8s逻辑超时（原生确认60s）、输出上限；等待项取消移除并清理监听/计时，spawn 前再次检查，运行取消可先返回逻辑失败但物理槽等待 close 才释放，写入启动后仍不因会话取消被 kill。未放宽路径、共享模式、CAS 或最终启动条件。9/9 涵盖混合检查一致性、3+1分组、共享目录预算、设置/缓存配对读及隔离写、不同 signal、微任务前取消、畸形索引、排队取消及在途物理槽。
- 真实 helper 进程异常不保证所有后代即时结束，未以合成故障用例冒充所有 Windows 故障验证；原可信本机边界继续适用。

### 22.4 性能原始日志独立核对与隐私

读取并重新解析 .superpowers/perf01-before.log、perf01-after.log，核对 perf01-baseline.cjs。日志 SHA256 分别 380C52E167445878DF4B023A5442E3A1345E6F12873D36DFE9C015519A9B90EA、37E080A8B0F7284462E293746D21E874D75E455B557F52E27DF32B48BF1464F8；基线脚本 38C58AA7744093879F4A89BFCC9DBA7FB1165BE29EE8820DADF6BD786C83C193。原试验为隔离目录 seed 后3次 reopen，实际应用进程（非真实宿主 UI），每次5项目、2成功来源/0失败、6826字节、4安装，reopen 缓存均命中。重算中位数：

| 阶段 | 优化前 ms | 优化后 ms | 变化 |
|---|---:|---:|---|
| 恢复 | 581 | 557 | -4.1% |
| 初始化 | 504.20 | 485.42 | -3.7% |
| 目录枚举 | 932.30 | 954.84 | +2.4% |
| 历史读取 | 569.76 | 599.75 | +5.3% |
| 安装发现 | 4623.93 | 1998.29 | -56.8% |
| 项目核验 | 999.49 | 928.87 | -7.1% |
| 完整刷新 | 5899.95 | 3222.27 | -45.4% |

恢复原样本581/578/582与557/592/553；完整刷新5890.62/5899.95/5977.83与3446.06/3222.27/3195.63。说明显著减少安装发现和整轮刷新耗时，不能推断每个阶段均加速；部分阶段并行，不能相加作为总耗时。小样本与历史环境，不作为当前真实 uTools 首屏指标或A13正式测量。用户接受剩余首屏延迟，本轮不要求额外重构；A13既定测量仍待验收，记录偏差而非虚报达标。

日志共115/151个性能事件，实际解析 stage 与其余数值/布尔字段符合约束，invalidMetric=0、pathLikeLines=0。performance.ts 由可信组合启用、每实例最多400条，UI 每会话最多100条；调用使用固定阶段及数值/布尔字段，含 PID/session/generation、计数、耗时，不见项目路径/名称、查询文本、配置原文、任意 stderr、网络传输或额外持久日志。原生清理标记固定。日志字段隐私边界在当前样本和源码范围通过，但 preload.ts:16 无条件启用，ui/index.ts:15 独立输出，实际构建仍输出工程诊断，正式发布须关闭两端默认日志并验证产物（§22.5）。仅去掉 preload 启用语句不足以关闭 UI 日志。

### 22.5 问题分级、证据和发布阻塞

本轮未发现新的 P0 或阻断 V03 核心授权链的 P1；以下将技术边缘问题与正式发行前置条件分开。93项通过不覆盖以下静态情景。按照 AGENTS 不新增/更改测试，复现证据为具体源码链、现有日志、实际构建或静态构造情景，未冒称新增失败用例已运行。

| 编号/级别 | 问题及复现证据 | 裁决/最小处理建议 |
|---|---|---|
| V03-PERF-01-A / P2（本轮新发现） | 单目录分支 raw budget 计数不一致。local-access.ts:214–227 directoryResult 先过滤不合法名称，listDirectories 返回 filtered names 和 truncated；grouped 分支247–248 单独保留 raw visited。providers/jetbrains/discovery.ts:136 以 visited 或 names.length 扣减，legacy product/channel 单目录走 fallback，因此可能少扣原始返回名称数；discoverSources 第70行也扣 filtered names（旧有）。静态复现：剩余199时单目录 helper 返回199个目录，其中198个被词法规则过滤、1个可继续进入的 ch-0，扣减仅1，后续仍可获198预算，原始累计可能超200。现有9项探针未覆盖大量被过滤名称；未实际构造异常目录。 | 不等于取消原生每次限制、4槽、超时、候选限额或路径安全；truncated 导致 partial 并禁止将失败轮当完整权威快照。发布前让单目录返回原始 visited、传播端口并统一扣减，补充过滤名称与 legacy 分支回归；不要求重构性能，不阻断受控 V04/V05 试验。 |
| CH04 遗留 P2（§19 已记录） | ide-hub.listInstallations 在 pending 回退旧安装，UI index.ts:229 提示仅供查看，但212行 enabled 仅依赖 writable/busy/active，偏好和确认按钮未专门检查 pending。工程写入 gate=false 时不可写；正式模式可能仍选择旧偏好或发起重新确认。 | 现有原生确认/身份复核、最终启动 guard 不被绕过，未发现授权升级。V04 验证 pending 时的交互及实际效果，限定旧候选操作或修正文案，正式验收前闭合，不阻断受控测试。 |
| REL-LOG-01 / P2（已有发布待办） | 实际 preload.js:4223 enablePerformanceDiagnostics()；ui.js:45 console.info。日志虽脱敏仍默认启用。 | 正式模式两端默认关；产物校验与配置须匹配，不默认输出工程诊断。仅影响发行，不阻断隔离/受控功能验收。 |
| REL-PRIVACY-01 / P1（公开发布前置） | RELEASE-PREPARATION 隐私文本为草稿；当前实际 preload enter 自动初始化/读取/扫描/缓存，界面未提供正式隐私同意入口。实际缓存含项目名称/路径，七天有效期不物理删除，重置设置未保证同时清除缓存。 | 按当前官方开发者协议核对：在首次处理用户数据前明确告知目的/范围/方式并取得同意，提供清晰隐私政策及可执行的修改/删除方法；说明本地缓存、保留和退出/卸载边界，校验实际删除路径或固定受控清理机制。避免承诺 reset 已清除全部数据。个人授权开发验收不等于面向所有用户的同意。公开发布 BLOCKED，不妨碍经授权个人功能测试。 |
| REL-BUILD-01 / P1（正式构建前置） | preload.ts:13–14 两 gate=false，check-dist.mjs:59–60 明确只接受 false，build.mjs 输出 engineering-only；当前 package.json 0.1.0/private/UNLICENSED，工程产物并非正式 V1。 | 先明确用户授权的 V04/V05 独立验收构建模式及对应可验证门禁，保留工程双 false 默认，禁止仅翻转常量后绕过 check-dist。分别核验实际包、哈希和门禁。正式发行前确认版本、许可、发布产物及日志策略。当前无正式模式交付，禁止直接发布。 |

其余发布门禁（原 CH05/RELEASE-PREPARATION 已列，未满足不发布）：项目 LICENSE/LICENSE.md 尚不存在，MIT 为拟议、需用户确认权利及许可、开发者名称/联系渠道、图标与素材来源、市场名称/商标；第三方版本/许可证/运行时白名单本轮通过，但未执行联网漏洞审计。支持范围须以真实宿主和实际 IDE/Windows 组合为准（Node26 开发环境≠目标 uTools 内嵌 Node20）。正式发行版本、离线 .upxs 打包、安装/升级/回滚、最终包哈希及脱敏市场资料均未验收。A13 正式1k/10k基准待完成，不要求非必要首屏优化。官方条款核对来源：https://www.u-tools.cn/docs/dev.html （权利与用户数据/隐私条款）；https://www.u-tools.cn/docs/developer/basic/publish-plugin.html （发布资料及审核）；https://www.u-tools.cn/docs/developer/basic/offline-plugin.html （离线包验证）。本审查为工程与发布准备核查，不构成法律意见。

### 22.6 实际产物与准入裁决

实际重建 dist 九文件、preload22输入，运行导入仅 node:child_process/path/crypto；UI1输入、无 Node 运行导入。manifest、CSP、JS语法、资源及许可证复制通过。package-lock SHA256 71443A2EAF45E3F86E5B09FB61FE47034052AF6B76C635784C7E18D729C38A38，未变化。产物 SHA256：
- preload.js（222326 bytes）4C0362C80EBF03A57948564A861B8A89398D14D895209921789B7777E21E0006
- ui.js（39683 bytes）8E668275BE8C99F25C02D9533BB7C1E59845883B2F3F4228B76B63B0FE357558
- index.html 2593B8641EE8AE1E4FC109D7E3EAC65CC5B8AD3AEFA692618AD49EECBE1BCCBE
- LICENSE-saxes.txt DB2D2BD81E3A00BA917A9274EAD0D1C70DACCB57256153B0A4500C4D24D76F79
- LICENSE-xmlchars.txt 34C5712A97ED26788028028D90A760ADABC83C0090953CA1AEA1FA016E03B428
- logo.png FEE750514F8DC097E7EAAB13B6A819E2C5F6B9362D810CB1FF769AC4B2BBF204
- plugin.json A5C665960626E0A37C552815ABE6E0F6ED74318BBB4870555CBD45BD54D645B7
- THIRD_PARTY_NOTICES.md B38A80165E7E0EF4ADA17B5540EDF5C37D24337EB44B4914BB3B76D52D3E24F6
- ui.css 26A7D9F1AA02206247D9C70EC6AF29ADA7F23FDDA54E37B191B23661049351BC
preload.js:4209 执行器按 enableLaunch 条件注入、4220/4221 实际双 false、4265 写入 guard 在回调前、4408 launch guard；缓存为已批准的展示性写入，独立于正式设置门禁。工程只读预览允许更新自身可丢弃缓存，不代表允许保存设置/启动。未执行实际 preload、宿主或桥。

| 项目 | 最新裁决 |
|---|---|
| V01-R01、CH04-R03-A | RESOLVED 保持 |
| V03-R01/R02/R03/R04 | 代码及现有隔离范围 PASS |
| V03-PERF-01 | 主体 PASS；P2 raw budget 边缘待闭合 |
| 93项回归与四工程自检 | PASS |
| V03真实宿主完整验收 | PARTIAL：实施者/用户已有观察，剩余双入口、运行时、键盘/双击、刷新、彻底退出重开及缓存恢复等仍待确认；本轮未独立操作宿主 |
| V04/V05 准入 | **有条件 PASS，允许申请并依次进入正式功能验收；不是本轮实际解锁授权** |
| V04 真实设置持久化/原生确认 | NOT RUN（本轮及正式宿主范围） |
| V05 真实 IDE 执行 | NOT RUN |
| CH05 发布准备 | 可继续，保留既有草稿及门禁 |
| 正式发行/市场发布 | **BLOCKED**，上述 P1 发行前置及剩余安全/许可/验收未闭合 |

准入执行顺序：①先补齐授权范围内的 V03 只读宿主剩余关键检查（双入口、runtime、缓存退出重进、正常刷新、搜索/筛选/键盘、无效候选与禁用控件），记录真实包 hash。②用户单独授权后制定可验证的 V04 专用模式，设置写入 true、真实启动仍 false；只测试明确范围内的设置保存/重启、来源禁用、安装确认、拒绝/取消/失焦/超时/会话失效、重新确认及撤销/重置，核对实际原生结果，不能将模拟 Yes 视为实际确认。③V04 实测通过并由用户明确授权后进入 V05，在专用可验证模式中使用用户指定、已核验的项目及可信安装；验证当前代次/产品/双身份、旧缓存不可启动、失效拒绝，真实主动启动限指定范围，不自动重试、不批量启动。记录结果后按授权恢复工程门禁或切换发行模式。④正式公开发布前闭合 P2 边缘预算/交互、隐私与正式构建、授权/许可/审计、剩余兼容及离线包验收；独立核对正式产物后才申请用户明确发布批准。不要为已接受延迟重开架构优化。

结论：本轮集中独立工程审查通过至受控功能验收准入，非无条件正式发行通过。只追加本报告第22节、运行既有探针及工程命令生成正常忽略产物；未修改源码、断言、依赖、实施记录或 Git；未解除功能门禁、未加载真实宿主、未启动真实 IDE、未发布。读回确认后停止。

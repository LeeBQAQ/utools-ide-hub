# CH03 — 应用服务、存储与启动实施报告

日期：2026-12-11
权威基线：用户批准的 v0.2、AGENTS.md、docs/plans/CH03.md；CH02-review.md §15.8 工程复核 PASS，用户明确批准继续 CH03。
结论：CH03 应用层、存储及启动适配代码已实施；工程自检和实际本机正常只读路径 PASS。设置写入/原子替换/跨重启、真实或 fake launcher 执行、异常/安全/业务隔离测试、uTools 宿主实测均 NOT RUN。独立 Review 待执行；不宣告本章独立验收 PASS，不进入 CH04。公开发布仍阻断。

## 1. 环境、执行约束及基线

实际项目 D:/WorkSpace_myself/utools-ide-hub。读取 AGENTS、README、DECISIONS、ROADMAP、PRODUCT、ARCHITECTURE、SECURITY-LICENSE、REFERENCES、CHECKLIST、CH03 计划、CH02 最新实施及独立复核，核查现存领域模型、ports、Provider、Windows helper、host composition。沿用 CH01/02 Node24 开发环境和 node20/CJS 编译目标、既有 esbuild/saxes/TypeScript 依赖。使用 Superpowers executing-plans、verification-before-completion；无 Git 元数据且用户禁止 Git 写操作，不创建 worktree、提交或依赖 Git ledger，按 AGENTS 以本报告记录实施裁决。用户要求开发时不新增测试/依赖，收尾先自检再决定测试；未新增/运行业务测试。
不访问旧 Fork，不修改 IDE 配置、注册表、真实项目或原插件；正常只读自检读取既有历史及项目目录属性，不读取项目文件内容，仅输出脱敏统计，不写插件设置。未启动 IDE、未运行真实/fake launcher、未安装 uTools 插件、未发布、未执行 Git 写操作。

## 2. 逐项任务与证据

| 任务 | 实施状态 | 验证边界 |
|---|---|---|
| 1 路径/聚合/排序 | 已实现 | 正常本机 82 原始记录聚合 42 项；宏/时间边界、不同扫描顺序等合成案例 NOT RUN |
| 2 查询/可用性 | 已实现 | 实际 36 exists、6 missing，默认可见 36；多词、中文、unknown/拒绝路径合成案例 NOT RUN |
| 3 安装匹配 | 已实现 | 3 个实际候选仍 needsConfirmation；版本/配对冲突/显式选择/HKLM 或手工 verified 的隔离案例 NOT RUN |
| 4 增量刷新/代次 | 已实现 | 实际轮次先发布部分项目后完整聚合；整轮失败、保存后立即失效、取消与迟到场景 NOT RUN |
| 5 SettingsStore | 已实现 | 临时独立目录内只读缺省设置加载 PASS；实际保存/替换/冲突/损坏/未来 schema/重启/清理 NOT RUN |
| 6 ProjectLauncher | 已实现 | 静态检查当前代次、同产品授权、重新检查路径与身份、单独参数、shell:false；实际 launch/持句柄执行、fake launcher、竞态与兼容性 NOT RUN |
| 7 本地自检/报告 | PASS（工程与正常只读路径） | lint/typecheck/build/check:dist 及独立 CH03 bundle 运行成功；独立 Review 待执行 |

## 3. 路径、聚合、搜索和安装选择

src/domain/projects.ts：复用 CH02 解析器给出的 normalizedPath（已完成 $USER_HOME$ 展开、词法规范化）；不在领域层直接访问 Windows 或再次展开未知宏。按产品+规范路径大小写折叠聚合；不支持本地路径另用 unknown 键，保留 rawPath 供查看而不探测。原始路径、规范访问路径、展示名称分离；活动时间取正安全整数 openedAt/activatedAt 的 max，皆无为 null。组内保留各贡献来源最大活动时间；代表记录按活动时间、名称、路径及稳定字符串键确定，避免健康来源完成顺序改变同一组结果；已知时间降序、未知在末、名称/路径/产品稳定排序。查询将名称、展示/完整路径、产品 ID/展示名做大小写不敏感多词 AND，支持产品筛选和 hideMissing；只隐藏明确 missing。项目目录用 CH02 Windows 共享安全检查，待检查或未知不能启动；不读取项目文件内容。

安装选择严格限同产品 verified 且具有两种真实身份的当前候选。显式安装 ID 在 launch 时优先；聚合默认选择先唯一有效来源配对（冲突要求选择），再有效产品默认，之后最近有效活动来源的唯一已知版本线中最高稳定补丁，无法确定版本线或无同线稳定候选回退最高稳定版；最高稳定版本并列/只有 EAP 或 unknown 时要求显式选择。没有 verified 安装保留项目并显示选择原因。新增 installationChoice、unavailablePreferenceIds，用于 CH04 显示无候选、冲突、版本默认及失效偏好。

R10 实施裁决：应用层有效安装 ID 为 productId + rootIdentity + launcherIdentity 的不透明本地键，不使用词法大小写键赋予授权；相同真实对象的不同扫描代表路径可保持 ID；安装根或 launcher 文件身份变化导致 ID 改变，旧偏好明确失效，不自动映射给其他对象。invalid 无双身份候选使用产品+路径形式的展示 ID。当前从零设置，无已发布旧 ID 迁移；若遇旧格式或不存在的 ID 按设计降级且提供 unavailablePreferenceIds。FileIdInfo 非内容哈希/签名，实际 launch 重新复核。此为 CH02-R10 的实现契约，不修改 ADR 设计正文。

## 4. 应用服务和扫描状态

src/application/hub-ports.ts：HubScanner/ScanObserver、SourceReport、HubSettingsStore、SettingsFile、AuthorizedLauncher/LaunchAuthorization、InstallationPreview、显式 ScanBudget。ports.ts 将 CH01 原 ProjectLauncher/SettingsStore 简单签名更新为该安全契约的 type alias，避免保留无代次 guard 的旧 launch 入口。ReadResult 增可选 inputBytes（用于本轮输入预算）。
src/application/ide-hub.ts：IdeHub initialize、getSettings、refresh、search、listSources、listInstallations、updateSettings、previewInstallation/confirmInstallation、resetSettings、launch。所有返回项目/设置/候选为拷贝，不直接暴露内部可变对象。保存串行；普通重扫可继续查看原有效快照，健康来源完成立即切换到本轮 generation；未完成项目探测标 unknown/PROBE_PENDING。所有源结束后并发 4 做项目目录属性检查（首个/每 32 项/结束发布状态，避免每条 probe 都全量排序）；旧代次和设置 revision 不匹配的回调不发布。整轮无健康结果且非 complete 时将旧快照标 stale；明确健康空发布空；部分成功保留健康本轮数据及诊断。安装发现 failed/cancelled 不供可启动候选，partial 中独立 verified 候选仍需真实启动前复核。普通重扫 coalesced single flight；设置保存成功同步更新 revision，旧快照立即 stale，abort 在途刷新与未执行启动并请求新轮；保存期间临时阻止启动，明确失败保留旧生效设置和快照，冲突或无法确定保存是否提交时保守失效并只读，避免错误沿用授权。cancelRefresh 不使已取消的新快照继续取得启动资格。
src/host/utools/application-scan.ts：真实 Provider 逐源完成同步消费和轻量统计，不保留 CH02 原始 outcomes 数组；安装分支独立，回调、枚举、结果状态及诊断均可供应用消费。应用在正常源完成即可搜索，即使项目 probe 尚未完成。初始根枚举及最终项目目录检查仍存在成本。
src/host/utools/application.ts：createIdeHub(pluginLocalDataPath,budget)，可信宿主传入专属目录和显式预算；同一组合实例复用一套 WindowsDiscoveryIO 物理并发队列，扫描、探测、设置、启动共享 4 槽。当前未连接 preload，不实施 CH04 UI/宿主生命周期。CH02 独立 scanJetBrains 仍保留作为隔离验证入口，不是 CH03 应用入口；不得在正式集成额外运行独立入口绕开组合队列。

R07：未擅自改变 v0.2 的单 XML 8 MiB、单源 10,000、每类发现候选 200、并发 4。应用 scanner 要求调用方显式传入 maxReadBytes/maxRecords（均须正安全整数且不超旧限额理论乘积），源读取前做共享字节 reservation，等待在途释放的预算，成功按估算 UTF-8 输入（含 BOM 保守余量）释放未用部分，错误保守占用，PATH_MISSING 退回；单轮记录预算超限则整源省略，明确 SCAN_BYTE_LIMIT/SCAN_RECORD_LIMIT/SCAN_BUDGET_EXHAUSTED，状态 partial 或 failed，不静默截断为正常空。此字节值是逻辑 XML 输入预算，不是包含文件变化重试、OS 枚举与原生 helper 的精确总物理读字节数；在途仍可同时解码最多四个单源，聚合内存保留各项目/来源贡献及快照。预算耗尽时源完成顺序可能影响保留的部分数据，明确为 partial。正式集成数值尚待用户批准；建议测量后考虑 64 MiB / 10,000 项原始记录作为初始保守策略（建议值，未设为生产默认）。本轮正常自检使用既有理论总上界 200*8 MiB、200*10,000，仅为验证正常数据，不代表批准正式集成采用如此大的上限。R07 在流式消费与显式预算机制上已有处理，仍需确认正式限额与真实极端内存测量。

## 5. 设置存储与确认

src/domain/settings.ts：schemaVersion=1 的严格结构解码/默认设置；已知字段重建、时间版本类型、长度、最多 200 项各集合、双身份格式、重复 ID 校验；设置文件另设工程上限 1 MiB，防止本地 JSON 资源滥用，不改变 XML 限额。缺失文件使用默认（hideMissing=true），损坏 JSON/结构只读并提示；未知未来 schemaVersion 只读，禁止普通保存和重置覆盖；可读的损坏 v1 或无效 JSON 仅明确确认后清理。无法安全读取原字节（如非法 UTF-8、超限、路径拒绝）不允许覆盖。确认清理采用同目录原子替换为默认设置，不修改/删除其他用户文件。
src/infrastructure/settings-store.ts：LocalSettingsStore，串行 load/save/reset；保留加载时文本作为 compare-and-replace 预期值，正常保存成功更新 expected；错误保留原值，冲突/提交状态不确定后禁止继续写入，需重新初始化。用户设置只含显式手工配置、禁用项、配对和默认偏好，内存项目索引不写盘。应用 updateSettings 解码、校验手工 XML 产品及 recentProjects.xml 路径、规范化 ID、去重/禁用映射；不得通过传入自报的双身份新增/修改手工安装授权。可信 preview 返回一次性 token，confirmInstallation 须明确确认且 token/revision 有效，再由 Provider 重新查看实际对象、与所展示绑定一致后保存；UI 不提交 verified/身份作为授权依据。auto 来源的显式手工配对可以作为同源手工覆盖保存，不将所有自动发现项持久化。
Windows SettingsFile 由可信 host 提供现有专属根并绑定初次读取的 rootIdentity、volumeDevice，替换时重新核对。同一 native helper 仅固定 ide-hub-settings-v1.json；handle-relative create-only 锁（delete-on-close）、随机固定前缀同目录临时文件、Flush(true)、FileRenameInfo 以保留父目录句柄相对替换、CAS 比较现有字节（含临近 rename 的再次比较）；拒绝预存在锁、链接、错误卷/对象、身份变更，不提供任意路径写能力。已创建但未替换的 temp 尽量用自身句柄删除，崩溃可能留孤立临时文件，不盲目删其他文件。host 根不存在时 fail closed，不自动创建任意目录；CH04 核实 utools.getPluginLocalDataPath() 实际目录生命周期。
注意：这是合作写入者的串行/CAS，不是抵抗能直接编辑同用户文件的恶意进程的原子 compare-by-file-ID 指令；外部非合作写入在最终比较和替换之间仍可能发生。SetFileInformationByHandle 相对 rename、写入与崩溃持久性尚未实测；本轮仅在临时隔离目录读取缺失设置，既未创建设置文件也未执行 reset/replace。不得把代码实现或读缺省 PASS 表述为存储持久化验收 PASS。

## 6. 安全启动

src/platform/windows/launcher.ts：WindowsProjectLauncher 实现 AuthorizedLauncher（旧 ProjectLauncher 的安全契约别名）；真实 processLaunch 采用 spawn(exe,[projectArg],{shell:false,windowsVerbatimArguments:false,detached:true,stdio:"ignore"})，监听 error 与 spawn，spawn 仅代表系统接受请求，不宣称 IDE 已打开指定项目；注入 LaunchProcess 可供未来获准 fake 验收，不在本轮执行。应用 launch 只接受当前 generation/projectId/optional installationId，禁止 stale/unknown/missing、不同产品、不属于当前项目或未 verified 候选；保存中、设置只读、代次或偏好变化拒绝。异步 revalidate 后再通过 stillCurrent 检查，最终执行回调在同步 guard 与 spawn 调用之间无 await；已发起的系统启动不能撤销。
Provider discovery.ts 新增针对选中安装 revalidateInstallation：重新读当前设置手工绑定或当前同产品 HKLM 精确根登记，检查系统 Program Files 的真实祖先身份、当前元数据和允许 launcher、双身份与原选择一致。手工绑定过期不自动继承 HKLM 信任；系统路径授权额外将实际祖先身份传入最后 lease 核验。无注册或身份变化明确拒绝/要求重新确认。
Windows helper 新增 launchLease：安全打开并保持安装根、元数据、允许 exe、项目根句柄，再检查实际身份及重解析点/目录语义，返回内部由 GetFinalPathNameByHandle(VOLUME_NAME_GUID) 派生的绝对路径（拒绝不匹配的尾部路径、异常 GUID、危险段、缺身份、产品 metadata 不匹配）；Node 在 helper 等待 stdin 期间使用保留句柄的租约执行 spawn，独立项目参数，不通过 shell，不执行 metadata/registry 中任意命令。GUID 路径避免再依赖可变 DOS 盘符映射；不接收用户提供的设备路径。helper 不自行创建 IDE 进程，仅保留句柄并输出固定协议。
边界/门禁：句柄保持和 no-follow 不等于 Windows CreateProcess 与后续 IDE 项目打开完全按已检查 handle 执行。spawn 仍使用名称，文件系统属性/重解析变化、helper 意外终止、卷及用户级环境威胁需独立审查；同用户可修改已确认安装对象内容的情况不由文件 ID 证明，不能声称密码学可信。Windows CreateProcess/libuv 对 Volume GUID exe 路径及 JetBrains 对 Volume GUID 项目参数的真实兼容性未实测，若无法安全支持必须拒绝而不是回退到未经验证的 DOS 路径。当前代码未暴露在 preload，真实启动分支未调用，不能将 A10 标 PASS；独立 Review 必须判断是否满足 v0.2 及是否需要更强防护/明确支持范围，正式接入前需授权隔离验证。

公开 API 依据（本轮核对）：
- GetFinalPathNameByHandleW / VOLUME_NAME_GUID：https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getfinalpathnamebyhandlew
- CreateProcessW 应用路径语义：https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessw
- FILE_RENAME_INFO 根目录与相对名称：https://learn.microsoft.com/en-us/windows/win32/api/winbase/ns-winbase-file_rename_info
- 延续 CH02 的 NtCreateFile、GetFileInformationByHandleEx 等依据。文档不是实际环境验证证据。

## 7. CH02 遗留问题衔接

| 原问题 | 本轮处理/状态 |
|---|---|
| R05 | 应用单飞、revision/generation、取消/回调约束；Windows queue 等待超时和运行逻辑超时可及时返回调用者，但物理槽位仅实际 close 才释放，kill 未确认明确诊断；设置替换超时返回 SETTINGS_SAVE_UNCERTAIN 并使设置只读。仍未实现完整编译子进程树 Job Object 管控，极端永久无 close 可占槽，不能宣称全部关闭。 |
| R07 | 流式消费、显式全轮逻辑输入/记录预算及 partial 诊断已实施；正式数值、物理 I/O/内存测量及 registry 枚举成本待确认，不能直接以旧理论最大值作为正式默认。 |
| R08 | 增量正常只读自检约 2s 已有部分项目可搜索；完整项目属性扫描约 10s。未达标证明或规范化基准，A13 保留 CH05 门禁。 |
| R09 | 仍为固定可信 host 环境下的 PowerShell/Add-Type，SystemRoot/系统组件真实身份、继承环境、编译临时资源及进程树尚未独立验证；正式宿主集成前复核，不降低原安全要求。 |
| R10 | 以真实双身份定义应用层有效安装 ID、失效偏好显式提示；身份变化不沿用授权。别名切换和 ID 变化场景未获准测试，待独立复核。 |

CH01-R05 镜像绑定仍按前章延期。项目 MIT 权利人未明确、许可归档/实际打包许可、宿主与发布门禁保留。无新依赖，dist 仍 CH01 七文件 smoke 产物；CH03 组合独立临时打包运行，不把新增 C# helper/模块/第三方运行代码加入当前 dist。

## 8. 实际工程自检

| 命令 | 退出码 / 实际结果 |
|---|---|
| 中间 npm run typecheck | 非 0；ide-hub.ts 首次新增的 HistorySource import 未使用 TS6196；删除后通过 |
| 最终 npm run lint | 0；21 TS 文件，七层静态依赖/有限 API 约束 |
| 最终 npm run typecheck | 0；tsc --noEmit |
| 最终 npm run build | 0；两 CH01 smoke 入口单源无 runtime imports，七文件构建及暂存发布 |
| 最终 npm run check:dist | 0；白名单、资源、manifest、HTML/CSP、PNG、JS 语法和有限 smoke 字符串 |
| CH03 独立 Node20/CJS esbuild bundle | 0；19 inputs；以 src/host/utools/application.ts 为入口，实际在 Node24 执行正常只读自检，C# helper 在 Windows 实际编译/运行 |
| 锁文件 SHA256 | c16911cf641ec27728b8af126c95bf5d58e1936664d4dfbf3f742f9ba65a418c，与 CH02 独立复核一致 |
| 临时目录/Git 元数据 | 两轮临时目录只含 bundle，删除后 .dist-build-* 残留 0；.git=false |
| npm ci / npm audit / 额外测试 / 宿主实测 | NOT RUN；未改依赖或锁文件，遵守 AGENTS |

独立自检命令方法：在项目目录通过 node -e 调用既有 esbuild.buildSync（entryPoints src/host/utools/application.ts、node20/CJS、bundle/metafile），创建受控 .dist-build-* 目录与临时 ch03.cjs；调用 createIdeHub(临时目录绝对路径,{maxReadBytes:200*8*1024*1024,maxRecords:200*10000})，initialize 只读检查缺省设置，refresh 正常扫描，500ms 间隔仅打印项目数量/代次/进度，90 秒外部 cancelRefresh 上限。调用 search('',{hideMissing:false})、search('')、listSources/listInstallations 输出脱敏统计；未调用任何设置保存、确认、reset 或 launch。finally 清除轮内 bundle 和目录。
第一次：settings writable=true/schemaVersion=1，2028ms 已发布 24 项（3 源成功、3 待处理），2540ms 已 42 项，完整 10599ms；最终修订后：settings writable=true/schemaVersion=1，无诊断，2040ms 发布 26 项（4 源成功、2 待处理），2546ms 已 42 项，完整 9762ms，generation=1，stale=false，progress=completed，6 成功/0 失败/0 待处理，installationStatus=complete，diagnostics=[]。整个最终独立命令 exit 0，runtime 10.32s；以上首个显示时刻为 500ms 轮询观测，不是精确首源处理时间。项目探测后完整扫描比 CH02 只发现/解析成本增加；不当作 A13 规范化性能 benchmark。

| 产品 | 聚合后的项目数量 |
|---|---:|
| IDEA | 24 |
| PyCharm | 16 |
| CLion | 2 |
| 合计 | 42 |

源原始记录 82，聚合后 42（减少 40 条重复）；exists 36、missing 6、unknown 0，默认 hideMissing 可见 36。安装候选 3，verified 0。只输出产品/数量/状态/诊断 code，无真实项目路径、名称、XML 或文件身份；未访问项目文件内容。临时设置根在检查结束仅 1 个 bundle 文件，证明本次未创建设置文件；writable=true 为缺失设置的逻辑可编辑状态，不是写权限/原子替换实测。
过程问题：首次读取/写入工具个别响应延迟，通过 get_tool_result 或后续核查确认实际写入；中间一次 edit_block 因两处匹配未写，明确 expected_replacements=2 后完成。首次 typecheck 未使用 import 已移除。最终四项工程命令与独立正常路径运行均成功。

## 9. 变更文件及隔离验收待执行

新增：src/domain/projects.ts、settings.ts；src/application/hub-ports.ts、ide-hub.ts；src/infrastructure/settings-store.ts；src/host/utools/application-scan.ts、application.ts；src/platform/windows/launcher.ts。
修改：src/domain/models.ts、src/application/ports.ts、src/providers/jetbrains/history.ts、discovery.ts、src/platform/windows/native-path.ts、windows-query.ts、local-access.ts、README.md、src/infrastructure/README.md；本报告新增。dist 由现有 build 再生成。未修改 AGENTS、v0.2 权威设计、CH02-review、package.json、package-lock.json、tsconfig、lint/build 脚本、预加载桥、UI 或原 Fork。
隔离验收输入与预期（全部 NOT RUN，未创建测试代码/fixtures）：
- 聚合/查询：同产品同路径大小写/分隔符/多来源、不同产品同路径、$USER_HOME$、缺时间及 max、中文/空格、多词 AND、顺序打乱、missing/unknown 默认展示。
- 安装匹配：显式 ID、唯一来源配对与冲突、产品默认、最近活动来源版本线/最高 patch、活动时间并列未知线、稳定版回退、EAP/unknown 或同版本并列需选择、失效 ID、身份与代表路径变化；非 verified 不参与。
- 刷新/代次：慢健康源先出、全部失败旧快照仅查看、真实空、partial 无健康、扫描取消/迟到、保存禁用唯一源立即失效，旧 callback 不恢复；累计预算和队列/逻辑超时实际物理槽位仍受限。
- 设置：临时专属目录缺失文件、正常保存和多次串行、磁盘失败、外部 CAS 冲突/状态不确定、损坏 v1 明确 reset、未知 schema 禁止覆盖/清理、未确认不能 reset、重解析点/根身份变化拒绝；同目录原子替换及跨重启。
- 启动：fake launcher 独立参数（中文/空格/特殊字符）、跨产品/错误 ID、unknown/missing、过时代次、保存期间、异步复核后代次改变、launcher 删除/身份改变、当前 HKLM/确认失效、held lease 异常与真实 Windows GUID 路径支持。真实 IDE 启动另行授权。
- CH02 R05/R07/R09 剩余、负向安全场景和性能基准，正式集成及发布前继续处理。不能因正常扫描成功宣称上述通过。

## 10. 停止与下一章门禁

当前只读应用正常路径与工程自检完成，不自行修改独立 Review 结论。重点请 reviewer 复核：安装 ID 与偏好降级、状态/代次/保存线性化、逐源消费及预算、设置原子替换和未来版本保护、真实句柄/路径安全边界与执行时的竞态、未授权输入无法伪造确认。尤其 SettingsFile replace 和 WindowsProjectLauncher 没有实际运行证据，不能直接作为公开宿主可用性的证明。正式 CH04 前需要明确扫描总预算、R05/R09 剩余安全边界及允许的验证范围；若有阻断应先修订并复核。本轮未实现 CH04，没有 Git 写操作、设置写入、插件安装、真实 IDE 启动或发布。

## 11. 联合 Review 修订一（2026-12-11）

权威输入：实际 docs/acceptance/CH03-CH04-review.md，共 229 行，CH03 FAIL（4 P1/5 P2）、CH04 FAIL（1 P1/2 P2）。本轮按用户“审核完成”及前述联合审查流程实施整改；使用 receiving-code-review、verification-before-completion。原审查报告未修改，实施者不代替独立审查关闭问题。CH05 仍阻断，未执行未授权测试、实际设置写入、原生确认对话框、宿主加载、fake/真实 launcher 或 IDE 启动。

### 11.1 CH03 问题处理记录

| 问题 | 实施者修订与证据 | 剩余状态 |
|---|---|---|
| CH03-R01 P1 | 成立。local-access.ts 将 expected 的缺失语义改为 expectedExists:boolean + expected:string（缺失时空串仅占位）；windows-query.ts 验证布尔及字符串实际类型，native-path.ts ReplaceSettings(bool expectedExists,string expected,string content) 在 C# 内构造 null 比较值，首次 rename replace flag 使用布尔。两次 CAS 均区分缺失与已存在零字节文件。 | 实现修订；首次创建/空文件/覆盖/冲突 NOT RUN |
| CH03-R02 P1 | 成立。Volume GUID 路径与 held lease 不是最终 CreateProcess 映像绑定。launcher.ts 删除默认 spawnVerifiedProcess 及 Node child_process spawn 导入；WindowsProjectLauncher 仅接受显式注入的执行接口，当前正式 application.ts 不注入，直接调用也返回 LAUNCH_REVIEW_REQUIRED，不创建租约或进程。Preload LAUNCH_ENABLED=false 保留。 | **未关闭，真实执行设计阻断**。当前失败关闭；保留验证/lease 作为待审查或后续获准隔离用途，不能把删除默认执行器当作启动实现已通过。 |
| CH03-R03 P1 | 成立。settings.ts 仅解析视图移除开头一个 U+FEFF，原始文本仍供 CAS。正安全整数未来 schema 保持 VERSION_UNSUPPORTED；不能建立 schema（包括无效 JSON、非对象、非法 schema）返回 SETTINGS_SCHEMA_UNDETERMINED，不允许 reset；只有可识别 v1 结构损坏才允许明确确认重置。 | 实现修订；BOM/未来版本/损坏数据测试 NOT RUN。较旧设计对不确定损坏采取更严格失败关闭，须复核。 |
| CH03-R04 P1 | 成立。native temp 操作 catch 内尽力 MarkDelete，清理异常输出固定 stderr marker 而重新抛出主错误；不再用 finally 中清理错误覆盖原冲突。Windows settingsReplace helper 返回的其他非明确冲突错误保守归 SETTINGS_SAVE_UNCERTAIN，传输/超时/协议失败亦按不确定处理；store.save/应用异常归不确定并使只读与快照失效。 | 实现修订；故障注入、rename/物理写入 NOT RUN；清理 marker 当前在 helper stderr，未提供独立 UI 诊断，待审查是否需进一步处理。 |
| CH03-R05 P2 | 成立。每个 SettingsFile 记录 pendingWrite，request 可带物理 settled 回调，排队取消/超时、实际 job 结束时清理；逻辑超时后在 helper 未 close 时 read 拒绝 SETTINGS_RECOVERY_PENDING。IdeHub.recoverSettings 单飞等待 saveTail，仅冲突/不确定/恢复 pending 时清缓存初始化任务、失效旧快照、重新加载并绑定目录，preload enter 调用；不可确认物理结束则保持只读。 | 实现修订；外部冲突/重进/异常 helper 测试 NOT RUN |
| CH03-R06 P2 | 成立。ProjectAccumulator 保留同词法组内所有精确路径变体，分别使用安全 FileProbe，Windows exists 携带实际 identity。多变体仅在全部 exists、非空 ID 一致时认可同一对象；未完成 probe 为 pending，不一致或无法确认为 unknown/PATH_IDENTITY_COLLISION，并清除该组默认及可启动候选，保留 pathVariants。正常单路径和排序规则不变。 | 保守加固；特殊 Unicode/别名/身份冲突 NOT RUN；冲突展示仍为带变体的一个词法组而非拆分多个项目。 |
| CH03-R07 P2 | 物理槽位继续到实际 close，增加 settings pendingWrite/settled，避免不确定写仍在运行就重新绑定。原生 consent 候选通过同一 4 槽队列、固定 60s 运行超时和 session AbortSignal。默认 IDE 执行器已删除。 | 部分加固。lease consumer 永不 settle、helper 不 close、Add-Type 完整子进程树、SystemRoot/继承环境独立可信性仍未解决；不可逻辑释放实际占用槽。 |
| CH03-R08 P2 | 保留工程预览预算 64 MiB/10,000 原始条目、单源和并发限制；未擅自修改正式预算。正常回归首批轮询 2030ms、全部历史 2434ms、完整 10567ms；尚未满足稳定首批 2s 或完整性能目标。 | 保留正式性能/内存/极端输入及预算批准待办；不宣称 A13 PASS。 |
| CH03-R09 P2 | 成立。HubSearch.installationStatus 代表当前扫描，新增 snapshotInstallationStatus 表明展示快照安装状态；listSnapshotInstallations(generation) 仅匹配显示代次返回其候选，项目选择不再从 latest settings 列表获取。设置页仍用当前安装发现视图。 | 实现修订；失败/迟到/旧代次合成验证 NOT RUN。 |

### 11.2 真实启动仍需设计裁决（不是本轮修复完成）

保持 v0.2 安全边界，不声称文件 ID、持句柄、Volume GUID、spawn 事件或同一用户可修改的文件内容等价于严格的最终进程映像认证。当前正式组合无真实执行适配器，preload gate 仍 false；与 CH04 写入门禁共同构成只读工程预览的能力限制，不代表 uTools 本身被沙箱化。后续须确定并批准可审计执行方案：明确受支持 Windows/文件系统/IDE CLI、最终执行对象与确认对象关联、安装内容和目录权限的可信假设、cwd/env、helper 生存期和异常关闭；再进行受控非 IDE 执行验证。若采用普通 Windows 名称启动的有限安全保证，必须明确不可防范的同用户并发/可写目录内容变化，由用户批准威胁模型及设计变更，禁止静默降级。本轮没有选择该降级方案，也没有解除门禁。R02 仍阻断安全启动及 CH05，联合 Review 需明确评价。

### 11.3 最终工程自检及正常只读回归

实际在 D:/WorkSpace_myself/utools-ide-hub 执行：
- 第一次 npm run lint PASS（21 TS）；typecheck 因 UI NodeListOf 不具当前 DOM lib iterable 报 TS2488，改为 Array.from 后通过。
- 最终 npm run lint、npm run typecheck、npm run build、npm run check:dist 全部成功执行；build 20 preload 输入、仅 node:child_process/node:path 两个 runtime imports，UI 1 输入无 imports，9 文件白名单、完整运行时许可和双门禁字符串校验通过。
- 使用既有 esbuild 将 src/host/utools/application.ts 独立 bundle 至受控 .dist-build-* 目录（19 inputs，node20/CJS），实际 Node24 只读 initialize/refresh/search/listSources/listInstallations/suspend，64MiB/10,000 预算，400ms 轮询，90s 取消上限；命令 exit 0，11.15s。临时设置根只有 bundle，未写入设置。application 内部缺省 writable=true 仅指缺省设置逻辑状态，不代表 preload 允许写入。
- 411ms 0 项、2030ms 24 项、2434ms 42 项；最终 10567ms，generation=1、completed、6 成功/0失败/0待处理、stale=false、installationStatus=complete、snapshotInstallationStatus=complete、无全局诊断。
- 原始 82，聚合 42，exists=36、missing=6，默认可见36，安装3、verified=0。未输出真实路径、名称、身份及 XML。
- 锁文件 SHA256 c16911cf641ec27728b8af126c95bf5d58e1936664d4dfbf3f742f9ba65a418c，与联合审查一致；.git=false、暂存残留0。没有安装升级依赖。
- 设置首次创建/覆盖/空文件/BOM/未来版本/重置/重启、CAS 故障、Unicode/竞态、进程树、真实/假执行、宿主、性能压力及安全负向测试全部 NOT RUN，禁止用只读自检代替。

变更：src/domain/settings.ts、projects.ts、models.ts；src/application/ports.ts、ide-hub.ts；src/infrastructure/settings-store.ts；src/platform/windows/native-path.ts、windows-query.ts、local-access.ts、launcher.ts；src/host/utools/application.ts；关联 CH04 bridge/UI/产物检查变更详见 CH04-result 最新节。未修改 v0.2、旧审查报告、锁文件、原 Fork 或用户数据。由于原生执行设计未闭环，停止等待联合独立复核及后续设计决定；不进入 CH05。

## 12. 联合复核后二次修订（2026-12-11，已批准安全契约）

输入：CH03-CH04-review.md 最新 §18（346 行），用户对主会话提出的 §18.4 安全模型、标准 Node spawn、项目/安装身份变化策略、64 MiB/10,000/4 预算、原生确认优先及设置恢复规则回复“确定”。本轮为设计及源码整改，未批准额外测试、真实宿主、真实写入、确认或启动。更新 DECISIONS.md ADR-07/08/14，并增加 ADR-15/16；SECURITY-LICENSE 新增已批准威胁模型，ARCHITECTURE §9 补充契约；Windows adapter README 更新。原联合审查报告及历史验收记录保留。使用 executing-plans、receiving-code-review、verification-before-completion；按 AGENTS 禁止 Git 写和新增/运行业务测试。

### 12.1 最新实现及剩余状态

| 项目 | 实际修订 | 剩余验收 |
|---|---|---|
| CH03-R02 | 按批准模型实现唯一名称式执行路径。移除 withLaunchLease/launchLease、等待 stdin 的持句柄协议和 Volume GUID 执行路径。Windows helper launchCheck 一次打开受控安装根、metadata、白名单 exe、项目目录；GetDriveType=3 和 GetVolumeInformationByHandleW 识别固定 NTFS，核对当前卷映射、句柄属性/身份、产品；关闭后返回身份而非命令。Provider 重新建立当前 HKLM/手工授权，最后比较祖先证据、安装双身份、项目扫描身份、metadata 产品及同步 stillCurrent。spawn 使用普通 DOS 绝对 exe、唯一项目参数、shell:false、windowsVerbatimArguments:false、已检查 bin cwd、受控环境。一次在途 launch、8s OS 接受等待超时（结果不确定），无自动重试或杀掉已接受 IDE。实际 executor 仅由 createIdeHub(...,enableLaunch=true) 显式注入，默认 false，preload 仍 false。 | 设计已批准、代码已修订；launchCheck 特定分支、fake/真实执行、CLI 兼容及负向场景 NOT RUN，待独立复核，不宣布 R02 已关闭。 |
| CH03-R05 | 增 recoveryRequired 保留临时失败重进恢复；永久 schema/编码/根错误不盲目重试。SettingsFile 初始身份绑定保留，恢复读取若根变化返回 SETTINGS_ROOT_CHANGED，不在同实例自动重绑。上一物理写仍在途禁止恢复。SettingsLoad/getSettings 明确 writable 与 resettable，非法 UTF-8 与可识别损坏 V1 区分。 | 恢复/timeout/根变化与真实存储 NOT RUN。 |
| CH03-R06 | ProjectItem 保存当前扫描 projectIdentity，多变体冲突继续 unknown 并禁用；search 纳入全部路径变体，UI 展示冲突详情；launch 当前快照及最终 native identity 双重比较，变化拒绝并刷新。手工来源 picker 额外使用精确路径绑定授权（展示/聚合 ID 仍保留原契约）。 | Unicode 特殊折叠、身份变动及来源选择负向案例 NOT RUN。 |
| CH03-R07 | 删除 lease consumer 等待及无界回调挂槽路径。helper/IDE 使用统一可信 Windows 环境白名单，PATH 由已核验 bin（helper 为 System32）和系统目录构造，剔除任意 IDE/JVM/Node 注入变量，不接受外部配置指定 exe/cwd/env；受控 OS 接受等待。逻辑超时仍不释放实际槽位。 | 完整编译子进程树管理及未确认 close 恢复仍未实现；可信 SystemRoot/系统组件为批准前提，实际异常/自定义 PATH/JDK/IDE 插件兼容未验证。 |
| CH03-R08 | 64 MiB / 10,000 / 4 已批准为 V1 初始正式逻辑预算，未改实现数值；单源及候选限制保留。 | 内存/性能/压力验收延期，未达到稳定首批 2s 的证明。 |
| CH03-R01/R03/R04/R09 | 原静态整改保留；新增 resettable/编码诊断；仅收集固定 SETTINGS_TEMP_CLEANUP_FAILED marker，正常 helper close 时附加于保留主错误的消息，UI 提示，不透传原始 stderr；已经提前返回的逻辑超时可能尚未取得该 marker；不自动清扫临时文件。UI 同时展示本轮/快照安装状态。 | 真实写入、故障、BOM/schema、全失败/取消/旧轮验收仍 NOT RUN。 |

实施裁决：固定 NTFS 为初始可执行范围，发现仍保留原本地卷准入；系统盘/项目盘上的 NTFS 特定 API 运行未在 launchCheck 实测。环境只保留明确的普通用户/系统/临时目录及 locale 等值，未继承自定义 PATH、JDK、IDE/JVM 启动覆盖；可能影响依赖这些环境的 IDE 或工具，需实测后审查调整，不静默放宽。批准模型明确接受最终检查与普通 Windows 名称启动之间的短竞态、IDE 后续按名称访问项目、文件 ID 非签名等剩余风险；不承诺抵抗已被控制的同用户/管理员进程、OS/宿主或 UI 自动化。普通 spawn 成功仅表示 OS 接受请求，不表示 IDE 已打开项目。公开依据 Microsoft GetVolumeInformationByHandleW / GetDriveTypeW 和 Node v20 child_process 文档：
https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getvolumeinformationbyhandlew
https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getdrivetypew
https://nodejs.org/docs/latest-v20.x/api/child_process.html

### 12.2 工程自检与正常只读回归

首次修改后四项静态工程命令成功，但第一次正常只读扫描失败：Windows helper 返回 WINDOWS_IO_UNAVAILABLE（缺省设置不可读，0 项，来源与安装发现 failed）。定位中文原生确认文案包含 PowerShell 识别为引号的智能引号，去除该字符；再次执行同一正常路径只读自检成功。没有因此放宽环境或路径检查，没有显示真实对话框。
最终独立应用 bundle 19 inputs，node20/CJS 编译目标、实际 Node24；受控临时目录缺省设置读取（writable/resettable=true 仅应用层逻辑、不是真实写入能力），64MiB/10000、400ms 轮询。2031ms 24 项、2440ms 42 项；10366ms 完整，completed、6 成功/0 失败/0 待处理、stale=false、两 installation status=complete、diagnostics=[]。82 原始记录、42 聚合、36 exists、6 missing、36 exists 全部含 projectIdentity、默认可见36；3 安装候选，0 verified。命令 exit 0，runtime 10.97s，临时根只有 bundle，清除成功，未打印路径、名称、真实身份或 XML。正常扫描编译并执行 native helper，不代表 launchCheck 特定 NTFS 分支或设置写入/确认经过运行验证。
最终 npm run lint（21 TS）、npm run typecheck、npm run build、npm run check:dist 连续 exit 0；整体 2.68s，preload 20 输入、外部仅 node:child_process/node:path，UI 1 输入；九文件、完整许可、两 false 门禁通过。静态核对 dist/preload.js 无 launchLease/withLaunchLease，有 launchCheck/PROJECT_IDENTITY_CHANGED。package-lock SHA256 c16911cf641ec27728b8af126c95bf5d58e1936664d4dfbf3f742f9ba65a418c；preload b86928730458b9b19b05d9ae0b67a1e8ca2fbb0b7f0774f763c58af8ebadff9c；ui 77e0b039fe96df72018cf2e914653637dcc3478ec7736693f3329bcd1eccfc45；.git=false、暂存残留0。
变更：src/domain/models.ts、projects.ts；src/application/hub-ports.ts、ide-hub.ts；src/infrastructure/settings-store.ts；src/platform/windows/native-path.ts、windows-query.ts、local-access.ts、launcher.ts、README.md；src/host/utools/application.ts、contracts.ts、preload.ts、src/ui/index.ts；三份设计文档及两份实施报告。dist 正常构建更新；未改 package/lock、原 Fork、原审查报告、IDE/注册表/真实设置，未新增测试及依赖。实际写入、原生确认、fake launcher、受控非 IDE 执行、真实启动、负向测试、宿主及压力验收均 NOT RUN。两个 gate 保持 false；停止等待独立复核，CH05 不进入。

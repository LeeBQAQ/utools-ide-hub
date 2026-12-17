# 技术架构设计 — v0.2

## 1. 技术选型
TypeScript strict、Node.js 原生 fs/path/child_process 和原生 HTML/CSS/DOM。uTools 8 采用 HTML 入口与 CommonJS preload。CH01 依据官方 Runtime 资料选定初始构建目标，获准加载后以实测的宿主版本复核。工程构建与宿主实测分别记录，兼容范围以通过验证的 Windows 和 uTools 版本组合为准。 [uTools 插件架构](https://www.u-tools.cn/docs/development/plugin-architecture.html) [uTools preload](https://www.u-tools.cn/docs/development/preload.html)
构建暂选 esbuild，分别打包浏览器 UI 与 CJS preload，宿主模块 external。XML 解析器首选 saxes，由 CH01 核对许可证、宿主兼容性及拒绝 DTD 的方式。`tsc --noEmit` 用于类型检查。测试安排遵循项目 AGENTS。
不使用正则作为 XML 解析器，不为小项目引入数据库或网络服务。

## 2. 目录及依赖方向（拟定）
    src/
      domain/          数据模型、路径/排序策略、错误类型
      application/     discovery、refresh、query、launch 用例及 ports
      providers/jetbrains/  配置读取、历史 XML 解码、产品识别
      platform/windows/    注册表、Toolbox、文件系统与 launcher
      infrastructure/      local config store、限额、诊断
      host/utools/         preload 桥、宿主生命周期
      ui/                  HTML/CSS/TS、搜索与设置
    assets/                独立原创图标
    scripts/               构建、校验、发布清单
    dist/                  仅交付运行文件
领域/application 不依赖 Node 文件系统、uTools 或 UI；providers/platform/infrastructure 实现 ports；host composition root 注入；UI 只依赖受限桥接口。任何平台发现差异不得渗入领域层。

## 3. 核心数据模型
- IdeProduct: 稳定产品 code、展示名、配置目录规则及允许的启动器相对路径。
- IdeInstallation: id, productId, version(结构化或 unknown), installRoot, launcherPath, discoverySource, validationStatus(verified/needsConfirmation/invalid)。id 基于规范化安装根与产品。
- HistorySource: id, productId, version, xmlPath, origin(auto/manual), enabled, preferredInstallationId?。历史版本不代表安装仍存在。
- RawProject: rawPath, displayName?, openedAt?, activatedAt?, sourceId。时间用 epoch ms number|null。
- ProjectItem: id, canonicalPath, displayPath, displayName, productId, lastActivityAt|null, sourceIds[], installationIds[], defaultInstallationId?, availability(exists/missing/unknown), availabilityReason?。候选与默认安装从当前启用来源和已验证安装计算。
- ScanDiagnostic: code, severity, sourceId?, count?, sanitizedMessage；敏感路径只在本地详情按需展示。
- SettingsV1: schemaVersion=1, manualSources[], manualInstallations[], disabledSourceIds[], preferencesByProduct, hideMissing=true。自动发现项不持久化为固定用户配置；内存索引不存磁盘。
- Result<T>: 可预期错误用 typed code + message，不将异常堆栈透传 UI；refresh 返回部分成功及诊断。

## 4. Ports 与桥接口（签名为设计，非实现）
    interface HistoryReader {
      read(source: HistorySource, signal: AbortSignal): Promise<ReadResult>
    }
    interface InstallationDiscovery {
      discover(signal: AbortSignal): Promise<DiscoveryResult>
    }
    interface ProjectLauncher {
      launch(installation: IdeInstallation, project: ProjectItem): Promise<LaunchResult>
    }
    interface SettingsStore {
      load(): Promise<SettingsV1>
      save(next: SettingsV1): Promise<void>
    }
    interface FileProbe {
      probeLocal(path: string, signal: AbortSignal): Promise<{ availability: Availability; reason?: string }>
    }
应用层提供 `refresh()`、`search(query, filters)`、`listSources()`、`listInstallations()`、`updateSettings()` 和 `launch(generation, projectId, installationId?)`。`search` 返回项目、已发布快照的 `generation` 和 `stale` 标记，以及本轮扫描的进度。进度包含扫描状态及已知来源中的成功、失败和待处理数量。`listSources` 提供逐源状态和诊断。

UI 桥限于这些接口与宿主文件选择操作；V05 前台解耦新增 `prepareLaunch` / `launchPrepared` / `cancelPreparedLaunch`（见 §17）。输入在桥边界校验 schema 和长度，应用层按当前授权的快照与候选查表。选择不属于当前可启动快照时返回 `STALE_SELECTION`。显式安装 ID 必须属于该项目的可用候选，无效时返回明确错误。

## 5. 发现算法
配置：Windows %APPDATA%/JetBrains 下已知产品名+版本目录 -> options/recentProjects.xml；Android Studio 另行验证 Google 配置目录；手动路径覆盖非默认 idea.config.path。依据实际文件存在及产品匹配，不从单个旧时间推断最新版本。
安装发现读取 Windows HKCU/HKLM 卸载注册项（含 WOW6432Node），并在 Toolbox 的旧布局 `%LOCALAPPDATA%/JetBrains/Toolbox/apps`、2.0 默认布局 `%LOCALAPPDATA%/Programs`、系统 Program Files 和用户添加的根内查找已知产品目录。按产品规则限定扫描深度和数量。 [JetBrains 安装发现](https://support.jetbrains.com/hc/en-us/articles/40160422065810-How-to-detect-JetBrains-IDE-installations-programmatically-on-Windows-Linux-and-macOS) [Toolbox App 2.0 默认位置](https://blog.jetbrains.com/toolbox-app/2023/08/toolbox-app-2-0-overhauls-installations-and-updates/)

注册表和 `product-info.json` 提供候选定位、产品与版本线索。CH02 核对各产品的元数据格式、版本和启动器映射。候选通过 §6 的本地路径检查后，只能使用产品映射中存在的 `.exe`，例如 IDEA 的 `bin/idea64.exe`。用注册项指令或元数据中的执行路径启动均被拒绝。 [JetBrains Windows 启动方式](https://support.jetbrains.com/hc/en-us/articles/40502120460946-How-to-start-IDE-from-the-command-line)

自动标为 `verified` 需同时满足同产品的 HKLM 安装登记指向该根、根按目录层级位于 Windows 系统已知目录 Program Files（含 x86）内、产品与允许的启动器匹配。其他结构有效的候选标为 `needsConfirmation`，包括仅有用户级登记或位于用户安装目录的 Toolbox 候选。设置中展示产品、安装根和实际启动器，用户显式确认后在手工安装配置中保存这三者的绑定。失效或不匹配的候选标为 `invalid`。只有 `verified` 候选参与匹配和启动，已确认且校验通过的手工安装也属于 `verified`。 [Windows 系统已知目录](https://learn.microsoft.com/en-us/windows/win32/shell/knownfolderid)

对每个聚合项目按以下顺序选择安装，所有选择限于该项目已验证的同产品候选。

1. 采用用户本次显式选择的有效安装。
2. 采用启用且贡献该项目的来源中唯一有效的手工配对。有效配对有多个不同的安装时，由用户选择。没有有效来源配对时，使用该产品已保存的有效默认安装。
3. 无手工偏好时，在合并条目时用各来源记录的活动时间确定最近活动的来源版本线。在该版本线的稳定安装中取最高补丁版本，例如 `2026.1.2` 属于 `2026.1` 版本线。时间并列且同属已知版本线时沿用该版本线。有效活动时间全无、无法确定唯一已知版本线或同线没有稳定候选时，回退到同产品最高稳定版本。按数值比较版本。
4. 最高候选仍有多个等价安装，或只有 EAP/版本未知的安装时，要求显式选择。没有已验证安装时保留项目并引导用户配置或确认安装。

## 6. XML 与路径规范
解码实际可观察的 recentProjects.xml 格式：application 内按 name 匹配 RecentProjectsManager，定位 additionalInfo/map/entry；项目 key 和时间字段为外部可选输入；不依赖节点顺序或其他元数据。该格式不是对外稳定 API，版本升级必须回归。
逐条隔离。隐藏标记为 true 默认不展示，路径缺失、未知宏和非文件系统协议记录诊断。识别 `$USER_HOME$` 并用本机用户目录展开。词法规范化统一分隔符、消除 `.` 和 `..`、去多余末尾分隔符并保留盘根，大小写折叠用于去重。访问目标时使用通过检查的规范化路径，原始路径用于展示。

历史项目、配置文件和安装路径进入读文件、列目录或启动前，由 Windows 适配器执行同一套本地路径检查。

- 先识别路径格式和 Windows 卷类型。接受完整盘符绝对路径且卷类型已确认为本机。UNC、映射网络盘、设备路径、相对路径或无法判定的卷禁止访问目标。扫描中共用本轮查到的卷类型。
- 从已确认的本机盘根逐段读取文件属性。发现重解析点（含目录联接和符号链接）即停止遍历。CH02 用 Windows 提供的卷类型与文件属性确认实现，可共用本轮已检查的父目录结果。 [Windows 卷类型](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getdrivetypew) [Windows 文件属性](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getfileattributesw)
- 对项目，仅明确判定本地目录不存在时标 `missing`。网络路径、重解析点、权限失败或超时可保留供查看，标 `unknown` 并给出原因。确认存在且符合规则的本地目录标 `exists`。不支持的配置文件或安装根只给出诊断，禁止继续读取。
时间：解析正且有限的安全整数 epoch ms；活动时间取 openedAt、activatedAt 中较大有效值；全无为 null。与旧插件优先打开时间的规则不同，本产品以最近活动为排序语义。
去重键 = productId + normalizedPath；同产品多来源聚合，max(lastActivityAt)，保留来源 IDs、有效安装 IDs。不同产品同目录不合并；稳定排序已知时间降序、未知在末、名称、路径、产品。搜索多词 AND，名称优先排序的选择暂不引入，保留时间排序。
文件读取限制：stat/open 后核查实际读取量，8 MiB 上限；只读，拒绝 DTD/外部实体，解析器限制条目数、深度（建议 64）、文本长度。读取中被改写允许最多一次短延迟重试。不得因为一条坏记录使整源失败，结构不可解析才标记整源错误。

## 7. 生命周期与持久化
进入后异步 `refresh()`，每轮分配一代。健康来源完成即可发布本轮可搜索结果，慢来源独立推进进度和诊断。查询依据 `search` 的快照，界面在扫描期间定时读取，扫描结束或退出时停止。用 generation 和 AbortController 忽略被替代轮次的迟到结果，单飞/可取消，限并发 4。逻辑超时后未结束的系统 I/O 仍计入在途限额。

普通重扫开始时，当前设置下的有效内存快照可以展示并参与启动校验，直至本轮发布首批成功结果。此后按本轮已成功来源滚动发布。本轮发现失败或所有来源读取失败且没有健康结果时，旧快照标为过期，可搜索但禁止启动。发现成功且没有启用的来源时发布空快照。

设置通过 `utools.getPluginLocalDataPath()` 保存到插件专属本地目录。校验 schemaVersion，同目录临时文件原子替换，未知版本按只读错误处理，串行保存，删除设置需用户确认。保存成功立即更新生效设置，使旧快照和在途刷新失效，再按新设置重扫。刷新完成前可显示旧结果，开始发布新结果后使用新快照。保存失败保留原设置和有效快照。 [uTools 本地数据目录](https://www.u-tools.cn/docs/development/storage.html)

## 8. 启动与发布（早期设计基线；V05/Release 轻量启动见 §17）
用户点击或按 Enter 后，应用层按当前可启动快照核对代次、项目和安装候选，Windows 适配器复核本地项目目录及 §5 的安装可信条件。异步复核返回后，在启动前确认项目及所选安装仍属于当前设置下的可启动快照。`unknown`、`missing`、已失效选择或未确认的安装均禁止启动。

通过 `child_process.spawn(verifiedExe, [verifiedProjectPath], {shell:false})` 或同等独立参数接口启动。IDE 仅用已验证的 `.exe`，项目目录作为单独参数，禁止调用 shell。注册表查询使用固定可执行文件和固定参数。监听 `error` 和 `spawn`，成功表示系统已接受启动请求。
构建 dist: plugin.json、index.html、ui bundle/CSS、preload.js、原创 logo PNG、许可通知。入口相对路径，禁止打入 tests/.git/个人配置/原插件文件、开发凭据。打包由开发者工具执行；版本与 release/tag 一致；实际市场规则发布前重新核查。

## 9. 2026-12-11 联合复核后已批准的安全执行补充

本节对 §3、4、6、7、8 的相关旧设计补充并优先适用，整体分层及 v0.2 产品范围不变。参见 ADR-07/08/14/15/16、SECURITY-LICENSE。

- IdeInstallation 的有效 ID 为产品+安装根/launcher 对象身份；项目词法聚合保存精确路径变体及当前代表目录 projectIdentity。多变体身份不能一致核实时 unknown、无可启动候选；支持变体搜索与本地诊断。文件身份仅扫描证据，不是授权 token。
- SettingsLoad/getSettings 显式区分 writable 与 resettable；临时读取失败可在重进后安全恢复，保存未物理结束不重读；同宿主实例根身份变更禁止重新绑定。未知/不明 schema 或不可读原文不能重置。确认 token 与设置 revision、session 绑定，原生确认后复查对象；过期未提交任务拒绝，已经进入物理写入的操作不能假称撤销。
- 正式 V1 初始累计逻辑输入预算 64 MiB / 10,000 原始记录，物理 helper 4，原单源限额不变。当前扫描安装状态与展示快照安装状态分离，项目安装选择按显示代次查表。
- 启动适配器不再采用跨进程 launch lease 或 Volume GUID 执行路径。重新获取 HKLM/手工确认、真实系统祖先及产品映射；一次最终 Windows handle-relative checkLaunch 同时打开安装根、元数据、允许 exe 和项目目录，复查固定本地 NTFS、卷映射、no-reparse、身份及产品，释放句柄。比较扫描时项目身份和安装双身份，最后同步 stillCurrent 后直接调用受控 spawn，普通绝对 DOS exe 路径+单独项目参数、shell:false、windowsVerbatimArguments:false、cwd=已复核 bin、受控 env。一次在途请求；spawn 只代表 OS 接受，超时不确定，不能自动重试。接受名称执行的剩余竞态，详见安全文档；不回退到未经验证路径。
- 可信本机模型下 helper/IDE 采用固定系统路径、收敛环境，特殊文件系统、环境依赖及实际 IDE CLI/宿主兼容性待实测。两个编译期门禁仍关闭，组合入口只有启用常量获准后才注入真实执行器。当前只读预览不代表实际写入/启动验收。


> 2026-12-16：V05/Release 已改接 §17 轻量启动，本节最终原生 checkLaunch/Shell 链不再执行。

## 10. V03 内存快照与安装展示补充（2026-12-13 用户批准）

参见 ADR-14 的 2026-12-13 补充。宿主进入调用 refreshOnEnter；同一应用实例、最近完整成功的单调时钟时间未满60秒、当前设置 revision 一致、快照非 stale 且无在途/排队刷新时不重新扫描。达到 TTL、缓存不可用或手工刷新时继续调用 refresh，设置成功保存后沿用原 invalidate+refresh。TTL 只在进入时判断，不定时强制刷新。已完整成功且同 revision 的暖快照，在新扫描开始及排队下一轮开始即 stale，仅供搜索，直到新一轮完整成功才整体替换；失败/部分结果保留旧快照，仍公布当前来源进度及诊断。首次冷扫描和设置 revision 变化后的扫描保留健康来源增量发布，最终非完整结果仅供查看。退出取消、迟到结果、代次/身份最终复核不变。宿主销毁实例则自然冷启动，不新增持久化索引或写入权限。本节暖刷新策略优先于 §7 的旧展示/启动细节。安装候选列表及默认启动器区域不展示仅由 invalid 候选产生的条目，扫描诊断显示失效候选产品/来源/本地路径，保留已保存绑定及失效偏好以便用户管理；底层发现及授权判断不变。


## 11. 本地持久化展示缓存（2026-12-13，ADR-17）

LocalProjectCache 实现应用 ProjectCache 端口；WindowsDiscoveryIO 的固定 settings/projectCache 两个槽分别绑定原生文件名及独占锁，共享原有句柄级路径与四物理槽、CAS、Flush、原子重命名。缓存不接受 renderer 路径、内容或写入请求。composition 默认不启用缓存，正式 preload 显式启用用户授权的缓存，两个正式功能 gate 保持 false。新增可信 preload 内置 node:crypto，仅用于对已解码设置计算 SHA256；构建/产物 allowlist 精确列明。缓存读与设置读并发；schemaVersion=1、settingsKey、savedAt、rows，严格有界解码重建。rows 仅包含 productId/displayName/displayPath/canonicalPath/lastActivityAt/availability 的历史展示状态。无 exe/安装身份/项目身份/启动授权、无原始XML，不经同步库、不用于打开文件。1MiB、10000条、7天有效期；超限、不合法、不同设置、设置不可读均退回正常扫描；24小时内投影未变化不写盘。磁盘恢复代次0/stale=true、缓存 ID、无候选，显示“本地缓存，仅供查看”及上次目录状态。后台逐源以产品+路径合并展示投影（不使用它构建权威 accumulator），保留旧未复核行、限制10000条；完整成功使用独立本轮权威 accumulator 替换并移除消失行，再 best-effort 原子写盘；失败/取消回到原缓存。任何恢复/叠加行不具启动资格。实际仍读取所有启用来源并复核安装和项目，当前增量仅指逐源展示与变化时落盘，不以缓存跳过安全读取。宿主实例内 TTL 策略不变，跨进程无需保活。首次无缓存仍正常冷扫描；缓存过期仅不使用，文件不保证自动删除（宿主卸载也可能保留插件数据目录）。详见 CH03-result §18。


> 2026-12-16：V05/Release 用户批准的轻量冷缓存快速启动见 §17；其启动不依赖当前历史成员资格，上节“恢复/叠加行不具启动资格”仅适用于该快速路径之外。

## 12. 有界只读辅助进程批处理（ADR-18）

WindowsDiscoveryIO 对 check/list/inspect/settingsRead 采用同一 AbortSignal、同一微任务的小批次合并（1项继续原单请求；最多4项、预留元数据/设置内容6MiB），仍通过同一物理队列；固定设置/缓存文件读共用内部非取消信号，分别进行根身份、原文与编码检查。readBatch 响应逐项带序号并验证数量、顺序及结果格式，返回后继续原各操作专用校验。固定安装根通过可选 listDirectoriesGroup 端口最多8根一组，helper 顺序扣减原始目录名计数，预算耗尽不访问后续根；provider 计数包含过滤掉的原始名字，原200名称预算、候选限制及遍历顺序保留，系统根检查用既有 mapBounded。传统无分组端口的 fixture 走原逐根查询。PowerShell 每次仅处理一次请求，Add-Type 只在该进程中首次需要时编译；没有常驻服务。每个子调用沿用原生句柄检查与 finally Dispose。批处理传输失败会使整批降级，单项逻辑失败仍隔离；不合并历史XML、写入、确认或最终launchCheck。取消、8秒逻辑超时、实际物理close槽位约束和输出上限不变。新增性能日志只含批数量/耗时；不降低快照与启动授权。


## 13. V04 受控构建与当前候选操作（ADR-19）

scripts/build.mjs 和 check-dist.mjs 共享严格模式解析：无参数 engineering -> dist，--v04 -> dist-v04；两目录各自校验九文件、allowlist、CSP、复制内容、唯一实际布尔门禁声明；未知模式拒绝。esbuild 仅对 preload 注入编译期 __IDE_HUB_V04__，默认 false，未注入的源码 bundle 也 fail closed；真实启动常量仍固定 false，组合不注入真实执行器。UI 通过现有只读 info 显示 V04 与禁止真实启动，不可切换门禁。两个模式仍是非发行工程构建，保留脱敏性能日志；Release 模式与后续模式变更见 §18。

HubSearch.installationChoicesReady 来自 IdeHub 当前轮次/修订、排队状态、取消/完成状态；UI 根据该值禁用历史来源启动器配对、产品偏好和自动候选确认，设置页进入时刷新搜索状态，发现不可用时不因下拉框焦点跳过必要更新。应用层校验变更后的非空偏好只指向当前同产品 verified 双身份候选；保留/清除已有偏好不受限制。preload 的自动候选预览拒绝旧发现，并在原生确认前后重新校验候选身份 ID 与可用轮次；手工选择目录仍走现有独立预览/原生确认/身份重核路径。设置原生存储、CAS、取消和启动授权机制不变。


## 14. V05 专用模式及候选身份约束（ADR-20）

在 §13 的模式解析基础上加入 --v05，仅其构建注入 LAUNCH_ENABLED=true，V04/V05 均注入 SETTINGS_WRITE_ENABLED=true，默认双 false；两编译 define 仅进入 preload、无运行时 renderer/env 切换、未定义保守关闭。check-dist 对三模式的唯一布尔声明、既有九文件与安全白名单作对应校验。V05 单独 dist-v05，保留冻结 dist-v04 不覆盖；UI 仅从原 info 门禁组合显示 V05 标签/状态。实际执行器仍由 createIdeHub 按 LAUNCH_ENABLED 注入，复用已有 generation/revision 与同产品 verified 候选及手工确认绑定；2026-12-16 起最终执行改为 §17 轻量链，初版“无新 bridge 方法”已由 §17 的前台票据桥接修订，仍无自动启动、批量启动或自动重试机制。专用产物具备正常受控启动能力，不是只允许某一个项目的代码级白名单；真实验收范围由用户另行明确指定和主动操作约束。

preload 自动候选使用 CandidateIdentity 私有只读值（ID、产品、精确根、launcher、双身份），拒绝 invalid/缺身份对象，比较可信预览及当前发现的全部绑定字段，而非仅 ID。preview 返回前、原生同意前后检查当前发现可操作性和身份；变化清除 previewSession/previewToken/私有预览并取消应用层预览。已有应用层确认后的新鲜检查和 CAS 保留，独立手工目录预览不附加发现候选约束。未扩大信任模型或修改原生路径/launcher 实现。


> 2026-12-16：本节“无新 bridge 方法”及“最终固定 NTFS 原生复核、受控 spawn 链”仅指初版 V05；前台解耦新增桥接与轻量执行链见 §17。

## 15. Windows 管理员兼容性启动（ADR-21）

现有 WindowsProjectLauncher 在最终 checkLaunch 中取得只读 requiresAdmin 布尔值；原产品/身份/快照/环境/路径校验完成且仍为当前主动请求后，false 继续原 spawn，true 调用 WindowsDiscoveryIO.shellLaunch。该端口只存在可信平台层，不扩展 renderer/bridge 接口。checkLaunch 保留有界原始 metadataBase64，shellLaunch 校验其与已验证 UTF8 文本一致；固定 shellLaunch 请求仅含精确本地路径、白名单相对 exe、预期双安装身份、项目身份、卷、元数据及可选系统根祖先。PowerShell helper 在同一次请求内重新查标记并打开原生对象、完整核验、释放句柄，再调用 IdeHubNativeLaunch.ShellOpen；不将字符串作为脚本或命令解释执行。C# 固定原生类型仅查目标 exe 的兼容性标记，通过 .NET UseShellExecute / open 交接给系统 UAC，区别取消、拒绝、文件缺失、提权失败及不确定。Windows 参数为一个完整项目路径，盘根末尾反斜杠双写。原 helper 环境受控、交接前移除 IDEHUB_NATIVE_SOURCE；Windows broker 最终环境及 UAC 等待期的路径竞态限制见 ADR-21。

shellLaunch 不进入 readBatch/listGroup。队列任务物理开始前额外校验 stillCurrent；取消/排队过期按原规则拒绝。物理 handoff 后不随 session abort 或逻辑超时 kill helper，60秒超时结果不确定，pendingShellLaunch 一直到实际 close/物理 settled 才释放；后续普通/Shell 启动均受此 pending 限制。无自动回退或重试。原常规 spawn 的同步最终 guard 不变。保持固定项目自带 PowerShell -EncodedCommand 和 C# source env 传输，原生新增函数置入 C# 而非继续膨胀命令；本轮实测脚本编码长度31256、原生源码22076字符，后续增加内容须检查 Windows 32767 字符命令行上限。当前仅语法/编译及工程静态验证通过，UAC 实际行为待验收。


> 2026-12-16：本节旧 WindowsProjectLauncher/ADR-21 Shell helper 链已随 ADR-23 轻量启动移除，见 §17。

## 16. V05 启动性能与冷缓存按需验证（ADR-22）

composition revalidate 对当前持久化设置中匹配手工绑定直接返回预期安装、固定产品启动器和产品码；初版由最终 checkLaunch 及 Shell 重查承担实际身份复核，2026-12-16 起改为 §17 轻量启动。无匹配手工绑定继续 JetBrainsDiscovery.revalidateInstallation 完整系统登记链。新增路径无关计时 launch.revalidate / launch.finalCheck / launch.shellResult / launch.selectedProbe、scan.currentRowsReady；shellResult 包含可能的 UAC 人工等待，不等于弹窗前耗时。

IdeHub Round 新增共享 probeTasks 与 earlyLaunch，冷缓存仅在当前源/安装均 complete 后退出 retainSnapshot，将 accumulator 的当前记录发布，旧 persistedBase 仅用于失败/取消恢复。PROBE_PENDING 行由 launch 内的显式当前代次/修订/active round 条件优先探测同一项目全部变体，共用已有 probe 结果和原 helper 四槽，之后重新获取当前验证行并执行原 stillCurrent 与轻量 launcher；不增加真实文件来源；V05/Release 冷缓存快速路径例外与前台桥接见 §17，V04 之后不扩展桥方法的初版限制已由 §17 修订。selectedProbeReady 已于 2026-12-16 移除；launch 内仍重新判断资格。请求刷新同步 stale，publish 不覆盖排队刷新失效；session/revision/取消/候选变化拒绝过期操作。普通后台项目探测仍有界，选中项目请求进入现有 FIFO 队列，不抢占已运行 helper。保留冻结 V04 构建及视觉布局。缓存 ID 切换时仅通过完整规范路径/产品匹配当前记录保持视觉选择，匹配不唯一不继承。

> 2026-12-16：本节“不扩展桥方法”与“旧缓存不能获得能力”的初版表述已由 §17 的前台票据与冷缓存快速路径修订；`selectedProbeReady` 字段已移除。

## 17. V05 轻量启动、前台票据与冷缓存快速路径（2026-12-16，ADR-23/24）

V05/Release 的实际启动链：

- 桥接口：`prepareLaunch(generation, projectId, allCandidates)` 取得当前显示的选中项并独立解析证据，返回一次性 60 秒票据与候选；`launchPrepared(token, installationId)` 消费票据并调用 `LightweightWindowsLauncher`；`cancelPreparedLaunch(token)` 释放未用票据。旧 bridge `launch` 已移除；后台扫描不再作为启动门禁。
- 前台证据：v1.0.1 起先尝试显示项快速路径（见下条）；未命中时才由 `JetBrainsApplicationScanner.resolveLaunch` 在受控队列内重新枚举同产品启用来源、读取当前历史、仅探测选中项目全部路径变体并复核候选，无匹配手工绑定时才走完整安装发现。`resolveLaunch` 受 session/revision/取消复核约束，票据绑定 epoch/revision。
- 快速路径：V05/Release 启用。当前显示项（含恢复的缓存行）须 availability=exists、产品/规范路径匹配，且当前显示快照 revision 等于应用 revision；当前设置须有该产品唯一精确手工确认绑定、无来源级启动偏好且来源/产品偏好不冲突；以该绑定重建预期安装，跳过当前历史读取和原生探测；显式选择 IDE 时仍走前台解析。最终 launch 仍核对绑定与路径。7 天 TTL、设置摘要匹配、设置变更/完整扫描清除快速索引保持不变；`resetSettings` 以空投影重写缓存。
- 轻量执行：`LightweightWindowsLauncher` 要求 installation 与 `settings.manualInstallations` 中的精确产品/根/启动器/双身份匹配；固定产品相对启动器、规范路径、拒绝 shell 元字符/控制字符与末尾反斜杠；`lstatSync` 检查 exe 文件与项目目录；以受控 `env.ComSpec` 执行 `/d /v:off /s /c start "" "exe" "path"`（`windowsVerbatimArguments`、cwd=bin、detached、stdio ignore）异步交接给 Windows。不调用 checkLaunch/shellLaunch，不做最终原生身份/祖先/元数据复核，不自动提权或重试。`spawn` 成功即向 UI 返回 accepted 并隐藏/退出插件窗口；cmd 的 exit/error 后续只释放 pending（60 秒超时返回 `LAUNCH_ACCEPTANCE_UNKNOWN` 并释放 pending；session out/suspend 释放 pending token；单飞内并发启动返回 BUSY），不再向 UI 提示。仅 spawn 发射前的同步错误保留窗口显示错误。
- 已移除：`WindowsProjectLauncher`、`spawnVerifiedProcess`、`checkLaunch`/`shellLaunch`、PowerShell `launchCheck`/`shellLaunch` 分支、`IdeHubNativeLaunch` C#、旧 bridge `launch` 与 `selectedProbeReady` 字段。
- 剩余风险：本地替换、重解析点、检查-执行间短竞态及 UAC/Shell 行为由系统决定；详见 SECURITY-LICENSE 2026-12-16 修订。自动发现 verified 未手工确认的安装必须先确认（设置页提供确认入口）。

## 18. Release 构建模式与诊断开关（2026-12-16，ADR-24）

`scripts/build.mjs --release` 输出 `dist-release/`；`--v05` 输出 `dist-v05/`；默认 engineering 输出 `dist/`；`--v04` 不再构建，只通过 `check:dist:v04` 按记录哈希校验冻结包。构建期 define 固定四个闸门：`SETTINGS_WRITE_ENABLED`、`LAUNCH_ENABLED`、`RELEASE_ENABLED`、`DIAGNOSTICS_ENABLED`。release：启动与设置写入均为 true、RELEASE 为 true、DIAGNOSTICS 为 false；v05：启动与设置写入均为 true、RELEASE 为 false、DIAGNOSTICS 为 true；engineering：启动与设置写入均为 false、RELEASE 为 false、DIAGNOSTICS 为 true；直接源码 bundle 未定义保守关闭。UI 通过 `bridge.info().release` 区分正式版显示；性能日志两端由 `DIAGNOSTICS_ENABLED` / `UI_PERF_ENABLED` 编译期关闭。插件离线运行、不收集用户数据；Release 不设隐私同意门禁。`check-dist` 校验唯一闸门声明、文件清单（新构建含 LICENSE）、预加载运行时导入白名单与桥标记；冻结 V04 只读校验使用记录哈希，不重建。

## 19. v1.0.1 启动与读取优化（2026-12-17，ADR-25）

`WindowsDiscoveryIO` 的直接读取边界：

- Node `fs` 直接读取：环境变量/用户目录得到的已知根目录；插件设置与缓存文件读取；JetBrains/Google 配置目录枚举（`listConfigDirectories`）；历史 `recentProjects.xml` 读取（`readUtf8`）；项目目录存在性探测（`probeLocal`，身份由 `lstat` 的 dev/ino 派生）。目标路径做规范化与 `lstat` 普通检查（拒绝目标为符号链接/非目录/非文件）。
- 仍由 PowerShell/Native helper 负责：设置/缓存写入与 CAS（直接读取后首次写入时通过 helper `settingsRead` 取得根身份绑定）、原生确认对话框、注册表查询、Toolbox/Program Files 安装目录枚举、`product-info.json` 检查与安装双身份校验、安装根 `check`。
- 不再提供 handle-relative/no-reparse/卷设备等原生校验的读取路径：已知根目录、设置/缓存、配置目录枚举、历史 XML 与项目目录探测；风险与留痕见 SECURITY-LICENSE 2026-12-17 修订。
- UI 文案清理：移除顶部运行状态条、`V05`/`V04`/`只读预览` 模式标签、`工程预览`/`V04 验收`/`V05 验收` 组合、开发者向宿主提示、设置中的 Node/Electron 运行信息、启动成功提示；`打开时独立校验项目和 IDE。` 改为 `可直接打开项目。`；保留真实错误与扫描诊断/排障信息。
- 背景扫描策略保持：有效缓存下仍自动后台扫描；启动快速路径与缓存显示互不影响。

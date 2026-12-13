# CH02 — JetBrains 发现与历史解析实施报告

日期：2026-12-11（本轮）。
权威基线：用户批准的 v0.2 设计、docs/plans/CH02.md、AGENTS.md；CH01-review.md §12 工程复核 PASS，用户明确批准开始 CH02。
结论：CH02 实现及本地静态/构建自检完成，真实本机正常路径只读扫描 PASS（仅 IDEA/PyCharm/CLion）；合成负向验收、业务测试、宿主实测 NOT RUN；首次来源耗时高于设计性能目标。独立 Review 待执行，未进入 CH03。不能将本报告解释为所有安全场景均已通过或正式插件可用。

## 1. 实施范围、约束和环境

原工作目录 D:/WorkSpace_myself/utools-ide-hub，Node v24.12.0、npm 11.6.2，无 .git。完整读取 AGENTS、README、DECISIONS、ROADMAP、PRODUCT、ARCHITECTURE、SECURITY-LICENSE、REFERENCES、CHECKLIST、CH02 计划及 CH01 最新独立复核，检查实际 CH01 模型、ports、lint/build 约束与 provider/platform 占位。
使用 Superpowers executing-plans、verification-before-completion；出现类型检查错误时使用 systematic-debugging。遵从项目更明确的 AGENTS：不新增测试或测试依赖，不执行测试套件，独立 Review 另行执行。无 Git 仓库且禁止 Git 写操作，未创建 worktree、提交或使用依赖 Git 的 ledger 脚本，本报告承担章节实施记录。
只读访问本机允许的标准配置/安装根、产品元数据和卸载注册项，实际验证只输出脱敏数量、产品、版本及诊断代码。未读取旧 Fork、未输出或保存真实 XML/项目路径、未修改 IDE 配置、注册表、已安装插件或项目内容。没有真实 IDE 启动、uTools 加载、正式安装包或发布行为。Windows PowerShell 固定脚本在运行时使用 Add-Type 编译小型 QueryDosDevice P/Invoke，系统编译器可能使用临时文件；未安装额外运行时、未请求提权。

## 2. CH02 逐项任务

| 任务 | 状态 | 证据与边界 |
|---|---|---|
| 1 产品/版本/启动器映射 | PASS（代码/公开资料），部分实测 | 10 个产品映射、两代 Toolbox 布局、Android Studio Google 配置目录；本机仅 IDEA/PyCharm/CLion |
| 2 合成输入确定 | PASS（验收设计） | 见 §7；不创建 fixture 或执行测试 |
| 3 有界 XML reader | PASS（工程及实际正常来源） | saxes 事件解析、DTD 拒绝、限制、BOM/UTF-8、缺失时间容错、坏条目隔离、隐藏过滤；恶意及缺时间合成场景 NOT RUN |
| 4 Windows 本地路径及配置发现 | PASS（工程/本机正常路径） | 固定盘符词法检查、DriveType、QueryDosDevice、逐段属性、共享访问 port、JetBrains/Google 标准根、显式手工源；映射盘/重解析点等负向实测 NOT RUN |
| 5 安装发现与可信性 | PASS（工程/本机 HKCU 候选） | HKLM/HKCU 32/64 注册项、标准目录、Toolbox 新旧布局、手工根预览及确认绑定；本机 3 个 HKCU 候选均 needsConfirmation；HKLM 和其他布局合成验收 NOT RUN |
| 6 来源隔离/限额/真实只读验证 | PASS（实现/正常路径），异常场景 NOT RUN | 共享队列并发 4、候选/目录预算、逐源诊断与完成回调；实际 6 个来源全部成功，共 82 条 |
| 7 静态检查/构建/报告 | PASS（工程） | lint/typecheck/build/check:dist 全部退出 0；独立 CH02 组合入口临时 bundle 实际运行成功；测试待用户确认 |

## 3. 公开技术依据与产品映射

公开来源（本轮核对日期 2026-12-11；JetBrains Support 部分页面直接打开不可达，使用官方站点索引正文，未将其当作本机实测）：
- 安装发现：https://support.jetbrains.com/hc/en-us/articles/40160422065810-How-to-detect-JetBrains-IDE-installations-programmatically-on-Windows-Linux-and-macOS
- Windows 原生启动器：https://support.jetbrains.com/hc/en-us/articles/40502120460946-How-to-start-IDE-from-the-command-line
- product-info.json 与产品 code：https://plugins.jetbrains.com/docs/intellij/tools-intellij-platform-gradle-plugin-types.html
- 配置目录：https://www.jetbrains.com/help/idea/directories-used-by-the-ide-to-store-settings-caches-plugins-and-logs.html
- Toolbox 2.0 默认位置：https://blog.jetbrains.com/toolbox-app/2023/08/toolbox-app-2-0-overhauls-installations-and-updates/
- Android Studio 配置目录/预览命名：https://developer.android.com/studio/known-issues ; https://developer.android.com/studio/install
- Windows 卷类型：https://learn.microsoft.com/en-us/dotnet/api/system.io.driveinfo.drivetype
- ReparsePoint 属性：https://learn.microsoft.com/en-us/dotnet/api/system.io.fileattributes
- 系统已知目录：https://learn.microsoft.com/en-us/dotnet/api/system.environment.getfolderpath
- DOS 设备映射：https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-querydosdevicew
- saxes 上游许可证：https://raw.githubusercontent.com/lddubeau/saxes/v6.0.0/LICENSE

| 产品 ID | productCode | 配置目录名前缀 | 允许启动器 | 本机实测 |
|---|---|---|---|---|
| idea | IU / IC | IntelliJIdea / IdeaIC | bin/idea64.exe | 是 |
| pycharm | PY / PC | PyCharm / PyCharmCE | bin/pycharm64.exe | 是 |
| clion | CL | CLion | bin/clion64.exe | 是 |
| goland | GO | GoLand | bin/goland64.exe | NOT RUN |
| webstorm | WS | WebStorm | bin/webstorm64.exe | NOT RUN |
| phpstorm | PS | PhpStorm | bin/phpstorm64.exe | NOT RUN |
| rider | RD | Rider | bin/rider64.exe | NOT RUN |
| datagrip | DB | DataGrip | bin/datagrip64.exe | NOT RUN |
| rubymine | RM | RubyMine | bin/rubymine64.exe | NOT RUN |
| android-studio | AI | Google/AndroidStudio（含 Preview） | bin/studio64.exe | NOT RUN |

只支持已明确映射的 Windows 64 位 exe 名称；旧 32 位 launcher、未识别新产品、非标准安装结构不自动授予资格。版号接受数值 major.minor[.patch]，已知 EAP/Preview/Canary/Beta/RC 标为 eap，无法可靠解释的其他后缀/四段版本（部分 Android Studio）为 unknown，不把其假定为稳定最新版。实际启动选择/版本线匹配属 CH03。配置目录名不是稳定 API，历史来源版本与安装版本独立。

## 4. 代码与安全边界

### 4.1 模块与数据流
- src/application/discovery-ports.ts：LocalFileAccess、WindowsDiscoveryAccess、来源发现及完成回调类型、限额和 mapBounded；保留 CH01 原 ports。
- src/domain/models.ts：RawProject 增加可选 normalizedPath/pathIssue；rawPath 保留原值，normalizedPath 仅为词法候选，绝不是存在性或启动授权。
- src/providers/jetbrains/products.ts：产品 code、目录映射、启动器白名单、数值版本解析。
- src/providers/jetbrains/history.ts：saxes decoder、HistoryReader；provider 不直接访问 Node 或平台。
- src/providers/jetbrains/discovery.ts：安装/配置分别发现、手工优先、禁用来源不读取、不探测该 XML、标准根/注册项、候选验证、手工根预览（inspectManualInstallation，不授权启动）。
- src/platform/windows/windows-query.ts：固定只读 PowerShell 查询脚本（JSON stdin，固定操作 roots/registry/check/list/read）。
- src/platform/windows/local-access.ts：词法准入、WindowsDiscoveryIO 实现 ports、共享并发队列、8 秒每次子进程超时、取消、输出限制、UTF-8 解码、文件变化一次重试。
- src/host/utools/discovery.ts：CH02 组合函数 scanJetBrains(settings, signal, onSource)，共同注入本轮 IO，按成功/失败来源完成通知。此函数没有接到 preload；CH03 负责应用层快照/设置/启动，CH04 接 UI。保留 CH01 只读 smoke 界面。
- provider/platform README 已更新，tsconfig 增 skipLibCheck，第三方声明及原文见 §8。未改 package.json、lockfile、lint/build/check-dist、CH01-review 或批准的 v0.2 设计正文。

### 4.2 共享 Windows 路径安全
词法阶段只接受完整盘符绝对路径，拒绝 UNC、设备路径、盘符相对路径、控制字符、ADS、保留设备名、危险末尾空格/点，规范化分隔符及点段；不对输入进行任意环境变量扩展。实际 I/O 前由 Windows PowerShell/.NET DriveInfo 判断 Fixed/Removable，本轮还用 Win32 QueryDosDevice 验证物理卷设备名 HarddiskVolume，拒绝 SUBST/未知别名。逐段 File.GetAttributes 检查 ReparsePoint，任何异常/权限/未知返回 unknown；明确本机缺失返回 missing。check/list/read 共用此机制，list 不递归，read 有界并在打开后按流长度及读前后最后修改时间检查，变化只重试一次。只读，无项目目录遍历或 IDE 启动。
PowerShell 以宿主可信 SystemRoot 下固定 powershell.exe、固定编码脚本、shell:false、JSON stdin、系统目录 cwd 启动；路径不拼入执行脚本文本，无注册表 UninstallString/DisplayIcon 执行、无任意脚本入口。该方案依赖正常可信的宿主进程环境、Windows PowerShell 和 Add-Type 能力；异常 fail closed，不回退普通 fs 探测。
保守裁决：每次实际访问重新检查卷和属性，不使用跨请求卷/父目录缓存，避免旧映射状态继续授权；因此比 v0.2 共享本轮卷类型缓存建议更谨慎，实际性能有成本。文件属性检查到访问之间仍有路径竞态（TOCTOU），不是原子句柄级 no-follow 安全保证；不得在 CH03 启动时复用陈旧检查，需重新核查。异常/链接/映射盘负向实验尚未授权，不声称已实测。

### 4.3 XML 解析
最大 8 MiB 实际读取量，10,000 个 map entry，XML 深度 64、单文本/属性/名称/注释/PI 长度 64 KiB。使用 saxes on-doctype 拒绝 DTD，不提供外部实体解析器，语法错误整源失败；正常预定义实体由解析器处理。UTF-8 TextDecoder fatal，UTF-8 BOM 由解码器处理。按 application/component(RecentProjectsManager)/option(additionalInfo)/map/entry 结构匹配，空 map 允许，重复结构/无法定位管理器报告 XML_STRUCTURE；管理器存在但无 additionalInfo 当空结果。条目键为空/未知宏/非路径协议或重复已识别 option 时跳过单条；隐藏 true 跳过。正安全整数 epoch ms 时间，否则 null；缺 open 不抛异常，activatedAt 独立保留；max 活动时间由 CH03 聚合。仅展开开头的 $USER_HOME$，UNC/其他词法不支持路径保留供诊断但无 normalizedPath，不访问真实历史项目目录。
读取大小、编码、DTD、深度、条目和语法错误产生稳定错误 code，不返回原 XML 或异常堆栈。真实 XML 有 1 条隐藏项，已过滤；合成缺时间/DTD/资源限额尚未执行，不能声称回归测试通过。

### 4.4 安装与来源
配置：系统已知 Roaming 目录下 JetBrains/Google，单层识别产品目录与 options/recentProjects.xml；支持手工显式同名历史文件，按产品+规范路径（大小写不敏感）消除重复来源，手工优先，禁用来源保留但不读取。自动根/候选失败诊断，不阻断健康来源。
安装：只读 HKLM/HKCU uninstall 注册项，明确 Registry64/Registry32，筛选产品名、JetBrains/Google publisher、InstallLocation；不扩展/执行任意字符串。现代 Toolbox LocalAppData/Programs，旧布局 JetBrains/Toolbox/apps/product/channel/build，系统 Program Files（含 x86）/JetBrains 或 /Android；只访问受控根与匹配产品层级。用户显式安装根可预览，不直接授权。候选 product-info.json productCode 必须与预期产品匹配，launcher 使用固定产品相对位置（忽略元数据中的执行路径）；候选根/launcher 都走同一安全路径检查。仅 HKLM 同产品登记且位于系统已知 Program Files 目录层级且产品/launcher 合法，或用户已明确确认并保存完全匹配的 product/root/launcher 三元组时 verified；其他结构有效为 needsConfirmation，失效或不匹配 invalid。信任登记/系统目录是设计约定，不是文件数字签名验证。手工确认 UI 与设置持久化在后续章实现。
本轮实际 3 个 HKCU 候选均 needsConfirmation，未授予任何候选 verified。非默认安装缺少注册项时可由手工预览补充，未实际试验其他安装布局。

### 4.5 限额与隔离
配置/安装发现各至多 200 个候选和有界目录名称预算；安装旧布局最多 product/channel/build，非整盘递归。注册项每 hive/view 最多遍历 5000 个键，输出最多 200 个产品相关登记。共享 WindowsDiscoveryIO 并发 4，队列上限 200，单次 helper 8s 超时，取消/超限终止子进程且等待 close 后释放槽位，未提前释放在途任务；上层 mapBounded 并发 4，取消后过滤未完成位置。来源独立读取、完成后 callback，完整应用层增量快照与代次失效规则留 CH03。helper 按操作启动，短时开销及特殊 Windows 环境兼容待后续测量。
本轮不运行 UI/宿主，未实现聚合、项目排序、搜索、正式存储或 launcher。

## 5. 工程自检与真实本机只读证据

### 5.1 命令
| 命令 | 结果 |
|---|---|
| 首次 npm run lint | 0，12 TS 文件 |
| 首次 npm run typecheck | 非 0，saxes 6.0.0 自带 d.ts 泛型/可选属性声明不兼容当前 TS 5.9.3；另有 readonly names.sort 错误 |
| 修正后 npm run lint | 0，12 TypeScript files |
| npm run typecheck | 0，tsc --noEmit |
| npm run build | 0，两个 CH01 smoke 入口无运行时 import，暂存校验及发布成功 |
| npm run check:dist | 0，7 文件白名单、manifest、资源、CSP、PNG、JS 语法校验 |
| 独立 CH02 esbuild 组合入口临时打包 + 实际只读 scanJetBrains | 0，11 个 bundle inputs，3 次本机扫描，临时 bundle 删除，无暂存残留 |
| 最终 lockfile SHA256 | c16911cf641ec27728b8af126c95bf5d58e1936664d4dfbf3f742f9ba65a418c，与 CH01-review §12 一致 |
| npm ci、npm audit、测试套件、合成恶意/异常场景 | NOT RUN；本轮无依赖版本/锁文件变化，不擅自新增或运行测试 |

首次 typecheck 修复依据：saxes 声明文件内部 TS2344/TS2430，并非本项目 TS 类型错误；tsconfig 增 skipLibCheck=true，只跳过 .d.ts 内部检查，保留项目 strict/noUncheckedIndexedAccess/exactOptionalPropertyTypes 等。readonly names 排序改为复制后排序。没有升级依赖、修改 node_modules 或放宽项目 strict。本项请独立 Review 关注类型声明跳过范围。
本机正常扫描发现 IDEA product-info.json 超过初设 256 KiB metadata 限制；提高到 2 MiB（仍受同一 bounded read 保护），再次扫描 IDEA 2026.3 验证成功。源读取 8 MiB 限额保持不变。过程中一次 edit_block 文本匹配转义差异，重新读准确原文后完成修改；最终命令均成功。无 Git 元数据，无暂存残留。此前 npm 官方 audit 0 为 CH01 历史证据，本轮未重跑。

### 5.2 最终实际只读扫描（非业务测试套件）
命令方法：Node 内联命令调用已安装 esbuild，将 src/host/utools/discovery.ts 按 node20/CJS 目标打包到项目内临时 .dist-build-*；通过 Node24 执行 scanJetBrains，传入空手工配置、无禁用来源、90s 外部 AbortController 上限，完成回调只输出 productId、数量和 diagnostic code/count；finally 删除临时 bundle 及目录。未安装或加载 uTools。
最终运行退出 0，未取消，sourceComplete=true，6 个来源、6 个成功读结果，源发现 diagnostics=[]。
| 产品 | 来源数 | 历史记录数（未聚合） | 实际安装候选 |
|---|---:|---:|---|
| IDEA | 3 | 56（16+19+21） | 2026.3.0，HKCU，needsConfirmation |
| PyCharm | 2 | 24（16+8） | 2026.1.2，HKCU，needsConfirmation |
| CLion | 1 | 2 | 2025.3.2，HKCU，needsConfirmation |
| 合计 | 6 | 82 | 3 个候选，0 verified |

IDEA 的一个来源另有 HISTORY_HIDDEN=1（已排除在 82 条外）。没有实际源失败或安装诊断；没有打印项目路径、名称、完整 XML 或本机安装目录。82 是历史记录数，不是去重后的项目数。当前机器只证明上述三产品正常路径可读；没有证明其他 7 产品、两个 Toolbox 布局、无注册项、非默认手工确认或恶意元数据的实际验收。
首次完整扫描约 5313ms，IDEA 因 metadata 限制 invalid；第二次修复后 4808ms，首个来源 2815ms；最终版本 4726ms，首个来源 2886ms，全部历史来源完成约 3381ms。当前包括并行安装发现，非 CH05 规范化性能基准；但已观察首条来源慢于设计 2s 目标，标为性能待优化，不能宣称达标。优先在后续评估 helper 进程启动/属性验证开销和有界复用方案，避免以牺牲路径安全换性能。

## 6. 交付物与未实施项
dist 仍为原 CH01 七文件只读 smoke 产物，不含 CH02 discovery、saxes 或 xmlchars。CH02 的实际组合模块已单独打包和执行，并删除临时产物。CH03 将衔接项目状态探测、去重、排序、应用快照、持久化、启动前复核；CH04 接 uTools 入口和交互，不在本章提前实现。
正式 MIT 授权、宿主双入口/运行时/跨重启存储实测、离线安装包、发布门禁均仍待确认。当前 package private/UNLICENSED。CH01 R05 registry 绑定延期不改变。

## 7. 隔离验收输入清单（全部未执行）
按 CH02 任务 2 确定合成输入及预期，不创建测试代码/fixture/恶意真实文件。
| 场景 | 合成输入说明 | 预期 |
|---|---|---|
| H01 | 正常 XML 多 entry、不同 option 顺序、预定义实体、UTF-8 BOM | 正确读取；独立时间字段 |
| H02 | 缺 projectOpenTimestamp、有 activationTimestamp，另含两者缺失及合法条目 | open=null；activation 独立；其他记录不受影响 |
| H03 | 空 map、无 additionalInfo、坏 key、未知宏、hidden=true、非路径协议 | 空集合或跳过坏/隐藏项；正常条目保留 |
| H04 | 截断 XML、未知实体、DOCTYPE 外部/内部实体声明 | 整源拒绝且有诊断；不访问外部资源 |
| H05 | 8 MiB+1、10,001 entry、深度 65、超长字段、非法 UTF-8 | 拒绝，明确限额/编码诊断 |
| W01 | 中文/空格/点段/盘根路径与正常本机文件 | 规范化，实际检查后可访问 |
| W02 | UNC、映射网络盘、SUBST、设备路径、ADS、重解析点/链接/联接 | 目标访问前拒绝，unknown；不跟随 |
| W03 | 本机不存在、权限拒绝、错误类型、慢读、读期间修改/取消 | 区分 missing/unknown；一次变化重试；并发/关闭边界有效 |
| D01 | 空注册项，现代 Programs 下真实结构；旧 Toolbox product/ch-0/build | 发现候选，未确认用户安装 needsConfirmation |
| D02 | HKLM 真实系统根、仅 HKCU、产品 code 错配、launcher 不存在/错配、未知版号/EAP | 正确 verified/needsConfirmation/invalid，未知版号保守降级 |
| D03 | 自定义手工根预览，用户确认三元组正确/错误；禁用源；不同目录同名产品 | 预览不授权，确认精确匹配；禁用不读 |
| D04 | 多来源一坏一慢一健康、200 候选/目录上限、取消发生在非首项 | 健康回调先出，部分诊断，不超限，无稀疏结果 |

测试执行遵循 AGENTS，需用户决定是否授权及是否新增测试代码。上述预期不是通过证据。

## 8. 第三方许可
不新增依赖，不改 lockfile。已从 saxes v6.0.0 上游原始 LICENSE 归档 docs/third-party/saxes-6.0.0-LICENSE.txt（3011 bytes；SHA256 0fac2374380621b22e6b50451057721a9c52935b02d16d106a9f04897f061d0e），保留 ISC 与历史归属。复制锁定包 xmlchars 2.2.0 LICENSE（1086 bytes；45d196313c2647d313cc65ca9b093d2d6974b64d35ee7346f2c60c9d518dff2c）、esbuild 0.25.12 LICENSE.md（1069 bytes；b40ec5baec7bb34fa5b1c09521fa3cd52d5fad7adafed74932a2010d3612a681）。
更新 THIRD_PARTY_NOTICES.md：CH02 隔离运行实际使用 saxes/xmlchars，正式 dist 尚不包含；后续实际打包依赖时必须将适用许可文本加入产物并更新允许清单。esbuild 平台二进制包单独许可文件缺失仍应在分发相应组件前复核；当前只用其构建，不打入插件。
原 Fork 不访问、不复制；项目许可权利人仍未确认，不代用户签发 MIT。

## 9. 复核关注点与停止条件
1. Windows helper 路径准入、卷设备、逐段 reparse 检查、进程超时/取消与剩余 TOCTOU；异常场景无实测。
2. SAX 结构匹配、隐藏、缺时间、实体/DTD、深度/大小等边界；源码静态护栏不是安全证明。
3. 安装候选来源可信性和手工预览与确认分离；两代 Toolbox 与 Android Studio 尚未本机实测。
4. 并发和取消、逐源隔离、来源完整性及 CH03 接口兼容；source/installation ID 含本地规范路径，仅在本地内部使用，不应直接用于分享日志。
5. skipLibCheck、首次结果慢于目标、许可归档与后续实际打包规则。CH01 build/bridge 边界保留。
本轮本地工程自检完成，独立审查与用户复核待执行；不得自行将 CH02 工程独立复核记 PASS。没有进行 Git 写操作，没有安装宿主插件，没有修改旧 Fork，未进入 CH03。按 AGENTS，收尾询问用户是否执行额外隔离测试。

## 10. CH02 修订一 — 独立审查复核与问题处理（2026-12-11）

本节是最新实施者修订记录，覆盖 §4–9 中旧路径实现、源预检屏障及安装信任判定的描述；原本机正常扫描、实施历史和验收输入清单保留。读取实际 CH02-review.md，核查 §10–14 及相关源码。原独立结论 FAIL（P0=0/P1=4/P2=5/P3=0）未由实施者改写。本轮完成四个 P1 对应的实现修订，R06 同步修订，R05 部分加固，R07–R09 保留待办；独立复核前不能宣告这些问题已关闭或进入 CH03。

### 10.1 审查意见逐项处理

| 问题 | 核实与处理 | 实施者最新状态 |
|---|---|---|
| CH02-R01 P1 | 原 GetAttributes 后按路径重新打开/list 的竞态成立。新增 native-path.ts 的自有 C# 固定 helper：本地 DOS 卷类型/设备映射检查；直接打开 NT device root（GLOBALROOT），核对 NT 设备根及当前 DOS 映射；逐个合法单段用 NtCreateFile RootDirectory 相对已持有的目录句柄打开，OBJ_DONT_REPARSE、FILE_OPEN_REPARSE_POINT，核对 handle 属性/目录类型、case semantics、FileIdInfo；所有祖先持有至操作结束，仅 share read，拒绝重解析点和不能判定的属性/身份；读取和目录枚举直接使用已验证 handle，不再重新拼接路径访问；安装检查从同一 held root 打开元数据和固定允许的 launcher。无普通路径 I/O fallback。 | 实现已修订，正常本机验证 PASS；负向竞态、映射盘、重解析点、安全验收 NOT RUN，待独立复核 |
| CH02-R02 P1 | 原大小写折叠键合并 systemRegistered、仅词法等价授予 verified 的问题成立。安装候选按产品+精确规范路径独立检查，权限不从不同大小写候选传播；验证后按产品/真实 root/launcher FileIdInfo 身份去重，选择具独立有效授权的候选；拒绝大小写敏感或语义不可判定目录。HKLM 登记须对应候选自己的路径，系统目录边界增加同卷设备与真实祖先 ID 匹配；元数据与 launcher 从同一 root handle 检查。手工预览仍不授权；保存的 product/root/launcher 路径及 rootIdentity/launcherIdentity 均匹配才 verified，缺失或改变身份要求重新确认，错误 launcher 为 invalid。 | 实现已修订；本机仅验证 HKCU needsConfirmation，HKLM/手工确认/大小写敏感负向场景 NOT RUN，待独立复核 |
| CH02-R03 P1 | 原 discoverSources 全候选 precheck 完成后统一读取的屏障成立。discoverSources 只枚举候选位置，直接进入 mapBounded 的安全 reader，每个来源独立完成并回调；不存在自动 XML 属正常缺失，禁用来源不读，失败手工/其他来源保留诊断。实际 read 内执行句柄准入，不绕过安全检查；初始标准根枚举仍有等待。 | 实现已修订；实际正常回调成功，慢源/取消合成验证 NOT RUN |
| CH02-R04 P1 | 原正常空与发现失败的契约缺口成立。InstallationDiscovery Result 的 value 增加 status（complete/partial/failed/cancelled）及 successfulInputs/failedInputs；注册表区分成功/失败 hive-view，根枚举/准入/候选可访问性及截断分别计入；只有 complete 才表示完整的健康空扫描。外层 Result.ok 是运输/调用成功，不等于扫描 complete。SourceDiscoveryResult 增 status，候选枚举及逐源读结果组合成最终状态。CH03 必须消费显式状态，不靠 diagnostics 或空数组推断快照资格。 | 实现已修订；正常扫描 source/install status=complete，异常状态 NOT RUN |
| CH02-R05 P2 | 原异常 worker/回调提前 reject、并行任务未等待、排队取消问题成立。mapBounded 用 Promise.allSettled 等待 worker 排空；组合入口并行任务各自归一失败并等待，回调异常隔离计诊断；共享模块级 WindowsDiscoveryIO 跨扫描仍限制 4 槽，排队 job 响应 AbortSignal 即移除，验证 registry null 成员及响应字段；child.kill 失败标 IO_TERMINATION_UNCONFIRMED，槽位仅实际 close 后释放。 | 部分加固；编译器子进程树、close 长期不出现、跨代应用快照与负向取消验收仍待处理，不宣称完整生命周期解决 |
| CH02-R06 P2 | 重复 option 首次缺 value 时未进 Map 成立。新增独立 seen set，识别字段一旦出现即计入；重复字段即 invalid，单条跳过优先于隐藏过滤；单个可选字段缺失/无有效值仍按原时间降级。 | 实现已修订；重复/缺值合成验证 NOT RUN |
| CH02-R07 P2 | 单源及并发限制不等于全轮内存预算成立。保留已批准的 XML 8 MiB/10,000 entry、历史和安装分别 200 候选、并发 4。native 枚举额外以 5000 个实际目录项访问计数作为每次防护（非目录也计入），达到预算或拒绝 reparse 项标 truncated，不隐式认定 complete；registry 仍先 GetSubKeyNames。 | 部分缓解；全轮累计字节/记录/候选口径及流式释放需明确并经用户批准；延期到正式集成，不擅自改业务限额 |
| CH02-R08 P2 | 首源慢于 2s 的正常实测成立。R03 去除重复全源 precheck，安装 metadata/launcher 合并为一个持根操作；本轮两次正常扫描首源 2030ms、1702ms，完整 5376ms、4607ms。 | 有改善但未做标准化基准，不能宣称稳定达到 A13；保留 CH05 性能门禁 |
| CH02-R09 P2 | SystemRoot/继承环境信任前提成立。固定 native source 从本工程常量传入 helper 专用环境变量，按大小写过滤同名继承项并覆盖，不由 XML/路径/设置决定；固定 powershell.exe、EncodedCommand、NoProfile、NonInteractive、shell:false、JSON stdin，仍依赖正常可信的宿主进程环境。 | 部分澄清及加固；未独立证明 SystemRoot、PowerShell、编译器实际文件身份，正式集成及发布前复核 |

### 10.2 Windows 原生边界及实施裁决

选择 Windows 自带 PowerShell Add-Type/PInvoke 编译项目原创的固定 C# 辅助代码，不引入第三方原生依赖或提升权限。核对公开 API：
- NtCreateFile 及相对句柄/打开重解析点语义：https://learn.microsoft.com/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntcreatefile
- OBJECT_ATTRIBUTES/OBJ_DONT_REPARSE：https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wudfwdm/ns-wudfwdm-_object_attributes
- GetFileInformationByHandleEx/文件身份及枚举：https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-getfileinformationbyhandleex
- FILE_ID_INFO：https://learn.microsoft.com/windows/win32/api/winbase/ns-winbase-file_id_info
- FILE_ID_BOTH_DIR_INFO：https://learn.microsoft.com/windows/win32/api/winbase/ns-winbase-file_id_both_dir_info
- FileCaseSensitiveInfo：https://learn.microsoft.com/windows/win32/api/minwinbase/ne-minwinbase-file_info_by_handle_class

具体边界：GetDriveType 和 QueryDosDevice 先拒绝网络/未知映射，物理设备名限定 HarddiskVolume 数字形式；不通过用户输入路径重新定位 DOS 盘根；根设备句柄核对 NT 名称。NtCreateFile 使用已持有父目录句柄和单段名字，绝不传相对多段、设备命名空间或 ADS；普通对象以只读访问、仅 share read 打开，核查实际句柄属性与身份；父链和目标持有到操作结束，针对旧 R01 消除按字符串重解析检查与读取的分离。读文件以同一 handle 的大小、写入/变更时间前后对照，非拥有包装器确保后检前原句柄仍有效；目录从 handle 查询 FileIdBothDirectoryRestartInfo/FileIdBothDirectoryInfo，按结构偏移与长度检查，不再调用 Directory.EnumerateDirectories。安装 metadata/launcher 在同一根句柄存续时逐段打开并检查。
限制：公开 native API 文档不构成在所有文件系统和 Windows 版本上消除全部竞态的绝对证明。特别是 NT device 命名、FileIdInfo、FileCaseSensitiveInfo、用户态 NtCreateFile/OBJ_DONT_REPARSE 支持范围必须实证；不支持时 fail closed，不回退普通 fs。这可能使特殊本地卷、老版本系统、无文件读权限或正在写入/删除共享冲突的对象不可用，返回 unknown/明确诊断。当前只读正常环境验证通过，尚未验证并发替换、重解析点及特殊卷；独立审查需要判断该策略是否足以满足 v0.2 的安全边界。身份只代表本轮读取/检查对象，不是签名或永久授权，也不能证明同一文件对象内容未来不会修改；CH03 必须重新获得可信根和 launcher 身份、验证项目、代次及启动接口，不能只使用 verified 布尔值。
手工安装的身份字段为本轮安全加强而新增的可选数据契约，当前无正式设置和已确认安装迁移问题；缺身份不得成为 verified，后续确认 UI 应展示候选并保存用户确认的真实身份。该决定不改变 v0.2 模块职责、产品范围或正式持久化实现，但身份字段与明确发现状态是 CH03/04 的新增接口前提。不得将尚未实测的 Windows 特殊环境当作已兼容。用户尚未批准调整总业务资源限额。

### 10.3 修改文件
- src/platform/windows/native-path.ts（新增固定 C# 源）、windows-query.ts、local-access.ts、README.md。
- src/application/discovery-ports.ts、ports.ts，src/domain/models.ts。
- src/providers/jetbrains/discovery.ts、history.ts，src/host/utools/discovery.ts。
- docs/acceptance/CH02-result.md（追加本节）；dist 七文件由既有构建生成。
未修改 CH02-review.md、CH01-review.md、批准的 v0.2 设计正文、package.json、package-lock.json、tsconfig、许可归档、预加载/UI/构建规则或旧 Fork。未执行 Git 写操作、插件安装或真实 IDE 启动。当前 CH02 discovery 仍未接入 preload/dist。

### 10.4 最新工程自检与本机正常只读证据

| 命令/核对 | 最终结果 |
|---|---|
| npm run lint | 0；13 TypeScript files，static layer and selected API guardrails |
| npm run typecheck | 0；tsc --noEmit |
| npm run build | 0；两 CH01 smoke 入口单源、无运行时 imports，暂存产物校验通过 |
| npm run check:dist | 0；七文件白名单、资源、manifest、HTML/CSP、PNG、JS 语法等通过 |
| CH02 独立临时 esbuild + scanJetBrains | 0；Node20/CJS 目标、12 inputs；当前 Node24 正常只读扫描，临时文件及目录已删除 |
| 锁文件 SHA256 | c16911cf641ec27728b8af126c95bf5d58e1936664d4dfbf3f742f9ba65a418c，与 CH01/CH02 原审查一致 |
| .git / .dist-build-* | 无 Git 元数据，无构建暂存残留 |
| npm ci / npm audit / 自动化测试 / 合成负向场景 / uTools 宿主 | NOT RUN；未获额外授权，无依赖改变 |

最终正常扫描使用既有依赖、临时 bundle、空手工设置、无禁用来源及 90 秒外部取消上限。仅输出脱敏 product/count/status/code/version；source status=complete、complete=true，install status=complete、successfulInputs=13、failedInputs=0，未取消，无来源/安装诊断。按 callback 时间记录：
- 1702ms IDEA 16；1707ms IDEA 19；1711ms CLion 2；1984ms IDEA 21（另过滤隐藏 1 条）；2154ms PyCharm 16；2155ms PyCharm 8。
- 合计 6 个历史来源、82 条记录（未聚合）；完整扫描 4607ms。
- IDEA 2026.3.0、PyCharm 2026.1.2、CLion 2025.3.2，均 HKCU needsConfirmation；0 verified。前一次正常修订扫描首源 2030ms、全源 2573ms、完整 5376ms。
上述是正常本机证据，不是映射盘/重解析点/竞态、HKLM/手工身份变更、慢源/部分失败、重复 option 等负向验证结果。只读扫描确认正常 Windows helper 已实际编译和调用，不能据此宣称所有 Win10/11 版本及原生 API 场景兼容。过程中一次工具读取响应缺 text 后重读成功，一处 launcher 反斜杠字符串转义在正式运行前校正，最终自检均成功。

### 10.5 停止与独立复核
当前仅实施者修订及正常路径验证完成。请独立会话复核 CH02-R01/R02 的句柄身份与授权保证、R03/R04 契约、R05/R06 修订和 R07–R09 的剩余边界，必要时先决定额外安全隔离测试授权。原独立 FAIL 结论保持有效直至独立复核更新。正式 MIT 权利人、许可分发、宿主与持久化、公开发布门禁仍保留。本轮停止，不进入 CH03。

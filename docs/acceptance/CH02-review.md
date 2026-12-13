# IDE Hub — CH02 独立代码审查报告

审查日期：2026-12-11
权威基线：用户批准的 v0.2、AGENTS.md、docs/plans/CH02.md、CH01-review.md §12。
**最新结论：CH02 工程复核 FAIL；本机正常路径只读验证 PASS；异常及安全隔离测试 NOT RUN；uTools 宿主实测 NOT RUN。存在阻断 CH03 的 P1 问题，暂不建议批准进入 CH03。**
本结论不是因性能目标未达成或未获授权测试而机械判定失败，而是实际源码中可定位的路径访问竞态、安装可信性及发现契约问题。所有问题的异常触发均为静态推导，未执行攻击或负向测试。

## 1. 审查范围与基线

- Remote Desktop Commander 已连接实际设备 lbq，访问 D:/WorkSpace_myself/utools-ide-hub。使用 Superpowers requesting-code-review、verification-before-completion。当前会话本身为独立 reviewer，没有可派发的独立子 Agent，不声称进行了多代理交叉审查。
- 完整读取用户指定设计与验收文档。CH01 初次 FAIL 为历史记录，其 §12 最新结论 PASS，R01–R04 已关闭、R05 延期。CH01 已移除临时文件读写能力，正式持久化和宿主实测延期。
- 遵守 AGENTS：不修复、不新增或运行未获授权的测试、不重装依赖、不执行 Git 写操作、不安装插件、不启动 IDE、不访问旧 Fork。正常扫描仅在原目录临时构建的独立组合模块中运行，使用空手工设置，仅输出脱敏统计。
- 现存目录无 .git，不能提供 Git diff、commit SHA 或来源历史完整证明。采用实际文件、构建指纹及 CH01 复核锁文件指纹交叉核查。
- 设计 v0.2 仍为权威；README/ROADMAP 中旧的“待执行”是立项快照，不覆盖已批准事实。当前审查不改设计。正常扫描与工程命令的 PASS 不等于异常安全验收或发布 PASS。

## 2. 实际文件检查范围

| 范围 | 本轮证据 |
|---|---|
| AGENTS.md、README.md、docs/DECISIONS.md、docs/ROADMAP.md | 完整读取 |
| docs/PRODUCT.md、docs/ARCHITECTURE.md、docs/SECURITY-LICENSE.md、docs/REFERENCES.md | 完整读取 |
| docs/plans/CH02.md、docs/acceptance/CHECKLIST.md、DESIGN-REVIEW.md | 完整读取 |
| CH01-result.md、CH01-review.md、CH02-result.md | 全文读取（124/312/151 行）；重点 CH01 §12 和 CH02 §4–9 |
| src/domain/models.ts、src/application/ports.ts、discovery-ports.ts | 全部类型、ports、限制、worker |
| src/providers/jetbrains/products.ts、history.ts、discovery.ts | 全部源码（56/118/243 行） |
| src/platform/windows/windows-query.ts、local-access.ts | 全部源码（130/145 行），固定脚本与 helper 生命周期 |
| src/host/utools/discovery.ts、contracts.ts、preload.ts | 完整源码；组合入口与宿主桥隔离 |
| src/ui/index.ts、index.html、ui.css，plugin.json，各 adapter README | 完整读取及 src 目录枚举 |
| package.json、package-lock.json、tsconfig.json、.npmrc、.gitignore | 锁文件读取全 557 行，当前结构计数及整体 SHA256 与 CH01 一致 |
| scripts/lint.mjs、build.mjs、check-dist.mjs | 全文读取；与 CH01 修订行为一致 |
| THIRD_PARTY_NOTICES.md、docs/third-party 三份许可原文 | 全部阅读，归档 SHA256 核对；xmlchars/esbuild 与实装许可文件相同，saxes 对照上游 tagged LICENSE 内容 |
| dist | 重新构建，完整阅读六个文本产物，校验七文件清单及 PNG 签名/IHDR/尺寸/源资源一致性；全部 SHA256 与 CH01 复核比较 |
| node_modules/saxes/saxes.js | 额外只读检查已安装解析器的实体表及 doctype 回调关键实现，非完整第三方源码审计 |

独立公开资料核对（仅查询公共 API/产品资料，不发送真实用户数据）：
- Microsoft [QueryDosDeviceW](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-querydosdevicew)、[Reparse Point Operations](https://learn.microsoft.com/en-us/windows/win32/fileio/reparse-point-operations)、[Symbolic Link Effects](https://learn.microsoft.com/en-us/windows/win32/fileio/symbolic-link-effects-on-file-systems-functions)、[CreateFileW](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilew)、[Naming Files, Paths, and Namespaces](https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file)、[Windows per-directory case sensitivity](https://learn.microsoft.com/en-us/windows/wsl/case-sensitivity)。
- JetBrains [安装发现](https://support.jetbrains.com/hc/en-us/articles/40160422065810-How-to-detect-JetBrains-IDE-installations-programmatically-on-Windows-Linux-and-macOS)、[CLI 启动器](https://support.jetbrains.com/hc/en-us/articles/40502120460946-How-to-start-IDE-from-the-command-line)；Android [配置目录与 Preview](https://developer.android.com/studio/troubleshoot.html)。
- [saxes v6.0.0 LICENSE](https://raw.githubusercontent.com/lddubeau/saxes/v6.0.0/LICENSE)。
公开资料用于核对规则依据，不能替代当前机器或宿主实测；未访问旧 Fork。

## 3. CH02 逐项任务核查

| 任务 | 独立结论 | 依据 |
|---|---|---|
| 1 产品/版本/启动器映射 | PASS（实现/部分正常实测） | 十产品映射、允许 exe、EAP/unknown 保守处理；仅三产品正常环境已验证，其他七种未实测 |
| 2 确定合成验收输入 | PASS（清单） | CH02-result §7 H01–H05、W01–W03、D01–D04；实际运行均 NOT RUN |
| 3 有界 XML reader | PASS（正常路径与主要静态机制）；P2 待办 | 6 源 82 条；缺时间代码独立解析，但合成回归未执行；重复字段、总资源预算见 R06/R07 |
| 4 Windows 路径与配置发现 | FAIL（安全边界） | 普通词法/卷/逐段属性规则存在；实际访问非原子，见 R01；增量发现阻塞见 R03 |
| 5 安装发现与可信性 | FAIL（授权身份/失败契约） | 本机三项 HKCU 正确 needsConfirmation；路径词法等价用于可信性、发现失败语义缺口见 R02/R04 |
| 6 来源隔离、限额与只读验证 | FAIL（异常契约）；正常路径 PASS | 共享 4 槽、正常回调成功；全源预检屏障、取消/异常等待及总预算待处理 |
| 7 工程自检及报告 | PASS（工程命令与正常独立模块） | 所有指定命令退出 0，锁文件不变，临时 bundle 已删除；不代替完整工程审查结论 |

架构基本符合 ARCHITECTURE §2：providers 引用 domain/application ports 和 saxes，不直接引用 platform 或 Node fs；platform 实现 ports；host composition root 注入同一 WindowsDiscoveryIO。RawProject 的 normalizedPath 注释与实际使用均为纯词法结果，并非可访问性或启动授权。原五个 ports 保留。安装与历史源发现职责分离；应用聚合、排序、正式设置、启动及 UI 集成未提前实现。缺口在现有 CH02 安全边界和组合契约，而非要求提前实现 CH03。

## 4. 独立工程自检与正常环境证据

在实际工作目录使用既有 node_modules 执行：

| 命令 | 退出码/结果 |
|---|---|
| node -v / npm -v | v24.12.0 / 11.6.2 |
| npm run lint | 0；12 TS files，static layer and selected API guardrails |
| npm run typecheck | 0；tsc --noEmit 无诊断 |
| npm run build | 0；两 smoke 入口单源、无 runtime imports；暂存校验并发布 |
| npm run check:dist | 0；七文件清单、复制资源、manifest、CSP、PNG、JS 语法及有限 smoke 字符串 |
| npm ls --all --depth=0 | 0；直接依赖 @types/node 20.19.43、esbuild 0.25.12、saxes 6.0.0、typescript 5.9.3 |
| Get-FileHash package-lock.json | C16911CF641EC27728B8AF126C95BF5D58E1936664D4DFBF3F742F9BA65A418C，与 CH01-review §12 完全一致 |
| Node JSON.parse 锁文件 | v3，32 个非根条目、32 个 SHA512 integrity |
| CH02 独立 esbuild + 正常只读扫描 | 0；Node20/CJS 目标，11 输入，当前 Node24 运行 |
| 临时构建目录清理 | REVIEW_STAGE_REMOVED，stage count=0 |
| Test-Path .git | False |
| npm ci、npm audit 重跑及隔离/业务测试、宿主 | NOT RUN |

独立 CH02 构建方法：PowerShell here-string 管道传入 Node 内联代码；esbuild.build({entryPoints:["src/host/utools/discovery.ts"],bundle:true,platform:"node",format:"cjs",target:"node20",outfile:项目内新建 .dist-build-* 的 review-ch02.cjs,metafile:true})。实际 11 输入为 7 个工程运行模块（discovery-ports、windows-query、local-access、products、discovery provider、history、host discovery）及 saxes、xmlchars 三个 JS；仅外部 imports 为 node:child_process、node:path。加载临时 bundle，传空手工设置、无禁用源，90s AbortController 上限，回调只输出允许的 productId、记录数量、诊断 code/count、elapsed，最后只输出聚合数量、安装产品/结构化版本/来源/状态，finally 删除临时 bundle 和其空目录。未把组合模块放入 dist。

独立扫描结果：cancelled=false，sourceDiscovery.complete=true，sourceCount=6，readCount=6，successful=6，total=82，sourceDiagnostics=[]，installationOk=true，installationDiagnostics=[]。

| 产品 | 来源 | 历史记录 | 安装候选 |
|---|---:|---:|---|
| IDEA | 3 | 56（19+16+21） | 2026.3.0 stable，HKCU，needsConfirmation |
| PyCharm | 2 | 24（8+16） | 2026.1.2 stable，HKCU，needsConfirmation |
| CLion | 1 | 2 | 2025.3.2 stable，HKCU，needsConfirmation |
| 合计 | 6 | 82 | 3 个候选，0 verified |

一个 IDEA 来源 HISTORY_HIDDEN=1，已经过滤；未见缺时间诊断，因此不能将本次正常扫描视为 H02 回归验证。82 为原始历史记录数而非去重项目数。未输出真实项目名称、路径或原始 XML。扫描不调用 launcher、不安装插件、不执行真实 IDE。

性能本轮：首个来源 2922ms，全部历史来源 3514ms，完整扫描 5516ms。实施报告最终记录 2886/3381/4726ms，两次均高于首次扫描 2s 目标。单次实测并非 CH05 标准化 benchmark。

## 5. Windows 路径安全审查

### 5.1 已实现的静态控制

- local-access.ts:11–19：只接受完整盘符绝对路径（上限 1024），拒绝 UNC、设备前缀、盘符相对路径、ADS 冒号、常见保留设备名（含上标数字）、控制字符、危险末尾空格/点；统一分隔符及词法点段。规范化的含义是后续检查这个候选路径，不是访问原始路径或解析链接。
- windows-query.ts:8–45：PowerShell 再次检查路径形式与 GetFullPath 结果、DriveInfo Fixed/Removable、QueryDosDevice 的 HarddiskVolume 形式。通常映射盘为 Network，SUBST 指向另一 DOS 路径，因此均不会进入目标逐段属性访问；未知卷或别名保守拒绝。QueryDosDevice 返回当前映射与可能的历史映射，当前模式匹配是一种保守准入，并非所有本地卷的完备兼容判断，也不证明后续映射不改变。
- 逐段 GetAttributes，包含盘根，检查 ReparsePoint、父级 directory、最终 kind。正常静态重解析点应被拒绝；Microsoft 文档支持该属性用于识别 reparse，但其结果不绑定后续路径打开。
- windows-query.ts:89–122：check/list/read 共用 Check-Local；check 不满足 exists 时 list/read 立即返回失败，不存在显式的普通 fs fallback；list 单层枚举，read 文件只读流、有界字节、finally Dispose。
- missing 主要来自 FileNotFoundException/DirectoryNotFoundException，其余属性/权限失败 unknown；在根卷状态不可用或并发变化场景需保守保持 unknown，不能把未经确认的卷缺失误作项目明确不存在。特殊错误映射、设备别名、保留名边缘语义未通过负向验证。
- history decoder 的 normalizeLocalPath 不触发磁盘检查，因此解析 UNC/未知项目路径不访问这些项目目录。CH03 必须将 normalizedPath 与实际 probeLocal 结果分离，只有 exists 可参与授权。

### 5.2 未满足的安全边界

Check-Local 逐段查询完成后，Directory.EnumerateDirectories、GetLastWriteTimeUtc 和 File.Open 再按字符串路径解析。祖先目录、末级对象和盘符映射均没有通过已保持的文件/目录句柄绑定；读取前后时间与长度一致也不能证明访问的对象就是已检查对象。当前读和目录枚举已经存在，不可仅用“CH03 启动前再校验”关闭该问题。详见 R01。

系统 helper 使用 process.env.SystemRoot 拼固定绝对 exe、固定 EncodedCommand、shell:false、NoProfile、NonInteractive、JSON stdin，不使用注册项卸载/启动指令；未发现来自 XML/设置的脚本拼接或要求提权。不过 SystemRoot 仅词法验证、继承环境仍是信任前提；Add-Type 在 Windows PowerShell 可能调用编译器并生成临时文件，需明确系统目录和环境可信性、关闭/取消资源边界（R05/R09）。本轮正常环境能启动 helper，不证明恶意环境安全。

## 6. XML 解析审查

- history.ts:11–46：两个时间字段各自转换为正安全整数或 null，不以 open 字段作为读取条目的前提；activation 独立保存，CH03 才计算 max。缺 open 计 HISTORY_OPEN_TIME_UNKNOWN，两个均缺计 HISTORY_TIME_UNKNOWN。H02 代码路径合理，未实际验证缺字段回归。
- history.ts:48–91：SaxesParser 事件栈准确限定 application/component(name=RecentProjectsManager)/option(additionalInfo)/map/entry；仅在 value/RecentProjectMetaInfo/option 读取约定字段，不依赖 option 顺序。空 map 合法，管理器存在而无 additionalInfo 按空处理；无管理器或 additionalInfo 无 map、重复管理器/map、XML 语法错误拒绝整源。缺 key/空 key、未知宏、非文件协议、已发现重复字段跳过单条；hidden=true 排除；未知本地路径记录 pathIssue 并保留 rawPath。重复字段缺 value 时的实际检测缺口见 R06。
- USER_HOME 只展开开头标记，不展开任意变量；home 不可用时不能把展开后的相对路径当授权；UNC 等不能 normalize 为盘符路径的记录保留诊断。其他未知宏和非路径协议被跳过符合设计。仅支持所描述历史 XML 结构，未知变体不应假定兼容。
- local-access.ts:113–129：有界 Base64 响应及字节数，TextDecoder fatal 拒绝非法 UTF-8，默认 BOM 处理；saxes 支持预定义实体、数字字符引用，注册 doctype/error handler 抛异常使整源拒绝。已安装 saxes.js:25–32、340、816–822 可见内建实体与 doctype 回调，无自定义外部实体加载代码；应用未注册外部解析器。DTD 拒绝机制静态成立，不能据此称 H04 实测通过。
- history.ts:20、50–70：最多 8 MiB（适配器实际字节限制和 decoder 再核对）、10,000 个 entry、深度 64、单文本/属性/名称/注释/PI 长度 64 KiB；事件发生时拒绝而不是无限制收集所有节点。saxes 在发出事件前仍可能积累单个 token；8 MiB 上限缓解单源内存风险，不能保证多源总内存（R07）。
- windows-query.ts:109–123 以 stream.Length、读出长度、读前后最后修改时间检查变化，FILE_CHANGED 时 local-access.ts:117–120 最多一次 50ms 后重试。此机制能发现常见变化，但不是文件身份一致或原子快照保证（R01）。语法错误归一 XML_INVALID，不返回原 XML/异常堆栈；路径在业务模型本地使用，诊断 sourceId 含路径，不能原样复制进分享日志。
- 本机 6 源正常读取且隐藏记录过滤成功。其他格式变体、缺时间、坏条目、非法 UTF8、BOM、实体、DTD、深度/条目上限、读时变化等合成验证均 NOT RUN。

## 7. IDE 发现与可信性审查

| 产品 ID | 元数据 code | 配置前缀 | 固定 launcher | 本机 |
|---|---|---|---|---|
| idea | IU/IC | IntelliJIdea/IdeaIC | bin/idea64.exe | PASS 正常 |
| pycharm | PY/PC | PyCharm/PyCharmCE | bin/pycharm64.exe | PASS 正常 |
| clion | CL | CLion | bin/clion64.exe | PASS 正常 |
| goland | GO | GoLand | bin/goland64.exe | NOT RUN |
| webstorm | WS | WebStorm | bin/webstorm64.exe | NOT RUN |
| phpstorm | PS | PhpStorm | bin/phpstorm64.exe | NOT RUN |
| rider | RD | Rider | bin/rider64.exe | NOT RUN |
| datagrip | DB | DataGrip | bin/datagrip64.exe | NOT RUN |
| rubymine | RM | RubyMine | bin/rubymine64.exe | NOT RUN |
| android-studio | AI | Google/AndroidStudio、AndroidStudioPreview | bin/studio64.exe | NOT RUN |

products.ts:11–55：允许的 64 位 launcher 由固定产品规则产生，不读取 product-info.json 内的任意命令；稳定版数值 major/minor/patch，已知预览后缀标 eap，未知格式和四段版本保守 unknown。IDEA 与 PyCharm 旧发行形式配置前缀包含在映射，现代统一发行形式本机可读，但未验证所有发行形式。Android Studio 官方稳定/预览目录命名与代码对应；四段版本降级有明确记录。未知产品不自动授予安装资格。

windows-query.ts:48–88 读取系统已知用户/Program Files 根、HKLM/HKCU 32/64 两个视图，只读 OpenSubKey，不执行 UninstallString/DisplayIcon，不展开任意注册字符串；注册项缺 InstallLocation 或不匹配产品/Publisher 时跳过。枚举部分错误返回 incomplete，空或失败仍继续标准目录发现。discovery.ts:118–178 按现代 LocalAppData/Programs、系统 Program Files/JetBrains、Program Files/Android、旧 Toolbox product/channel/build 有界扫描，支持显式手工根，未发现全盘递归。无注册项与两代 Toolbox 的异常验收未实测。当前仅识别已知路径和命名；32 位 helper/不同 Windows 版本的已知目录差异待验证。

discovery.ts:29–94：标准配置根和手工源按产品+规范路径去重，manual 优先，禁用源保留可见但不 check/read；不可用手工源有诊断。自动源缺失可忽略，unknown 标不完整。实际候选 precheck 批次等待导致增量缺陷（R03）。

discovery.ts:95–113、196–243：安装候选记录产品、根、来源；读 product-info.json 后校验 productCode 匹配；使用产品固定相对 launcher 归一化并执行共享 check；未提供任意元数据 executable 启动能力。手工预览无确认绑定，正常只得到 needsConfirmation 或 invalid；保存的三元组校验不匹配时 invalid。HKLM 登记与系统 Program Files 根必须同时成立才自动 verified；HKCU/普通用户 Toolbox 候选不自动 verified。普通大小写不敏感路径的边界使用反斜杠分隔而非裸字符串前缀，避免同名前缀目录直接误匹配。

但是 candidate key/confirmed launcher/Program Files 边界均使用词法 toLowerCase，而 Windows 支持逐目录大小写敏感；真实对象身份、已登记根与当前候选根尚未绑定。在这种环境下不能将词法等价当作可信性（R02）。R01 的路径竞态也影响读取元数据与检查 exe 的一致性。metadata 结构/类型检查能拒绝跨产品、缺 code、非法 JSON，设计信任 HKLM 与系统根而不是数字签名验证；本机未取得 HKLM verified 或手工确认分支的实际证据，不能声称通过伪造元数据等负向验收。

安装发现 Result 的整体成功条件不能区分注册和标准目录均失败的空结果（R04）；这是 CH03 决定是否清除/冻结快照的输入边界。当前 sourceDiscovery.complete 独立存在，不能替代安装发现完整性。

## 8. 并发、资源限制及性能审查

- discovery-ports.ts:41–71 定义 8 MiB XML、2 MiB metadata、10,000 条、深度 64、64 KiB token、200 候选、并发 4。mapBounded 最多 4 worker；取消后不保存新结果，filter 去掉稀疏位置。正常完成保留原 index 排序，回调按实际完成顺序触发。
- local-access.ts:25–89 共享 active/waiting，队列上限 200，execute 单次 helper 8s timeout；close 才 resolve，因此成功、取消或超限不会仅因逻辑 timeout 提前归还槽位。stdout 受约 11 MiB + 余量上限，stderr 消费不回传，子进程 close 清理定时器及监听器。异常 kill/close 与排队取消仍有边界（R05）。
- host discovery.ts:9–20 每轮创建一个 IO，安装发现和历史发现共享同一槽位。每轮至多 4 个 helper，而不是整个应用永久最多 4：若 CH03 并发启动两轮，将各自拥有队列。CH03 必须按 ADR-14 单飞/代次失效，采用共享 limiter 或等待上一轮真实 I/O 结束；不要求本章提前实现 generation。
- 历史/安装候选分别最多 200；目录预算按返回名称计数；注册表每 hive/view 最多访问 5000 项、输出最多 200。但 GetSubKeyNames 已先分配键数组，EnumerateDirectories 可能遍历被过滤的文件项，单次数量上限不等于 OS 枚举工作量绝对上限。超时仍有保护；跨源总内存/工作预算需明确（R07）。
- reader.read 捕获单源错误，已进入 read 阶段的健康源可独立回调；然而 discoverSources 先等待全部 enabledCandidates check，慢候选会阻挡第一条实际 read（R03）。mapBounded 的 fn/onResult 意外 reject 可导致 Promise.all 提前退出、其他任务未排空（R05）。
- 当前性能复测首个来源 2.922s，全历史 3.514s，完整 5.516s；未达到 2s 首次目标。代码显示每次 check/list/read 都创建 PowerShell 子进程并重新 Add-Type、卷设备和逐段属性检查；discoverSources 对同一 XML 先 check 后 read，后者再次检查整路径。推断 helper 启动/编译和重复检查为主要成本候选，但本轮没有 profiler 或分阶段计时，不能精确归因或量化占比。优先去除不必要的全源预检屏障、在不破坏安全身份保证的前提下复用受控 helper 与句柄；不能为提速删除安全检查。纯性能差距为 P2（R08），非单独 CH03 阻断理由。

## 9. CH01 回归影响

- 当前 preload 仍仅冻结并暴露 info()，没有 marker 文件读写、路径或命令接口；UI 仍 textContent，CSP 未改变，CH02 组合未引入 preload/UI。宿主实测及持久化继续 NOT RUN。
- lint 的七层矩阵保留，12 个 TS 文件通过。domain/application 无 Node I/O；provider 使用 ports 与 saxes；host 注入 platform。静态 lint 不是 JS 沙箱，不将其 PASS 解读为全部安全场景通过。
- tsconfig 新增 skipLibCheck=true（:13），strict/noUncheckedIndexedAccess/exactOptionalPropertyTypes 等仍保留；只跳过 .d.ts 内部检查，对项目 .ts 仍检查。历史 typecheck 失败及原因由实施报告记录，本轮没有撤销配置重演。就当前固定 saxes 声明兼容问题合理，不是本次阻断；升级依赖时复核，不能用作掩盖项目类型错误。
- dist 重新生成的七文件均通过校验。与 CH01-review §12 指纹对比，index.html、logo.png、plugin.json、preload.js、ui.css、ui.js 六项字节一致；仅 THIRD_PARTY_NOTICES.md 按 CH02 更新。实际 SHA256：

| 文件 | SHA256 |
|---|---|
| index.html | 5A04A3ECB55951D437A2A9E7DE6F63685A9B4F2B5CEB1A8F6B6CA2727634F1CD |
| logo.png | 5F5446FACF00A5695514767017B182659A1659A637AC8E3E3EE69CC402B0C49B |
| plugin.json | 1FBB54FC51B344CE8C2F17A7C8C7BDCFDFED80BADA727AB1B208F8CC7CE84EAB |
| preload.js | 9554233F5365FD282545575414CCB9BD7C8324F34834B8CCE99C13B3F7D665FA |
| THIRD_PARTY_NOTICES.md | BF949F3FE3F0B1E433783B80990B24EC6C007F160F11251C0B16D33B75AA438B |
| ui.css | F4362477C6671B5FF4D4CC69AA93A939BDE771BE5137B4D923425DE0A52C1339 |
| ui.js | 14DBFAE0579BF75650665726D9859E7C33EAE252B6E5936004575AF3AB9AFEB7 |

常规 build 是 CH01 smoke，不证明 CH02 正式宿主集成。本轮另行成功打包并运行真实 CH02 模块，足以确认独立模块可构建及当前正常环境执行，不证明 Node20 实际宿主行为。未发现 CH01 原 R01–R04 回归；CH02 新增本地 I/O 风险是本章新审查内容。

## 10. P0/P1/P2/P3 问题清单

分级：P0=0，P1=4，P2=5，P3=0（另有 CH01 R05 历史延期，不重复计数）。下列问题均为实际源码静态推导；非正常环境实测漏洞。P1 是 CH03 前置阻断，P2 是明确后续待办，不能因存在于实施报告就自动豁免。

### CH02-R01 — P1：共享路径准入没有与实际文件/目录访问绑定

- 文件：src/platform/windows/windows-query.ts:8–45、89–123；src/platform/windows/local-access.ts:95–129。
- 依据：ADR-07、ARCHITECTURE §6/§8、SECURITY-LICENSE 本地隐私/不跟随重解析点；Microsoft Reparse Point Operations、Symbolic Link Effects、CreateFileW。
- 实际：Check-Local 检查盘符映射与各路径段后返回字符串；枚举、时间戳读取和 File.Open 再次通过该字符串解析，未保持可验证身份的目录/文件句柄或其他能阻止路径替换的机制。FileShare.ReadWrite 不解决打开之前的身份变化。
- 静态证据：GetAttributes 位于第 33 行，后续第 99/109/110/121 行重新解析路径。并发替换已检查路径的祖先/末级对象或盘符映射时，这两次操作可能指向不同对象。长度及时间相等只能做变化提示，不能证明同一文件/卷。没有进行链接或映射盘实验。
- 影响：已有只读发现可以在竞态条件下访问本应拒绝的路径（包括非预期本地文件或网络目标），返回不属于已检查安装的元数据；后续若以相同机制授权启动，风险扩展到错误启动。触发需要可变目录/卷及并发修改；未见 UI 暴露、提权、任意写入或真实启动，因此非 P0。
- 建议：在 CH02 当前 read/list/check 统一边界实现可审查的身份绑定及 fail-closed 策略，例如通过 Windows native handle 查询与逐段不跟随重解析点的打开、保证祖先身份/防替换并从已验证对象读取或枚举；必要时收窄不能可靠安全访问的路径类型。仅在末端加 OPEN_REPARSE_POINT、再次 GetAttributes/realpath 或 CH03 再查一次不能证明祖先竞态已消除。若无法达到已批准保证，先由用户批准明确限制的威胁模型/支持范围，不得自行把“不访问目标”降为 best-effort。
- 阻断 CH03：是；发布门禁：是（启动前身份与最终授权另在 CH03 验证）。

### CH02-R02 — P1：安装可信性使用词法大小写等价，未证明登记、确认与实际对象一致

- 文件：src/providers/jetbrains/discovery.ts:9–12、95–113、214–242；src/platform/windows/local-access.ts:14–19、95–107。
- 依据：ADR-08、ARCHITECTURE §5、A10；Microsoft [Case Sensitivity](https://learn.microsoft.com/en-us/windows/wsl/case-sensitivity)。
- 实际：sourceKey 对根 toLowerCase 去重，add 合并同键候选时直接继承 HKLM systemRegistered；isWithin 对根及目标转小写；manualVerified 只比较两条归一化 launcher 的小写字符串。
- 静态证据：Windows 默认不区分大小写，但 NTFS 支持逐目录大小写敏感。若存在这种目录，同一小写键可能代表两个不同的对象；即使 helper 对候选根的 metadata 与 launcher 检查成功，也没有检查它就是另一个登记/确认路径指向的对象。第 100–110 行合并登记标记、第 237–240 行据布尔标记授予 verified。未创建或测试大小写敏感目录。
- 影响：非默认文件系统语义或异常确认配置下，可能合并不同安装、将登记/确认附加给不对应的候选，或错误判断系统目录边界。普通 Windows 默认目录、实际 HKCU 三项并未出现此问题；这是条件性授权身份缺口，不是已经证实的任意 exe 执行。当前没有真正 launcher。
- 建议：区分展示/历史去重的词法键与安全授权的真实路径/对象身份。对登记根、确认三元组、系统 known folder 和实际候选统一取得并匹配可信对象身份/目录层级；如果不支持大小写敏感目录或不确定路径语义，明确拒绝授权并诊断。复核 R01 后再建立 CH03 启动前复核接口，避免仅复制 verified 布尔值。默认历史去重规则不必整体改写。
- 阻断 CH03：是（CH03 安装匹配/启动基于 verified，须先保证可靠身份）；发布门禁：是。

### CH02-R03 — P1：全源预检屏障延迟健康来源回调

- 文件：src/providers/jetbrains/discovery.ts:44–94，尤其 72–78；src/host/utools/discovery.ts:13–19；src/application/discovery-ports.ts:56–71。
- 依据：PRODUCT F01、场景 C；ARCHITECTURE §7；CH02 任务 6；ADR-14。
- 实际：discoverSources 对所有 enabledCandidates 执行 mapBounded check，并等待 Promise.all；只有整个 discoverSources 返回之后，scanJetBrains 才启动 history reader 的 mapBounded 和 onSource。
- 静态证据：host 第 15 行 await 是第 16 行 reader 的前置；某个慢候选 precheck 仍占槽位时，即使其他来源已通过检查，其 read 尚未开始。单个 helper 最多 8 秒，候选多时可多轮积累；90 秒外部 abort 可能在任何健康来源 read 前触发。此为代码时序推导，未运行慢源实验。
- 影响：健康来源无法在慢的发现检查过程中独立产出，CH03 即使实现 generation/UI 增量，也不能提前获得被阻塞的源结果，违反已经批准的渐进发现行为；还造成每个 XML 的重复安全检查（read 本身已有 check）。
- 建议：将枚举/识别、每源安全准入及读取组成独立有界流水线；已发现健康源可以直接进入经共享安全检查的 read，成功/失败按源完成回调；保留明确发现阶段状态、空源和部分结果诊断，避免绕过 R01 的安全检查或重复无意义的 precheck。允许初始根枚举成本，但不能等待所有候选探测再读取。
- 阻断 CH03：是（当前接口/时序无法满足增量快照契约）；发布门禁：是。

### CH02-R04 — P1：安装发现失败可能被表示为成功空集合

- 文件：src/providers/jetbrains/discovery.ts:118–159、175–194；src/application/ports.ts:3–5；src/application/discovery-ports.ts:30–38。
- 依据：PRODUCT F01/F03/F09，ARCHITECTURE §4/§7、ADR-14，健康空结果与失败过期快照区分。
- 实际：registrations 失败仅追加诊断；list root 失败也转空数组，PATH_MISSING 被抑制；没有安装发现 complete/status 字段。仅在 knownRoots 自身失败且 registrations 失败且 candidates 为空时整体失败。knownRoots.ok 只代表已取得路径字符串，不代表实际访问成功。
- 静态证据：若 roots 请求成功、registry 失败且所有实际安装根枚举均由于权限/超时失败，candidates 为空，最终第 193 行条件为 false，第 194 行返回 ok:true/installations:[]；与确认没有安装的结果在 ok 和数组层面一致，只能靠消费方推测 diagnostics。若 roots 成功但 local/programFiles 无法规范化，部分分支也缺明确完整性反馈。
- 影响：CH03 无稳定的接口语义区分真实空安装、全部失败、部分成功或受限；可能错误清空安装索引或把不完整结果作为可信刷新，尤其配对/启动资格需要明确。当前没有快照应用服务，不能称已发生错误清空。
- 建议：显式定义安装发现完整性/有效扫描源统计与失败状态（包括无可用根、全部失败、部分失败、正常空、取消）；保留成功候选和脱敏诊断；CH03 可直接消费契约，不依赖诊断字符串反推；同时复核 sourceDiscovery.complete 的取消、真实空和未知分支一致性。
- 阻断 CH03：是（聚合与刷新状态输入契约须先明确）；发布门禁：是。

### CH02-R05 — P2：取消、异常及 worker 排空的生命周期边界不够完整

- 文件：src/application/discovery-ports.ts:56–71；src/host/utools/discovery.ts:9–20；src/platform/windows/local-access.ts:25–89、139–144。
- 依据：ARCHITECTURE §7、SECURITY-LICENSE 在途限额及取消隔离。
- 实际/证据：mapBounded 的 fn 或 onResult 抛错时 Promise.all 会提前 reject，其他 worker 不自动等待排空；host 并行启动 installations，若前面的源发现/回调异常，末尾 await installations 不一定执行。registrations 对数组成员直接取 scope，异常 null 成员也可能抛错。排队 job 不响应立即取消，需轮到 execute 才返回 CANCELLED；stop 调用 child.kill 但未处理失败/close 长期不出现，Add-Type 可能涉及额外编译子进程，当前只追踪直接 child。
- 影响：受控正常调用下 4 槽确实有效；异常调用者/异常响应/终止失败时可能出现未等待任务、取消延迟、扫描失败或占槽长期不释放。每轮独立 IO 也需要 CH03 单飞/共享限额，不能仅靠取消信号启动新轮。未实测 kill 失败、异常 callback 或子进程树泄漏。
- 建议：明确回调错误策略与所有在途任务 drain/settlement，避免未处理 rejection；响应 schema 按成员验证；排队任务可及时撤销；处理终止失败、子进程树及 close 异常，记录明确诊断但不能假装已释放资源；CH03 跨代共享在途预算或等待旧轮真实结束。
- 阻断 CH03：否（P1 的发现契约修复建议同步处理，本问题自身非已确认正常路径阻断）；发布门禁：是，集成前需验证取消/异常生命周期。

### CH02-R06 — P2：重复已识别 XML option 的缺值分支未完整检测

- 文件：src/providers/jetbrains/history.ts:7、27–46、76–80。
- 依据：ARCHITECTURE §6 单条坏记录隔离；CH02-result §4.3 声明重复已识别 option 跳过单条。
- 实际/证据：entry.options.has 用来识别重复，但 attrs.value 未定义的第一次 option 不进入 Map；后续同名且有 value 的 option 会被当作第一次，或者两个无 value 的同名 option 均不标 invalid。缺失时间本身允许，与重复字段的结构歧义不同。
- 影响：不一致的重复字段检测，可能保留应诊断的异常行，影响时间/展示字段语义；不会导致整源必然失败，也未发现正常数据问题。
- 建议：分离 seenOptionNames 与有效值 Map，明确无 value、重复字段、缺整个可选字段及隐藏标记的优先级；在获准的 H02/H03 合成场景核对。
- 阻断 CH03：否；发布门禁：是，相关数据兼容验收应补齐。

### CH02-R07 — P2：总扫描资源预算未明确，单源上限不等于整轮上限

- 文件：src/application/discovery-ports.ts:41–49、56–71；src/providers/jetbrains/history.ts:20–46；src/providers/jetbrains/discovery.ts:29–94、95–194；src/host/utools/discovery.ts:16–19；src/platform/windows/windows-query.ts:65–68、95–103。
- 依据：PRODUCT §4、ARCHITECTURE §6–7、有界扫描及内存索引。
- 实际/证据：单 XML 8 MiB/10,000 条、历史和安装各最多 200 候选、mapBounded 保存所有完成结果；理论组合可达 200×8 MiB 的累计原始输入（约 1.56 GiB）、200×10,000=200 万条历史记录上限，实际值受每份 XML 结构大小约束；解析后的字符串/对象/重复路径与回调持有结果会进一步占内存。并发 4 只约束在途，不限制已完成数组总量。注册键 GetSubKeyNames 先构造数组；目录预算按返回名称计数，隐藏了枚举非目录的工作量。
- 影响：大量合法但异常大的本地源可能产生长时间扫描及高内存，不代表本轮 82 条已经存在 OOM。原设计的 200 候选总量口径（每类还是整轮）也需明确。
- 建议：在集成应用层之前明确全轮累计字节/记录/候选预算、超限诊断和部分成功语义，按完成来源流式消费或释放不再需要的原始记录；对注册/目录枚举实际成本加可测上限。不得静默截断或把超限当正常空。新增/改变具体限额需用户批准，不强制提前实现 CH03 聚合。
- 阻断 CH03：否（已有 per-file 与 in-flight 限制；CH03 需将此作为正式集成前待办）；发布门禁：是。

### CH02-R08 — P2：首次结果超过目标，helper 启动与重复检查成本待优化

- 文件：src/platform/windows/local-access.ts:47–89；src/platform/windows/windows-query.ts:14–24；src/providers/jetbrains/discovery.ts:72–78；src/host/utools/discovery.ts:13–19。
- 依据：PRODUCT §4、A13，首次本地扫描目标 ≤2s（CH05 基准测量）。
- 实际/证据：本轮首源 2922ms、全历史 3514ms、完整 5516ms；实施报告首源 2886ms。每项 query 启动新 PowerShell，Check-Local 每次 Add-Type 及重新确认卷/逐段属性，候选预检后 reader 再检查。缺乏 profiler，不断言具体比例。
- 影响：初次体验慢于目标，候选增多可能进一步放大进程创建及属性开销。
- 建议：先修 R03 与 R01，测量 helper 启动/编译、卷查询、逐段属性、XML 解码、等待队列各部分。评估受控进程复用、保持身份绑定的缓存、按源流水线；保持安全检查，不以无验证缓存换速度。
- 阻断 CH03：否（性能目标在 CH05 标准化测量）；发布门禁：A13 需记录达标或经用户批准偏差。

### CH02-R09 — P2：Windows helper 的系统目录/继承环境信任前提须明确

- 文件：src/platform/windows/local-access.ts:49–56；src/platform/windows/windows-query.ts:3–24、126–129。
- 依据：ARCHITECTURE §8 固定可执行文件及参数、SECURITY-LICENSE 命令注入/不提权/本地权限边界。
- 实际/证据：固定脚本及 JSON stdin 没有将路径/注册信息拼接为脚本，shell:false；但可执行文件和 cwd 来源仅是词法检查后的 process.env.SystemRoot，spawn 继承进程环境。Add-Type 可能使用编译器及环境相关的临时目录。若宿主启动环境被改变，仅是绝对路径不能证明真实 Windows 系统目录或可执行身份。当前没有把这些参数暴露给 UI/设置，需已有进程环境污染前提；未证实可从 XML/普通设置触发。
- 影响：特殊/受污染宿主环境下可能运行非预期 helper、访问错误路径或失败。当前正常本机通过；无远程命令注入、提权证据，不夸大为现有 P0。
- 建议：明确可信宿主环境假设；在正式集成前用独立可信系统目录来源/实际文件身份确定固定 helper（不可循环依赖未验证 helper），必要时限制继承环境并使用已知可信系统组件，保留 NoProfile、非交互、固定参数、JSON 和失败关闭；验证 Add-Type 受限环境和临时资源行为。用户级完全控制宿主进程本身的威胁与不可信配置输入区分。
- 阻断 CH03：否（现有受控开发环境与权限边界，正式集成需处理）；发布门禁：是。

## 11. 许可证及公开发布门禁

- package.json 仍 private=true、UNLICENSED。项目正式 MIT 权利人未确认，不代签；禁止公开发布当前工程包。
- 锁文件整体 SHA256 与 CH01 §12 一致，版本与 32 个 integrity 保持；registry.npmmirror.com 的跨环境可重复安装风险属于 CH01-R05 已批准延期，不重复作为本章阻断。初审 npm audit=0 为历史证据，本轮未重新审计。
- docs/third-party 三份归档实际指纹：
  - saxes-6.0.0-LICENSE.txt：0FAC2374380621B22E6B50451057721A9C52935B02D16D106A9F04897F061D0E，ISC 及 sax 历史归属、历史 MIT notice；文本内容与上游 v6.0.0 tagged LICENSE 相符（未独立下载上游字节做哈希比较）。
  - xmlchars-2.2.0-LICENSE.txt：45D196313C2647D313CC65CA9B093D2D6974B64D35EE7346F2C60C9D518DFF2C，与已安装 LICENSE 字节一致，MIT。
  - esbuild-0.25.12-LICENSE.md：B40EC5BAEC7BB34FA5B1C09521FA3CD52D5FAD7ADAFED74932A2010D3612A681，与已安装 LICENSE.md 字节一致，MIT；平台二进制包的适用归属/完整通知在分发该组件前复核。
- THIRD_PARTY_NOTICES.md 准确区分独立 CH02 bundle 与 CH01 smoke dist；实际发现模块及 saxes/xmlchars 未打入当前 dist。后续将它们加入正式产物时必须复制完整适用许可原文、维护 bundle 输入/产物白名单、记录依赖及新审计。不能仅靠 SPDX 名称或临时 bundle 的 legal comments 声称合规。
- 无 Git 元数据、源码符合本项目结构及独立设计，未发现明显旧 Fork 引用、真实 fixtures 或原插件资产引入迹象；按用户限制不访问旧 Fork、不做相似性比对，不能证明严格洁净室开发或绝对原创性。临时 Logo 与 CH01 指纹一致。
- 发布仍需：正式项目授权、第三方归属及实际分发许可、最终品牌与市场规范、全部安全高风险问题解决、异常隔离及真实宿主/持久化/离线包验收、性能及可重复安装证据。当前工程通过正常命令并不能解除这些门禁。

## 12. 未执行事项和验收限制

| 事项 | 状态/影响 |
|---|---|
| H01–H05 合成 XML（尤其缺 open、DTD/实体、非法 UTF8、限额） | NOT RUN；正常扫描与源码推导不能代替 |
| W01–W03 异常路径、映射盘、SUBST、重解析点、特殊卷、文件变化和取消实验 | NOT RUN；没有创建链接、映射盘或恶意文件；R01/R02 为静态证据 |
| D01–D04 空注册、两代 Toolbox、HKLM verified、手工确认、错误产品/launcher、部分失败与慢源 | NOT RUN；本机只有正常 HKCU 三产品 |
| 其他七种 IDE、旧发行形式、Android Studio 及 Windows 特殊环境 | NOT RUN，不声明实测兼容 |
| npm ci、重新 audit、依赖升级 | NOT RUN；锁文件指纹一致、使用已有依赖 |
| 完整宿主加载/双入口/Node20 runtime/跨重启持久化/离线包 | NOT RUN，CH01 已接受延期 |
| CH03 应用快照、启动、设置存储与聚合 | 未实施；不是本章缺项本身 |
| 标准化性能测试/分阶段 profiling | NOT RUN；本轮有一次正常扫描时间证据 |
| 旧 Fork、独立创作历史比对 | NOT RUN，禁止访问；不宣称洁净室 |

所有安全风险和未执行验收不得被合并为一个虚构的测试 FAIL/PASS。工程 FAIL 来自 §10 可明确定位的 P1，不是因为未获许可执行负向测试。R01/R02/R03/R04 修复后的负向验证需用户授权安排。

## 13. 建议修复清单及设计影响

优先在 CH02 修订并独立复核：
1. R01：先建立可验证、可安全拒绝的本地 I/O 对象身份边界，明确竞态限制；不能仅延后到 launch。
2. R02：安装登记/确认及系统根的授权匹配与词法去重分离，复用 R01 的可靠身份策略；特殊大小写语义 fail closed。
3. R03：去掉全源 check 完成后的统一 read 屏障，健康来源独立完成；不取消安全检查。
4. R04：定义发现空/失败/部分/取消的清晰返回契约，供 CH03 使用。
5. 建议同步处理 R05/R06；R07/R08/R09 列入后续集成与发布验收，尤其跨代共享 I/O、总内存预算、helper 系统信任及性能测量。无需为本章提前实现正式 UI、设置或启动。
6. 修订后重新运行 lint/typecheck/build/check:dist、CH02 独立构建和脱敏正常扫描；需新增或运行合成负向/业务测试时由用户另行授权。不得以删除保护、降低错误可见性或改写设计要求使检查通过。

设计判断：**不需要推翻 v0.2 模块化架构或改变 CH02/CH03 职责划分。** 原 v0.2 已明确本地路径、可信安装、渐进结果及失效快照要求；R01–R04 首先是落实要求的实现/接口修订。建议在修订时记录对象身份/TOCTOU 的实现保证、部分发现状态和全轮预算/跨代共享限额等细节。如需放宽“不访问被拒绝的路径”、改变兼容范围或限额，属于设计裁决，必须先经用户批准，Review 不自行修改设计。

## 14. 最终审查结论

| 决策项 | 最新结论 |
|---|---|
| CH02 工程复核 | **FAIL** |
| 独立工程命令 | PASS（4 项全部退出 0；独立 CH02 打包运行退出 0） |
| 本机正常路径只读验证 | **PASS**（仅 IDEA/PyCharm/CLion，6/6 来源、82 条、3 个 HKCU needsConfirmation、0 verified） |
| 异常及安全隔离测试 | **NOT RUN** |
| uTools 宿主实测 | **NOT RUN** |
| 问题数量 | P0=0，P1=4，P2=5，P3=0；CH01-R05 延期另计 |
| 阻断 CH03 | **有：CH02-R01/R02/R03/R04** |
| 是否需要改变已批准设计 | 不需重构或降低 v0.2 要求；需明确实现契约/边界与后续预算，设计变化须用户批准 |
| 公开发布门禁 | 尚未解除 |
| 是否建议用户批准进入 CH03 | **暂不建议**。修复 P1 并独立复核通过后，由用户批准 |

本轮只进行独立 Review、允许的工程自检、受控临时模块构建及一次本机正常只读扫描；仅新增/更新本 CH02-review.md，临时 bundle 已删除。不修复、不新增测试、不重装依赖、不修改锁文件/源码/配置/设计/实施报告，不执行 Git 写操作、不访问旧 Fork、不修改注册表或 IDE 文件、不安装插件、不启动 IDE、不实施 CH03。写入并回读确认后停止。


---

## 15. 2026-12-11 — 第一轮修订独立复核（最新结论）

**CH02 工程复核：PASS；本机正常路径只读验证：PASS；异常及安全隔离测试：NOT RUN；uTools 宿主：NOT RUN。当前未发现阻断 CH03 隔离实施的未解决 P0/P1。** 原 §§1–14 初次 FAIL、原问题分级及证据保持不变；本节为最新工程裁决。PASS 是对当前只读工程、安全机制及发现契约的静态复核和正常运行证据的综合判断，不是恶意路径/竞态/持久确认/启动安全验收通过。

### 15.1 范围与独立证据

实际连接 Remote Desktop Commander 设备 lbq，读取 CH02-result.md 最新 §10（总 212 行）、原 CH02-review.md（315 行）、AGENTS、DECISIONS、CH02 计划、ARCHITECTURE、PRODUCT、SECURITY-LICENSE、修订后的 platform README。完整重新读取 native-path.ts（211 行）、windows-query.ts（90 行）、local-access.ts（174 行）、discovery-ports.ts（77 行）、ports.ts（34 行）、models.ts（80 行）、provider discovery.ts（266 行）、history.ts（119 行）、host discovery.ts（45 行）及 CH01 preload/contracts/UI。结合本会话原审查对未改变产品映射、锁文件及构建规则的完整检查记录，重新运行实际工程命令并比较产物指纹。使用 Superpowers requesting-code-review、verification-before-completion；未另行派发子 Agent，独立 reviewer 为本会话。

公共规范独立核对：
- [NtCreateFile 用户态接口](https://learn.microsoft.com/windows/win32/api/winternl/nf-winternl-ntcreatefile)、[NtCreateFile 参数](https://learn.microsoft.com/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntcreatefile)：RootDirectory 相对打开、FILE_OPEN、SYNCHRONIZE、同步 I/O 及 FILE_OPEN_REPARSE_POINT 的语义。
- [OBJECT_ATTRIBUTES](https://learn.microsoft.com/en-us/windows/win32/api/ntdef/ns-ntdef-_object_attributes)：OBJ_DONT_REPARSE 禁止解析名称时跟随重解析点。注意用户态 NtCreateFile 文档对 Attributes 的表述较窄，不据一般结构文档断言所有 OS/文件系统均实测支持该组合。
- [CreateFile](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilea)：共享模式及属性访问不受普通共享模式限制的边界。
- [FILE_INFO_BY_HANDLE_CLASS](https://learn.microsoft.com/en-us/windows/win32/api/minwinbase/ne-minwinbase-file_info_by_handle_class)、[FILE_ID_BOTH_DIR_INFO](https://learn.microsoft.com/en-us/windows/win32/api/winbase/ns-winbase-file_id_both_dir_info)、[FILE_ID_INFO](https://learn.microsoft.com/en-us/windows/win32/api/winbase/ns-winbase-file_id_info)：句柄属性、目录枚举及 volume serial/file ID 结构。
- [BY_HANDLE_FILE_INFORMATION](https://learn.microsoft.com/en-us/windows/desktop/api/fileapi/ns-fileapi-by_handle_file_information)、[FILE_INTERNAL_INFORMATION](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/ns-ntifs-_file_internal_information)：文件 ID 不保证跨时间永久唯一。
- [MS-FSA FSCTL_SET_REPARSE_POINT](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-fsa/4aeefef8-92c3-4abc-af7a-a610caf8a165)：重解析属性操作可能使用 FILE_WRITE_ATTRIBUTES。不能把仅 ShareRead 解释为冻结一切属性或整个文件系统命名空间。

### 15.2 原问题处置汇总

| 原编号 | 原级别 | 最新独立结论 | 阻断 CH03 |
|---|---|---|---|
| R01 | P1 | RESOLVED（原检查/重开分离消除；安全隔离实测待做） | 否 |
| R02 | P1 | RESOLVED（当前发现授权判定；持久及启动时信任另行门禁） | 否 |
| R03 | P1 | RESOLVED（全候选预检屏障已删除） | 否 |
| R04 | P1 | RESOLVED（显式发现状态） | 否 |
| R05 | P2 | PARTIALLY RESOLVED / DEFERRED（进程树、无法结束等剩余） | 否 |
| R06 | P2 | RESOLVED（独立 seen 集合） | 否 |
| R07 | P2 | PARTIALLY RESOLVED / DEFERRED（全轮预算仍待明确） | 否 |
| R08 | P2 | DEFERRED（性能改善，未稳定达标） | 否 |
| R09 | P2 | PARTIALLY RESOLVED / DEFERRED（可信宿主环境仍为前提） | 否 |

新增非阻断观察 R10（P2）：身份去重后的候选 ID 稳定性，见 §15.5。当前未关闭 P0/P1/P2/P3=0/0/5/0，含 R05/R07/R08/R09/R10；CH01-R05 历史延期另计。原四项 P1 和一项 P2 关闭指工程层面的原缺陷已处理，不意味着对应负向测试 PASS。

### 15.3 R01 — 原生路径、访问权限和句柄生命周期

结论：原 R01 已得到实质性修复；不是仅缩短 GetAttributes 与重新打开字符串路径之间的时间窗口。具体依据如下。

1. native-path.ts:15–42 定义 P/Invoke 与 native flags，UNICODE_STRING 使用字节长度、OBJECT_ATTRIBUTES 及 IO_STATUS_BLOCK 使用指针宽度布局；无创建/覆盖操作、无 WRITE_DATA、DELETE、WRITE_DAC 或进程执行授权。实际要求 ReadAttributes、Traverse/ReadData、Sync，ShareRead，FILE_OPEN/OPEN_EXISTING；同步 NtCreateFile 带 SYNCHRONIZE。文件 check 为 ReadData 而非只查属性，这是保守的可读性与共享约束，会使某些已存在但不可读/占用对象返回 unknown，不误标 exists。
2. :51–69 GetDriveType 只允许 Fixed/Removable，QueryDosDevice 当前映射需匹配 HarddiskVolume 数字形式；直接以 GLOBALROOT 锚定 NT device root，不再把 DOS 路径交给后续文件系统 API。:112–142 根句柄核验实际 NT 名称并再次检查 DOS 映射；后续映射变更不能将这个已持有的目录句柄重新解析至网络盘。词法层和 native Segment 都拒绝多段注入、ADS、设备路径、危险字符/末尾、常见保留名。
3. :70–110 CheckHandle 在实际句柄上查 FileAttributeTagInfo（9）、FileCaseSensitiveInfo（23，目录）、FileIdInfo（18，24 字节），拒绝 reparse、错误类型、非零/未知 case flags、无效文件 ID；Keep 还检查卷序号一致。OpenRelative 的 RootDirectory 使用已持有父 handle，ObjectName 为单段 UnicodeString，OBJ_CASE_INSENSITIVE|OBJ_DONT_REPARSE、FILE_OPEN_REPARSE_POINT|FILE_SYNCHRONOUS_IO_NONALERT；任何非成功 NTSTATUS 拒绝，不回退。重解析对象若被打开也是以 no-follow 打开并被属性拒绝，而不是按它指向的目标继续访问。
4. :112–162 所有祖先及最终对象句柄由 SafeFileHandle 持有，异常时 Dispose；安装 Child 以仍存活的安装根为起点，保存自身打开的子链、沿用根身份，不错误拥有或关闭父根。windows-query.ts:56–83 finally 顺序关闭 exe、meta、root。GC.KeepAlive 及非拥有 FileStream 包装器避免正常读后检查前关闭原句柄；Marshal 分配在 finally 释放。当前无跨线程共享该 C# 对象的调用方式。
5. :163–183 Read 使用已检查 final 句柄；8 MiB 硬上限、limit+1 缓冲、同一句柄的 FileBasicInfo/FileStandardInfo 前后长度及写入/变更时间比较；不重新打开目标字符串。:184–204 List 使用同一 final 句柄的 FileIdBothDirectoryRestartInfo/Info（11/10），字段偏移符合结构布局（attrs 56、length 60、name 104），校验长度、偏移、8 字节对齐、最多 5000 实际目录项和 200 返回名，跳过 reparse 目录并标 truncated。:205–210 反向 Dispose 已持有句柄。windows-query.ts:60–78 check/list/read/inspect 均使用同一套 native Open，没有旧 Directory.EnumerateDirectories、GetAttributes 后 File.Open 或普通路径 I/O fallback。
6. local-access.ts:101–155 对响应身份/卷/祖先类型及大小再次校验，非法响应和 native 失败走明确失败；PATH_MISSING 才可表示 missing，权限、共享冲突、未知设备、重解析、类型错和其他异常是 unknown 或失败。读取变化只重试一次，每次重新取得完整安全句柄链。

安全判断及剩余边界：
- 原先可按字符串重解析祖先/盘符的漏洞路径已经删除，目录和文件访问绑定实际打开的对象。即使外部名称被并发替换，已打开的 read/list 不应自动改读新名称对应的另一个对象；不依赖“检查过的字符串永远不变”的前提。因此在当前用户权限、可信系统组件、支持上述 API 的普通本地卷、只读发现范围内关闭原 P1。
- ShareRead 只排除冲突的数据写/删除类访问，不能保证属性、扩展属性、目录内容、所有 POSIX 命名操作或卷状态不变；FILE_WRITE_ATTRIBUTES 操作和特殊文件系统语义需要特别验证。安全机制的核心是句柄相对打开、no-follow、实际句柄属性/身份以及同句柄 I/O，而非独占冻结。已持有句柄不是永久路径或启动授权；对目录枚举返回的候选，后续访问重新安全准入。
- OBJ_DONT_REPARSE 及 NtCreateFile 用户态组合、CaseSensitiveInfo、NT device root、FILE_ID_BOTH_DIR_INFO 的跨版本兼容性尚未验证。API 不支持/属性无法确定时拒绝，不宣称兼容所有 Win10/11 或文件系统。建议在获准的 W02/W03 中重点覆盖并发替换、属性变化、盘符重映射、目录联接、符号链接、大小写敏感目录、特殊/不支持卷、共享冲突和取消。
- 本轮未创建映射盘、链接或恶意文件，未证明对内核、管理员、恶意文件系统驱动或已被控制的宿主进程的防御。没有看到当前只读源码重新引入原字符串 check/open 的 P1 路径。发布前必须有对应隔离证据；若不能满足 v0.2 的拒绝规则，应请求用户批准明确的支持范围/威胁模型，不能悄然放宽。

### 15.4 R02 — 安装候选与确认身份

结论：原词法大小写等价直接传递授权的 P1 已修订，当前发现阶段的信任判定可以作为 CH03 的输入，不是可直接启动的许可证。

- provider discovery.ts:9–17、99–122 使用 product+精确规范根字符串建立安装候选，HKLM 标记仅并入该精确候选，不再使用 sourceKey 的全小写键授权。各个不同拼写候选独立 inspect、独立判定；:194–208 只对有效 root/launcher FileIdInfo 组合去重，并选择自身具授权证据的候选，非简单 OR 不同候选的信任标志。invalid 候选独立保留。Windows 逐级目录拒绝大小写敏感或不可判定。
- windows-query.ts:74–78 从同一仍 held 的根分别打开固定 product-info.json 和受 allowlist 限制的 bin/<product>64.exe，二者均持有至响应，先读取元数据、返回 rootIdentity、launcherIdentity、ancestors、volumeDevice；没有执行 launcher 或信任 JSON 中任意可执行路径。provider :239–252 检查 JSON/productCode 与候选产品一致，版本 unknown 合法降级，不以元数据单独授予 verified。
- :153–173 对系统 known Program Files 根通过共享 check 取得实际身份；:258–259 自动 verified 同时要求候选自身 systemRegistered、带目录分隔符的词法包含、相同 NT device、候选实际祖先中包含 checked system root ID。不再只按目录前缀授予可信。系统根检查和候选 inspect 是不同操作，故根身份是本轮证据而非长期持有的系统根授权；对 Program Files 信任依赖已批准的系统 known folder/HKLM 及正常系统权限模型。
- :213–232 手工预览没有 manual 确认对象且 systemRegistered=false，不会 verified；:253–265 手工确认必须为同产品/根候选、精确规范 launcher 路径和 root/launcher 双身份相等。路径错 invalid，缺失/变化身份 needsConfirmation，并给 INSTALL_RECONFIRM_REQUIRED；当前精确候选的过期手工确认不会默默继承同候选 HKLM 标记。另一候选若确有独立有效系统授权，身份去重可选择它，不是将错误确认变有效。
- models.ts:10–22、52–59 新增可选身份字段；普通对象身份从同一检查返回，缺身份不能手工 verified。本机三项均取得双身份并正确 needsConfirmation，未实际验证 HKLM 和手工 confirmed 分支。

必须保留的 CH03/CH04 边界：FILE_ID_INFO 的卷序号及文件 ID 表示文件系统对象身份，不是内容哈希、签名或永久身份；文件 ID 可能随时间复用，卷克隆、重新挂载以及同一对象内容被改写不由这组字段证明。不得把长期保存的 ID 或过去 verified 布尔值直接当作启动授权。CH03 应重新取得同产品安装根、当前系统登记/系统根或明确用户确认、launcher 身份、项目可用性和当前代次；对身份无法确认、路径改变或过期选择拒绝启动/要求重新确认；设置保存时由可信应用层绑定实际预览与用户确认，不接受 UI 自报 verified/身份即授权。启动从检查到真正创建进程的竞态仍是 CH03 的独立安全门禁，不能声称已由只读 helper 解决。如需持久内容信任（例如抵抗已确认用户可写安装内的原地替换），应明确威胁模型与相应证据，而非把 FileIdInfo 当签名。当前 v0.2 按系统登记或用户明确确认授权，本章无需引入未批准的签名白名单或提前实现 launcher。

### 15.5 R03/R04 发现时序与状态、R05/R06 复核及新观察

R03 RESOLVED：
- discovery.ts:29–95 仅枚举、规范化和去重候选，不再等待全部候选 file check；host discovery.ts:17–30 直接 mapBounded 调 reader，read 内完成 native 安全准入。正常自动 PATH_MISSING 过滤，禁用源不读，手工缺失及其他失败源保留诊断。
- callback 在各 worker 完成时通知，不等全部 read 或安装发现结束。初始两个标准根枚举仍顺序等待，属于本轮发现启动成本，不能宣称零首源等待；原 R03 的全候选 precheck 屏障已消除。慢源与健康源隔离的负向时序尚未执行。

R04 RESOLVED：
- ports.ts:4–5 定义安装 status 与 successfulInputs/failedInputs；discovery-ports.ts:31–40 定义来源 status/complete。Result.ok 仅为调用/运输成功。discovery.ts:124–192 记录注册 view、根访问、未知根/截断，:194–211 记录候选可访问性及 complete/partial/failed/cancelled。注册表失败且所有根访问失败时不再返回状态 complete；无失败的正常缺失/空集合可 complete。可访问但产品无效的候选可计成功发现输入，安装本身仍 invalid，状态不是授权。
- host discovery.ts:24–43 将枚举与实际读取合并。所有实际来源失败且无健康结果为 failed；部分失败、回调异常、枚举不完整为 partial；全部正常或确认无启用来源才 complete；取消时有 cancelled 标志并等待已启动分支收尾。两个子结果在不同时间点完成，整体 signal 在之后取消时子状态可能已完成，消费方应优先整体 cancelled/当前 generation，不仅看任一子状态。
- partial 不保证存在成功读结果（例如一根确认空、一根失败）；只有 complete 的空结果可解释为健康空扫描。安装计数是不同输入类型的工作统计，不是安装数量或已知来源数量；truncated/incomplete 可能没有 failedInputs>0，却仍为 partial。CH03 必须结合 status、健康 outcomes、诊断和取消/代次，不能仅用 ok、空数组或 failedInputs=0 决定快照是否有效。这些状态契约已足以区分原问题，异常实测 NOT RUN。

R05 PARTIALLY RESOLVED / DEFERRED：
- discovery-ports.ts:56–77 Promise.allSettled 等待 worker settle；异常仍可停止对应 worker，组合入口 reader/安装各自归一失败；host :13–44 回调同步异常隔离并计诊断，等待两个分支。local-access.ts:30–54 排队 abort 立即撤队，host :9–11 模块级 IO 共享四槽，正常直接子进程直到 close 释放；registry 响应 null 成员检查补齐。跨代不再默认每轮新建四槽。
- local-access.ts:70–98 kill 失败记录 IO_TERMINATION_UNCONFIRMED，但只能在 close 后真正完成请求；若进程永久未 close，会无限占槽，90 秒外部 AbortSignal 也不是硬性完成保证。Add-Type 编译器子进程树未由 Job Object 等机制统一管理。保留 R05 P2，不误记为全解决；正式集成前需要可审查的终止/排空、退化诊断和恢复策略，不可通过提前释放真实在途槽位规避。
- 回调 contract 为同步 void，后续不得未经约束传入可能 reject 的 async callback；CH03 单飞/代次失效仍须实现。正常扫描未验证这些失败情形。

R06 RESOLVED：history.ts:7、28–31、72–81 使用独立 seen Set，在读取 value 前记录已识别字段；首个无 value、后续重复、两个缺值都能标 invalid；单条 malformed 优先于 hidden，不改变合法缺失时间降级或 activation 独立保留。无新增合成测试，H02/H03 仍 NOT RUN。

新增 CH02-R10 — P2：身份去重后的公开安装 ID 稳定性待定义。
- 文件：provider discovery.ts:15–17、194–208、232–235；domain/models.ts:20–30、SettingsV1。
- 依据：ARCHITECTURE §3/§5、ADR-06；保存的 preferredInstallationId/preferencesByProduct 应能稳定指向有效安装。
- 静态证据：installation.id 仍由 product+精确规范路径构成；身份去重在同对象的多个拼写/别名候选中按信任及来源 rank、id 词法顺序选代表。当同一实际安装因注册项/目录来源变化仅剩另一拼写时，即使双文件身份相同，返回 id 也可能变化。没有出现错误启动；当前无正式设置存储，正常扫描没有验证该场景。
- 影响：未来持久默认安装/来源配对可能找不到原 id，发生不必要的重新选择。不得为稳定 ID 又把不可信大小写词法键用于授权。
- 建议：CH03 定义稳定的本地候选标识与别名/旧 id 映射规则（区分身份证据、展示路径和偏好 ID），失效绑定显式降级，严禁静默把偏好转给不同产品或未授权对象。可在聚合/设置实现前明确契约，不需提前实现 CH03。
- 阻断 CH03：否；发布门禁：涉及配对/默认项兼容性，须验收。

### 15.6 延期项及工程边界判断

- R07：native-path.ts:184–204 新增每次枚举实际目录项 5000 预算，非目录也计数；reparse/拒绝名和截断显式传播。200 候选仍各类独立，8 MiB/10,000 条单源以及并发 4 不代表整轮内存安全，mapBounded 仍持有所有完成结果，registry GetSubKeyNames 仍先分配数组。全轮字节/记录预算及流式释放在 CH03 正式集成时明确并经用户批准，不能无诊断截断。现有单源/在途防护有效，允许隔离进入 CH03，不能延期到公开发布以后。
- R08：本轮性能有改善，初次来源仍 2087ms；CH05 需按 A13 重新标准化测量，不因本次接近 2s 宣称稳定达标。可以延期，优化不能降低安全。
- R09：local-access.ts:59–67 通过大小写不敏感过滤覆盖 IDEHUB_NATIVE_SOURCE，仅固定工程常量，XML/路径/设置不拼接脚本；shell:false、固定 EncodedCommand、JSON stdin、NoProfile、NonInteractive 保留。SystemRoot、PowerShell/编译器身份与继承环境未独立证明，可信宿主环境是当前范围假设。正式集成及发布前需确定可信系统组件与进程树/临时文件控制；不将已污染宿主环境混同不可信 XML 输入。无现有任意脚本 UI 接口或提权请求。
- 新增 native helper 在 platform/windows 层，provider 仍只依赖 ports、domain、saxes；host 组合注入共享 IO，domain 保存不透明身份字符串，不直接依赖 Windows API。未提前实现 CH03 聚合、设置、launcher 或 CH04 UI。没有新第三方依赖。
- CH01 回归：原 preload 仍只有 info()，UI textContent 与 CSP 入口未变；dist 全七文件 SHA256 与原 CH02-review §9 一致（包括通知 BF949F3FE3F0B1E433783B80990B24EC6C007F160F11251C0B16D33B75AA438B），其中六项与 CH01 §12 一致。普通 build 仍仅 CH01 smoke，实际 CH02 独立 bundle 另行验证。锁文件同 CH01 指纹；未重新 audit/clean install，许可、项目权利人、最终发行门禁仍保留。无 Git 元数据，不证明来源历史或严格洁净室。

### 15.7 本轮独立验证结果

环境 Node v24.12.0/npm 11.6.2，原项目目录，既有依赖。

| 命令或核对 | 本轮证据 |
|---|---|
| npm run lint | exit 0；13 TS 文件 |
| npm run typecheck | exit 0；tsc --noEmit |
| npm run build | exit 0；CH01 两入口单源、无 runtime imports、暂存校验通过 |
| npm run check:dist | exit 0；七文件、资源、manifest、CSP、PNG、JS 语法及有限 smoke 字符串 |
| npm ls --all --depth=0 | exit 0；@types/node 20.19.43、esbuild 0.25.12、saxes 6.0.0、typescript 5.9.3 |
| Get-FileHash package-lock.json | C16911CF641EC27728B8AF126C95BF5D58E1936664D4DFBF3F742F9BA65A418C，与前次完全一致 |
| dist SHA256 | 七项与 §9 完全一致 |
| CH02 独立 esbuild 构建+实际正常扫描 | exit 0；12 inputs；仅 node:child_process、node:path 为外部 imports |
| 临时目录与 Git 元数据 | REVIEW_STAGE_REMOVED；stage count=0；.git=False |

独立临时 esbuild 以 src/host/utools/discovery.ts 为入口，node20/CJS/bundle=true/metafile=true；本轮输入新增 native-path.ts，其余与初审 11 输入相同。当前 Node24 执行空手工设置、无禁用源的 scanJetBrains，90s 外部取消信号，仅输出 productId、数量、状态、结构化版本、诊断 code/count、是否取得身份的布尔值（不输出真实文件 ID、路径、名称、原始 XML）。finally 删除本轮临时 bundle 及空目录；整个命令进程 exit 0，运行 5.56s。

| 产品 | 来源 | 原始历史条数 | 安装 |
|---|---:|---:|---|
| CLion | 1 | 2 | 2025.3.2 stable / HKCU / needsConfirmation / 双身份已取得 |
| IDEA | 3 | 56（16+19+21） | 2026.3.0 stable / HKCU / needsConfirmation / 双身份已取得 |
| PyCharm | 2 | 24（8+16） | 2026.1.2 stable / HKCU / needsConfirmation / 双身份已取得 |
| 总计 | 6 | 82 | 3 个候选，0 verified |

sourceStatus=complete、sourceComplete=true、6/6 成功，sourceDiagnostics=[]；另有一个 HISTORY_HIDDEN=1；installationStatus=complete，successfulInputs=13、failedInputs=0、installationDiagnostics=[]，cancelled=false。回调顺序及耗时：CLion 2/2087ms；IDEA 16/2092ms、19/2098ms、21/2180ms；PyCharm 8/2601ms、16/2603ms。完整扫描 5084ms。与初审 2922/3514/5516ms 比，首源/全历史/全扫描为 2087/2603/5084ms；首源改善约 28.6%。本机正常路径验证 PASS，不能外推为其他七产品、异常安全场景或 uTools 宿主通过。

### 15.8 最终独立裁决与下一章门禁

| 决策项 | 最新状态 |
|---|---|
| CH02 工程复核 | **PASS** |
| R01–R04 | 原 P1 均关闭（静态机制及正常工程复核范围） |
| R06 | 已关闭 |
| 其余问题 | R05/R07/R08/R09 延期或部分修复；新增 R10 P2 |
| 未关闭 P0/P1/P2/P3 | 0 / 0 / 5 / 0 |
| 本机正常只读验证 | PASS（仅三产品正常环境） |
| H/W/D 异常、安全隔离及业务测试 | **NOT RUN** |
| uTools 宿主、正式持久化及真实启动 | **NOT RUN** |
| CH01 回归 | PASS（工程与 smoke 产物） |
| 是否仍阻断 CH03 | **无**，允许用户批准后开展隔离实施 |
| 是否调整 v0.2 | 无需推翻或放宽；身份与状态新增契约、后续资源/启动安全边界须明确 |
| 公开发布 | 仍阻断 |

建议主开发会话读取本节。进入 CH03 前明确：安装/来源 partial 与健康空/失败/取消消费语义，偏好 ID 稳定策略，跨代共享 I/O，旧快照失效；正式集成前解决 R05/R07/R09 剩余边界。CH03 启动授权必须重新验证实际安装与项目、同产品候选、可信登记/用户确认、身份及当前有效 generation，不允许使用旧 verified 布尔值直接 spawn；检查至执行的竞态必须独立评审。安全隔离测试（尤其 R01/R02）及真实宿主/持久化、发布前许可与 clean install、性能仍是验收待办，需用户授权执行。本轮不要求提前实现 CH03，也不把缺失测试标记 PASS。

本轮仅独立复核，正常自检允许重新生成 dist；除此以外仅追加本报告 §15，原 §§1–14 保留。不修改源码、配置、设计、实施报告或锁文件，不新增测试、不执行未授权负向测试、不重装/升级、不执行 Git 写操作、不安装插件、不启动 IDE、不执行宿主实测、不进入 CH03。已清理受控临时 bundle；报告追加后回读确认即停止。

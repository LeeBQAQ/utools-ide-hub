# IDE Hub v0.1 设计审查

审查日期 2026-12-10

本次审查覆盖产品需求、技术架构、ADR、安全与许可、CH01–CH05 计划及 V1 验收清单。建议在批准 CH01 前明确宿主实测和测试安排，并在对应章节开工前补齐下列高优先级设计。宿主兼容性与各 IDE 的实际行为仍待按章验证。 [设计基线](../../README.md) [路线图](../ROADMAP.md) [验收清单](CHECKLIST.md)

## 高优先级

### DR-01 CH01 宿主兼容性缺少明确的通过条件

CH01 要确定最低宿主版本与编译目标，又允许实际加载记为未执行。CH02 以前章复核通过为前置，现有计划未定义宿主实测缺席时能否通过复核。官方文档给出了 HTML 入口、CommonJS preload 和本地数据目录 API，实际安装的 8.0.2 仍需要留下运行证据。 [CH01 任务 2、7 和验收](../plans/CH01.md) [CH02 前置条件](../plans/CH02.md) [ADR-09](../DECISIONS.md) [uTools 插件配置](https://www.u-tools.cn/docs/development/plugin-json.html#main) [uTools preload](https://www.u-tools.cn/docs/development/preload.html#模块规范) [uTools 本地存储](https://www.u-tools.cn/docs/development/storage.html#应用数据)

建议明确 CH01 的工程验收与宿主兼容验收各自的通过条件。获准后用最小插件记录 Windows、uTools、内嵌 Node/Electron 版本，验证主界面能加载、preload 能调用、插件本地数据能跨重启读回。宿主检查待执行时，支持范围标为待验证，单台机器的实测结论限定到实际版本。

### DR-02 仅排除 UNC 无法保证扫描和启动只访问本机

映射网络盘可以用普通盘符表示。若仅按路径文本识别 UNC，项目状态探测或启动前检查仍可能访问网络。现有跳过目录联接和符号链接的规则写在安装扫描下，历史路径和手工配置的访问条件也需要明确。 [产品 §4、场景 E](../PRODUCT.md) [架构 §5–§8](../ARCHITECTURE.md) [安全控制](../SECURITY-LICENSE.md) [Microsoft 网络盘示例](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getvolumepathnamew)

建议在 CH02 定义共享的 Windows 本地路径准入规则，在探测目标前识别映射盘和不支持的路径类型，并把链接处理纳入同一规则。CH03 启动检查沿用该规则。验收区分已确认不存在的本地目录与网络或无法判明的路径，后者显示 `unknown` 及原因，禁止自动访问和启动。

### DR-03 自动发现缺少启动器可信性的判定依据

安装根、`.exe` 存在及 `product-info.json` 的产品字段是发现线索。对注册表或用户可写目录中的候选，设计尚未规定哪项证据可以把候选标为可信并纳入默认启动选择。同一份元数据复查通过仍可能选错程序。 [架构 §3、§5、§8](../ARCHITECTURE.md) [ADR-08](../DECISIONS.md) [安全控制中的启动器伪造](../SECURITY-LICENSE.md) [JetBrains 安装发现指南](https://support.jetbrains.com/hc/en-us/articles/40160422065810-How-to-detect-JetBrains-IDE-installations-programmatically-on-Windows-Linux-and-macOS)

建议在 CH02 为受支持产品确定允许的启动器位置及可核对的安装来源。仅凭自报元数据发现的候选留待用户显式确认。CH03 启动时重新核对可信条件，并验证所选安装属于该项目的可用候选。A10 应能判定误配或伪造元数据的候选无法自动启动。

### DR-04 多版本历史合并后缺少默认安装选择规则

同一项目可以同时来自 IDEA 2025.3 和 2026.1，两个来源还可能配置不同的首选安装。当前规则要求优先手工配置、其次同版，但未规定来源级配对和产品级默认之间的顺序，也未说明聚合后取哪个来源的版本，以及 `2026.1` 是否匹配 `2026.1.2`。用户按 Enter 可能打开与预期不同的 IDE。 [产品 F05、F07、场景 A](../PRODUCT.md) [架构 §3、§5–§6](../ARCHITECTURE.md) [CH03 任务 3](../plans/CH03.md)

建议在 CH03 前定好手动选择的优先级及冲突处理。无手动偏好时，可按最近有效活动来源的版本线优先匹配稳定安装，再回退到同产品最新稳定版。验收应覆盖同项目双来源、补丁版本和手动配对冲突，交换来源扫描顺序后仍得到同一结果。

### DR-05 增量刷新与启动资格缺少统一的快照约定

F01 要求慢来源仍在扫描时可查看健康来源。架构定义了刷新返回值和搜索接口，但未定义查询何时能读到逐源进度和结果。设置保存后的旧快照失效时点也未明确。禁用某项目的唯一来源后立即按 Enter，旧 ID 和仍存在的路径可能通过现有条件。 [产品 F01、F08、§3](../PRODUCT.md) [架构 §4、§7–§8](../ARCHITECTURE.md) [CH03 任务 4](../plans/CH03.md) [验收 A09](CHECKLIST.md)

建议在 CH03 定义供 CH04 消费的快照状态，明确健康来源完成后何时可搜索，以及哪些记录可启动。禁用来源应立即影响启动资格，旧快照可用于显示。验收验证健康来源先出结果、禁用后重扫期间启动被拒绝、迟到的旧刷新无法恢复已禁用的记录。

## 中优先级

### DR-06 Toolbox 发现漏列 2.0 的默认安装位置

架构列出 `%LOCALAPPDATA%\JetBrains\Toolbox\apps`。JetBrains 的安装发现指南也列出此路径，但 Toolbox 2.0 的发布说明写明 Windows 默认安装到 `%LOCALAPPDATA%\Programs`，启动指南也使用该位置。缺少可用注册项时，仅扫描草案列举的目录可能漏掉安装。 [架构 §5](../ARCHITECTURE.md) [JetBrains 安装发现指南](https://support.jetbrains.com/hc/en-us/articles/40160422065810-How-to-detect-JetBrains-IDE-installations-programmatically-on-Windows-Linux-and-macOS) [Toolbox App 2.0 发布说明](https://blog.jetbrains.com/toolbox-app/2023/08/toolbox-app-2-0-overhauls-installations-and-updates/) [JetBrains Windows 启动指南](https://support.jetbrains.com/hc/en-us/articles/40502120460946-How-to-start-IDE-from-the-command-line#windows)

建议在 CH02 对两种目录布局做有界、按产品识别的候选发现。验收加入采用 2.0 默认目录且没有可用注册项的情形，识别结果仍按 DR-03 判定能否自动启动。

### DR-07 章节计划的测试顺序与全局工作约定冲突

本次适用的全局工作约定要求开发中不新增测试、收尾询问是否测试。项目规范要求先写失败测试，CH01 安排测试工具和全套运行，CH02、CH03 把新增隔离测试放在开发步骤中。直接按章节计划执行会遇到冲突，A02 的验收口径也需要随之明确。 [项目 AGENTS 实施规则](../../AGENTS.md) [CH01](../plans/CH01.md) [CH02](../plans/CH02.md) [CH03](../plans/CH03.md) [验收 A02](CHECKLIST.md)

建议在批准 CH01 时按全局约定调整测试顺序。若要采用项目计划里的测试先行流程，由用户明确本项目例外。章节结果据实记录实际执行的检查与待定测试。

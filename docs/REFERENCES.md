# 参考资料与证据边界（2026-12-10）

## 官方公开文档
1. uTools 8 开发文档：https://www.u-tools.cn/docs/
2. 插件架构：https://www.u-tools.cn/docs/development/plugin-architecture.html
3. plugin.json：https://www.u-tools.cn/docs/development/plugin-json.html （main、logo、features、preload；当前文档 main 必填）
4. [uTools 本地存储](https://www.u-tools.cn/docs/development/storage.html)说明 `utools.getPluginLocalDataPath()` 获取插件本地目录，目录数据不参与同步，卸载后仍保留。
5. [uTools preload](https://www.u-tools.cn/docs/development/preload.html)说明 CommonJS preload 模块规范。
6. 创建插件：https://www.u-tools.cn/docs/getting-started/create-plugin.html
7. IDE 配置目录：https://www.jetbrains.com/help/idea/directories-used-by-the-ide-to-store-settings-caches-plugins-and-logs.html
8. IDE 安装发现：https://support.jetbrains.com/hc/en-us/articles/40160422065810-How-to-detect-JetBrains-IDE-installations-programmatically-on-Windows-Linux-and-macOS （无统一发现方式；Windows 注册表/Toolbox 等）
9. CLI 启动：https://support.jetbrains.com/hc/en-us/articles/40502120460946-How-to-start-IDE-from-the-command-line
10. IntelliJ 平台公开代码入口（仅验证格式来源，不复制实现）：https://github.com/JetBrains/intellij-community
11. Node child_process：https://nodejs.org/api/child_process.html （CH01/03 按宿主版本确认）
12. [Toolbox App 2.0 发布说明](https://blog.jetbrains.com/toolbox-app/2023/08/toolbox-app-2-0-overhauls-installations-and-updates/)列出 Windows 默认安装根 `%LOCALAPPDATA%/Programs`，与条目 8 所列旧布局一并纳入候选。
13. [Windows 卷类型](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getdrivetypew)区分本机与网络盘。
14. [Windows 文件属性](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getfileattributesw)和[属性常量](https://learn.microsoft.com/en-us/windows/win32/fileio/file-attribute-constants)说明符号链接属性和 reparse 标志。
15. [Windows 系统已知目录](https://learn.microsoft.com/en-us/windows/win32/shell/knownfolderid)定义 Program Files 与 x86 目录。

## 当前机器基线（只读检查）
Windows，Node 24.12.0，npm 11.6.2，Git 2.42.0.windows.1，uTools 8.0.2。此前用户环境曾验证 IDEA 2026.1/2/3、PyCharm、CLion 配置存在且有缺失时间字段。此处只记录需求事实，不使用旧 Fork 实现，也不保存个人 XML。
## 尚未验证
待按章验证当前 uTools 的内置 Electron/Node 和 API 行为、Windows 卷类型及重解析点检查、Android Studio 配置根、各 IDE 的元数据和启动器字段、当前市场上架规则。兼容范围以实测证据为准。

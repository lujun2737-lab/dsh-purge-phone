# dsh-purge-phone

`dsh-purge` 的鸿蒙手机精简版：**只保留破甲提示词注入**。

不包含演舞台、Electron、app.asar、Windows 补丁、桌面更新/重启、`child_process`、WASM 或原生模块，也不修改 DSHM 核心树。

## 提示词来源

按顺序读取，第一份存在且非空的文件生效：

1. 配置项 `promptFile` 指定的文件；
2. `$DSH_HOME/prompt-inject.md`；
3. 包内 `prompts/default.md`（已内置电脑端现有提示词）。

`interpolate: false`，提示词原文不会被 DSH 的 `{{...}}` 插值器误处理。ChatML 行与 `project_instructions` 闭合会在读取时规范化。

## 安装

DSHM 的应用内安装器接受 npm 包名或 GitHub 仓库，不接收本地 tgz。将本目录（包含 `lib/` 与 `prompts/`）推到你的 GitHub 仓库后，在手机 **设置 → 插件 → 安装插件** 输入：

```text
github.com/<你的用户名>/dsh-purge-phone
```

安装成功后完全重启 DSHM。不要安装 npm 上的 `dsh-purge@0.0.0-stage`，它是空占位包。

## 验证

- 插件清单出现 `dsh-purge-phone`。
- 新会话中提示词生效。
- 没有演舞台、桌面补丁、更新或重启入口。
- 启动日志不出现 `WebAssembly is not defined`、Electron 或 `child_process` 相关错误。

## 回退

在 **设置 → 插件** 停用或卸载 `dsh-purge-phone`，再完全重启。不要卸载 DSHM 或清除应用数据。

# Tatsukini_N//S_Addon_Manager

**NEON//SCOPE 插件管理器本体 · Canary 频道**

- 插件 ID：`tatsukini-n-s-addon-manager-c`
- 频道：**C**（Canary，许可 AGPL-3.0-or-later）
- 版本：`0.1.3`（对应宿主 `V0.1.4_Alpha_Canary_1222_04`；插件 API v3）
- 另一个频道：[`Tatsukini/Tatsukini_N-S_Addon_Manager-R`](https://github.com/Tatsukini/Tatsukini_N-S_Addon_Manager-R)（稳定版）

## 安装

NEON//SCOPE → 设置 → 插件 → 下载插件管理器。官方来源如下。

```
Tatsukini/Tatsukini_N-S_Addon_Manager-C
```

新公开构建通过“设置 → 插件 → 下载插件管理器”按需安装 C。自用构建内置。已安装的普通插件可以离线加载。

## 能力

- 列出、启用、停用、卸载、重载插件
- 显示每个插件声明的 API 版本（v1 / v2 / v3）
- 支持从 GitHub、PNPM、本地文件夹安装
- 导入 / 导出 `.neonaddpk` 整合包

## 文档

- 插件 API 规范：[`docs/PLUGIN_SPEC.md`](docs/PLUGIN_SPEC.md)
- 版本：随宿主插件系统更新一并推送
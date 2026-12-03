# Tatsukini_N//S_Addon_Manager

> v0.1.0 起适配插件 API v3（加载器 / 钩子分层）。管理器不再随本体打包，需在设置 → 插件里手动安装。

**NEON//SCOPE 的插件管理器本体**（Canary 频道）。

- 本体名：`Tatsukini_N//S_Addon_Manager`
- 版本串：`V0.0.1 for N/S V0.1.4_1202_16 C`
- 频道：**C**（Canary，AGPL-3.0-or-later）

> 稳定版频道用另一个仓库：[`Tatsukini/Tatsukini_N-S_Addon_Manager-R`](https://github.com/Tatsukini/Tatsukini_N-S_Addon_Manager-R)。两个仓库的代码是同一份，只有清单里的频道标识与版本串不同。

---

## 这是什么

从 `V0.1.4_Alpha_Canary_1202_15` 起，NEON//SCOPE 的**程序本体不再内置插件管理器**。装好程序后打开 **设置 → 插件**，会看到「下载插件管理器」，点一下就会从本仓库拉取并安装。

装上之后，设置 → 插件 页顶部会出现「插件管理器」面板，之后所有插件的安装 / 启用 / 停用 / 卸载都在这里做。

## 为什么拆出去

- 插件管理器要频繁更新，绑在程序本体里就只能跟着整个 exe 一起发版。
- 它是唯一能"安装别的插件"的东西，单独出来之后权限边界更清楚：本体只管渲染，管理权交给这个插件。
- 仿 Fabric API 的思路：管理器通过 `context.addons` 拿到能力，别的插件要扩展也走同一套接口。

## 它用到的接口

本插件完全建立在 NEON//SCOPE 的插件 API 之上，没有任何私有通道：

| 接口 | 用途 |
| --- | --- |
| `context.registerSettingsPanel({ id, label, mount })` | 把管理界面挂进 设置 → 插件 页 |
| `context.addons.list()` | 列出已安装插件（名称 / 版本 / 启用状态 / 来源 / 模块数） |
| `context.addons.install(source, kind)` | 安装插件，`kind` 为 `github` 或 `pnpm`；走与设置页相同的权限确认流程 |
| `context.addons.enable(id)` / `disable(id)` | 启用 / 停用（先调目标的 `deactivate()` 再摘掉它注册的模块与面板） |
| `context.addons.remove(id)` | 卸载，并清除插件的本机设置与存储 |

## 安装

在 NEON//SCOPE 的 **设置 → 插件 → 从 GitHub 安装** 里填：

```
Tatsukini/Tatsukini_N-S_Addon_Manager-C
```

或者直接用设置页的「下载插件管理器」按钮（它按当前更新通道自动选 C / R）。

要求 **NEON//SCOPE apiVersion 2 及以上**，也就是 `V0.1.4_Alpha_Canary_1202_16` 起（那一版才提供 `context.addons` 与 `registerSettingsPanel`）。

## 版本串怎么读

`V0.0.1 for N/S V0.1.4_1202_16 C`

- `V0.0.1` — 管理器自身版本
- `for N/S V0.1.4_1202_16` — 这个管理器能注入 / 管理的 NEON//SCOPE 版本
- `C` — 频道，`C` = Canary，`R` = 稳定版

换频道时请连管理器一起换，不要出现"稳定版本体装 canary 管理器"这种串频道的情况。

## 开发

```
plugin.json   清单（name 用 Tatsukini_N//S_Addon_Manager，id 带频道后缀）
index.js      入口，activate(context) 里注册设置页面板
```

`index.js` 只有一件事：把 `context.addons` 包成一份列表 + 按钮的界面。没有依赖任何第三方库，也没有网络请求（拉插件是 `context.addons.install` 干的）。

## 许可

AGPL-3.0-or-later，与 NEON//SCOPE Canary 频道一致。

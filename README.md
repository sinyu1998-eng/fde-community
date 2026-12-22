# FDE 社区 · AI STEAM 社区版

按分类组织的技术内容社区，也是 `AI STEAM 逐条付费可用` 项目的社区化形态。上线地址 `https://sinyu1998-eng.github.io/fde-community/`，CPK `v1.0.14`，实验号 **EXP-22**。

## 信息架构

学登链社区分类页的**结构**（分类导航 → 内容流 → 标签 → 作者/来源），品牌、文案、图片、内容均为原创或真实资产，不主张任何关联。

- `index.html`：分类卡片、内容流、搜索、标签云、Live Metrics、详情弹层、已解锁条目视图
- `assets/app.js`：筛选 / 搜索 / 详情 / 已解锁验签（零依赖）
- `assets/style.css`：原创浅色科技蓝样式
- `content.json`：由 `build_site.py` 从真实资产生成的内容索引
- `access/pubkey.json`：AI STEAM 的 Ed25519 **公钥**（公开），用于本地验签；私钥离线保管，从未上线

## 数据来源（可重跑）

| 内容类型 | 数量 | 来源 |
|---|---|---|
| 文章备稿 | 18 | `wechat_articles/01..18_*.md`（frontmatter / 首段），状态「备稿 · 未发布」 |
| Skill / Agent 条目 | 8 | `AI_STEAM_逐条付费可用_2026-12-18/01_条目清单与证据.md`，链接均已在 `/ai-steam/` 上线 |
| 线上页面 | 15 | `inventory.py` 对 GitHub Pages 的 HTTP 200 实测 |

```bash
python3.11 inventory.py     # 扫描 /workspace + 线上只读 HTTP 核验
python3.11 build_site.py    # 生成 content.json 与 delivery/index.html
```

## 逐条付费怎么接

本社区不重复造轮子：Skill / Agent 条目链接到既有 `/ai-steam/skills/*/` 与 `/ai-steam/agents/*/` 详情页，那里用 `STEAM1.` 授权码 + Ed25519 本地验签解锁。本页「仅看已解锁条目」读取同一份 `localStorage.aisteam_access_v1`，用同一把公钥复验后列出已解锁条目——**只读、不签发、不伪造、不上传数据**。

当前 `config.js` 的 `pay` 段仍全 null：客户只能按订单索取收款信息与报价，页面不显示任何二维码或支付链接；`agent.endpoint` 为 null，不伪装能聊天的 AI。

## 边界

不编造发布时间与条目、不刷活跃、不采身份信息、不改既有项目；未实现的不写成已实现，未发布的不写成已发布。社区共治见 `GOVERNANCE.md`，机器可读索引见 `llms.txt`。

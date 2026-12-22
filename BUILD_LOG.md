# 构建日志 · FDE 社区 / AI STEAM 社区版

> 公开构建，留痕真实迭代与失败诊断；不把中间态写成已完成。

## L1 · 首次上线（commit `8703332adc` / `c4871b7ab6`）

- `inventory.py` 真实扫描 `/workspace`：**170 个本地交付目录、3943 个文件**；线上只读 HTTP 核验 **15/15 个渠道 200**；CPK config 200。
- `build_site.py` 由真实资产生成 `content.json`：**41 条内容**（18 篇推文备稿 + 8 个 AI STEAM 条目 + 15 个线上页面）、7 个分类；生成 `delivery/index.html`（170 目录行 + 15 渠道行）。
- 建 `fde-community` 与 `delivery` 两个公开仓并开启 Pages；CPK 升级 **v1.0.14**，登记 **EXP-22 / EXP-23**，浮标加两个入口；`upgrade_cpk.py` 幂等复跑无差异。
- `verify.py` 首次运行 **PASS 20 / FAIL 16**：两个新 Pages 全部不可达。诊断 `pages/builds/latest` 显示当时构建未完成 → 属**构建中间态**，不是代码错误；构建状态变为 `built` 后复跑 **PASS 41 / FAIL 0**。

## ITER-02 · 修 id 重复导致的分类竖排（commit `b7f38570d0`）

- Playwright 截图目视发现分类卡竖排单列。查计算样式：`#cats` 的 `display: block`、`grid: none`、卡宽 1134px / 容器 1148px。
- 根因：`index.html` 里 `<h2 class="sec" id="cats">` 与 `<div class="cats" id="cats">` **重复 id**，`app.js` 的 `$('#cats')` 命中的是 h2，7 张分类卡被插进标题元素内。
- 修正：h2 改为 `id="cat-sec"`，div 保留 `id="cats"`。
- 同时给 `qa_live.py` 加**布局断言**（`display: grid`、列数 ≥2、卡宽 < 容器一半），避免同类问题只靠肉眼发现；并修 QA 断言写死中文标签的问题（浮标中英文自适应，英文环境显示 `FDE community` / `Delivery index`）。

## ITER-03 · 核验结果回填

- `verify.py` 41/41；`qa_live.py` 交互 QA 全绿（分类筛选、搜索、详情弹层、备稿无外链、已解锁空态不伪造、A/B、稳定分桶、浮标双入口、交付台筛选、0 JS 错误、390px 无溢出）。
- 详细结果见交付包 `data/核验结果.md` 与 `data/qa_live.json`。

## 边界（全程）

未登录任何账号、未改既有项目、未代提交第三方 PR、未刷活跃、未编造收款码/支付链接/发布时间；`pay` 段仍全 null，`agent.endpoint` 仍 null。本地目录数不等于线上成果数，两者分账记录。

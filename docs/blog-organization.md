# 博客内容组织

博客首页 `/year-archive-CN/` 展示入口文章、主题、阅读系列和最多五条近期更新。同一系列的近期文章只保留最新一篇。搜索、主题/标签/年份筛选与每页十篇的列表位于 `/all-posts-CN/`；时间归档和发布活动位于 `/archive-CN/`。

## 主题、系列和标签

- `topics` 表示文章讨论的领域，可归入多个主题。
- `series` 表示一条有明确目的的阅读路径。一篇文章可属于一个系列，也可以独立存在。
- `series_order` 决定系列中的阅读顺序，不依赖发布日期、文件名和目录层级。
- `tags` 用于检索具体概念，保留原有标签。
- `columns` 保留旧入口与兼容性。新导航优先使用主题和系列。

例如，“数据库入门课程”和“学校数据库期末复习”可以共享 `database` 主题，但分属 `database-course` 和 `database-exam-review` 两个系列。它们不需要强行合并；在延伸阅读中解释“需要复习时看这组速查”“概念不清楚时返回课程”即可。当前文章中的金融工程课程与金融工程复习速查已经这样组织。

文件目录仍按自己方便维护的方式分组。文章分类和系列顺序由 front matter 决定；不要为了调整阅读顺序修改发布日期、permalink 或文件名。

## 新文章

在 `_posts/` 的任意子目录添加 Markdown，保留 Jekyll 日期文件名：

```yaml
---
lang: zh-CN
title: "文章标题"
date: 2026-12-25
excerpt: "具体说明文章解决什么问题，读者能获得什么。"
reading_id: unique-stable-id
topics: [computer-science]
series: computer-organization
series_order: 7
takeaways:
  - "真实的第一个重点"
  - "真实的第二个重点"
tags: [CO]
columns: [computer-organization]
---
```

`reading_id` 必须全站唯一，发布后保持稳定。独立文章省略 `series` 和 `series_order`。`takeaways` 是速览要点，最多显示三条；本次迁移取自文章实际二级标题，后续可人工改写为更明确的内容提要。`excerpt` 不应放 HTML 图形或整段正文。

语言由 `lang` 决定，英文标题不会使中文正文被视为英文。各语言入口仅展示同语言文章；没有文章时显示空状态。

## 定义主题、系列和弱关联

在 `_data/reading.json` 中维护：

- `topics`：主题 key、各语言标题和简介。
- `series`：系列 key、主题、各语言标题、简介和适读人群。
- `relations`：`from` 系列到 `to` 系列的有向关系，`reason` 解释阅读关联。每处最多显示三条，仅显示当前语言中有内容的目标。
- `featured`：首页入口文章的 `reading_id`，最多三篇。
- `home_series`：首页展示的系列 key。控制在四个左右，保持首页简洁。

新主题或系列需要添加对应静态页面，使 GitHub Pages 原生构建，不依赖自定义插件。复制 `_pages/topic-finance-CN.html` 或 `_pages/series-financial-engineering-CN.html`，修改 `permalink`、`title` 和 `topic_key` / `series_key`；英文页面同理。所有阅读页保留 `blog_home: true` 与 `author_profile: true`，确保主题选择和侧边栏一致。界面文案位于 `_data/reading_i18n.json`。

旧 `/columns/.../` 页面继续工作，导向对应系列与独立文章。文章原地址保持不变。

若只想连接两篇文章，在源文章 front matter 添加 `related_reading` 列表，每项填写目标 `id`（对应 `reading_id`）与 `reason`（用本文语言写明联系）。无需共享系列；目标文章仅在语言一致时显示，与系列延伸阅读合计最多三条。

## 正文配图

本次将 8 篇文章里的 22 幅内嵌 SVG 提取到 `assets/posts/<reading_id>/`。原有图形、动画和内部 ID 保留，作为独立图片加载，SVG 内部样式不会影响文章页面。

使用共享 include 引用配图（置于 Liquid `raw` 块之外）：

```liquid
{% include figure.html src="/assets/posts/unique-stable-id/diagram-01.svg" alt="图中表达的关系" caption="配图说明" %}
```

图片自适应宽度、延迟加载，可通过原图链接查看细节。图形使用白色画布，避免深色主题改变原有黑字与颜色含义。修改图形时编辑资源文件，正文只保留引用；外部文档导出工具需要解析此 include。

文章页的系列目录与速览使用原生 `details`，无需 JavaScript。全部文章列表在 JavaScript 开启时分页筛选；禁用时仍可阅读所有同语言链接。

修改后运行 `bundle exec ruby scripts/verify_reading.rb` 检查 ID、主题、章节顺序、关联目标、双语目录和 SVG，再运行 `bundle exec jekyll build` 完整构建。

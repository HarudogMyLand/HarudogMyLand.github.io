# 博客组织、浏览与主题

主题与系列的新组织方式、文章速览和 SVG 配图约定见 [博客内容组织](blog-organization.md)。以下目录约定与主题说明继续适用。

## 文章目录

文章统一放在 `_posts/` 内，按学科与课程建立子目录：

```text
_posts/
├── economics/
│   ├── microeconomics/
│   └── macroeconomics/
├── finance/
│   ├── fundamentals/
│   ├── financial-engineering/
│   └── corporate-finance/
├── computer-science/
│   ├── computer-organization/
│   ├── operating-systems/
│   └── systems-tools/
├── mathematics/
└── writing-lab/
```

继续使用 `YYYY-MM-DD-slug.md` 文件名，以及文章顶部的 YAML front matter。
`title` 控制显示标题，`date` 控制时间，`columns` 控制专栏，`tags` 控制标签。
正文标题从 `##` 开始即可，不参与文章发现或分类。

一篇文章只保存一份，通过 `columns` 数组加入多个专栏。物理目录只方便编辑管理，不直接决定网站上的分类。

示例文件：`_posts/economics/microeconomics/2027-01-10-consumer-theory.md`：

```yaml
---
title: "消费者理论"
date: 2027-01-10
lang: zh-CN
excerpt: "消费者选择与预算约束。"
columns:
  - microeconomics
tags:
  - Economics
  - Microeconomics
mathjax: true
---
```

Jekyll 自动递归发现文章。目录应位于 `_posts/` 里面，不要改成 `economics/_posts/`：
后者会让目录成为隐式 category，影响使用 `:categories` 的 URL。

当前全局永久链接为 `/:categories/:title/`。本次仅移动文章，保留原文件名、元数据和正文。
显式 `permalink` 继续生效。不要为了匹配文件夹而新增 `categories`，否则会改变链接。
翻译文章需要保持相同目录和基础文件名，仅用 `-CN`、`-EN` 区分。

新专栏仍在 `_data/blog_columns.yml` 定义，并创建对应的 `_pages/column-*.md` 页面。
归档大类在 `_data/archive_categories.yml` 维护，不需要手动列举文章。

## 博客浏览

首页顺序：简介、入口文章、主题、系列、近期更新。发布热力图位于归档页；完整文章列表位于 `/all-posts-CN/`。知识图谱已移除；历史图谱文章作为普通文章保留。

全部文章页与独立文章列表共用 `_includes/post-browser.html` 与 `assets/js/post-browser.js`：

- 每页 10 篇，按 Jekyll 的发布时间倒序展示。
- 搜索匹配标题、摘要、标签及中英文专栏名称；多个关键词同时匹配。
- 主题、年份和单个标签可以组合筛选；旧专栏入口展示对应系列和独立文章。
- 标签菜单支持搜索、数量提示、内部滚动、Escape 及点击外部关闭。
- 选中标签显示可移除的标签条，提供清除全部筛选与空结果提示。
- 筛选变化后返回第一页，分页后回到列表顶部。
- `q`、`column`、`year`、`tag`、`page` 写入 URL，支持刷新、分享和浏览器前进后退。
- JavaScript 关闭时完整静态列表仍可阅读，筛选控件隐藏，文章链接可正常访问。

中文文案位于 `_data/blog_i18n.yml` 的 `zh-CN.browser`，英文位于 `en.browser`。
页面用 `lang: zh-CN` 选择中文。

文章与页面使用同一套语言规则：优先读取 front matter 的 `lang`，其次识别文件名末尾大写的 `-CN`、`-EN` 等语言后缀；都未提供时按英文处理。
`zh`、`CN`、`zh-CN` 归为中文，`en`、`EN`、`en-US` 归为英文。英文标题不代表正文是英文。
现有中文正文文章均已补充 `lang: zh-CN`；新文章应显式填写 `lang: en` 或 `lang: zh-CN`。
这不是自动正文语言检测：语言归属由元数据或后缀声明，可直接修改 `lang` 纠正。

博客首页、热力图、标签数量、主题与系列、专栏页、文章阅读导航，以及归档页仅使用当前语言的文章。
中文专栏页位于 `/columns/<key>-CN/`，英文版本位于 `/columns/<key>/`，语言菜单可以互相切换。
某语言没有文章时显示空结果，不回退到其他语言；关闭 JavaScript 也遵循同样规则。

顶部导航与站点标题链接在构建时解析到当前语言的页面，文案也直接生成对应语言，无需等待语言索引加载。
页面 URL 决定当前语言；已保存的语言偏好不会在页面显示后触发强制跳转。通过语言菜单主动切换时直接进入对应译文。

## 侧边栏与布局

博客首页、归档页、文章及专栏页统一显示作者侧边栏。
桌面端使用 220px 侧栏与自适应正文两列；924px 及以下改为正文上方的紧凑资料区。
正文浮动目录继续保留，文章系列目录可折叠，展开后有滚动区域。
布局规则集中在 `_sass/layout/_blog_browser.scss`，位于品牌样式之后，避免旧布局覆盖。

## 主题

Style 菜单提供四种主题，选择保存在 `localStorage.blogTheme`：

| 显示名称 | 内部 key | 设计 |
| --- | --- | --- |
| Paper | tutorial | 保留纸张与衬线标题的默认主题 |
| Terminal | terminal | 等宽界面、方形边框、提示符、目录条目、青绿色系 |
| Pixel | pixel | 蓝紫色系、像素标题、方形按钮、块状文件夹与硬边阴影 |
| Bare | bare | 简洁文档样式，与其他主题共用筛选及分页 |

四种主题共用同一份内容与交互。明暗切换由全站按钮独立控制，切换 Style 不改变明暗偏好。
文章正文使用正常的中英文字体；终端、像素风格主要用于界面与标题，保持长文、公式和表格可读。
动画遵循系统的减少动态效果设置。

主要文件：

- `_includes/blog-theme-picker.html`：选项。
- `_layouts/default.html`：首次绘制时恢复主题，避免闪烁。
- `assets/js/blog-theme-picker.js`：切换与保存。
- `_sass/layout/_blog_themes.scss`：Terminal、Pixel、Bare 的主题样式。
- `_sass/layout/_blog_browser.scss`：共用布局、筛选、分页和响应式样式。
- `_sass/layout/_blog_modes.scss`：文章共用字体。
- `_sass/_harudog.scss`：现有 Paper 与全站品牌样式。

Pixel 的 Silkscreen 字体随站点本地提供，使用 SIL Open Font License；
许可证保存在 `assets/fonts/silkscreen-OFL.txt`。像素装饰由 CSS 绘制，不依赖第三方图片。

## 本地预览

```sh
bundle install
bundle exec jekyll serve
```

检查 `/year-archive/`、`/year-archive-CN/`、`/columns/microeconomics/`、
`/archive/`、任一文章页，并在桌面与手机宽度下切换主题和明暗模式。

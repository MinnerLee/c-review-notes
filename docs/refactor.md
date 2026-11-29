# 重构与目录迁移方案

## 目录对照

| 内容 | 重构前 | 重构后 |
| --- | --- | --- |
| 网页入口 | 根目录四个 HTML | `docs/`，GitHub Pages 从该目录发布 |
| 界面脚本和样式 | 根目录 JavaScript 和 CSS | `docs/assets/scripts/`、`docs/assets/styles/` |
| 题目、题型映射和参考代码 | 根目录的题库脚本 | 题库源数据在 `data/`，网页数据在 `docs/data/` |
| 静态产物 | 根目录的讲义和 WASM | `docs/assets/generated/` 的讲义、题库和内嵌 WASM |
| Rust | `rust-core/` | `crates/Cargo.toml` 定义工作区，核心在 `crates/rust-core/` |
| 笔记和构建 | `notes/`、`scripts/` | 笔记在 `notes/`，npm 配置和构建脚本在 `scripts/` |

## 技术选型

站点从 GitHub Pages 提供静态文件，也支持直接打开本地入口。Rust 编译成 WebAssembly，构建脚本把二进制写入脚本，浏览器在 `file://` 下也能加载。Rust 负责类型化题库、源卷顺序、筛选与抽题、路由解析、作答状态转换、判题和统计。界面脚本负责 DOM、键盘、Unicode 兼容归一化及浏览器存储。题库源数据和 Markdown 渲染沿用原格式，构建时生成用于客户端的静态数据。

- `bank.rs` 校验题库和答案键，提供筛选、按卷组题、无重复优先抽题和客观题判分。
- `session.rs` 保存作答、草稿和存疑状态，处理交卷、倒计时和分题型得分。
- `search.rs` 负责讲义关键词查找、章节范围及结果排序。
- `lib.rs` 提供类型化的 WASM 消息入口和页面路由解析。
- `validate-bank.rs` 在构建期读取 Node 解析后的题库，使用与浏览器相同的模型校验。

## 数据与体验

网站按「课程与考纲总览 → 分模块精学 → 题型专项 → 试卷模拟与错题复盘」组织入口。四个网页 URL、题库 ID、讲义锚点以及主题、已读、掌握和错题的原缓存键继续有效。本次增加收藏、作答历史和最近一轮答题的本地记录。

整卷入口按来源顺序组卷，包含该来源目前收录的全部可作答题目。历年回忆卷的覆盖以现有资料为准。倒计时到期会自动交卷，刷新后按实际截止时间恢复。含原分值的题目按原分值计分，其余按每题一分。客观题自动判分，文字和代码题可对照解析自评。难度参考默认按题型分组，允许按题号标注，也允许数据源通过 `difficulty` 覆盖。

公式与符号沿用原讲义的 Unicode、上标与 Markdown 渲染。静态站上的答案属于客户端资源，模拟模式适用于个人自测。

## 验证

在 `crates/` 下运行 `cargo check --locked --workspace`、`cargo clippy --locked --workspace --all-targets -- -D warnings` 和 `cargo test --locked`，在 `scripts/` 下运行 `npm run build`。回归时比对迁移前后的题库及讲义，检查原题链接、移动端布局、复习进度、主题、收藏和错题缓存，再实际走一轮随机练习和模拟考试。

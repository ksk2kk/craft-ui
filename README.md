# craft-ui

[English](README.en.md) · [Changelog](CHANGELOG.md)

面向前端开发与 AI Coding Agent 的**通用 UI、交互与物理动效工程 Skill 套件**（支持 **React / Vue 3 / 原生 CSS & Tailwind**），把**设计系统契约（`DESIGN.md`）+ 8 态交互规范 + 零依赖确定性 Linter + Playwright 0.1x 慢放与中途打断真浏览器验收**打包在一个开源仓库里。

## 解决什么问题

AI 写前端最容易翻车的不是「代码跑不起来」，而是三个断层：

1. **盲写不看真浏览器**：`build` 过了就交差，实际移动端输入框被挤扁、深色模式发白、弹窗从屏幕正中生硬放大。
2. **动效玄学 / 廉价拼凑**：高频操作乱加动画、`transition: all`、`scale(0)` 弹出、非拖拽控件乱弹跳、`mode="wait"` 卡死连续点击、离屏循环动画空耗 GPU。
3. **没有确定性门禁**：纯靠口头提示词约束样式，改两轮后原始 `#hex`、硬编码 `300ms`、未隔离的触屏 `:hover` 又悄悄溜回代码里。

`craft-ui` 用**规则 + 确定性脚本 + 真浏览器实测**把这三个断层堵死，并且强制执行 **「丑就推倒重写」** 的验收闭环。

## 仓库结构

- `skills/craft-ui/SKILL.md`：核心入口——技术栈实查、频率与目的动效门禁、6 步执行闭环、交付前机械自检表。
- `skills/craft-ui/references/`：按需加载的 4 份工程细则：
  - [motion-recipes.md](skills/craft-ui/references/motion-recipes.md)：React（`motion/react` + Radix UI）、Vue 3（`motion-v` + `reka-ui`）与零依赖 CSS/WAAPI 的物理动效配方（每一段代码块都通过本仓库 Linter 自动化校验）。
  - [choreography-and-interrupt.md](skills/craft-ui/references/choreography-and-interrupt.md)：元素编排、非均匀递减 stagger、中途打断工程、离屏 `IntersectionObserver` 暂停与卸载清理。
  - [craft-and-states.md](skills/craft-ui/references/craft-and-states.md)：交互 8 态、表单人体工学、抗扁平材质与深色模式对等、AI 流式对话界面规范、极端数据抗崩清单。
  - [browser-verification.md](skills/craft-ui/references/browser-verification.md)：Playwright 0.1x 慢放逐帧排障、临时状态机工作台与「丑就重写」评分卡。
- `skills/craft-ui/scripts/`：随 Skill 分发的零依赖脚本：
  - [audit-ui-craft.mjs](skills/craft-ui/scripts/audit-ui-craft.mjs)：零第三方依赖的确定性前端门禁，支持 `.vue`、`.tsx`、`.jsx`、`.css`、`.scss`、`.html` 及可选 JSON 文案检查；支持 `--tokens` 自定义 Token 文件、`--opt-out` 豁免标记、`--json` CI 输出与 `--check-skill` 文档断链检查。
  - [verify-motion.mjs](skills/craft-ui/scripts/verify-motion.mjs)：Playwright 实机验证器——同时抓桌面浅/深色（含深色亮度 `< 0.25` 断言）+ 手机 `390×844` 减弱动态模式截图、CDP `0.1x` 慢放帧、数值级中途打断回弹测试与离屏无限动画扫描。
  - [audit-ui-craft.test.mjs](skills/craft-ui/scripts/audit-ui-craft.test.mjs)：基于 Node 内置 `node:test` 的回归测试集（同时审计 `references/*.md` 里的全部 CSS/Vue/TSX 配方与 `templates/tokens.css`）。
- `templates/`：可直接拷进业务仓库的起步模板——[DESIGN.md](templates/DESIGN.md)、[tokens.css](templates/tokens.css)、[craft-ui.yml](templates/craft-ui.yml)。

## 安装方式

### 1. 复制单 Skill（零 CLI 依赖，全平台通用）

```bash
git clone https://github.com/ksk2kk/craft-ui.git
mkdir -p ~/.agents/skills && cp -R craft-ui/skills/craft-ui ~/.agents/skills/
```

或者直接拷入具体业务仓库的 `.agents/skills/craft-ui/`，让团队所有成员和 CI 共用同一版本。

### 2. 多宿主插件挂载

| 宿主 | 清单文件 | 安装 / 挂载方式 |
| --- | --- | --- |
| **Antigravity** | `.antigravity-plugin/plugin.json` | 整包放入 `~/.gemini/config/plugins/craft-ui/` |
| **Claude Code** | `.claude-plugin/plugin.json`、`marketplace.json` | `/plugin marketplace add ksk2kk/craft-ui` 后 `/plugin install craft-ui@craft-ui` |
| **Cursor** | `.cursor-plugin/plugin.json`、`marketplace.json` | 通过插件目录挂载 `skills/craft-ui/` |
| **Codex / 其他** | `plugin.json`、`skills/craft-ui/` | 复制 `skills/craft-ui` 至 `~/.codex/skills/craft-ui` |

## 命令行用法

### 确定性 UI & 动效 Lint（零依赖，Node >= 18）

```bash
# 审计任意前端目录或文件（自动识别 tokens.css / theme.css / variables.css）
node skills/craft-ui/scripts/audit-ui-craft.mjs src/

# 指定团队自定义 token 文件，并输出 JSON 给 CI
node skills/craft-ui/scripts/audit-ui-craft.mjs \
  --tokens styles/brand-palette.css \
  --json \
  src/components src/styles

# 校验 Skill 自身文档链接完整性
node skills/craft-ui/scripts/audit-ui-craft.mjs --check-skill
```

单行合理例外可用 `/* craft-ui-ok: 原因 */` 或 `// craft-ui-ok: 原因`（支持 `--opt-out <marker>` 自定义前缀）。

### Playwright 实机 + 0.1x 慢放 + 中途打断验证

需要项目里已安装 `playwright`（会自动从当前目录或 monorepo 上层查找，也可传 `--playwright-from <dir>`）：

```bash
node skills/craft-ui/scripts/verify-motion.mjs \
  --url http://127.0.0.1:5173/ \
  --out /tmp/craft-ui-review \
  --wait-for '[data-testid="app-ready"]' \
  --click '[role="tab"]:nth-of-type(2)' \
  --interrupt-click '[role="tab"]:nth-of-type(1)' \
  --track '[data-testid="tab-indicator"]' \
  --duration-ms 240 \
  --expect-dark
```

## 运行本仓库自检

```bash
npm test
npm run check:skill
```

## 开源协议

[MIT](LICENSE) © 2026 ksk2kk

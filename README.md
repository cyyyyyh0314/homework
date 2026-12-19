# 进制转换器（Radix Converter）

> 进位制转换步骤演示器 —— 计算机科学导论综合实验项目

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Platform](https://img.shields.io/badge/platform-Web-blue.svg)](https://www.workbuddy.cn/)

一个轻量级的**进制转换可视化演示程序**。它不仅能在 2–36 进制之间任意转换，更能**逐步展示**「位权展开」「除基取余」「乘基取整」的完整推导过程，帮助计算机专业初学者理解数据在计算机中是如何被表示与转换的。

---

## 目录

- [项目简介](#项目简介)
- [功能特性](#功能特性)
- [软件截图](#软件截图)
- [安装与运行](#安装与运行)
- [使用指南](#使用指南)
- [项目结构](#项目结构)
- [团队分工与贡献者](#团队分工与贡献者)
- [开发流程](#开发流程)
- [开源协议](#开源协议)

---

## 项目简介

进位制是计算机科学最基础的概念之一。多数在线转换工具只给出结果，学习者看不到推导过程；而本项目的核心目标是**教学演示**——让用户既能得到答案，又能看清每一步「为什么是这样」。

任意两进制 `A → B` 的转换统一以**十进制**为中间桥梁：

```
A 进制 ──位权展开──▶ 十进制 ──除基取余 / 乘基取整──▶ B 进制
```

项目采用原生 HTML + CSS + JavaScript 实现，**零外部依赖**，无需安装任何环境，双击即可在浏览器中运行，便于课堂演示与分享。

---

## 功能特性

- **全进制覆盖**：支持 2–36 进制任意互转，含二进制、八进制、十进制、十六进制快捷入口。
- **多种数值类型**：支持整数、小数与负数。
- **分步可视化**：
  - 位权展开表：逐位列出数字、位置、位权与该位数值；
  - 除基取余表：整数转换的被除数、商、余数逐步展示；
  - 乘基取整表：小数转换的当前小数、乘积、取整与剩余小数逐步展示。
- **高精度计算**：整数采用 `BigInt` 任意精度，小数采用**有理数**表示，避免浮点误差。
- **友好交互**：进制一键交换、结果一键复制、非法输入明确提示。
- **响应式布局**：桌面与手机端均可使用。
- **零依赖**：单个 HTML 文件，无需构建工具或第三方库。

---

## 软件截图

下图为程序实际运行效果（以 `1011.01₂ → 11.25₁₀` 为例，展示转换结果与详细步骤）：

![软件运行截图](images/软件运行截图.png)

*图：进制转换器运行界面 —— 输入区、结果区与详细步骤展示区*

---

## 安装与运行

### 方式一：直接打开（最简单）

1. 克隆或下载本仓库到本地：

   ```bash
   git clone <你的仓库地址>
   cd Radix-Converter
   ```

2. 用浏览器直接打开 `进制转换器.html` 文件：
   - **Windows**：双击文件，或在文件上右键 →「打开方式」→ 选择浏览器；
   - **macOS**：右键 →「打开方式」→ 选择浏览器；
   - 也可把文件拖进已打开的浏览器窗口。

无需安装 Node.js、Python 或任何依赖。

### 方式二：本地服务器（可选）

若浏览器对本地文件有限制，可在项目目录启动一个简易服务器：

```bash
# Python 3
python -m http.server 8000
# 然后访问 http://localhost:8000/进制转换器.html
```

或使用 VS Code 的 **Live Server** 插件一键预览。

### 环境要求

- 任意现代浏览器（Chrome / Edge / Firefox / Safari）
- 无需后端、无需数据库、无需联网

---

## 使用指南

1. **选择源进制**：在左侧下拉框选择当前数字所属的进制，或点击快捷按钮（如「二进制 (2)」）。
2. **输入数字**：在输入框中填写数字，支持整数（如 `255`）、小数（如 `1011.01`）与负数（如 `-11.25`）。
3. **选择目标进制**：在右侧下拉框选择要转换成的进制，可点击 ⇄ 按钮与源进制互换。
4. **开始转换**：点击「开始转换」按钮，或按 `Enter` 键。
5. **查看结果**：结果区显示转换答案与十进制中间值；步骤区展示完整推导过程。
6. **复制结果**：点击「复制结果」按钮即可导出答案。

### 示例

| 输入 | 源进制 | 目标进制 | 结果 |
| --- | --- | --- | --- |
| `1011.01` | 2 | 10 | `11.25` |
| `255` | 10 | 16 | `FF` |
| `777` | 8 | 10 | `511` |
| `A.F` | 16 | 10 | `10.9375` |
| `18446744073709551615` | 10 | 16 | `FFFFFFFFFFFFFFFF` |

> 提示：对于 `0.1₁₀ → 二进制` 这类无限循环小数，程序会截断到 16 位并提示「小数为近似值」。

---

## 项目结构

```
Radix-Converter/
├── 进制转换器.html                      # 主程序（界面 + 交互 + 核心计算）
├── Project_Requirements_and_Design.md   # 需求与设计文档
├── AI_Prompts_Log.md                    # AI 结对编程过程记录
├── README.md                            # 本文件
└── images/
    ├── 进制参考图.png                    # 进位制概念参考图
    └── 软件运行截图.png                  # 程序运行截图
```

---

## 团队分工与贡献者

本项目由 **6 人小组**协作完成，感谢每一位成员的贡献：

| 成员 | 角色 | 主要贡献 |
| --- | --- | --- |
| **常毅恒** | 组长 / 集成负责人 | 仓库初始化、需求文档整合、Code Review、合并 PR 与冲突仲裁 |
| **于翔** | 核心计算工程师 | 进制解析、有理数转换、步骤数据生成等核心算法 |
| **张粤** | UI 工程师 | 页面结构、CSS 样式、响应式布局 |
| **董存炬** | 交互工程师 | 事件监听、输入校验、结果渲染、精度 Bug 修复 |
| **刘校佟** | 文档与测试工程师 | 需求文档、测试用例设计、文档撰写 |
| **李冠宏** | 文档与测试工程师 | README 编写、软件截图、成果演示 |

---

## 开发流程

本项目遵循实验要求的 Git 协作流程：

1. **仓库初始化**：组长创建仓库，初始化 `README.md` 与 `.gitignore`，添加成员为开发者；
2. **分支开发**：成员各自创建功能分支（如 `feature/core-converter`、`feature/ui-layout`）；
3. **文档协作**：使用 Markdown 编写需求与设计文档，通过 PR 合并；
4. **AI 辅助开发**：运用 Vibe Coding 提示词工程，引导 AI 生成代码并人工审查修复（详见 `AI_Prompts_Log.md`）；
5. **冲突解决**：刻意制造一次合并冲突，成员协商后手动解决并完成合并；
6. **成果交付**：完善 README，课堂演示并简述 Git 工作流与开发心得。

---

## 开源协议

本项目采用 [MIT License](https://opensource.org/licenses/MIT) 开源协议。

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

© 2026 Radix Converter Team

<!-- UI 分支标记：张粤负责界面 -->
<!-- 交互分支标记：董存炬负责交互 -->

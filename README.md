# AI 换装大师 (StyleSwap)

这是一个基于 React 和 Google Gemini 2.5 API 的虚拟试衣间应用。

## 🚀 部署指南 (腾讯云)

本应用可以作为静态网站部署到 **腾讯云 Webify** 或 **腾讯云 COS (对象存储)**。

### 准备工作

1. 下载所有文件到本地文件夹。
2. 确保本地安装了 Node.js。
3. 获取您的 Google Gemini API Key。

### 方式一：使用腾讯云 Webify (推荐)

Webify 支持从 GitHub/GitLab 仓库自动构建，也支持上传代码。

1. **配置环境变量**：
   在 Webify 控制台的项目设置中，添加环境变量 `API_KEY`，值为您的 Gemini API Key。
2. **构建设置**：
   - 框架预设：选择 `Vite` 或 `React`
   - 构建命令：`npm run build`
   - 输出目录：`dist`
3. **部署**：Webify 会自动运行构建并发布。

### 方式二：构建后上传到 COS (静态网站托管)

如果您想手动构建并上传到 COS：

1. **本地安装依赖**：
   打开终端，进入项目目录，运行：
   ```bash
   npm install
   ```

2. **设置 API Key 并构建**：
   由于 COS 是纯静态托管，无法在运行时读取环境变量，您需要在构建时注入 Key。
   
   **Windows (PowerShell):**
   ```powershell
   $env:API_KEY="您的_API_KEY_粘贴在这里"; npm run build
   ```
   
   **Mac/Linux:**
   ```bash
   export API_KEY="您的_API_KEY_粘贴在这里" && npm run build
   ```

3. **上传文件**：
   构建完成后，会生成一个 `dist` 文件夹。将 `dist` 文件夹内的所有文件（index.html, assets 文件夹等）上传到您的腾讯云 COS 存储桶中，并开启“静态网站托管”功能。

## ⚠️ 安全警告

如果是纯前端静态部署（如上传到 COS），您的 API Key 会被打包进 Javascript 代码中。在生产环境中，建议使用后端代理来隐藏 API Key，或者使用 Webify 等支持环境变量注入的平台，并设置 API Key 的使用限制（如 Referer 限制）。

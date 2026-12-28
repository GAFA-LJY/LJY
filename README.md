# 李佳芸 · 个人作品集

互动影游《万里赴戎机》、文创扑克牌《天下为公》和跨媒介作品《锈色之湖》。项目以 HTML、CSS、JavaScript 与 Three.js 构建，使用相对资源路径和哈希导航，支持 GitHub Pages 的仓库子路径。

## 发布到 GitHub Pages

1. 在 GitHub 新建仓库，建议名称为 `li-jia-yun-portfolio`，默认分支用 `main`。用 GitHub Desktop 克隆到本机。
2. 解压源码包，将包含本文件的目录里的全部内容复制到克隆目录。保留隐藏的 `.github`、`.gitignore` 和 `.gitattributes`。打开仓库根目录应直接看到 `package.json` 和 `src/`。
3. 在 GitHub Desktop 检查待提交文件，确认 `media/portfolio/` 下有 8 个 MP4。选择 **Commit to main**，再点 **Push origin**。不需要提交本机依赖或生成文件。
4. 进入 GitHub 仓库的 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
5. 打开 **Actions → Deploy portfolio to GitHub Pages**。如果首次推送时 Pages 尚未开启，选 **Run workflow**，指定 `main` 重新运行。待 deploy 成功后，在 **Settings → Pages** 查看网址。

之后每次推送到 main，工作流会安装依赖、构建并检查文件，只发布 `public/`。若只想暂存代码，可先禁用部署工作流。请勿将 ZIP 本身作为网站内容上传。

## 本地运行

安装 Node.js 24 和 npm，在本文件所在目录运行以下命令。

```sh
npm ci
npm test
npm start
```

浏览器打开 http://127.0.0.1:4173/ 。停止服务可按 Ctrl+C。本地开发版含作者工具，访客版使用 `npm run pages` 构建，可用 `python3 -m http.server 8080 --directory public` 在本机预览。更新素材清单后若遇到旧文件检查提示，先将旧的 public 目录移出项目，再重新构建。

## 修改位置

| 文件或目录 | 用途 |
| --- | --- |
| site.config.json、src/author.json | 站点资料、个人档案和联系方式 |
| src/page.html、src/portfolio.css | 页面模板、造化工坊链接和 ID、作品展示样式 |
| src/works.js、src/portfolio.js | 三个项目的内容、顺序及交互 |
| src/process.js、src/storyboard.json | 灵感手记和在线分镜正文 |
| src/architecture/、src/region-mesh.js | 首页白模、项目全线模型 |
| media/portfolio/、media/models/ | 发布用图片、视频与模型预览 |
| src/public-assets.js、tools/pages.mjs | 资源清单和发布范围校验 |
| tools/、tests/ | 构建、检查与辅助生成工具 |
| .github/workflows/pages.yml | GitHub Pages 自动部署 |

日常更新请修改源文件。根目录 index.html、dist、public 和图标由构建生成。站点使用已处理的发布素材，无需另行下载原始设计文件。新增视频时还需同步更新发布校验规则。

## 公开范围与署名

公开仓库中的源文件和素材均可被访问。站点保留了个人联系方式及分镜正文，未包含 DOCX、PDF、原始上传压缩包、凭据或本地日记。关闭文档下载不阻止读者复制在线内容。

本项目基于 [Yhmx6/YHMX](https://github.com/Yhmx6/YHMX) 改编，更新了作品、页面布局、交互、模型和媒体。原项目代码、原有美术资源及第三方依赖的许可分别见 LICENSE、NOTICE.txt、LICENSES 和字体许可。上述许可不自动授予对新增个人作品或第三方素材的使用权。

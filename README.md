# Transformers G1 English · 变形金刚 G1 英语学习

通过 G1 对白稿学习英语的静态网站，支持逐词查义、中文参考译文、翻译练习、
收藏、笔记和阅读进度。收录进度见 [逐集记录](review/PROGRESS.md)。

## 开发

需要 Node.js 22.13 或以上，无需安装 npm 依赖。

```sh
npm run dev
```

默认预览地址：http://127.0.0.1:4186/ 。网站文件在 `dist/`，修改后刷新即可。

```sh
npm run check
```

该命令执行语法、内容回归、学习状态迁移和 HTTP 预览检查。

## 云端修改

仓库已准备 Codespaces 配置与 GitHub Actions 检查、打包流程。
接入状态、使用步骤和发布方式见 [云端开发说明](CLOUD_DEVELOPMENT.md)。
完整历史校对和部署记录见 [原项目说明](README.txt)。

学习进度保存在浏览器本地。中文译文是学习参考，未经动画音轨逐句校验。
本项目为非官方学习工具，原作品及图像权利归相应权利人；素材来源说明在 `dist/portraits/CREDITS.txt`。

# G1 英语网站：云端修改和检查

更新日期：2026-12-29。

## 当前状态

本仓库目录是独立的 G1 台词学习网站，网站文件位于 `dist/`，当前进度见 [逐集记录](review/PROGRESS.md)。
2026-12-15 的校对内容及原有学习记录迁移规则都在当前源码中。

已准备 Codespaces 配置、自动检查与静态发布包导出。按用户要求使用公开仓库
`804152370/transformers-g1-english`；源码上传和云端检查状态以实际提交、Actions 结果为准。

## 第一次接入 GitHub

1. 使用 GitHub 仓库 `804152370/transformers-g1-english`。该仓库于 2026-12-29 创建，
   用户已授权公开网站源码，当前 ChatGPT GitHub 连接有读写权限。
2. 只上传此目录内的网站源码、`dist/`、`scripts/`、`deploy/`、`review/` 及云端配置。
   现有校对回归依赖 `review/` 下的历史基线；不要省略。
3. 上传时排除 `.git/`、`.openai/`、`work/`、`node_modules/`、`.cloud-export/`、
   环境变量文件、密钥、日志和个人学习记录导出。不要上传父目录的服务器配置和备份。
4. 上传后检查 Actions 中 `Check and package` 的运行结果，再通过 Code → Codespaces
   新建环境。镜像首次下载和启动需要等待，只有实际启动成功才算接入完成。

## 在线预览

Codespaces 会运行 `npm run check`，启动静态预览，并转发 4186 端口。
在 Ports 中打开 `G1 English preview`；端口使用 Codespaces 默认的私有可见性。
若预览没有启动，在终端运行：

```sh
npm run dev
```

预览直接读取 `dist/`，修改文件后刷新网页即可。无需安装 npm 依赖。
启动日志在 `/tmp/g1-preview.log`。`HOST` 与 `PORT` 可覆盖监听地址和端口；
本地默认 `127.0.0.1:4186`，容器内配置为 `0.0.0.0:4186`。

头像素材审查页默认关闭。如确实需要，先准备原有 `work/portrait-candidates/` 素材，
再设置 `PREVIEW_REVIEW=1` 启动预览。

## 修改、保存与检查

界面脚本在 `dist/app.js`，核心学习状态逻辑在 `dist/core.js`，样式在 `dist/` 下的 CSS。
剧集目录是 `dist/data/catalog.json`，英文内容在 `dist/data/episodes/`，
中文参考译文在 `dist/data/translations/`。

每次修改后运行：

```sh
npm run check
```

该命令检查 JavaScript 语法、现有内容回归、学习状态迁移和真实 HTTP 预览。
检查通过后使用 Source Control 提交并推送。只有推送成功，修改才进入 GitHub 仓库；
仅在 Codespaces 中编辑并不等于已经保存到仓库。

新增剧集时，应保留前 16 集和稳定的对白 ID，
同步补充目录、对应译文及测试期望。不要直接运行整季导入覆盖已校对内容。

## 发布包

推送、Pull Request 或手动启动 Actions 后，`Check and package` 会先检查再打包。
成功运行的 Artifacts 中包含静态 `.tar.gz` 和逐文件 SHA256 清单，保留 14 天。
这些是用于部署的产物；长期版本依据 Git 提交保存。

本地或 Codespaces 中也可运行：

```sh
node scripts/package-selfhost.mjs 20261229T130000Z .cloud-export
```

使用新的 UTC 时间戳，不覆盖已有包。不提供第二个参数时，保持原有输出目录
`../server_backups/`。

线上更新沿用 `deploy/update.py`：核对当前版本、上传新包、校验哈希后切换版本，
再验证公网资源并保留回退版本。此工作流目前只产出发布包，尚未连接服务器自动部署。
上传源码、Actions 成功和线上更新是三个独立状态，应分别记录结果。

## 学习记录

学习记录保存在访问网站的浏览器中。Codespaces 的预览域名与正式网站域名不同，
预览里不会自动出现正式网站的学习进度。使用网站现有导入/导出功能进行迁移。
关闭开发环境前完成提交和推送，并在 GitHub 中确认提交已经可见。

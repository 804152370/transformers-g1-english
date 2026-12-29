赛博坦英语档案 / Cybertron English Archive

独立于 app/ 旧单词网站，不读取或改动旧网站账号、学习记录、音频与服务器。
来源：../output/Transformers_G1_English_Scripts/Season_1

功能
- 第一季 16 集，对白稿优先，完整剧本登记为参考版本，不重复插入对白。
- 默认只有英文台词；逐词查中文词义，逐段展开参考译文。
- 翻译练习可先写自己的理解，再查看参考；不自动判错，无发音。
- 生词、收藏、已读、阅读位置和草稿保存在当前浏览器，不跨设备同步。
- 词典和译文均为本站静态数据；阅读时不调用第三方翻译接口。
- 阅读/翻译练习的角色英文名后附 G1 动画头像；全部具名机器人和三位主要人类
  共 46 个头像。旁白、群体、未知标签与暂无可靠素材的人类配角显示对应通用标识。
- G1 指挥舱式页头、红紫阵营徽记、机械面板与网格背景；正文保持浅色清晰阅读。
- 图像自托管、重复复用、按需加载，不热链外站；来源与权利说明见 dist/portraits/CREDITS.txt。

本地预览
  node scripts/preview.mjs
  http://127.0.0.1:4186/

检查
  node scripts/test.mjs
  node --check dist/app.js

资料更新（使用带 pypdf、Pillow 的 Python，需 Poppler 与 Tesseract English）
  python scripts/import_scripts.py
  python scripts/translate_dialogue.py
  python scripts/build_dictionary.py
  node scripts/test.mjs

生成器缓存保存在 work/，已排除 Git 与站点发布；不修改原 PDF。
扫描稿重新渲染整页再 OCR，避免原 PDF 的分块图像/错误文字层漏行。
英文仍可能残留 OCR 或原始剧本拼写错误，不保证与成片一致。
第一至十六集均已按 PDF 复核；2026-12-15 又逐页复核第 5–16 集并修正遗漏和错序。所有参考译文均非官方字幕，
尚待确认的科幻术语保留原文和说明，不要直接当作唯一标准答案。
重跑导入会重新生成行号，资料修正时应先备份再处理旧阅读位置。

translate_dialogue.py 的准备步骤使用公共网页翻译端点，非受支持的 Cloud API，
可用性与配额没有保证；缓存已完成后，部署和阅读不依赖此端点，无需 API 密钥。
不绕过限额，不将任何账号或个人数据发送给翻译服务。

部署
- 纯静态：部署 dist/ 即可，支持子路径；无需 Python、数据库或付费翻译服务。
- Sites 身份记录于 .openai/hosting.json；保持项目身份，不上传凭据。
- Sites 临时版本保持私人访问；2026-12-07 已另行部署到自有服务器，见下节。
- ECDICT 衍生数据许可保存在 dist/data/dictionary/LICENSE.txt。
- 本项目是非官方学习工具，原作品权利属于相应权利人。

自有服务器（2026-12-07 上线）
  https://api.cassetteeeeee.top/g1-english/
  AWS 3.27.32.9，Ubuntu + Nginx；纯静态，无需 ChatGPT 登录。
  发布目录 /srv/g1-english/releases/20261207T131500Z
  当前指针 /srv/g1-english/current
  路由目录 /srv/g1-english/web-root/g1-english -> /srv/g1-english/current
  Nginx 片段 /etc/nginx/snippets/g1-english.conf（源码 deploy/nginx.conf）
  已在 sub2api-domain 的实际域名 HTTPS server 中 include 该片段。
  配置备份 /srv/g1-english/backups/20261207T131500Z/sub2api-domain.before.conf
  本机发布包与校验报告 ../server_backups/g1-selfhost-20261207T131500Z.*
  公网检查 ../server_backups/g1-public-verification-20261207T131500Z.json
  76 个公网文件逐字节校验通过，其他网站及词流 API 正常。
  未改动原词流静态/API 指针和用户数据；无需重启任何业务后台。

  打包：node scripts/package-selfhost.mjs <新的 UTC 时间戳 YYYYMMDDTHHMMSSZ>
  检查：python scripts/verify-selfhost.py <发布包 manifest.json> <校验报告.json>
  deploy/install.py 是带配置/包哈希保护的首次部署脚本（支持同一包失败回退后续接），
  不可直接作为后续覆盖更新命令。更新应上传至全新 releases 目录，校验后原子切换
  current；代码回退只切换 current，不覆盖任何学习记录。切换后校验全部公网文件。
  如需撤销首次路由，须先确认域名配置仍是本次发布版本，再恢复本次配置备份，
  nginx -t 成功后 reload；若配置已有后续修改，只移除本网站 include，不覆盖新配置。
  浏览器 localStorage 键 cybertron-g1-reader.v1，与词流不同；无后台账号或同步。
  临时 Sites、本地预览与自有服务器地址的存储互不迁移，换浏览器也不共享记录。

2026-12-07 G1 视觉更新
  当前自有服务器静态版本 /srv/g1-english/releases/20261207T135800Z。
  上一版本 20261207T131500Z 保留；本次没有改动 Nginx、后台服务或原站点。
  发布包与审计 ../server_backups/g1-selfhost-20261207T135800Z.*、
  g1-deployment-20261207T135800Z.json、g1-public-verification-20261207T135800Z.json。
  本地手机布局、点词释义、整句翻译和练习头像检查通过；线上实际头像加载正常。
  127 个公网资源逐字节/MIME 校验通过，词流、阅读、旋转机械及 API 入口均正常。
  60 个原数据文件与上一版逐字节一致，原存储键、行 ID 和学习记录结构不变。
  头像映射 dist/characters.js、dist/portrait-sources.js；渲染 dist/portraits.js。
  取景维护 deploy/portrait-selection.json；原始图片与候选清单缓存在 work/portrait-candidates，
  使用 python scripts/build-portraits.py 按人工选择重建，保留原图字节，CSS 取景。
  完成后运行 node scripts/test.mjs。不要直接按猜测映射不明 OCR 标签。
  deploy/update.py 为已有站点的静态更新：校验旧版本路径/压缩包 SHA256，
  解压新目录，原子切换 current；失败自动回退，不修改 Nginx 或任何账号数据。

2026-12-08 第一集内容修正
  依据 review/episode-01-review-v2.txt 的 95 段复核项落实译文，另统一地名、标记非言语声，
  共更新 100 段中文。英文修正 6 段，角色标签修正 1 处；181 段 ID、顺序和 PDF 页码不变。
  原始对白保存在 sourceEn，修改记录见 episode.contentReview；原 PDF 文件及哈希不变。
  本次将第一集译文标记为 reviewed-reference；截至 2026-12-10，第一至五集均已按 PDF 复核。
  非言语声显示方括号，不把 YELL / Squawk 误当作角色说出的单词。
  Quartex、megamile、assimilation、Viewtrex、Energon tubes、bailer、null ray 等
  保留不确定术语或说明，未核对成片音轨，不声称官方字幕或绝对零错。
  本轮不会调用 import_scripts.py 或 translate_dialogue.py；不要直接重跑覆盖已复核数据。
  原数据备份 review/episode-01-before-20261208；已应用差异 review/episode-01-applied.json。
  回归检查：node scripts/test-episode01-review.mjs，再运行常规 node scripts/test.mjs。
  全站只修改 app.js、index.html、第一集英文/译文 JSON；其他 123 个发布文件不变。
  已上线版本 /srv/g1-english/releases/20261208T072444Z。
  上一版本 /srv/g1-english/releases/20261207T135800Z 保留，可切换 current 回退。
  127 个公网文件逐字节与 MIME 校验通过；其他网站及词流 API 健康检查正常。
  本次 Nginx 配置、词流服务指针及 API 程序哈希均未变化。
  发布包及回执 ../server_backups/g1-selfhost-20261208T072444Z.*、
  g1-deployment-20261208T072444Z.json、g1-public-verification-20261208T072444Z.json。

2026-12-08 第二集内容复核
  完整核对 10 页对白稿并检查原网页 191 段及译文；另以完整剧本相关场景佐证疑点。
  修正 ELECTRONIC VOICE 跨行标签导致的台词错接；恢复误并入 Spike 发言的 Mirage 台词。
  修正后共 192 段：原有 191 个 ID 全部保留，不按新顺序重编号。
  s1e02-0192 为恢复的 Mirage 发言，放在 s1e02-0111 与 s1e02-0112 之间。
  9 段英文作有记录的原稿拼写、语法或标点规范化；原文/理由保存在 sourceEn/contentReview。
  192 段中文全部复核，原有 167 段作错义修正、名称统一或表达整理，另补译文 1 段。
  不将这些更新数量等同于独立硬错数量；astroliters、null ray、Roller 等保留原词和注释。
  已有合并句 0111 的已读、收藏和草稿会一次性复制给恢复句 0192，原句记录保留。
  迁移标记 s1e02-split-0111-v1 随当前浏览器记录保存，后续用户改动不会被重复覆盖。
  本次保持第一集、第三至十六集的全部数据、词典和头像原样。
  常规检查外，运行 node scripts/test-episode01-review.mjs 和 node scripts/test-episode02-review.mjs。
  清单 review/episode-02-review.txt；原数据备份 review/episode-02-before-20261208。
  不重跑自动导入或机器翻译生成器，以免覆盖已复核的内容与稳定 ID。
  已上线 /srv/g1-english/releases/20261208T075537Z，上一版 20261208T072444Z 保留。
  发布回执 ../server_backups/g1-deployment-20261208T075537Z.json；127 个公网资源校验通过，
  检查报告 ../server_backups/g1-public-verification-20261208T075537Z.json。
  Nginx 配置、其他业务发布指针和词流 API 程序哈希均不变。

2026-12-10 第一季全量回查及补正
  回查第 1–16 集全部 322 页对白稿与网页数据；OCR 仅用于定位，差异页按 PDF 图像复核。
  复用既有完整视觉复核：第 1–5、9–10、16 集；本轮另视觉核对第 7 集 6–7、12–13 页，
  第 9 集第 10 页，第 11 集 9–11 页，第 13 集第 4、10 页。
  修正第 7 集角色错接、漏拆对白、页码及第 9 集漏掉的 Windcharger 发言；修正第 11、13 集
  确认的译文问题。详细变更见 review/season1-recheck-20261210.md。
  第 6–8、11–15 集仍保留原 partial 审核标记；此轮没有将其未完成人工逐页/译文审核错误标成完成。
  回归检查：npm test、test-episode01-review.mjs、test-episode02-review.mjs、JS 语法检查、
  git diff --check。部署使用独立版本目录与一次性学习状态迁移，不改 Nginx、词流站点或用户数据。
  本地手机布局下电子播报/幻影独立台词及译文检查通过；线上内嵌浏览器导航超时，
  未把该预览故障作为站点内容错误，亦未宣称线上 UI 复查完成。

2026-12-10 第三至五集内容复核
  依据 Season_1 中第 3、4、5 集对白 PDF 复核英文、角色、顺序及中文参考译文；
  清单 review/episode-03-05-review.txt。所有译文均为学习用参考译文，非官方字幕，
  未与成片音轨逐句校对；PDF 中本身截断的片段保留说明，不臆造缺失对白。
  第三集 214 段；第四集拆分合并台词并删除 1 条重复记录，共 217 段；
  第五集 PDF 修订页造成 25 条重复对白，去重后 185 段。第五集已有学习记录
  通过一次性 localStorage ID 迁移映射到保留的对白 ID；不重编号其他记录。
  回归检查：node scripts/test.mjs、test-episode01-review.mjs、
  test-episode02-review.mjs；JavaScript 语法检查及 git diff --check 均通过。
  已上线 /srv/g1-english/releases/20261210T132718Z；上一版
  20261208T075537Z 保留。127 个公网资源逐字节校验通过；Nginx、词流网站及 API
  均未改动。发布包、部署回执和公网校验报告位于 ../server_backups，文件名前缀
  g1-selfhost-20261210T132718Z、g1-deployment-20261210T132718Z、
  g1-public-verification-20261210T132718Z。

2026-12-10 第一季全量回查修正发布
  当前版本 /srv/g1-english/releases/20261210T151000Z；上一版
  20261210T132718Z 保留。127 个公网文件逐字节校验通过；隐藏路径均为 404，
  英语词汇站、阅读站、旋转机械站及 API 健康检查均为 200。
  服务器 Nginx 配置哈希与英语词汇站/API 发布指针未变化；未改动账号或学习数据。
  发布包、部署回执、公网校验：../server_backups/g1-selfhost-20261210T151000Z.*、
  g1-deployment-20261210T151000Z.json、g1-public-verification-20261210T151000Z.json。

2026-12-15 第五至十六集逐页重新复核与发布
  逐页检查第 5–16 集对白 PDF，针对缺漏、错序及截断内容参照完整剧本；
  修正英文、角色、中文参考译文。译文非官方字幕，未对照动画音轨逐句核验。
  补回或拆分 88 段对白，移除第 14 集误混入的 8 段第 7 集内容（旧数据已备份）；
  224 段英文和 818 段中文译文有调整，含拼写、标点、名称及表达优化。
  第 5 集由 185 段增至 210 段；第 6 集由 172 段增至 180 段。
  详细核对清单：review/recheck-20261215-report.txt；逐项前后差异：
  review/recheck-20261215-changes.json；旧数据：review/before-recheck-20261215。
  保留既有对白 ID，拆分记录采用一次性一对多学习状态迁移，保护已读、收藏和个人笔记。
  常规测试、第一/二集回归及 test-recheck-20261215.mjs 均通过。
  当前版本 /srv/g1-english/releases/20261215T135600Z；此前版本保留用于回滚。
  127 个公网文件哈希一致；其他网站及 API 健康检查均为 200。
  未修改 Nginx 配置、其他网站发布指针或账号数据。
  发布包 SHA256：38e8b1f12a2ca5f938bf1f862187b8862bfda0825616684e6541faef020cd38d。
  本地发布包、部署回执、公网检查结果：../server_backups/ 下
  g1-selfhost-20261215T135600Z.*、g1-deployment-20261215T135600Z.json、
  g1-public-verification-20261215T135600Z.json。

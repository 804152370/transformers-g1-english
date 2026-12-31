# 第31至40集云端校对记录

按网站集号处理，原稿编号为网站集号减一。目录见 [来源清单](season2-31-40.json)。

- 第31集试跑后，完成了[10集扫描识别](https://github.com/804152370/transformers-g1-english/actions/runs/52908624261)，共208页。每页识别结果和源文件散列在 `review/scans`。
- 第36、38集分别保存了[第二次识别](https://github.com/804152370/transformers-g1-english/actions/runs/52909050712)的文本，位于 `review/alternate`。第36集第15至18页含补录材料，按稿件顺序附在结尾。
- `review/drafts` 保存人工整理和初步分段后的翻译输入，每行依次为页码、说话人、英文。跨页的连续发言按起始页记录，例见第31集末条。
- [候选译文及词表](https://github.com/804152370/transformers-g1-english/actions/runs/52909533992)在 `review/candidates`。使用项目原有的公共翻译端点和 ECDICT。遇到服务拒绝应停止，需检查英文原样返回、标签丢失及角色名直译等问题。
- 分段、校正及最终组装包含人工步骤。修订后的学习数据放在 [episodes-31-40-review](https://github.com/804152370/transformers-g1-english/tree/episodes-31-40-review) 的 dist 目录。重新生成的候选稿不能覆盖已经修改的内容。未逐句核对音轨。

仅在本准备分支更新来源清单或识别脚本会重新运行批量识别。更新 drafts 内的 JSON 会触发翻译。云端任务使用临时环境，只将审校文本写回准备分支。若分支在运行期间更新，正常推送会拒绝覆盖其他提交。请保留此分支与网站发布分支的区别。

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, `${JSON.stringify(v, null, 2)}\n`, 'utf8');
const episodePath = path.join(root, 'dist/data/episodes/s1e13.json');
const translationPath = path.join(root, 'dist/data/translations/s1e13.json');
const catalogPath = path.join(root, 'dist/data/catalog.json');
const episode = read(episodePath);
const translation = read(translationPath);
const catalog = read(catalogPath);
const get = (id) => {
  const index = episode.dialogue.findIndex((line) => line.id === id);
  if (index < 0) throw new Error(`Missing expected dialogue ${id}`);
  return { line: episode.dialogue[index], index };
};
const corrections = [];
const update = (id, en, zh, page, reason) => {
  const { line } = get(id);
  const before = { speaker: line.speaker, en: line.en };
  line.en = en;
  translation.lines[id] = zh;
  corrections.push({ id, before, after: { speaker: line.speaker, en }, pdfPage: page, reason });
};

// Visual PDF page 6: Megatron and Rumble have distinct numbered turns.
update('s1e13-0057', 'Are tidal waves forming?', '潮汐波形成了吗？', 6, '按 PDF 第 6 页拆分两个角色的台词；原网页把 Rumble 的回答粘到了 Megatron 的问题后。');
const { line: rumbleLine, index: megatronIndex } = get('s1e13-0057');
const newId = 's1e13-0167';
if (episode.dialogue.some((line) => line.id === newId)) throw new Error(`Unexpected existing ID ${newId}`);
episode.dialogue.splice(megatronIndex + 1, 0, { id: newId, speaker: 'RUMBLE', en: "The first one's approaching now!", page: 6 });
translation.lines[newId] = '第一波马上就要来了！';
corrections.push({ id: newId, after: { speaker: 'RUMBLE', en: "The first one's approaching now!" }, pdfPage: 6, reason: '从上一条 Megatron 的合并台词中拆出 PDF 单独标注的 Rumble 台词。' });

update('s1e13-0090', 'Find them yourself, laserbreath!!!', '有本事你自己去找，激光嘴！', 8, 'PDF 第 8 页为 Find；网页 OCR 误成 Pind。');
update('s1e13-0091', 'Destroy the small human...I command it!!', '消灭这个小人类……这是命令！！', 8, '移除页码与扫描噪声 “700-10 pcG9”。');
update('s1e13-0114', "Happy hunting, Mirage, but I wouldn't count on gettin' lucky. Ol' Megatron's glued to his ship.", '祝你好运，幻影，不过我看你没那么走运。老威震天就像粘在他的飞船上一样，根本不会离开。', 10, 'PDF 第 10 页中的 Ol\' 被 OCR 误识别为 O1\'。');
update('s1e13-0144', 'Save Megatron for me!', '威震天留给我来对付！', 13, 'PDF 第 13 页明确为 me，网页 OCR 误成 mel。');
update('s1e13-0147', 'Oooff!', '哎哟！', 13, '按 PDF 第 13 页修正 OCR 错拼。');

episode.lines = episode.dialogue.length;
episode.contentReview ??= {};
episode.contentReview.date = '2026-12-10';
episode.contentReview.version = 1;
episode.contentReview.status = 'partial';
episode.contentReview.scope = 'Selected pages visually compared; full episode review remains pending.';
episode.contentReview.corrections ??= [];
episode.contentReview.corrections.push(...corrections);
episode.contentReview.progressMigrations ??= [];
episode.contentReview.progressMigrations.push({
  tag: 's1e13-dialogue-splits-v1',
  mappings: [{ from: 's1e13-0057', to: newId, copy: true }],
});
const catalogEntry = catalog.episodes.find((item) => item.id === episode.id);
if (!catalogEntry) throw new Error('Missing episode 13 catalog entry');
catalogEntry.lines = episode.lines;
write(episodePath, episode);
write(translationPath, translation);
write(catalogPath, catalog);
console.log(`Applied ${corrections.length} source corrections to episode 13; total turns: ${episode.lines}.`);

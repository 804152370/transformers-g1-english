const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const episodePath = path.join(root, 'dist/data/episodes/s1e12.json');
const translationPath = path.join(root, 'dist/data/translations/s1e12.json');
const episode = JSON.parse(fs.readFileSync(episodePath, 'utf8'));
const translations = JSON.parse(fs.readFileSync(translationPath, 'utf8'));
const fixes = new Map([
  ['s1e12-0056', { en: "(VO) I've got a flat! I'll need your help! (yelling over the storm) Just a few astro-seconds more and I'll be fine!", zh: '（画外音）我爆胎了！我需要你帮忙！（在暴风雨中大喊）再过几秒钟，我就能修好了！' }],
  ['s1e12-0104', { en: 'Remember our agreement, Megatron! The Earth is to be mine when are through with it', zh: '别忘了我们的约定，威震天！等我们把地球用完之后，它就归我！' }],
  ['s1e12-0176', { en: 'Gotta get this information to Wheeljack right away! Wheeljack, come in...! (VO) (filtered) Do you read me, Wheeljack?', zh: '必须马上把这个情报告诉千斤顶！千斤顶，收到请回答……！（画外音，经过滤）千斤顶，听得到吗？' }],
  ['s1e12-0180', { en: '...my favorite wrench!', zh: '……我最喜欢的扳手！' }],
  ['s1e12-0182', { en: 'Spike! What are you? An invader! Decepticons must be alerted!', zh: '斯派克！你是什么人？入侵者！必须通知霸天虎！' }],
]);
const corrections = [];
for (const [id, value] of fixes) {
  const line = episode.dialogue.find((entry) => entry.id === id);
  if (!line) throw new Error(`Missing expected dialogue ID ${id}`);
  const previous = { speaker: line.speaker, en: line.en };
  line.en = value.en;
  translations.lines[id] = value.zh;
  corrections.push({ id, before: previous, after: { speaker: line.speaker, en: value.en }, pdfPage: line.page, reason: id === 's1e12-0104' ? 'PDF原文自身缺少 when 后的主语，保留其原始英文；中文按上下文表达原意。' : '按对应对白页核正 OCR 错拼、遗漏或错误分词；对白顺序与说话人保持原稿。' });
}
episode.contentReview ??= {};
episode.contentReview.date = '2026-12-10';
episode.contentReview.version = 1;
episode.contentReview.status = 'partial';
episode.contentReview.scope = 'Selected dialogue pages visually compared; full episode review remains pending.';
episode.contentReview.corrections ??= [];
episode.contentReview.corrections.push(...corrections);
fs.writeFileSync(episodePath, `${JSON.stringify(episode, null, 2)}\n`, 'utf8');
fs.writeFileSync(translationPath, `${JSON.stringify(translations, null, 2)}\n`, 'utf8');
console.log(`Applied ${corrections.length} corrections to episode 12.`);

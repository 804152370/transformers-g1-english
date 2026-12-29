const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const episodePath = path.join(root, 'dist/data/episodes/s1e11.json');
const translationPath = path.join(root, 'dist/data/translations/s1e11.json');
const episode = JSON.parse(fs.readFileSync(episodePath, 'utf8'));
const translations = JSON.parse(fs.readFileSync(translationPath, 'utf8'));

const line = episode.dialogue.find((entry) => entry.id === 's1e11-0040');
if (!line || line.page !== 5) throw new Error('Unexpected episode 11 line layout; refusing to patch.');
line.speaker = 'SPIKE';
line.en = '(shocked) The Decepticons have captured my dad!';
translations.lines[line.id] = '（震惊）霸天虎抓走了我爸爸！';

episode.contentReview ??= {};
episode.contentReview.date = '2026-12-10';
episode.contentReview.version = 1;
episode.contentReview.status = 'partial';
episode.contentReview.scope = 'Targeted visual source check of selected pages; full episode review is still pending.';
episode.contentReview.corrections ??= [];
episode.contentReview.corrections.push({
  id: line.id,
  after: { speaker: line.speaker, en: line.en },
  pdfPage: 5,
  reason: '原页面可辨认完整台词为 “(shocked) The Decepticons have captured my dad!”；网站原文是 OCR 噪声。',
});

fs.writeFileSync(episodePath, `${JSON.stringify(episode, null, 2)}\n`, 'utf8');
fs.writeFileSync(translationPath, `${JSON.stringify(translations, null, 2)}\n`, 'utf8');
console.log('Corrected s1e11-0040 from a visual check of dialogue PDF page 5.');

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const sourceRoot = path.resolve(root, '..', 'output', 'Transformers_G1_English_Scripts', 'Season_1');
const review = JSON.parse(fs.readFileSync(path.join(__dirname, 'episodes-09-12.json'), 'utf8'));
if (!review.coverage.some(item => item.episode === 9 && item.status === 'complete') || !review.coverage.some(item => item.episode === 10 && item.status === 'complete')) throw new Error('Episode 9/10 PDF coverage is not marked complete');
for (const n of [9, 10]) {
  const id = `s1e${String(n).padStart(2, '0')}`;
  const episodePath = path.join(root, 'dist', 'data', 'episodes', `${id}.json`);
  const translationPath = path.join(root, 'dist', 'data', 'translations', `${id}.json`);
  const episode = JSON.parse(fs.readFileSync(episodePath, 'utf8'));
  const translations = JSON.parse(fs.readFileSync(translationPath, 'utf8'));
  const turns = review.changes.filter(item => item.id.startsWith(`${id}-`));
  if (!turns.length) throw new Error(`No verified corrections for ${id}`);
  for (const item of turns) {
    const line = episode.dialogue.find(turn => turn.id === item.id);
    if (!line) throw new Error(`Missing ${item.id}`);
    if (line.en !== item.after.en && !line.sourceEn) line.sourceEn = line.en;
    line.en = item.after.en;
    line.speaker = item.after.speaker;
    translations.lines[item.id] = item.zh;
  }
  episode.contentReview = {
    date: '2026-12-10', version: 1, status: 'reviewed-reference',
    scope: 'All Dialogue PDF pages visually compared with website turns for speaker, English text, punctuation, order and Chinese reference translation. No animation-audio comparison.',
    corrections: turns.map(({ id: turnId, after, pdfPage, reason }) => ({ id: turnId, after, pdfPage, reason })),
    unresolvedSourceIssues: review.sourceIssues.filter(item => item.episode === n),
  };
  translations.kind = 'reviewed-reference';
  if (Object.keys(translations.lines).length !== episode.dialogue.length) throw new Error(`Translation alignment failure: ${id}`);
  fs.writeFileSync(episodePath, JSON.stringify(episode, null, 2) + '\n');
  fs.writeFileSync(translationPath, JSON.stringify(translations, null, 2) + '\n');
  console.log(`${id}: applied ${turns.length} visually reviewed corrections; ${episode.dialogue.length} turns retained`);
}

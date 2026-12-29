const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, `${JSON.stringify(v, null, 2)}\n`, 'utf8');
const catalogPath = path.join(root, 'dist/data/catalog.json');
const catalog = read(catalogPath);

function load(n) {
  const id = `s1e${String(n).padStart(2, '0')}`;
  return {
    id,
    episodePath: path.join(root, `dist/data/episodes/${id}.json`),
    translationPath: path.join(root, `dist/data/translations/${id}.json`),
    episode: read(path.join(root, `dist/data/episodes/${id}.json`)),
    translation: read(path.join(root, `dist/data/translations/${id}.json`)),
    changes: [],
  };
}
function update(ctx, id, en, zh, page, reason) {
  const line = ctx.episode.dialogue.find((entry) => entry.id === id);
  if (!line) throw new Error(`Missing expected dialogue ${id}`);
  const before = { speaker: line.speaker, en: line.en };
  line.en = en;
  ctx.translation.lines[id] = zh;
  ctx.changes.push({ id, before, after: { speaker: line.speaker, en }, pdfPage: page, reason });
}
function finish(ctx, sourceIssues = []) {
  ctx.episode.contentReview ??= {};
  ctx.episode.contentReview.date = '2026-12-10';
  ctx.episode.contentReview.version = 1;
  ctx.episode.contentReview.status = 'partial';
  ctx.episode.contentReview.scope = 'Selected source pages visually checked and corrected; full episode review remains pending.';
  ctx.episode.contentReview.corrections ??= [];
  ctx.episode.contentReview.corrections.push(...ctx.changes);
  ctx.episode.contentReview.sourceIssues ??= [];
  ctx.episode.contentReview.sourceIssues.push(...sourceIssues);
  const item = catalog.episodes.find((entry) => entry.id === ctx.id);
  if (!item) throw new Error(`Missing catalog entry ${ctx.id}`);
  item.lines = ctx.episode.dialogue.length;
  ctx.episode.lines = ctx.episode.dialogue.length;
  write(ctx.episodePath, ctx.episode);
  write(ctx.translationPath, ctx.translation);
}

const e14 = load(14);
update(e14, 's1e14-0046', '(VO) Compassion from you, Doctor? (angry) Spare me your concern! Once we\'re on Cybertron, nothing will interfere with my plans! Before long, I shall be Lord Starscream, tyrant of the Firmament!', '（画外音）你居然关心我，医生？（愤怒地）省省吧！一到塞伯坦，没人能妨碍我的计划！用不了多久，我红蜘蛛就会成为苍穹的暴君！', 9, 'PDF 第 9 页为 Cybertron；移除扫描页码 q。');
update(e14, 's1e14-0119', '(CONT.) (sarcastically) You\'re forgetting, Starscream-- you\'re the only one who knows how the timing device works! (VO) You are the one who must return to Earth!', '（接前）（讽刺地）你忘了，红蜘蛛——只有你知道计时装置怎么用！（画外音）你必须回到地球！', 22, 'PDF 第 22 页为 must，网页 OCR 误成 mist。');
finish(e14);

const e15 = load(15);
update(e15, 's1e15-0046', '(contemptuous) Fool! There is no spray to prevent this! AI-EEEEEEEEEE!!!!!! How was that, Shrapnel?', '（轻蔑地）蠢货！没有任何喷剂能阻止这个！啊——！！！怎么样，弹片？', 8, 'PDF 第 8 页确认这是一条 Kickback 的连续台词；清除 OCR 混入的页码数字并恢复句间空格。');
finish(e15);

const e16 = load(16);
const line0004 = e16.episode.dialogue.find((line) => line.id === 's1e16-0004');
const line0005 = e16.episode.dialogue.find((line) => line.id === 's1e16-0005');
if (!line0004 || !line0005) throw new Error('Missing expected Constructicon lines');
update(e16, 's1e16-0004', line0004.en, '我们拿到要找的东西了，建筑金刚——变形！！！（洪亮的声音）愚蠢的人类！你要是敢妨碍我们，就会被消灭！我们要回主人威震天那里去！', 3, '翻译修正：“Constructicons”按角色名译为“建筑金刚”；“terminated”是消灭，不是解雇。原 PDF 的 Contructicons 错拼保留。');
update(e16, 's1e16-0005', line0005.en, '我的建筑金刚已经按计划返回临时基地。我们花时间在这些洞穴里建造它们，值得。', 3, '按角色名修正 Constructicons 的机器翻译。');
update(e16, 's1e16-0049', 'Besides, if he does not abide by the rules, Teletraan I will tell us the time for the battle approaches. Autobots... TRANSFORM!! ROLL OUT!!', '而且，如果他不遵守规则，Teletraan I 会告诉我们战斗即将开始。汽车人……变形！！出发！！', 12, 'PDF 第 12 页写的是 Teletraan I，不是 IL；纠正 OCR 将大写 I 识别成 IL。');
update(e16, 's1e16-0086', '(Dissappointed Wallah)', '（众人发出失望的哀叹）', 17, 'PDF 第 17 页原稿的舞台提示拼写本身有误；保留原英文以符合对照稿，中文表达其 intended meaning。');
update(e16, 's1e16-0115', '(VO) Okay, let\'s mix up some H2SO4 with..., or was that HCL with...? Oh, I know! I\'ll combine of each of the stronger acids...', '（画外音）好吧，把一些硫酸和……混在一起，还是盐酸和……？哦，我知道了！我要把这些强酸各取一些混在一起……', 22, 'PDF 第 22 页化学式为 H2SO4；网站把字母 O 识别成数字 0，并把 I\'ll 识别成 I\'11。原稿本身缺少 combine 的宾语，按要求保留。');

const { line: combined, index } = (() => {
  const i = e16.episode.dialogue.findIndex((line) => line.id === 's1e16-0126');
  if (i < 0) throw new Error('Missing s1e16-0126');
  return { line: e16.episode.dialogue[i], index: i };
})();
const beforeCombined = { speaker: combined.speaker, en: combined.en };
combined.en = '(VO) No, Megatron -- you will not have to fight all Autobot powers at once--just me! It is ended..';
e16.translation.lines[combined.id] = '（画外音）不，威震天——你不必同时面对所有汽车人的力量，只需面对我！结束了……';
e16.changes.push({ id: combined.id, before: beforeCombined, after: { speaker: combined.speaker, en: combined.en }, pdfPage: 23, reason: 'PDF 第 23 页的 Optimus 台词在 “It is ended..” 结束；后面的 Spike 问句是下一条独立对白。' });
const newId = 's1e16-0129';
if (e16.episode.dialogue.some((line) => line.id === newId)) throw new Error(`Unexpected existing ID ${newId}`);
e16.episode.dialogue.splice(index + 1, 0, { id: newId, speaker: 'SPIKE', en: 'It is really over, Optimus? I mean, have we seen the end of this war -- forever?', page: 23 });
e16.translation.lines[newId] = '真的结束了吗，擎天柱？我是说，这场战争真的永远结束了吗？';
e16.changes.push({ id: newId, after: { speaker: 'SPIKE', en: 'It is really over, Optimus? I mean, have we seen the end of this war -- forever?' }, pdfPage: 23, reason: '从 Optimus 的合并台词中拆出 PDF 中单独标注的 Spike 问句。' });
e16.episode.contentReview ??= {};
e16.episode.contentReview.progressMigrations ??= [];
e16.episode.contentReview.progressMigrations.push({ tag: 's1e16-dialogue-splits-v1', mappings: [{ from: 's1e16-0126', to: newId, copy: true }] });
finish(e16, [
  { id: 's1e16-0004', pdfPage: 3, note: '原 PDF 将 Constructicons 拼作 Contructicons，按原稿保留；中译采用正确角色名称“建筑金刚”。' },
  { id: 's1e16-0032', pdfPage: 7, note: '原 PDF 的措辞 “my do battle” 与 “where her choses” 存在源稿错误；尚不擅自改写。' },
]);
write(catalogPath, catalog);
console.log(`Applied ${e14.changes.length}, ${e15.changes.length}, and ${e16.changes.length} source fixes to episodes 14–16.`);

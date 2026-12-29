const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const file = (kind, n) => path.join(root, 'dist', 'data', kind, `s1e${String(n).padStart(2, '0')}.json`);
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, value) => fs.writeFileSync(p, JSON.stringify(value, null, 2) + '\n');
const episodes = {};
const translations = {};
for (const n of [6, 7, 8]) {
  episodes[n] = read(file('episodes', n));
  translations[n] = read(file('translations', n));
}
function change(n, id, en, zh, speaker) {
  const line = episodes[n].dialogue.find(item => item.id === `s1e${String(n).padStart(2, '0')}-${String(id).padStart(4, '0')}`);
  if (!line) throw new Error(`Missing episode ${n} line ${id}`);
  line.en = en;
  if (speaker) line.speaker = speaker;
  translations[n].lines[line.id] = zh;
  return line;
}
function insertAfter(n, after, lineNo, speaker, en, zh, sourceSpeaker) {
  const e = episodes[n], t = translations[n];
  const source = e.dialogue.find(item => item.id === `s1e${String(n).padStart(2, '0')}-${String(after).padStart(4, '0')}`);
  const id = `s1e${String(n).padStart(2, '0')}-${String(lineNo).padStart(4, '0')}`;
  if (!source || e.dialogue.some(item => item.id === id)) throw new Error(`Cannot insert ${id}`);
  const index = e.dialogue.indexOf(source) + 1;
  const item = { id, speaker, en, page: source.page };
  if (sourceSpeaker) item.sourceSpeaker = sourceSpeaker;
  e.dialogue.splice(index, 0, item);
  t.lines[id] = zh;
  return id;
}
function migration(n, tag, mappings) {
  const e = episodes[n];
  e.contentReview ??= {};
  e.contentReview.progressMigrations ??= [];
  e.contentReview.progressMigrations.push({ tag, mappings: mappings.map(([from, to]) => ({ from, to, copy: true })) });
}

// Episode 6, PDF page 4: the SKYWALK speaker label separates two turns.
change(6, 29, 'You blew it, Thundercracker.', '你搞砸了，惊天雷。');
insertAfter(6, 29, 170, 'SKYWARP', "But I won't.", '但我不会。', 'SKYWALK');
change(6, 30, 'Wrong as usual, Skywalk.', '又错了，果然如此，闹翻天。');
// The source prints SKYWalk; map the speaker to the known character and retain the source label.
episodes[6].dialogue.find(x => x.id === 's1e06-0030').sourceSpeaker = 'SKYWALK';
// Separate the clearly printed STARSCREAM and WARRIOR labels from adjacent lines.
change(6, 90, "Come on, Teletran. Prime's running out of time.", '快点，显像一号！擎天柱快撑不住了！');
insertAfter(6, 90, 171, 'STARSCREAM', 'Careful with those cubes, Rumble. You clumsy cluncker!', '小心那些能量块，轰隆隆！你这个笨手笨脚的家伙！', 'STARSCREAMER');
change(6, 94, 'We do.', '没错。');
insertAfter(6, 94, 172, 'WARRIOR', 'No, not me! Please, no!', '不，不要选我！求你了！不要！');
change(6, 12, 'You heard the chief, roll out!', '听到头儿的话了，出发！');
change(6, 24, 'With pleasure! Alter attack angle.', '乐意奉陪！改变攻击角度。');
change(6, 28, "I'd rather bash Prime one on one, but then Megatron says Thundercracker's in the gang.", '我更想和擎天柱一对一狠狠干一场，但威震天说惊天雷也在队里。');
change(6, 37, "Decepticons. We'll run 'em into the ground.", '霸天虎！我们会把他们打得落花流水。');
change(6, 38, "You can't, Ironhide. You've gotta help Optimus Prime.", '别这么做，铁皮。你得去帮擎天柱。');
change(6, 39, 'Wow! What happened to you, Prime?', '哇，擎天柱，你怎么了？');
change(6, 51, "I think Laserbeak's chicken.", '我看激光鸟是个胆小鬼。');
change(6, 60, "I don't know, son.", '我也不知道，儿子。');
change(6, 72, 'Hmmm. A cosmotron. I have an extra one of these, but not here.', '嗯，是宇宙能量转换器。我还有一个备用的，但不在这里。');
change(6, 84, 'When will the space bridge materialise?', '太空桥什么时候会出现？');
change(6, 85, 'In seventy-two billion astroseconds at these coordinates.', '按这些坐标，七百二十亿天文秒后就会出现。');
change(6, 91, 'Hey, who you calling clumsy, gasket-breath?', '嘿，你说谁笨手笨脚，垫圈脑袋？');
change(6, 98, "Chip, you and Teletran are some hot team. You've found the space bridge.", '奇普，你和显像一号真是绝佳搭档，找到太空桥了！');
change(6, 114, "Now, if my detectors can only find that cosmowhatdoyoucallit. Was that fast enough? Let's get this gadget back to Optimus. Acid rain. If it hits our circuits, we're goners. And so is Optimus Prime.", '现在只要探测器能找到那个……叫什么来着的宇宙能量转换器。够快吧？快把这玩意送回擎天柱那里。酸雨！一旦打中电路，我们就完了，擎天柱也一样。');
change(6, 115, 'We failed, Chip. We failed. It is all over, Chip. All over.', '我们失败了，奇普。全完了，奇普。一切都结束了。');
change(6, 122, 'We can’t fail. Optimus Prime, our world, the whole universe depends on us.', '我们不能失败。擎天柱，我们的世界乃至整个宇宙都靠我们了。');
change(6, 127, "Way to go, Trailbreaker. Now your automatic repair systems can put you back in shape. And while they work, I'll take care of our three rainmakers.", '干得好，开路先锋！现在你的自动修复系统能让你恢复状态了。趁它们工作时，我来对付那三个造雨者。');
change(6, 130, "All right! Let's stop talking and save Optimus. Transform and roll for his life!", '好！别说了，去救擎天柱！变形出发，救他一命！');
change(6, 135, 'Optimus Prime. Dead? TELETRAN 1: Teleprint 1 security alarm. We are being attacked.', '擎天柱……死了吗？显像一号：安全警报，基地正遭到攻击。');
change(6, 138, 'We can’t go down without trying. Prime would want us to go for it, no matter what the odds. Well, are you with me or do I fight this battle alone?', '不试试怎么能认输？不管胜算多小，擎天柱都会希望我们拼一把。你们跟我一起上，还是让我一个人战斗？');
change(6, 140, 'But we can! We got your message, Spike. Autobots, transform!', '但我们能！斯派克，我们收到你的消息了。汽车人，变形！');
change(6, 146, "You can't hit all of us at once, Earth germ.", '你不可能同时打中我们所有人，地球小虫！');
change(6, 149, 'So, you want to rumble with Rumble, eh?', '怎么，你想跟轰隆隆较量较量？');
change(6, 166, 'Yield, for now. Only for now.', '投降？暂时投降而已。');
change(6, 169, "Uh-uh. They'll be back. I just know it. They'll be back.", '不会的。他们还会回来的，我就知道。他们一定会回来。');
migration(6, 's1e06-dialogue-splits-v1', [['s1e06-0029','s1e06-0170'],['s1e06-0090','s1e06-0171'],['s1e06-0094','s1e06-0172']]);

// Episode 7: restore the speaker changes embedded in the OCR text.
change(7, 75, 'Then why are you wearing the Decepticon symbol?', '那你为什么戴着霸天虎标志？', 'SPIKE');
insertAfter(7, 75, 173, 'SKYFIRE', 'Only the evil Autobots need fear me.', '只有邪恶的汽车人才需要怕我。');
insertAfter(7, 173, 174, 'SPIKE', "The Autobots are not evil—they're good! They're fighting to protect the planet and all of us humans!", '汽车人并不邪恶，他们是好人！他们是在保护地球和我们所有人！');
insertAfter(7, 174, 175, 'SPARKPLUG', "He's right! You Decepticons are the real monsters!", '他说得对！你们霸天虎才是真正的怪物！');
change(7, 97, 'Spike and Sparkplug!', '斯派克和火花塞！');
change(7, 115, 'Or double back...', '或者绕回去……');
change(7, 122, 'Forget Ravage! Roll!', '别管机器狗了！快走！');
change(7, 126, 'Those years under the ice diminished your loyalty coefficient, Skyfire. But because of our old friendship, I shall be generous! You may have the pleasure of melting down these Autobots!', '在冰下待了那么多年，你的忠诚度都降低了，天火。不过看在旧日交情上，我就大方一回，让你亲手融化这些汽车人！');
change(7, 130, 'But you have!', '可你已经背叛了！');
change(7, 134, "I shall enjoy this! (EVIL LAUGH) Farewell, Autobot parts! (HE LAUGHS) As for you, Skyfire—consider yourself fortunate you did not end up like your friends.", '这可真有意思！（邪恶地笑）再见了，汽车人零件！（笑）至于你，天火——你该庆幸自己没有落得和朋友们一样的下场。');
change(7, 136, "An illusion, Skyfire! You and Starscream saw one of Hound's holograms.", '那是幻象，天火！你和红蜘蛛看到的是猎犬制造的全息影像。');
change(7, 144, "And Starscream blasted him for it. Well, that's all I can do. Now it's a matter of time and luck!", '红蜘蛛因为他救我们而攻击了他。好了，我能做的都做了，接下来只能看时间和运气了！');
change(7, 155, '(VO) Negative!', '（画外音）不行！', 'SKYWARP');
insertAfter(7, 155, 176, 'THUNDERCRACKER', '(VO) No!', '（画外音）不！');
change(7, 161, '(PAINED CRY)', '（痛苦的叫声）', 'MEGATRON');
insertAfter(7, 161, 177, 'STARSCREAM', "You're through, Skyfire!", '你完蛋了，天火！');
insertAfter(7, 177, 178, 'SKYFIRE', 'You forget, Starscream—I can transform, too! Time to even the score, "friend".', '你忘了，红蜘蛛——我也能变形！是时候扳平这笔账了，“朋友”。');
change(7, 162, 'Belt him in the burners, Skyfire!', '狠狠给他一击，天火！');
change(7, 167, "They're gonna crash!", '他们要撞上了！');
change(7, 171, 'He should try to land...', '他应该试着降落……');
migration(7, 's1e07-dialogue-splits-v1', [['s1e07-0075','s1e07-0173'],['s1e07-0075','s1e07-0174'],['s1e07-0075','s1e07-0175'],['s1e07-0155','s1e07-0176'],['s1e07-0161','s1e07-0177'],['s1e07-0161','s1e07-0178']]);

// Episode 8: apply the already page-checked source review, including three lost turns.
change(8, 8, "This is exciting, Spike! I've never been to a museum--", '真令人兴奋，斯派克！我还从没去过博物馆呢——');
change(8, 16, "I'm with you, Wheeljack! We could build robot versions of those oversized iguanas...(VO) If it's okay with Optimus Prime.", '我赞同，千斤顶！我们可以造出那些巨型鬣蜥的机器人版本……（画外音）只要擎天柱同意。');
change(8, 22, '(VO) And now fellow Autobots (and especially Optimus Prime) it gives me great pleasure to present', '（画外音）各位汽车人，尤其是擎天柱，我很高兴向大家介绍……');
change(8, 28, '(ad-libbed YELLS)', '（即兴喊叫）', 'SIDESWIPE / BLUESTREAK / PROWL');
change(8, 30, "You'll need help!!", '你需要帮忙！！', 'SPIKE');
insertAfter(8, 30, 104, 'SPARKPLUG', 'Spike!!', '斯派克！！');
change(8, 36, 'Just popped a few gaskets...Ratchet! C’mon, Grimlock! Try stepping on a "bug"!', '只是崩了几个垫圈……救护车！来呀，钢锁！试试踩扁这只“小虫”！');
change(8, 49, "Acknowledged, Hound! We will meet at the Falls in eight thousand astro-seconds! Autobots, transform! You, Bumblebee! Stay here and guard headquarters. (VO) Roll out!", '收到，猎犬！八千天文秒后在瀑布会合！汽车人，变形！大黄蜂，你留下来守卫总部。（画外音）出发！');
change(8, 51, '--Unless we are interrupted by the Autobots!', '——除非汽车人来打扰！');
change(8, 65, 'Bumblebee! Optimus ordered you to stay at headquarters!', '大黄蜂！擎天柱命令你留在总部！', 'SPIKE');
insertAfter(8, 65, 105, 'BUMBLEBEE', "(VO) I don't like to disobey. I had to do something. I hope Optimus won't be mad.", '（画外音）我也不想违抗命令，可我必须做点什么。希望擎天柱不会生气。');
change(8, 75, "I designed these new memory components to upgrade the Dinobots' brains. They'll make them smarter and easier to control...I hope!", '我设计了这些记忆元件来升级机器恐龙的大脑。它们会让机器恐龙更聪明、更容易控制……但愿如此！');
change(8, 81, 'Save leader?!', '救首领？！', 'GRIMLOCK');
insertAfter(8, 81, 106, 'SLUDGE', 'Uh...Uh, maybe we should?', '呃……呃，也许我们该去？');
change(8, 103, 'Indeed. Sometimes even the wisest of men and machines can be in error. I have no reprimand for Wheeljack or Bumbleebee. As for the Dinobots... ...they have proven their value. The Dinobots shall remain among us!', '确实如此。即使最聪明的人和机器也会犯错。我不会责备千斤顶或大黄蜂。至于机器恐龙……他们已经证明了自己的价值，将继续留在我们中间！');
migration(8, 's1e08-dialogue-splits-v1', [['s1e08-0030','s1e08-0104'],['s1e08-0065','s1e08-0105'],['s1e08-0081','s1e08-0106']]);

for (const n of [6, 7, 8]) {
  episodes[n].dialogue.forEach((line, index) => { line.order = undefined; });
  episodes[n].lines = episodes[n].dialogue.length;
  episodes[n].contentReview.date = '2026-12-10';
  episodes[n].contentReview.version = 1;
  episodes[n].contentReview.status = 'partial';
  episodes[n].contentReview.scope = 'Targeted PDF-page checks; corrected verified merged turns, speaker labels, and selected translations. Full episode review remains pending.';
  write(file('episodes', n), episodes[n]);
  translations[n].kind = 'machine-reference';
  write(file('translations', n), translations[n]);
}
const catalog = read(path.join(root, 'dist/data/catalog.json'));
for (const n of [6, 7, 8]) catalog.episodes.find(item => item.id === `s1e${String(n).padStart(2, '0')}`).lines = episodes[n].lines;
write(path.join(root, 'dist/data/catalog.json'), catalog);
console.log('Applied verified dialogue splits and selected corrections for episodes 6–8. Full audit status remains partial.');

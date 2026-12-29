// Approved Episode 1 corrections. Bulk data rewrite; never modifies other episodes.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const episodePath = path.join(root, 'dist/data/episodes/s1e01.json');
const translationPath = path.join(root, 'dist/data/translations/s1e01.json');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const beforeEpisode = fs.readFileSync(episodePath), beforeTranslation = fs.readFileSync(translationPath);
if (hash(beforeEpisode) !== '7bed5a152894cd02118b5538619e00342146dc158df0098a81a90568c384817a' || hash(beforeTranslation) !== '3c79f3f929633bd5028eb43dd037ddd091f6632d8d8596c0acd0696d95606491') throw Error('Apply only once to the reviewed baseline');
const episode = JSON.parse(beforeEpisode), translation = JSON.parse(beforeTranslation);
const review = read(path.join(__dirname, 'episode-01-review-v2.json'));
const zh = {
 '0001':'数百万年前，在赛博坦星球上就存在着生命！但那并不是我们今天所熟悉的生命形式。城市里居住着能够思考、拥有情感的智能机器人。他们被称为汽车人和霸天虎。然而，残暴的霸天虎只有一个目标：彻底统治一切。他们企图消灭热爱和平的汽车人。一场正义与邪恶之间的战争席卷了赛博坦，摧毁所到之处的一切，耗尽了这个星球曾经丰富的能源。濒临灭绝的汽车人为求生存而英勇奋战。',
 '0002':'这些导体里的能量，连一个 Quartex 都撑不到！',
 '0004':'这些用完之后怎么办？',
 '0005':'现在顾不上那个了。嘿，咱们先回铁堡吧。',
 '0006':'装上来！',
 '0008':'快到通往铁堡的桥了。还差一个 megamile！',
 '0012':'擎天柱说过，我们会遇到这种日子的！',
 '0014':'我现在信了！',
 '0015':'我们必须把这些能量导体运回铁堡。',
 '0017':'借个道，行吗？',
 '0018':'追上他们！',
 '0021':'嗯……我想是后轴出了问题。',
 '0025':'激光鸟，准备起飞。目的地：铁堡。执行 assimilation 行动。激光鸟，汽车人警报。未暴露。继续观察。',
 '0026':'有收获吗，爵士？',
 '0027':'没有。赛博坦北部黑得跟传动轴里面一样！',
 '0030':'你们一准备好，就出发。',
 '0032':'汽车人准备起飞了，威震天！',
 '0033':'我们也准备好了。震荡波！',
 '0034':'威震天，有何命令？',
 '0035':'你留下来。我把赛博坦交给你了，震荡波！',
 '0036':'放心吧，威震天。赛博坦会保持你离开时的样子。',
 '0039':'红蜘蛛，只有少数出类拔萃者才能当领袖。',
 '0041':'绝不……绝不！',
 '0042':'准备起飞！所有系统准备就绪。',
 '0044':'接通！',
 '0052':'大家抓稳了！',
 '0054':'我们……我们的动力正在减弱。',
 '0055':'爵士！铁皮！去操作激光炮！',
 '0057':'开火！',
 '0059':'Viewtrex 报告！我们被跟踪了！',
 '0062':'紧跟着他们！',
 '0063':'干脆把他们轰掉吧——他们已经发现我们了！',
 '0064':'不，我要弄清他们在找什么。准备使用牵引光束！',
 '0065':'他们用磁力连上了我们！我甩不掉他们！',
 '0067':'没反应！能量耗尽了。',
 '0068':'放下登舰通道。',
 '0073':'G 力正把我们往下拖！',
 '0081':'省点能量吧。汽车人的最后一次飞行已经结束了。',
 '0082':'谢了，擎天柱，让我搭了趟便车。可惜你不能继续同行了。',
 '0085':'我们就在这里扎营。这些岩石将作为我们的行动基地。声波，拟定一艘新太空巡洋舰的设计方案。红蜘蛛，把这片地方清理成施工场地。',
 '0091':'轰隆隆，启动打桩机。执行破坏行动！',
 '0094':'但霸天虎肯定也知道。所以我们要找到他们，阻止他们。探长！',
 '0095':'我在这儿，擎天柱。',
 '0097':'放我出去吧，擎天柱。我会把他们找出来。',
 '0098':'我也去！我要狠狠踹某个霸天虎的涡轮增压器！',
 '0099':'冷静点，飞过山。先找到他们，我们以后再对付他们。祝你们好运！',
 '0101':'听着，红蜘蛛，威震天强大而冷酷。没人能打败他……你永远成不了我们的领袖。',
 '0103':'是吗？可威震天没有弱点。',
 '0104':'等着瞧吧。现在把这里震一震。真让我佩服！',
 '0105':'这里和赛博坦可真不一样。',
 '0106':'可别爱上这里，探长。我们不会待很久的！',
 '0107':'你闻到什么了吗，飞过山？',
 '0109':'我闻到了。我想我们找到霸天虎了。跟我来。',
 '0111':'咱们下去，把他们的铁皮揍弯！',
 '0112':'收收油门，飞过山。记住擎天柱说的：只找到他们就行。',
 '0116':'我们可以把能量集中到 Energon 管里，再把它们存进新太空巡洋舰。',
 '0118':'这些东西很重，惊天雷。为什么非得我们来搬？',
 '0119':'飞过山！你在干什么？',
 '0120':'我的瞄准镜已经正对着威震天了。',
 '0126':'声波，派激光鸟去调查。',
 '0127':'激光鸟，准备起飞。航向东北。',
 '0128':'这下你闯祸了！',
 '0129':'快开溜！上面那是什么东西？',
 '0130':'不知道，可我们好像甩不掉它。',
 '0131':'我们分头走。它没法同时追我们两个。',
 '0132':'对！至少有一个能回到擎天柱那里。油门踩到底！跟在我后面吃灰吧，鸟脑袋！',
 '0133':'你连拿月光都打不中汽车人！尝尝这个——可有你受的！',
 '0134':'你还真不肯放弃，是吧？救命！',
 '0136':'他们打中你哪儿了？',
 '0137':'我……我想是我的……传动系统受损了。',
 '0139':'我……我想不行。',
 '0140':'是啊，没错！Hauler，把他拉上来！',
 '0142':'威震天也不敢相信。我还以为他听说后会气炸呢。嘿，那是什么？',
 '0144':'好，照相机，看看你能看见什么！惊天雷呼叫声波……惊天雷呼叫声波……',
 '0145':'请讲，惊天雷。',
 '0146':'有外来车辆接近！可能是汽车人！',
 '0147':'放出机器狗！',
 '0153':'擎天柱，我们听到的就这些。他们打算把能量装进某种立方体里，再运回赛博坦。',
 '0154':'爵士，组织一支战斗小队。我们去追他们。',
 '0155':'警车、开路先锋、千斤顶、铁皮、幻影、飞毛腿、横炮！汽车人，启动引擎！准备好了，擎天柱。',
 '0156':'出发！',
 '0157':'威震天……激光鸟回来了。他找到了一个能源来源。',
 '0159':'帮我一把，斯派克。得把钻头提起来，再冲洗一下。',
 '0160':'好的，爸爸。我去拿 bailer。',
 '0161':'俯冲！俯冲！',
 '0164':'大家快走！',
 '0165':'快走！',
 '0166':'住手！放开我爸爸！',
 '0167':'斯派克！',
 '0168':'红蜘蛛，启动 null ray，快！声波，准备能量块。',
 '0170':'红蜘蛛，你这个蠢货！这些只是我们所需能量的一小部分。我们必须把地球的资源榨干！',
 '0172':'霸天虎，变形！变形！擎天柱，别插手！',
 '0173':'投降吧，威震天。',
 '0175':'再见，擎天柱。好好游个泳吧。送你点东西暖暖身子。（笑）',
 '0180':'撑住，Huffer！我来了！'
};
const expected = review.translationFindings.map(item => item.id).sort();
const mapped = Object.keys(zh).map(suffix => `s1e01-${suffix}`).sort();
if (JSON.stringify(expected) !== JSON.stringify(mapped)) throw Error('Every reviewed entry needs an explicit final translation');
const english = {
 '0020': 'You all right?',
 '0037': "Excellent! Now it's merely a matter of time until Optimus Prime admits defeat!",
 '0077': 'Quickly, we must revive other Decepticons! Much time has passed...we are on a planet far from Cybertron...but our mission has not changed.',
 '0121': "Who could be firin' on us!",
 '0179': "I can't lift it! Too heavy! Grab on to me. Keep your heads above the water.",
 '0180': "Hold on, Huffer! I'm comin'!"
};
const changes = [];
for (const line of episode.dialogue) {
 const suffix = line.id.slice(-4);
 if (english[suffix]) {
  changes.push({id:line.id,field:'en',before:line.en,after:english[suffix]});
  line.sourceEn = line.en;
  line.en = english[suffix];
 }
 if (suffix === '0011') {
  changes.push({id:line.id,field:'speaker',before:line.speaker,after:'DECEPT.LEADER'});
  line.sourceSpeaker = 'DECEPT. LEADER'; line.speaker = 'DECEPT.LEADER';
 }
 if (suffix === '0135' || suffix === '0152') line.lineType = 'vocalization';
 if (zh[suffix]) translation.lines[line.id] = zh[suffix];
 // Normalize the same place name across Episode 1, including unchanged sentences.
 translation.lines[line.id] = translation.lines[line.id].replaceAll('塞伯坦', '赛博坦');
}
translation.lines['s1e01-0135'] = '（鸟鸣声）';
translation.lines['s1e01-0152'] = '（喊叫声）';
translation.kind = 'reviewed-reference';
translation.reviewedAt = '2026-12-08';
translation.review = 'Episode 1 PDF-based second-pass review; unofficial reference, not a performed-audio transcription.';
translation.lineNotes = {
 's1e01-0002': 'Quartex 是原稿中的科幻时间单位，此处不指定时长。',
 's1e01-0008': 'megamile 为原稿的科幻距离用语，保留原词，不作未经确认的换算。',
 's1e01-0025': 'assimilation 与 Autobot alert 为原稿中的任务口令，具体含义待进一步确认；Iacon 统一译作铁堡。',
 's1e01-0044': '飞船启动时的应答口令，不能按“联系方式”理解。',
 's1e01-0059': 'Viewtrex 为原稿用语，暂保留英文名称。',
 's1e01-0116': '原稿写作 Energon tubes，未改成后文的 Energon cubes。',
 's1e01-0133': 'gas 可带有“有趣、刺激”的口语意味，也可能与场景中的气体形成双关；未指定武器型号或气体种类。',
 's1e01-0140': 'Hauler 是拖车角色；这里被拉上来的是受伤的探长。',
 's1e01-0160': 'bailer 是本段钻井场景的器具名称，具体中文术语待确认，暂保留原词。',
 's1e01-0168': 'null ray 为武器专名，暂保留原词。',
 's1e01-0175': '“暖暖身子”是威震天纵火时的讽刺，并非善意帮助。',
 's1e01-0180': '对白稿 Juffer / conin 的错拼已依据完整剧本修正为 Huffer / comin’。'
};
episode.contentReview = {date:'2026-12-08',version:2,scope:'Episode 1 only; original PDF provenance retained; no animation-audio comparison',englishCorrections:changes,vocalizations:['s1e01-0135','s1e01-0152']};
const originals = JSON.parse(beforeEpisode).dialogue;
if (episode.dialogue.length !== 181 || episode.dialogue.some((line,i) => line.id !== originals[i].id || line.page !== originals[i].page)) throw Error('Stable IDs, ordering and PDF page provenance must not change');
const archiveDir = path.join(__dirname,'episode-01-before-20261208');
fs.mkdirSync(archiveDir);
fs.writeFileSync(path.join(archiveDir,'episode.json'),beforeEpisode);
fs.writeFileSync(path.join(archiveDir,'translation.json'),beforeTranslation);
fs.writeFileSync(episodePath,JSON.stringify(episode,null,2)+'\n');
fs.writeFileSync(translationPath,JSON.stringify(translation,null,2)+'\n');
const translationChanges = Object.keys(translation.lines).filter(id => translation.lines[id] !== JSON.parse(beforeTranslation).lines[id]);
const applied = {date:'2026-12-08',scope:'Episode 1',reviewedEntriesApplied:expected.length,translationChanges,englishAndSpeakerCorrections:changes,stableIds:true,stableOrder:true,sourceProvenanceRetained:true,deployed:false};
fs.writeFileSync(path.join(__dirname,'episode-01-applied.json'),JSON.stringify(applied,null,2)+'\n');
console.log(JSON.stringify({translationChanges:translationChanges.length,englishCorrections:Object.keys(english).length,speakerCorrections:1,stableIds:true}));

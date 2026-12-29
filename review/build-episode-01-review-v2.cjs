// Audit artifacts only. Does not import the old builder or alter/deploy site data.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const episodePath = path.join(root, 'dist/data/episodes/s1e01.json');
const translationPath = path.join(root, 'dist/data/translations/s1e01.json');
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const previous = read(path.join(__dirname, 'episode-01-review.json'));
const evidence = read(path.join(__dirname, 'episode-01-evidence-v2.json'));
const episode = read(episodePath);
const translations = read(translationPath).lines;
if (hash(episodePath) !== previous.baseline.episodeSha256 || hash(translationPath) !== previous.baseline.translationSha256) throw Error('Baseline changed');
if (evidence.englishDifferences.length || evidence.sourceTurnCount !== 181) throw Error('Inspect source comparison');

// Codes classify the reason, not a count of independent hard errors.
const labels = { meaning: '词义或句意需修正', naming: '名称或译法需统一', context: '结合语境优化（非逐字硬错）', pending: '术语或原稿仍待确认' };
const naming = new Set(['0008','0012','0033','0035','0094','0095','0106','0107','0118','0119','0126','0127','0144','0154','0155']);
const contextual = new Set(['0017','0030','0039','0044','0059','0068','0104','0111','0140']);
const findings = new Map(previous.translationFindings.map(item => [item.id, {...item, category: naming.has(item.id.slice(-4)) ? 'naming' : contextual.has(item.id.slice(-4)) ? 'context' : 'meaning', carriedFromV1: true}]));
function set(suffix, proposedZh, reason, category = 'meaning') {
  const id = `s1e01-${suffix}`;
  const line = episode.dialogue.find(item => item.id === id);
  if (!line) throw Error(id);
  findings.set(id, {id, pdfPage: line.page, en: line.en, currentZh: translations[id], proposedZh, reason, category, carriedFromV1: findings.has(id)});
}

// Reconsider proposals from the first review rather than treating them as final subtitles.
set('0008', '快到通往铁堡（Iacon）的桥了。还差一个 megamile！', 'Iacon 前后译成 Iacon、艾肯、伊肯，应统一。megamile 保留科幻距离用语；没有充分依据把“一兆英里”认定为唯一错误译法，也不擅自给出换算。', 'naming');
set('0017', '借个道，行吗？', 'Full Script 物理第 4 页完整画面显示千斤顶以旋转撞角突破路障；cut in 在这里带有插入/切入的动作双关，不是插话。中文是语境建议，不冒充官方字幕。', 'context');
set('0039', '红蜘蛛，只有少数出类拔萃者才能当领袖。', 'select few 是少数精英/出众者；撤回上轮可能让人误解为具体选举或选拔的“被选中的人”。原译“曾领导过”也误解了 ever lead。');
set('0044', '接通！', '接在 Ignition 后的飞船启动应答，不是名词“联系方式”。“接通”是保守语境译法，不确定具体是电路、点火接点还是启动口令。', 'context');
set('0059', 'Viewtrex 报告！我们被跟踪了！', 'Viewtrex 是原稿装置/系统用语，不应拆成“查看 trex”。正式本地化名未核定，保留原文。', 'context');
set('0111', '咱们下去，把他们的铁皮揍弯！', '承接机器人交战的挑衅；补回上轮建议漏掉的 Let’s（咱们/我们），不是普通金属加工。', 'context');
set('0140', '是啊，没错！Hauler，把他拉上来！', 'Full Script 物理第 37-39 页清楚写出 Hauler 是拖车角色，牵引的是受伤的 Hound，台词为 Pull ’im up。支持“他”而非“他们”；对白稿 em 的拼写仍应保留来源记录。Hauler 的正式中文译名不擅定。', 'context');
set('0180', '撑住，Huffer！我来了！', '对白稿误写 Juffer / conin；Full Script 物理第 54 页、印刷页 52 可见 Brawn: Hold on, Huffer - I’m comin’!，且场景明确是 Brawn 游向被困的 Huffer。现译“我是科宁”语义错误。Huffer 中文名待全站名称表统一，不再造“尤弗”。');

// New findings from reading all 181 English/Chinese pairs again.
set('0001', '但那并不是我们今天所熟悉的生命形式。〔其余旁白沿原意整理，Cybertron 的中文译名全篇统一。〕', 'But not life as we know it today 中 life 是生命/生命形式，不是“生活”；只给出需替换的片段，不把这段建议误当整段旁白。');
set('0002', '这些导体里的能量，连一个 Quartex 都撑不到！', 'a Quartex 是维持时长，不是被供养的对象；“来维持 Quartex”易误解。保留原稿科幻单位，不臆造具体时长。');
set('0005', '现在顾不上那个了。嘿，咱们先回铁堡（Iacon）吧。', 'Can’t worry about that now 表示眼下顾不上/无法操心，不是“不用担心这个了”；Iacon 译名同步统一。');
set('0015', '我们必须把这些能量导体运回铁堡（Iacon）。', '与第 5、8、25 段的同一地名统一；艾肯不作为独立地点。', 'naming');
set('0021', '嗯……我想是后轴出了问题。', '承接 You all right? 的受伤回答；原译“我想这是我的后轴”没有体现所指是后轴受损。', 'context');
set('0025', '激光鸟，准备起飞。目的地：Iacon。执行“同化”行动。激光鸟，汽车人警报。未暴露。继续观察。〔中间任务口令待成片语境复核。〕', '至少应统一 Laserbeak/Iacon；Operation 在任务指令中不是“操作”，Disclosure averted 是避免暴露而非“避免了披露”。assimilation 和 Autobot alert 的具体任务含义不能仅凭这份对白确定，故整段保留待核标记。', 'pending');
set('0034', '威震天，有何命令？', 'Megatron 为呼语，原译拆成“你的命令是什么？威震天？”使角色名变成另一个问题。');
set('0042', '准备起飞！所有系统准备就绪。', 'All systems go 表示已就绪/可启动，不只是“所有系统都运行”。');
set('0052', '大家抓稳了！', '面对小行星相撞和飞船震动时 Hang on 是抓牢/稳住；原译“坚持住”并非任何场景都错，此处改为更具体的动作提示。', 'context');
set('0054', '我们……我们的动力正在减弱。', '飞船动力系统场景中的 power 不是一般体力“力量”。');
set('0064', '不，我要弄清他们在找什么。准备使用牵引光束！', 'what they’re after 承接寻找能源任务；原译“追求什么”过于抽象。tractor beam 在此是牵引手段，不是单独名词列表。', 'context');
set('0067', '没反应！能量耗尽了。', '承接 Fire the laser 的执行结果，Nothing! 表示激光炮没有反应，不是“没什么”。');
set('0081', '省点能量吧。汽车人的最后一次飞行已经结束了。', '机器人说 energy 可兼有“省省力气”意味；此处更贴合能量及威震天认为对手已毁灭的语气。原译不是独立硬错。', 'context');
set('0085', '我们就在这里扎营。这些岩石将作为我们的行动基地。声波，拟定一艘新太空巡洋舰的设计方案。红蜘蛛，把这片地方清理成施工场地。', 'Soundwave / Starscream 后为直接命令，不是“红蜘蛛将……”的第三人称陈述；plans 在造船语境中是方案/设计。');
set('0101', '听着，红蜘蛛，威震天强大而冷酷。没人能打败他……你永远成不了我们的领袖。', 'Look 作为引起注意的话语标记是“听着/你看”，不是“看红蜘蛛”的观看指令。');
set('0103', '是吗？可威震天没有弱点。', 'not Megatron 承接 Everyone has a weakness，是省略“威震天没有弱点”，不是身份否定“不是威震天”。');
set('0116', '我们可以把能量集中到 Energon 管里，再把它们存进新太空巡洋舰。〔Energon 的统一中文名称另定。〕', 'Energon 尚未本地化，宜统一术语；对白源确实是 tubes，不应因后文 cubes 就把英文擅改成 cubes。保留 Energon 原文，不擅造器具中文名。', 'pending');
set('0133', '你连拿月光都打不中汽车人！尝尝这个——够你受的！〔gas 的气体/有趣双关待画面确认。〕', '整句为嘲讽，原译“这是气体”丢掉语气。原稿可见 Moonbeam 与 gas，但不能无画面就指定武器型号或气体成分；建议中文不是唯一标准译法。', 'context');
set('0137', '我……我想是我的……传动系统受损了。', '承接哪里受伤，it’s my drive train 不是在介绍“这是我的传动系统”。', 'context');
set('0139', '我……我想不行。', '回答 Can you transform?，so 代指能否变形，原译“我不这么认为”生硬但不能一概判为语义错误。', 'context');
set('0146', '有外来车辆接近！可能是汽车人！', 'Possible Autobot 为判断车辆可能属于汽车人，不是“可能的汽车人”这种名词堆叠。');
set('0153', '擎天柱，我们听到的就这些。他们打算把能量装进某种立方体里，再运回赛博坦。', 'Prime 在此还是擎天柱；Cybertron 与全篇保持同一中文名，不应部分段落保留 Prime。', 'naming');
set('0157', '威震天……激光鸟回来了。他找到了一个能源来源。', '同一 Laserbeak 角色应与第 25、126、127 段统一，不能有时当作普通“激光喙”。', 'naming');
set('0160', '好的，爸爸。我去拿 bailer。〔钻井用器具，具体中文术语待核，不定为普通水桶。〕', 'Full Script 物理第 46 页明确海上钻井、提升钻头场景，不能仅凭常见义就确定是普通“水桶”；当前不强行给专业器具定名。', 'pending');
set('0161', '俯冲！俯冲！', 'Full Script 物理第 47 页写明空中的霸天虎向钻井平台 DIVE；因此不是潜水。');
set('0164', '大家快走！', '受袭时呼喊 Come on，不宜无差别译成比赛式“加油”；具体动作以成片为准。', 'context');
set('0165', '快走！', '承接袭击场景的催促，属于语境优化，不把所有 Come on 一律改成同一句。', 'context');
set('0168', '红蜘蛛，启动 null ray，快！声波，准备能量块。〔武器中文名待统一。〕', 'null ray 为武器专名，“无效射线”容易误解为没有效力的射线；无已核定译名时保留原文，不凭印象制造官方名称。', 'pending');
set('0172', '霸天虎，变形！变形！擎天柱，别插手！', '连续两个 transform 是同一命令，不能一次变身一次普通“转换”；Prime 仍为角色名。');
set('0175', '再见，擎天柱。好好游个泳吧。送你点东西暖暖身子。（笑）', 'Prime 译名补齐；原稿“保暖”是威震天制造火灾时的讽刺，可加语气提示，不能误当善意帮助。', 'naming');

const ordered = [...findings.values()].sort((a, b) => a.id.localeCompare(b.id));
const counts = Object.fromEntries(Object.keys(labels).map(code => [code, ordered.filter(item => item.category === code).length]));
const sourceIssues = previous.sourceIssues.map(item => item.id === 's1e01-0180' ? {...item, suggested: "Hold on, Huffer! I’m comin’!", confidence: 'high with Full Script physical p54 / printed p52 corroboration; not a performed-audio verification'} : item);
const report = {
  reviewedAt: '2026-12-08', version: 2,
  scope: 'Episode 1 only. Audit report, not changes or deployment. All 181 English/Chinese pairs reread.',
  sources: [previous.source, {filename: episode.sources[1].filename, sha256: episode.sources[1].sha256, role: 'context corroboration only; not replacement dialogue master', relevantPhysicalPagesVisuallyChecked: [4,37,38,39,46,47,54]}],
  visualCoverage: Array.from({length: 9}, (_, index) => ({pdfPage: index + 1, inspectedAgain: true, image: `work/pdf-review/01/page-${index + 1}.png`})),
  independentEvidence: evidence,
  baseline: previous.baseline,
  conclusion: {sourceAndWebTurns: 181, normalizedEnglishDifferences: 0, wholeTurnOmissionsOrReorderingFound: 0, speakerLabelTruncations: 1, allTranslationIdsPresent: episode.dialogue.every(line => typeof translations[line.id] === 'string' && translations[line.id].trim()), translationReviewEntries: ordered.length, newEntries: ordered.filter(item => !item.carriedFromV1).length, categoryCounts: counts, countWarning: 'Review entries are not a count of proven hard translation errors: includes naming, style/context, and pending terms.'},
  webFindings: previous.webFindings,
  sourceIssues,
  correctionsToPreviousReview: [
    'Juffer/conin now has direct local Full Script corroboration for Huffer/comin’.',
    's1e01-0039 select few should not imply an election; narrowed to a select/elite minority.',
    's1e01-0111 proposal now preserves Let’s; previous proposed wording lost the inclusive subject.',
    's1e01-0140 singular referent corroborated by towing Hound in Full Script pp37-39, not guessed from em.',
    's1e01-0017 action/cutting pun corroborated by spinning battering ram in Full Script p4.',
    'megamile was not proven mistranslated merely because no conversion was given; no arbitrary numerical conversion.',
    'The earlier 65 entries included normalization/style suggestions, not 65 equally certain semantic errors.',
    'Do not merge draft Full Script speech, omissions, or speaker differences into dialogue transcription without verifying the performed episode.'
  ],
  translationFindings: ordered,
  perTurnCoverage: episode.dialogue.map(line => ({id: line.id, sourcePage: line.page, englishNormalizedMatches: true, chineseRead: true, reviewCategory: findings.get(line.id)?.category ?? 'no additional issue flagged in this pass'})),
  preservedSourceConventions: previous.preservedSourceConventions,
  applied: false, deployed: false,
  remainingLimits: 'No frame-by-frame final animation/audio check; original dialogue PDF contains errors, and Full Script is a different draft. Quartex/megamile conversions, Viewtrex/Hauler localization, operation assimilation/Autobot alert, gas pun, bailer and null ray need explicit terminology/context decisions. No claim of zero remaining errors or official subtitle equivalence.'
};
fs.writeFileSync(path.join(__dirname, 'episode-01-review-v2.json'), JSON.stringify(report, null, 2) + '\n');
const out = [
  '第一集第二轮复核清单（2026-12-08）',
  '仅核对第一集，没有修改网页或上线。保留上一轮报告，当前以 v2 为准。',
  '范围：对白稿 9 页全部重新目视检查；181 段英文、中文逐段重读；完整剧本仅抽查第一集相关场景。',
  '', '一、结果',
  '1. 独立重新提取对白稿，181 段与网页英文逐段、按序比较；仅正规化引号、省略号和空白后，没有正文差异。未发现整段漏句、重复或乱序。',
  '2. 角色名截短 1 处：s1e01-0011，DECEPT.LEADER 被网页存成 DECEPTICON；LEADER 在 PDF 标签换行处丢失。',
  '3. 线上英文、译文分别 HTTP 200，内容与本机被核对文件完全一致。',
  '4. 原稿错拼依然存在：allright / its / firein’ / heavey / Grap / Juffer / conin。应区分来源错误与网页录入错误。',
  '5. 中文仍有真实错译和术语问题，不能判定为“没有错误”。',
  `6. 当前清单 ${ordered.length} 段，其中新增 ${ordered.filter(item => !item.carriedFromV1).length} 段；包含${Object.entries(counts).map(([code, count]) => `${labels[code]} ${count}`).join('，')}。这些数字不是独立硬错总数。`,
  '', '二、相较上一轮新增的重要证据和自我修正',
  '1. Dive! 不是潜水：完整剧本物理第 47 页明确是空中霸天虎向平台俯冲。',
  '2. 结尾 Huffer / comin’ 已获完整剧本物理第 54 页（印刷页 52）支持；“尤弗/我是科宁”不可保留。',
  '3. Hauler 是拖车角色；第 37-39 页显示拉起受伤的探长，“他”有依据，不是凭空把 em 改为单数。',
  '4. Mind if I cut in? 的动作双关获第 4 页旋转撞角突破路障说明支持。',
  '5. 上轮 select few 译成“被选中的人”容易暗示具体选拔，改为“少数出类拔萃者”。',
  '6. 上轮 Let’s get down there 的建议漏了“咱们”，已在清单中补回。',
  '7. megamile 无可靠换算，不能仅凭印象把“一兆英里”算成确定硬错；保留科幻单位。',
  '', '三、来源和版本边界',
  `对白主依据：${episode.source}`, `上下文辅助：${episode.sources[1].filename}`,
  '完整剧本与对白转录稿不是相同版本，不据此擅增台词或替换角色标签。THUNDER 等源标签可通过显示别名统一，但必须保留原稿。',
  'YELL、Squawk 和 ADLIB FIGHTING 应分别作为喊叫、鸟叫或表演说明处理，不视为漏掉的正常口述台词。',
  '未逐帧对照成片音轨，不能保证原稿本身绝对无错，也不把建议称为官方字幕。',
  '', '四、逐段清单（候选译文，不直接写入网站；方括号为复核注释，不是应展示给学习者的正式译文）'
];
for (const item of ordered) out.push('', `${item.id} / 对白 PDF 第 ${item.pdfPage} 页 / ${labels[item.category]} / ${item.carriedFromV1 ? '上轮条目复查' : '本轮新增'}`, '英文：' + item.en, '现有：' + item.currentZh, '建议：' + item.proposedZh, '说明：' + item.reason);
out.push('', '五、后续修正原则', '先修确定的错义和角色标签，再统一人名与术语；不确定词保留原文或注释，不能将猜测包装成定稿。', '实际修正时保留 s1e01-0001 至 s1e01-0181 的稳定 ID，避免影响本地收藏和学习记录。', '本报告并非上线回执：网页数据和服务器在本轮均未修改。');
fs.writeFileSync(path.join(__dirname, 'episode-01-review-v2.txt'), out.join('\n') + '\n');
console.log(JSON.stringify({turns: 181, findings: ordered.length, newEntries: report.conclusion.newEntries, categories: counts, applied: false, deployed: false}));

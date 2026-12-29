// Read-only audit of Episode 1. Writes review artifacts only, never changes site data.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const episodePath=path.join(root,'dist/data/episodes/s1e01.json');
const translationPath=path.join(root,'dist/data/translations/s1e01.json');
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const episode=JSON.parse(fs.readFileSync(episodePath,'utf8'));
const translations=JSON.parse(fs.readFileSync(translationPath,'utf8')).lines;
if(sha(episodePath)!=='7bed5a152894cd02118b5538619e00342146dc158df0098a81a90568c384817a'||sha(translationPath)!=='3c79f3f929633bd5028eb43dd037ddd091f6632d8d8596c0acd0696d95606491')throw Error('Audited baseline changed; review again');
const suggestions={
  '0004':['这些用完之后怎么办？','And when these run out? 是追问后续怎么办，不是在问何时用完。'],
  '0006':['装上来！','Load up 在搬运能量导体的场景中是装载，不是软件“加载”。'],
  '0008':['我们快到通往铁堡的桥了，还差一个 megamile。','Iacon 译名应统一；megamile 为剧中距离用语，不宜无说明译成“一兆英里”。'],
  '0012':['擎天柱说过，我们会遇到这种日子的！','Prime 是角色称呼，不应保留为未处理的普通英语词。'],
  '0014':['我现在信了！','I do now 接前文 believe him，意为现在相信，不是“知道”。'],
  '0017':['借个道，行吗？','驾车避让场景中的 cut in 不是“插话”；应按动作语境翻译。'],
  '0018':['追上他们！','After them! 是追击命令，不是“追随他们”。'],
  '0026':['有收获吗，爵士？','Any luck? 询问任务进展，不是“好运吗”。'],
  '0027':['没有。赛博坦北部黑得跟传动轴里面一样！','Negative 是否定回答，不是形容情绪“消极”。'],
  '0030':['你们准备好，就立即出发。','launch 在此是飞船出发，不是抽象“启动”产品。'],
  '0032':['汽车人准备起飞了，威震天！','set to launch 在飞船场景中不是“即将推出”。'],
  '0033':['我们也准备好了。震荡波！','Shockwave 是角色名；应与本站角色词典统一，不译成普通物理名词“冲击波”。'],
  '0035':['你留下来。我把赛博坦交给你了，震荡波！','同一角色名称应统一。'],
  '0036':['放心吧，威震天。赛博坦会保持你离开时的样子。','as you leave it 指保全赛博坦现状，不是“当你离开时继续存在”。'],
  '0039':['红蜘蛛，只有少数被选中的人才能成为领袖。','only a select few 指少数被选中的人，原译丢失限定意义。'],
  '0041':['绝不……绝不！','对将来当领袖的说法作强烈否定，不是回顾过去“从来没有”。'],
  '0044':['接通！','飞船启动场景中的 Contact 不是通讯录“联系方式”。'],
  '0055':['爵士！铁皮！去操作激光炮！','Jazz 是角色名；man the gun 是操作武器，不是“来人拿枪”。'],
  '0057':['开火！','武器射击命令，不是“着火了”。'],
  '0059':['Viewtrex 报告！我们被跟踪了！','Viewtrex 应保留为原稿专名，不得拆成“查看 trex”。'],
  '0062':['紧跟着他们！','飞行追踪场景中的 stay with them 指跟紧，不是待在一起。'],
  '0063':['干脆把他们轰掉吧——他们已经发现我们了！','blow them away 在武器语境中指摧毁，不是吹走。'],
  '0065':['他们用磁力连上了我们！我甩不掉他们！','shake them 指摆脱追踪/连接，不是“动摇他们”。'],
  '0068':['放下登舰通道。','boarding chute 是登舰设施，不是“登机槽”。'],
  '0073':['G 力正把我们往下拖！','原译完全丢失 G forces 的受力含义。'],
  '0082':['谢了，擎天柱，让我搭了趟便车。可惜你不能继续同行了。','Prime 应处理为角色名；Thanks for the ride 的动作关系被原译弄反。'],
  '0091':['轰隆隆，启动打桩机。执行破坏行动！','Rumble 是角色名，不是声音“隆隆声”。'],
  '0094':['但霸天虎肯定也知道。所以我们要找到他们，阻止他们。探长！','Hound 是角色名，不是“猎犬”。'],
  '0095':['我在这儿，擎天柱。','Prime 是角色名。'],
  '0097':['放我出去吧，擎天柱。我会把他们找出来。','Just turn me loose 是放我出去执行任务，不是“放开我的 Prime”。'],
  '0098':['我也去！我要狠狠踹某个霸天虎的涡轮增压器！','boot 在此为踢/踹，不是启动。'],
  '0099':['冷静点，飞过山。先找到他们，我们以后再对付他们。祝你们好运！','Easy 是劝冷静；Cliffjumper 是角色名，不是“悬崖跳水”。'],
  '0104':['等着瞧吧。现在把这里震一震。真让我佩服！','Rumble 用打桩机震动地面，shake things up 不是抽象“改变一下”。'],
  '0105':['这里和赛博坦可真不一样。','原译把 here 错接成“这里的赛博坦”。'],
  '0106':['可别爱上这里，探长。我们不会待很久的！','Hound 是角色名。'],
  '0107':['你闻到什么了吗，飞过山？','统一角色称呼。'],
  '0109':['我闻到了。我想我们找到霸天虎了。跟我来。','I do 回答是否闻到气味，不是“我愿意”。'],
  '0111':['下去，把他们的铁皮揍弯！','bend some metal 在机器人交战语境中是挑衅，不是普通金属加工。'],
  '0112':['收收油门，飞过山。记住擎天柱说的：只找到他们就行。','Prime 不是“总理”；Cliff Jumper 在此仍指飞过山。'],
  '0118':['这些东西很重，惊天雷。为什么非得我们来搬？','Thundercracker 是角色名，不是“雷霆”。'],
  '0119':['飞过山！你在干什么？','角色名被误译成“悬崖跳水者”。'],
  '0120':['我的瞄准镜已经正对着威震天了。','dead center 表示正中瞄准，不是取景器中“出现了正中心”。'],
  '0126':['声波，派激光鸟去调查。','Laserbeak 是角色名，应与本站词典统一。'],
  '0127':['激光鸟，准备起飞。航向东北。','专名统一；飞行 course heading 不是车辆“行驶”。'],
  '0128':['这下你闯祸了！','Now you’ve done it! 是责备惯用语，不是“现在你已经完成了”。'],
  '0129':['快开溜！上面那是什么东西？','burn rubber 是快速驾车离开的表达，不宜机械译为“燃烧橡胶”。'],
  '0130':['不知道，可我们好像甩不掉它。','shake it 指摆脱追击，不是“动摇它”。'],
  '0131':['我们分头走。它没法同时追我们两个。','split up 指分开行动，不是恋爱“分手”。'],
  '0132':['对！至少有一个能回到擎天柱那里。油门踩到底！跟在我后面吃灰吧，鸟脑袋！','accelerator down 是踩下油门，不是“加速器关闭”；Prime 为角色名。'],
  '0134':['你还真不肯放弃，是吧？救命！','Help! 是呼救，不是名词“帮助”。'],
  '0136':['他们打中你哪儿了？','战后检查伤势的问法，不是“他们从哪里找到你”。'],
  '0140':['是啊，好吧！Hauler！把他拉上来！','Hauler 在此为被呼叫的角色，不是泛指“搬运工”；译名应另核，不擅造正式中文名。'],
  '0142':['威震天也不敢相信。我还以为他听说后会气炸呢。嘿，那是什么？','Neither can Megatron 承接 can’t believe，不是“威震天也不能”。'],
  '0144':['好，照相机，看看你能看见什么！惊天雷呼叫声波……惊天雷呼叫声波……','Reflector / Thundercracker 都是角色名；to Soundwave 为无线电呼叫。'],
  '0145':['请讲，惊天雷。','Proceed 在无线电通话中是请继续报告；不是“继续惊雷”。'],
  '0147':['放出机器狗！','Ravage 是角色名，不是抽象动词“蹂躏”。'],
  '0154':['爵士，组织一支战斗小队。我们去追他们。','Jazz 为角色名，需统一翻译。'],
  '0155':['警车、开路先锋、千斤顶、铁皮、幻影、飞毛腿、横炮！汽车人，启动引擎！准备好了，擎天柱。','多个人名误译：Prowl→徘徊、Sunstreaker→飞燕、Sideswipe→侧击、Prime→总理。'],
  '0156':['出发！','Let’s roll 是出发命令，不是“让我们滚吧”。'],
  '0159':['帮我一把，斯派克。得把钻头提起来，再冲洗一下。','钻井场景中 bit 指钻头，不是“这一点”。'],
  '0166':['住手！放开我爸爸！','Leggo 是 let go 的口语形式，不是“乐高”。'],
  '0167':['斯派克！','Spike 是人名，不是“秒杀”。'],
  '0170':['红蜘蛛，你这个蠢货！这些只是我们所需能量的一小部分。我们必须把地球的资源榨干！','You fool, Starscream! 是斥责，不是“你骗红蜘蛛”。'],
  '0173':['投降吧，威震天。','Give it up 为放弃抵抗的命令，不是“放弃威震天”。'],
  '0180':['先核对原稿错拼后再定译文；不可保留“坚持住，尤弗！我是科宁！”。','Juffer / conin 均为原稿疑似错拼；中文把它们当姓名音译，导致整句意义错误。']
};
const translationFindings=Object.entries(suggestions).map(([suffix,[proposedZh,reason]])=>{
 const id='s1e01-'+suffix;const line=episode.dialogue.find(x=>x.id===id);
 if(!line)throw Error(id);
 return {id,pdfPage:line.page,en:line.en,currentZh:translations[id],proposedZh,reason};
});
const report={
 reviewedAt:'2026-12-08',scope:'Episode 1 only; review only, no site edit or deployment',
 source:{filename:episode.source,sha256:'ecdc198c4ad9976c52300234ac217705d1deb2cac1b12d4249a28901766747ef',pages:9},
 baseline:{url:'https://api.cassetteeeeee.top/g1-english/',episodeSha256:sha(episodePath),translationSha256:sha(translationPath),publicMatchesLocal:true},
 visualCoverage:Array.from({length:9},(_,i)=>({pdfPage:i+1,evidence:`work/pdf-review/01/page-${i+1}.png`,status:i===0?'cover visually inspected':'complete page visually compared against all website turns'})),
 overall:{webTurns:181,pagesIncludingCover:9,wholeSpeakingTurnOmissionsFound:0,orderProblemsFound:0,crossPageJoinChecked:'s1e01-0118, PDF pages 6-7',speakerLabelTruncations:1,translationFindings:translationFindings.length},
 webFindings:[
  {id:'s1e01-0011',pdfPage:2,type:'speaker-label-truncated',current:'DECEPTICON',source:'DECEPT. LEADER (label wraps across two physical lines)',suggested:'DECEPT.LEADER',reason:'The source explicitly includes LEADER; it is not an unnamed generic Decepticon label.'},
  {id:'s1e01-0152',pdfPage:8,type:'performance-direction-in-learning-content',source:'WORKMAN #2: YELL',currentZh:translations['s1e01-0152'],suggested:'Display as a non-verbal/performance direction such as [YELL], not a spoken English sentence.',reason:'Source-faithful text, but YELL specifies vocal action rather than a character speaking the word yell.'},
  {id:'s1e01-0135',pdfPage:7,type:'non-verbal-vocalization',source:'LASERBEAK: Squawk.',suggested:'Distinguish a bird vocalization from normal spoken English; do not treat this as missing dialogue.'}
 ],
 sourceIssues:[
  {id:'s1e01-0020',pdfPage:2,original:'You allright?',suggested:'You all right?',kind:'source-spelling',confidence:'high'},
  {id:'s1e01-0037',pdfPage:3,original:'Now its merely a matter of time',suggested:"Now it’s merely a matter of time",kind:'source-grammar',confidence:'high'},
  {id:'s1e01-0077',pdfPage:5,original:'we are on planet far from Cybertron',suggested:'we are on a planet far from Cybertron',kind:'source-article-omission',confidence:'grammar suggestion, not an OCR correction'},
  {id:'s1e01-0121',pdfPage:7,original:"firein’",suggested:"firin’ / firing",kind:'source-spelling',confidence:'high; preserve intended colloquial register if correcting'},
  {id:'s1e01-0179',pdfPage:9,original:'Too heavey! Grap on to me.',suggested:'Too heavy! Grab on to me.',kind:'source-spelling',confidence:'high'},
  {id:'s1e01-0180',pdfPage:9,original:"Hold on, Juffer! I’m conin!",suggested:"Likely Hold on, Huffer! I’m comin’! / I’m coming!",kind:'source-name-and-spelling',confidence:'conin is not valid English; Juffer→Huffer needs separate source confirmation before altering the name'}
 ],
 preservedSourceConventions:[
  'THUNDER is printed in the PDF at s1e01-0023/0142/0144; not an OCR error. Any display alias to Thundercracker must preserve sourceSpeaker.',
  'PRIME, C. JUMPER and several source misspellings of role names already normalize to established display names; this is not missing dialogue.',
  'Gonna, wanna, gotta, Gimme and Leggo are deliberate colloquial forms, not automatically spelling errors.',
  'ADLIB FIGHTING on PDF page 9 is a direction and was correctly not appended to Megatron’s spoken text.',
  'Curly quotes, ellipsis glyphs, whitespace and line wrapping normalize without changing words.'
 ],
 translationFindings,
 applied:false,deployed:false,
 limits:'Checked the supplied Episode 1 dialogue transcription PDF, not frame-by-frame animation audio. Source transcription itself contains errors. No claim of zero errors in the original script or official-subtitle equivalence.'
};
fs.writeFileSync(path.join(__dirname,'episode-01-review.json'),JSON.stringify(report,null,2)+'\n');
const lines=[
 '第一集 PDF 与网页核对结果（2026-12-08）',
 '范围：第一集对白 PDF 全部 9 页（1 页封面 + 8 页正文），网页 181 段。其他集未继续核对或修改。',
 '状态：仅核对和拟定建议；没有修改网页台词、译文、账号数据或服务器。',
 '线上英文及译文文件已读取，SHA256 与本机被核对版本一致。',
 '',
 '结论',
 '1. 未发现整段口述台词漏掉或顺序颠倒；第 6-7 页跨页接续正确。',
 '2. 第 11 段角色标签被截短：原稿为 DECEPT. LEADER，网页为 DECEPTICON。',
 '3. YELL 与 Squawk 为喊叫/鸟叫表演信息，应区别于正常口述台词，而非简单当作一句英语练习。',
 '4. 原稿本身有 allright、its、firein’、heavey、Grap、Juffer、conin 等问题；不能把原稿全部照搬后称为规范英语。',
 `5. 中文参考译文记录了 ${translationFindings.length} 处优先修正项，包含词义、场景理解、人物名称和代词接续。`,
 '6. 没有对照成片音轨，因此不声称等同官方字幕或绝对零错。',
 '',
 '中文参考译文问题清单（段号按当前网页内部顺序）'
 ];
for(const item of translationFindings)lines.push('',`${item.id} / PDF 第 ${item.pdfPage} 页`,item.en,'现有：'+item.currentZh,'建议：'+item.proposedZh,'原因：'+item.reason);
fs.writeFileSync(path.join(__dirname,'episode-01-review.txt'),lines.join('\n')+'\n');
console.log(JSON.stringify({scope:'Episode 1',pages:9,turns:181,translationFindings:translationFindings.length,speakerLabelTruncations:1,sourceIssueGroups:report.sourceIssues.length,applied:false,deployed:false}));

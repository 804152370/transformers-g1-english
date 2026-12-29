const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base=path.join(root,'dist/data');
const changes=[],episodes=new Map(),translations=new Map(),nextIds=new Map();
for(let n=5;n<=16;n++){const id=`s1e${String(n).padStart(2,'0')}`;episodes.set(n,JSON.parse(fs.readFileSync(path.join(base,`episodes/${id}.json`),'utf8')));translations.set(n,JSON.parse(fs.readFileSync(path.join(base,`translations/${id}.json`),'utf8')));}
for(const [n,e]of episodes){if(e.contentReview?.recheck20261215)throw Error('Already applied: restore the recorded backup before replaying');nextIds.set(n,Math.max(...e.dialogue.map(l=>+l.id.slice(-4))));}
const id=(n,k)=>`s1e${String(n).padStart(2,'0')}-${String(k).padStart(4,'0')}`;
function fix(n,k,en,zh,speaker,page){const e=episodes.get(n),l=e.dialogue.find(x=>x.id===id(n,k));if(!l)throw Error(id(n,k));const before={...l,zh:translations.get(n).lines[l.id]};if(en!==null&&en!==l.en){l.sourceEn??=l.en;l.en=en;}if(speaker&&speaker!==l.speaker){l.sourceSpeaker??=l.speaker;l.speaker=speaker;}if(page)l.page=page;if(zh!==null)translations.get(n).lines[l.id]=zh;changes.push({id:l.id,before,after:{...l,zh:translations.get(n).lines[l.id]}});}
function insert(n,after,speaker,en,zh,page,copyFrom=after){const e=episodes.get(n),next=nextIds.get(n)+1,l={id:id(n,next),speaker,en,page};nextIds.set(n,next);const i=after===0?-1:e.dialogue.findIndex(x=>x.id===id(n,after));if(after!==0&&i<0)throw Error('Missing insert anchor');e.dialogue.splice(i+1,0,l);translations.get(n).lines[l.id]=zh;const tag=`${e.id}-recheck-20261215`;e.contentReview??={};e.contentReview.progressMigrations??=[];let m=e.contentReview.progressMigrations.find(x=>x.tag===tag);if(!m){m={tag,mappings:[]};e.contentReview.progressMigrations.push(m);}if(copyFrom)m.mappings.push({from:id(n,copyFrom),to:l.id,copy:true});changes.push({id:l.id,before:null,after:{...l,zh}});return next;}
// Decisions below are applied once to the reviewed snapshot. Never rerun after publication.
// E05: all 26 Dialogue PDF pages visually checked; PDF pages 2/3, 15/16 and 21/22 are duplicate scans.
fix(5,17,'Can the chat and start kicking pig-iron!','别聊了，动手收拾这些铁疙瘩！');
fix(5,36,"Bluestreak! Prowl! Follow them - but don't bite off more than you can shred!",'蓝霹雳！警车！追上去，但别招惹应付不了的敌人！');
fix(5,55,'My pleasure! Say cheese!','乐意奉陪！说“茄子”！');
insert(5,55,'BUMBLEBEE / SPIKE / GUARD','Electrons!','电子！',7);
fix(5,74,null,'他当然办不到，你这个排气管大嘴巴！');
fix(5,147,'We did! We did...we did...we did...we did...','是我们！是我们……是我们……',null,19);
fix(5,151,null,'尝尝这一下，垃圾桶！');
fix(5,152,null,'好了，伙计们，赶快撤！');
fix(5,161,'(evilly gloating chuckle) The destruction of the Autobots is now at hand! Powered by antimatter Energon cubes, I will reduce them to dust molecules!','（得意地奸笑）汽车人的末日到了！有反物质能量块供能，我会把他们化为尘埃！');
// The first lines of Dialogue PDF p21 continue a missing printed page 20; the speaker is confirmed using the Full Script below.
fix(5,168,null,'他们会后悔自己曾被组装出来！好了，兄弟，咱们上！');
// Opening absent from Dialogue PDF; verified handwritten revisions in Full Script physical pp3–5.
let e5opening=0;
for(const [speaker,en,zh,fullPage]of [
 ['STARSCREAM','Thundercracker, Soundwave - follow me!','惊天雷，声波，跟我来！',3],
 ['THUNDERCRACKER','Since when do you give the orders, Starscream?','红蜘蛛，什么时候轮到你发号施令了？',3],
 ['STARSCREAM','Since Megatron deserted us in our hour of need, Thundercracker. I am the new leader of the Decepticons and we still have a mission.','自从威震天在我们最需要他的时候抛弃了我们，惊天雷。我现在是霸天虎的新领袖，我们还有任务要完成。',3],
 ['THUNDERCRACKER','Yes, we must seize all the energy on earth.','没错，我们必须夺取地球上所有的能源。',4],
 ['STARSCREAM','And any who oppose us are doomed!','谁敢反抗我们，谁就死定了！',4],
 ['WORKER #1',"Those jets sound like they're going to land in our laps.",'听这声音，那些喷气机简直要降落到我们身上了。',4],
 ['WORKER #2',"That's because...they are!",'因为……它们真的冲我们来了！',4],
 ['WORKER #1',"Hey, those aren't jets, they're Decepticons!",'嘿，那些不是普通喷气机，是霸天虎！',4],
 ['WORKER #1','Run for it!','快跑！',5],
 ['WORKER #3','(into phone) Mayday! Decepticons! Send help!','（对电话）紧急求救！霸天虎来了！快派人支援！',5],
 ['GUARD #1',"(to other guards) Defense, ho! All right, you overgrown bolt buckets, halt! We've got you covered!",'（对其他警卫）准备防御！你们这些大铁桶，站住！你们已被瞄准了！',5],
]){e5opening=insert(5,e5opening,speaker,en,zh,1,0);episodes.get(5).dialogue.find(l=>l.id===id(5,e5opening)).sourceReference={filename:'05 Roll For It - Full Script.pdf',page:fullPage,reason:'Dialogue PDF missing opening printed page 1; follow legible handwritten revision.'};}

fix(5,198,null,'只要千斤顶的发明管用，你就休想！');
fix(5,167,null,'等我们收拾完他们……','SUNSTREAKER');
// E06: every Dialogue page visually read. Native PDF omits labels in several places; Full Script used for speaker recovery.
fix(6,2,"If you can use your computer skills to step up our efficiency, Chip, we'll be able to double our weapons output.",'奇普，如果你能用电脑技术提高生产效率，我们的武器产量就能翻倍。');
fix(6,7,null,'先生，先别认输。也许我们还能在电脑上想想办法。');
fix(6,8,null,'有进展吗，擎天柱？查到霸天虎的太空桥下次会出现在哪里了吗？');
fix(6,9,null,'恐怕还没有，铁皮。我扫描了太空桥首次出现的区域，但一无所获。');
fix(6,10,null,'擎天柱，我们还是先回汽车人总部吧。');
fix(6,14,null,'恐怕你在电脑上做的这些太有限，也太晚了。');
fix(6,15,null,'行动指挥官呼叫霸天虎总部。威震天，请回答。');
fix(6,16,null,'我是威震天。行动指挥官红蜘蛛，报告情况。');
fix(6,19,null,'遵命，威震天。不过您总该夸奖我的努力吧，毕竟我……（低语）汽车人。');
fix(6,22,null,'眼力不错。');
fix(6,23,null,'擎天柱，我们三对一，你寡不敌众！一起上，消灭他！');
fix(6,28,null,'我倒想和擎天柱单挑，不过威震天既然命令了，我惊天雷就和大家一起上。');
fix(6,30,'Wrong as usual, Skywarp.','闹翻天，你还是照样猜错了。');
fix(6,33,null,'我来保护你们。');
fix(6,40,null,'损伤严重，能量迅速流失。千斤顶，能修好我吗？');
fix(6,41,null,'但愿可以，但这里不行。你还能变形吗？');
fix(6,42,null,'我试试。动力继电器熔毁，行动受限，必须更换零件。');
fix(6,43,null,'他一定得撑过去。');
fix(6,44,null,'我也不知道。他伤得太重了。');
fix(6,45,null,'嘿，你们别这么沮丧。擎天柱会挺过来的，他一定得挺过去。');
fix(6,48,null,'没错，他倒下了。但你能保证他的激光核心已经熄灭了吗？我必须确认。声波，启动激光鸟。');
fix(6,49,null,'激光鸟，变形。');
fix(6,50,null,'过来。飞到汽车人总部，查清擎天柱的真实状况。');
fix(6,52,null,'不服从我，他会有更可怕的下场。如果擎天柱的激光核心真已熄灭，我们就能消灭那些可恶的汽车人，再也没人能挡住我们征服宇宙。');
fix(6,55,null,'救护车，你诊断出什么了？');
fix(6,57,null,'越来越虚弱……电脉冲正在减弱。');
fix(6,58,null,'他没救了，我知道，我的数据库里就能感觉到。');
fix(6,59,null,'别说这种话！我们一定还能做点什么，是不是，爸爸？');
fix(6,61,null,'现在，激光鸟，干掉他。');
fix(6,65,null,'大家退后！他要爆炸了！');
fix(6,68,null,'呃，还能运转，但能量流失得很快。');
fix(6,69,null,'现在可造不出这么结实的家伙了。');
fix(6,70,null,'救护车，离他的能量彻底耗尽还有多久？');
fix(6,73,null,'嘿，告诉我吧！只管给我指个方向。');
fix(6,74,null,'没那么简单，大黄蜂。备用宇宙能量转换器在我位于塞伯坦的旧工作室里。');
fix(6,75,null,'塞伯坦！','CHIP CHASE / BOY');
fix(6,77,'I knew it was hopeless, I just knew. (MUFFLED)','我就知道没希望，我早就知道……（声音被捂住）');
fix(6,78,null,'我们身边可有位电脑高手，也许能帮我们几个人打开那扇门。');
fix(6,82,null,'红蜘蛛，我下令才准进攻。呼叫冲击波，请回答。');
fix(6,83,null,'向您致敬，威震天。');
fix(6,86,null,'传来影像。很好，冲击波。');
fix(6,87,null,'可我们怎么及时赶到塞伯坦，孩子？连擎天柱也没找出下次太空桥的线索。');
fix(6,88,null,'但擎天柱没用上地球上最厉害的侦探——显像一号。把上次太空桥出现的全部资料输入进去，也许就能预测它下次出现的位置。');
fix(6,92,"My talents are wasted on this project. I should be in sole command of everything!",'让我干这种活真是屈才，一切都该由我独自指挥！');
fix(6,96,null,'替我向塞伯坦的老伙计们问好。');
fix(6,97,null,'冲击波呼叫威震天，能量块已收到。');
fix(6,100,null,'把他们打成废铁！');
fix(6,101,null,'开战了！');
fix(6,104,null,'别急着走，派对才刚开始！哈哈！这下够你们震的！');
fix(6,105,null,'眼睛刚好些，又看到这么糟心的景象。');
fix(6,108,null,'来点液氮，给他们降降温。');
fix(6,110,null,'我是威震天。塞伯坦的防线已被突破！用雨消灭所有入侵者——酸雨！');
fix(6,113,null,'奇普，你成功了！');
fix(6,119,null,'千斤顶，情况怎么样？');
fix(6,120,null,'我们已经尽力了，斯帕克普拉格。擎天柱需要新的宇宙能量转换器，再弄不到就彻底没希望了。');
fix(6,123,null,'我们失败了，奇普。酸雨风暴让电路瘫痪了。');
fix(6,128,null,'呃，我向来不喜欢雨，酸雨还是普通雨都一样。');
fix(6,131,null,'别把连接机构挣坏了，我来让我们脱困。这些蠢货又回来了！他们别想完好地回到地球。');
fix(6,132,null,'呼！还得把宇宙能量转换器送到擎天柱那里。大黄蜂，你能开多快？');
fix(6,134,null,'斯派克，很遗憾。有时候再怎么努力也无济于事。');
fix(6,135,'Optimus Prime. Dead?','擎天柱……死了吗？');
insert(6,135,'TELETRAAN I',"Teletraan I security alarm. We're being attacked.",'显像一号安全警报：我们正遭受攻击。',13);
fix(6,136,null,'霸天虎，看来全都来了。');
fix(6,140,null,'可我们能！斯派克，我们明白你的意思了。汽车人，变形！');
fix(6,142,null,'出发！探长，能锁定敌人的位置吗？');
fix(6,143,null,'雷达显示霸天虎就在附近，鲁莽。');
fix(6,144,null,'不用看雷达了，他们来了！伙计们，狠狠地打！');
fix(6,145,null,'一个俘虏也别留！');
fix(6,147,null,'机器狗，弹出！');
fix(6,148,null,'机器狗，你这坏猫！救命！');
fix(6,152,null,'奇普，拿到宇宙能量转换器了吗？');
fix(6,154,null,'我们还能赶上一场战斗。');
fix(6,161,null,'首领，他接受了你的挑战。按照战斗准则，你必须独自应战。');
fix(6,163,null,'我对付汽车人时消耗了太多能量，需要支援。');
fix(6,167,null,'撤退，把我们的领袖带回去修理。');
// E05 full-script pp33–35 restore the missing printed Dialogue page 13.
fix(5,107,"You'll see in a minute! Ha! If they thought that was something, wait till they see what's next!",'马上你就知道了！哈，他们要是觉得刚才那招厉害，就等着看下一招吧！');
let e5mid=107;
for(const [speaker,en,zh,fullPage]of [
 ['PROWL','(delighted) Ah! Now this is a human after my own central processor!','（欣喜）啊！这位人类可真合我的中央处理器的心意！',33],
 ['STARSCREAM',"Let's get outta here!",'我们快撤！',34],
 ['REFLECTOR','Ravage!','机器狗！',34],
 ['PROWL','Chip, for a human being, you make one heck of an Autobot!','奇普，身为人类，你却是个了不起的汽车人！',34],
 ['MEGATRON',"Finally! I've located the antimatter formula! Starscream, an outside computer now holds the formula we seek. I will transmit the coordinates so you can get the formula and bring it here immediately!",'终于找到了反物质配方！红蜘蛛，一台外部电脑里存着我们要找的配方。我会传送坐标，立刻把配方取来！',35],
]){e5mid=insert(5,e5mid,speaker,en,zh,13,0);episodes.get(5).dialogue.find(l=>l.id===id(5,e5mid)).sourceReference={filename:'05 Roll For It - Full Script.pdf',page:fullPage,reason:'Restore dialogue omitted by missing printed Dialogue page 13.'};}
let e5late=161;
for(const [speaker,en,zh,fullPage]of [
 ['SPARKPLUG','Ouch! You guys look like the guests of honor at a fifty-car pileup!','哎哟！你们简直像刚从五十辆车连环相撞的现场出来！',49],
 ['SPIKE',"Dad, you and Ratchet have gotta solder them together again, and fast - before the Decepticons attack!",'爸爸，你和救护车得赶快把他们修好，赶在霸天虎进攻之前！',49],
 ['RATCHET',"You guys are in pathetic shape!",'你们的状况可真糟！',49],
 ['SUNSTREAKER',"Ooohhh...that's a very sensitive junction!",'哎哟……那个接点可很敏感！',50],
 ['BRAWN',"Quit complaining, Sunstreaker! It could be a lot worse! It could be me.",'别抱怨了，飞毛腿！情况可能更糟——要是挨修的是我就糟了。',50],
 ['TELETRAAN I','Damage extensive.','损伤严重。',50],
 ['CHIP CHASE',"This is all my fault. Megatron would never have gotten the antimatter formula if I hadn't memorized it.",'都怪我。要不是我记住了反物质配方，威震天根本拿不到它。',50],
 ['WHEELJACK',"Chip, there's no way you could've erased your brain. Anyway, I've got a much better use for it! There's a little project I'm working on, and I think you two guys can help!",'奇普，你总不能把自己的脑子清空。不过，我有更好的办法发挥你的才智！我正在研究一个小项目，你们两个能帮上忙！',50],
]){e5late=insert(5,e5late,speaker,en,zh,21,0);episodes.get(5).dialogue.find(l=>l.id===id(5,e5late)).sourceReference={filename:'05 Roll For It - Full Script.pdf',page:fullPage,reason:'Restore missing printed Dialogue page 20 and identify Wheeljack continuation.'};}
// E07 all 24 Dialogue pages visually checked.
fix(7,2,null,'不是雪人，斯派克，是雪地机器人！来接这阵急速飞雪吧！');
fix(7,3,null,'（笑）','SPIKE');
fix(7,4,'(groans) Thanks, Jazz! I get the drift! OK, spheroid projectiles ready...fire!','（呻吟）谢了，爵士！我明白啦！好了，球形炮弹准备……发射！');
fix(7,7,'Okay Spike, you rat on me, I\'ll "splat" on you!','好啊斯派克，你敢告我的状，我就拿雪球砸你！');
insert(7,7,'SPIKE','Whoaa---! (Ooooof!!!)','哇——！（痛呼）',2);
fix(7,10,"(LAUGHS) I can't believe I'm in a snowball fight, in July, in the middle of the desert! It's amazing!",null);
fix(7,18,null,'怎么了，轰隆隆？（用哄小孩的语气）这又大又凶的冰块，你对付不了吗？');
fix(7,21,null,'快跑！那是什么？');
fix(7,23,null,'（尖锐地责问）怎么像冶炼炉旁的废铁块一样站着不动？还有活要干！');
fix(7,25,null,'还真有东西！红蜘蛛，我要看得更清楚些！');
fix(7,26,null,'遵命，首领！');
fix(7,27,'(VO) It appears to be a robot of unknown classification. With his size and probable strength he will make an excellent Decepticon!',null);
fix(7,30,null,'（画外音）热量流失达到峰值。');
fix(7,39,null,'记忆监视器正在启动！');
fix(7,46,null,'天火，我是威震天，所有霸天虎的最高领袖。我们来地球采集能源，复兴塞伯坦，征服宇宙。如今汽车人是我们的敌人！');
fix(7,47,null,'（画外音）看，擎天柱！那就是极光——北极光！美极了，不是吗？');
fix(7,48,'(VO) Indeed, very pleasing to my optic sensors. Forward, Autobots!',null);
fix(7,52,null,'（近似自言自语）毁灭……');
fix(7,56,"I am grateful to you for freeing me from my tomb of ice...I shall try to bring you credit. (hushed) Something's approaching from the south! Several unusual vehicles... Earth mechanisms, perhaps. It seems the time has come for me to make the change from science to war!",'感谢你把我从冰墓里救出，我会努力不让你丢脸。（压低声音）南边有什么过来了！几辆奇怪的车……也许是地球的机器。看来我该从科研转向战斗了！');
insert(7,56,'OPTIMUS PRIME','(VO) We are near the location of the energy drain.','（画外音）我们快到热能流失的位置了。',10);
fix(7,57,null,'擎天柱！那……是什么？！');
fix(7,58,null,'站住，报上身份！');
fix(7,62,null,'斯派克，趴到冰面上！他又要开火了！');
fix(7,71,null,'把你的大爪子拿开，别碰我！');
fix(7,72,'Let go of us---please!',null);
fix(7,79,null,'（痛呼）','SPIKE / SPARKPLUG');
fix(7,80,null,'你不会得逞的，霸天虎渣滓！');
fix(7,84,null,'天火，你有什么资格向我们的敌人保证安全！');
fix(7,88,null,'（低声）汽车人，变形！迅速推进，占好位置。');
fix(7,89,null,'齿轮，你怎么了？快走！');
fix(7,91,null,'老铁皮的屁股太沉，走得慢吞吞的！');
fix(7,93,'My Electro-scanner says that big Deceptigeek took Spike and Sparkplug away! Come on, guys!','电子扫描仪显示，那个霸天虎大傻瓜把斯派克和斯帕克普拉格带走了！快走！');
fix(7,95,'Possibly. There are hundreds of tunnels down here!','有可能。这里有几百条隧道！');
fix(7,96,null,'救命！','SPIKE / SPARKPLUG');
fix(7,101,'Hang on! I\'ll have you out fast! Lucky for you my laser has a "defrost" cycle.','坚持住，马上救你们出来！幸好我的激光有“除霜”模式。');
fix(7,103,null,'（低声）哎呀，真让我大吃一惊！');
fix(7,109,'Yes, Starscream. Unless we are foolish enough to be careless! Seize those Autobots! Dispose of them immediately!','没错，红蜘蛛——只要我们别粗心大意！抓住那些汽车人，立即干掉他们！');
fix(7,114,"We've been searching these tunnels for astro-minutes and still no Ironhide. Maybe we ought to split up!",'找了好几个天文分钟，还是没见铁皮！也许我们该分头找！');
fix(7,124,null,'这才叫把他彻底“冻”住了！');
fix(7,125,null,'干掉一个霸天虎，还有一大群要对付！');
fix(7,128,null,'我是你的上级，我命令你消灭他们！');
fix(7,130,'But you have! Traitor!','可你有错，你这个叛徒！');
fix(7,132,null,'你……你这家伙！');
fix(7,133,null,'你这可恶的机器！');
fix(7,135,null,'（呻吟）可我明明看到他把你们摧毁了……');
fix(7,137,null,'那你们还……活着？太好了！');
fix(7,138,null,'是啊，我们还好。真希望你也能好起来！');
fix(7,140,null,'（画外音）救护车，天火怎么样了？');
fix(7,146,null,'你真让我厌恶！你没能消灭汽车人，激光鸟告诉我他们仍然活着。');
fix(7,149,null,'汽车人在下面！');
fix(7,150,null,'你得站起来！我不会把你丢在这里！');
fix(7,153,"(VO) Stabilizer's hit!",'（画外音）稳定器被击中了！');
fix(7,156,null,'大黄蜂，注意左翼！探长，快躲开！威震天，还差得远呢！');
fix(7,159,'Well done, Optimus! What a pity you\'ve (sneering, triumphant) lost! Skyfire - destroy Optimus Prime! Crush him and all the Autobots once and for all!',null);
fix(7,164,null,'（画外音）叛徒，你在哪儿？给我出来！');
fix(7,168,'(VICTORY CHEERS!) (VO) (AD LIB CHEERS OF VICTORY)','（胜利的欢呼）','AUTOBOTS / HUMANS');
// E06 speaker boundaries confirmed in Full Script pp5–6,9,15,26,34.
fix(6,4,'Foolish insects.','愚蠢的小虫子。');
let split6=insert(6,4,'THUNDERCRACKER',"Heh heh. Humans run funny, don't they, Starscream?",'嘿嘿。人类跑起来真滑稽，是吧，红蜘蛛？',2,4);
insert(6,split6,'SKYWARP','Err, look out behind you!','呃，小心你身后！',2,4);
fix(6,13,"Shhisss. I wonder if I'll ever get used to that.",'嘶……不知道我什么时候才能习惯这种事。');
insert(6,13,'SKYWARP','There it is, Starscream. Every last microspark of energy we could wring from the place.','都在这里了，红蜘蛛。这地方能榨出的每一点能量，全拿到了。',3,13);
fix(6,34,'Hit him with everything.','所有武器一起上！');
insert(6,34,'SKYWARP','Unidentified vehicles approaching.','有不明车辆靠近。',4,34);
fix(6,67,"We're fine, Dad.",'我们没事，爸爸。');
insert(6,67,'CHIP CHASE','What about Optimus Prime?','擎天柱怎么样？',7,67);
split6=insert(6,92,'REFLECTOR','Ready, Starscream.','准备就绪，红蜘蛛。',9,92);
insert(6,split6,'STARSCREAM','Activate the space bridge.','启动太空桥。',9,92);
// E07 Dialogue PDF stops before the final scene; restore Full Script pp47–48.
fix(7,181,'Yes, Skyfire and I were exploring an uncharted planet at that time! Earth! We detected no intelligent life on the surface but Skyfire insisted we look closer. A polar windstorm came up suddenly! And Skyfire and I were separated. I circled half the globe searching for him! But he was gone!',null,null,8);
let ending7=172;
for(const [speaker,en,zh,p]of [
 ['SPIKE','Skyfire---no!!','天火——不！',47],
 ['OPTIMUS PRIME','(VO) He risked everything to save us...and the Earth.','（画外音）他不顾一切，救了我们……也救了地球。',47],
 ['RATCHET','The energy drain has been stopped...','热能流失已经停止……',48],
 ['BUMBLEBEE','The Earth will heat up again!','地球会重新暖和起来！',48],
 ['HOUND','And the Decepticons are defeated...','霸天虎也被打败了……',48],
 ['SPIKE','But Skyfire is...gone!','可是天火……不在了！',48],
 ['OPTIMUS PRIME',"He won't be forgotten, Spike. (VO) He shall live forever... So long as freedom exists, we shall remember you, Skyfire!",'斯派克，我们不会忘记他。（画外音）他将永远活在我们心中……只要自由尚在，我们就会记住你，天火！',48],
 ['ALL','(VO) We shall remember!','（画外音）我们会永远铭记！',48],
]){ending7=insert(7,ending7,speaker,en,zh,24,0);episodes.get(7).dialogue.find(l=>l.id===id(7,ending7)).sourceReference={filename:'07 Fire In The Sky - Full Script.pdf',page:p,reason:'Final scene absent from Dialogue PDF; legible revised Full Script; Jetfire normalized to Skyfire.'};}
// E08 all 17 Dialogue pages visually checked; idioms and character names retranslated.
for(const [k,zh]of [
 [1,'（画外音）要我说，这些震动就是霸天虎搞的鬼，擎天柱。你也知道，轰隆隆那个废铁小混混最爱制造地震了。'],
 [3,'让我查查，斯派克。如果霸天虎在岩石后面挖洞，我的声呐传感器就能发现他们！没有霸天虎，可里面有点奇怪的东西。'],
 [4,'横炮，快动起来！'],[6,'数据收集完毕，照相机。'],[9,'小心，探长，别撞到头！'],[10,'哇！这才是真正的“重金属”！'],
 [11,'看！给这些大家伙拍些全息影像吧……（画外音）先是雷龙，再是三角龙，最后是霸王龙！'],[12,'那家伙简直是座会走路的“獠牙工厂”！'],
 [14,'伙计们，看，这就是恐龙！脑子不怎么灵光，但力量极其强大。'],[15,'要是有几只恐龙帮我们就好了！一定能把霸天虎收拾得够呛！嗯……'],
 [18,'绝对行不通，纯粹浪费时间。'],[19,'照相机、声波和激光鸟收集的数据只能得出一个结论：有一种源源不断的能源，足以让我们打败汽车人，永远统治宇宙！'],
 [20,'（讥讽）想必你已经想好了夺取能源的妙计，是吧，首领？'],[21,'没错，红蜘蛛。我们立刻进攻瀑布！霸天虎，准备征服那里！'],
 [23,'（画外音）当然，机器恐龙和真正的恐龙一样，头脑比较简单。不过谁又是完美的呢！我们正在设法改善他们的……咦？'],
 [26,'必须在机器恐龙酿成大祸之前阻止他们！'],[29,'当心钢锁！他朝控制室去了！（画外音）也许我能拖住他！'],
 [31,'不好！别碰显像一号！大黄蜂，快带我们离开！显像一号要……'],[32,'不好，可怜的显像一号！'],[34,'（画外音）救护车，这边！'],
 [38,'好一个有胆量的汽车人！'],[40,'哎哟，疼死了！'],[41,'你一定是老了，铁皮。你需要的是个力场——'],[42,'嘿，别打脸，好吗？我才刚镀好铬！'],
 [43,'这家伙就没有什么弱点吗？'],[45,'（扩音大喊）够了！必须摧毁机器恐龙！'],[46,'（激动）等等！也许我的磁力感应器能制住他们！好了！可是，擎天柱，我求你，别让我切断他们的电源。'],
 [47,'抱歉，千斤顶，绝不能再启动机器恐龙了，他们实在太危险。'],
 [48,'（画外音）我很喜欢，斯派克！正好借机在地球观光。等等！（画外音）我收到电子信号，可能是霸天虎！锁定信号，拍下来源的全息影像！（画外音）果然是霸天虎，在大瀑布！探长呼叫擎天柱，发现敌人！'],
 [49,'收到，探长！八千天文秒后在瀑布会合！汽车人，变形！大黄蜂，你留下守卫总部。（画外音）出发！'],
 [52,'红蜘蛛，你总是低估我。敌人要是蠢到敢来插手，我已经为他们备好了“热情招待”！'],[53,'探长，还很远吗？'],
 [56,'（开玩笑）也许探长的数据库又闹“故障老鼠”了。（笑）'],[57,'不，我们没找错地方！电子信号比以往更强！'],[58,'没错，汽车人！勇士们，前进，抓住他们！'],
 [60,'（嘲弄）你太慢了，生锈的老家伙！'],[61,'少废话，动手吧！'],[62,'（嘲弄）枪法真准——如果你瞄的是天空的话！'],[63,'现在就让你见识聚变炮的威力！轰隆隆，准备好了吗？'],
 [64,'准备好了——来个天摇地动！'],[66,'再不赶快找来援兵，他就没命了！'],[67,'现在呢，威震天？让他们洗个澡，可不等于解决了汽车人。'],
 [68,'把他们短路的躯壳捞起来……再让他们彻底报废！'],[69,'大黄蜂，我联络不上擎天柱。'],[70,'他可能已经被消灭了！'],[72,'我们得设法救他和其他伙伴！'],
 [73,'可我们没有足够的汽车人去对付那群霸天虎鼠辈！'],[76,'但擎天柱明令禁止再次启动机器恐龙！'],[77,'你有更好的办法吗？得赶快行动，别让霸天虎得到风声！'],
 [78,'好了伙计们，交叉你们的晶体管什么的，祈祷好运吧。'],[79,'机器恐龙，醒来！去救汽车人朋友，救我们的领袖擎天柱！明白了吗？'],[82,'暂且照他们说的做！'],
 [83,'别再费劲了，你们这么虚弱，不可能挣断能量锁链！准备彻底熔毁吧。霸天虎，准备……瞄准！那些是什么？'],[85,'脸长这样的……呃，我想是吧。'],[86,'那就行了，我铁渣明白了！'],
 [89,'等收拾完他们，就只剩废铁了！'],[90,'说到废铁，威震天，尝尝这个吧！'],[91,'陀螺抑制弹！我的平衡失控了！'],[92,'威震天倒下了！现在我红蜘蛛才是你们的领袖！霸天虎，跟我来！'],
 [93,'我不知道你是什么东西，但愿这一下把你烧个够！'],[95,'闯到霸天虎地盘上，机器人，小心我轰隆隆出场！嘿，不公平！'],[96,'热追踪导弹，锁定热源！'],
 [98,'这是什么？伙伴们的武器！让我看看，横炮的照明枪能烘干你们的电路，蓝霹雳的电击枪则能立刻给大家充电！'],[100,'好吧，擎天柱，我们承认违抗了你的命令。'],[101,'你打算怎么惩罚，我们都认了！']
])fix(8,k,null,zh);
for(const [k,en]of [
 [1,"(VO) If you ask me, the Decepticons are behind these shake-ups, Optimus Prime. You know how that junk-punk, Rumble, likes to make earthquakes."],
 [3,"Let me check it out, Spike. If Decepticons are burrowing behind that rock, my sonar sensors will sniff 'em out! No Decepti-creeps. But there is something weird in there."],
 [4,'Get your pistons pumping, Sideswipe!'],[14,'There they are, guys...dinosaurs! Not very intelligent because of their brains. But extremely powerful.'],
 [34,'(VO) Ratchet -- over here!'],[39,'Stand back, kid. I got work to do.'],[57,"No, we're in the right place! Those electronic signals are stronger than ever!"],
 [62,"(mockingly) Nice shooting! If you were aiming for the sky!"],[66,"He won't be anything unless we can get some help -- fast!"],
 [68,'We shall retrieve their short-circuited carcasses...and prepare them for permanent dysfunction!'],[76,'But Optimus Prime decreed that the Dinobots must never be activated again!'],
 [77,'Any better ideas? We have to do this quickly...before the Decepticons get wind of it!'],[89,'Scrap metal -- once we finish with them!'],[92,'Megatron has fallen! I, Starscream, am now your leader! Decepticons! Follow me.'],
 [98,"What's this? My friends' weapons! Let's see. Sideswipe's Flare-Gun should dry off your circuits, and Bluestreak's bolts will give you all an instant re-charge!"],
 [103,'Indeed. Sometimes even the wisest of men and machines can be in error. I have no reprimand for Wheeljack or Bumblebee. As for the Dinobots... ...they have proven their value. The Dinobots shall remain among us!']
])fix(8,k,en,null);
// E09 all 21 Dialogue pages visually checked.
insert(9,39,'WHEELJACK','Bingo!!','找到了！',7,0);
insert(9,42,'SKYFIRE',"Wheeljack! I'd just about had it with deep freeze treatment!",'千斤顶！这种深度冷冻的滋味，我真快受够了！',7,0);
insert(9,148,'IRONHIDE / MEGATRON','(grunts of effort)','（用力的哼声）',19,0);
for(const [k,zh]of [
 [1,'也许是我瞎操心，可那些喷气机眼熟得让人讨厌。'],[2,'是霸天虎，开路先锋！不管在哪儿，我都认得出他们那讨厌的尾迹！'],[4,'惊天雷！注意，变形！'],[6,'这里我说了算！我说钢材够结实，它就够结实！'],
 [9,'什么合作？我看就是偷东西，还偏偏偷的是钢！'],[11,'开路先锋，你怎么这么慢？该开打了！'],[12,'说错了，汽车人！对你来说，是该吃败仗了！这才叫把场子掀翻！（得意地笑）'],[13,'太迟了，开路先锋，那些偷钢贼早跑远了！'],[14,'哎，真该死！我们还是回总部报告吧！'],
 [16,'有一个主意，擎天柱！斯派克，发射卫星。'],[17,'一台空中侦察器马上升空！霸天虎要是搞什么阴谋，我们很快就能查清楚。'],[18,'威震天，印加传说是真的。这座金字塔下有一条竖井，直通地球熔融的核心。'],
 [19,'那么，如果传说的其余部分也准确，我很快就能掌控力量水晶！（得意）妙极了！（奸笑）红蜘蛛，把你和惊天雷用偷来的钢材做成的武器支架拿来！但愿它比你平时的战斗意志更坚固。'],
 [20,'（愤怒）别怀疑我的实力，也别怀疑这个支架的强度，威震天！它管用！'],[21,'（轻蔑）原谅我，红蜘蛛！你干得好极了！现在，地球炽热核心的能量将为霸天虎所用！'],[23,'（鸟鸣）'],[24,'干得好，激光鸟。看来有个入侵者，不过他待不了多久了！'],
 [27,'那股毁灭性的力量，是从遗迹里发出来的！'],[29,'不，奶奶，远古诸神早已成为历史。但如果力量水晶被重新发现，我们就有大麻烦了。'],[32,'当然，这个废物支架还得“感谢”你呢！'],[33,'别怪我！是惊天雷偷了劣质钢，不是我！是他的错！'],[35,'闭嘴，蠢货！你和红蜘蛛留在这里看守水晶。闹翻天，看好他们，别让他们再搞砸了！'],
 [43,'马上赶回汽车人总部，接上大汉和充电器，飞到安第斯山脉去。'],[44,'大汉、充电器，下面有一队霸天虎！'],[47,'这里交给我们，天火！你去调查遗迹里的神秘能量读数，等你回来……'],[48,'我们会让你拿威震天和他那伙机器的残骸玩“踢罐子”！'],[49,'充电器，我们上！'],[51,'又错了，你这个白痴录音机！'],
 [54,'哟吼！下一个就是你，你这个飞天垃圾桶！'],[58,'哎哟！那个满嘴激光的家伙好像还真有两下子。大汉，快撤！'],[60,'回头提醒我，咱们得谈谈你对“好玩”的定义！我来呼叫天火！情况太危险了，天火，听到请回答！'],[61,'收到，信号很清楚，小伙伴！我这就开启加力燃烧器！'],[62,'哎哟！我的听觉接收器都快被震坏了！'],[63,'大汉，你高兴得太早了！声波，干掉他！'],
 [65,'相信我，充电器，我早就准备好了！看来激光鸟也准备好了！'],[67,'伙计们，就在此刻！五、四、三、二……'],[68,'大汉，老兄，我来了！'],[69,'一！'],[71,'（笑）朋友不就是干这个的吗？'],[72,'说到朋友，回总部再找几个来帮忙吧！这事可不小！'],[73,'擎天柱，如果传感器没出错，威震天正沿公路赶往前面的矿业小镇。'],[75,'谢谢，多一点好运总是好的！'],[76,'汽车人，出发！'],[77,'（低声）我个头太大了，根本不适合这样潜行！'],[78,'（人群惊慌呼喊）'],
 [80,'我倒希望他们在！我和充电器还有账要算！'],[81,'我也一样！上吧！'],[85,'正合我意！让威震天也尝尝自己武器的滋味！这一下真过瘾！'],[87,'还回来，你这笨鸟！'],[90,'大黄蜂，冲过去！'],[94,'（惊恐）'],[95,'激光鸟，看镜头！'],[98,'闹翻天，我已制成适合武器支架的合金钢。让红蜘蛛和惊天雷留守水晶，你立刻回来！'],[100,'（嘲弄）好好当你的“水晶保姆”吧，红蜘蛛！拜——拜！'],
 [102,'机器狗，弹出！执行歼灭行动！'],[104,'没错，不过不用新武器，我也能把你的电路烧得焦脆！（挖苦）威震天准会高兴，可讨厌的红蜘蛛会把功劳全抢走。反过来，要是我让你毁了新武器，威震天或许会怪罪红蜘蛛，那我可就高兴了。'],
 [105,'惊天雷，你这个可恶的叛徒！汽车人入侵者已经解决了。至于你，今后必须乖乖听我这个“讨厌鬼”的命令，否则我就向威震天告发你的背叛，让他把你熔成焊条！'],[109,'汽车人，准备武器，开火！'],[112,'红蜘蛛、惊天雷，抓到天火，收获真不小！（讽刺）改接他的逻辑电路后，他甚至能成为我们的一员，比你们两个有用得多！'],[114,'完美，绝对完美！'],[115,'难以置信，斯派克！这里的能量比十座塞伯坦能量冶炼厂还多！'],[117,'真希望有位古人能来帮忙！这套电路我根本弄不懂！'],[119,'真是怕什么来什么——又来了个霸天虎！'],[121,'斯派克，你继续修，我来拖住他！'],
 [124,'充电器，看见了吗？我们的“老朋友”激光鸟！'],[125,'（突然惊恐）呃，大汉！'],[126,'（鸟鸣）'],[129,'什么命运！还没完呢，威震天这个混蛋！'],[131,'狠狠地打！'],[132,'（搏斗声）'],[133,'斯派克，我撑不了多久了！'],[134,'好了，我想修好了！'],[135,'但愿如此，我可是快被打惨了！'],[136,'（猛跃向镜头）'],[137,'天火，你没事了！'],[143,'天火！太棒了！'],[144,'擎天柱，老伙计，这才是汽车人和机器胆小鬼的区别！'],[145,'谁也别想叫我机器胆小鬼！'],[151,'汽车人，跟你们的磁力保险丝说再见吧！天火，你会付出代价的！'],[152,'威震天，你想得美！'],
 [158,'（紧张地耸肩）千斤顶的发明，谁说得准呢！'],[160,'千斤顶，你成功了！要是看得见你，我一定和你握个手。'],[161,'伙计们，该我们上了！'],[162,'谢谢，汽车人伙伴们！我的发明真的管用，这感觉可真好！'],[163,'是啊，千斤顶，我们倒不是怀疑你……'],[164,'不过，不知道我们能不能……'],[165,'搭快车回镇上？这就出发！'],[166,'回家后，我要介绍哥哥的敞篷车给大黄蜂认识！我们叫她胡安妮塔，我想他们一定合得来！']
])fix(9,k,null,zh);
for(const [k,en]of [
 [2,"They're Decepticons, Trailbreaker! I recognize their slimy contrails anywhere!"],[15,"It's puzzling...why did the Decepticons take those steel beams?! Any thoughts, Bumblebee?"],
 [19,'Then if the rest of the legend is accurate, I will soon be master of the Crystal of Power! (Triumphant) Magnificent! (evil laughter) Starscream! Bring me the weapon frame you and Thundercracker made from the stolen steel. (taunting) I hope it is stronger than your customary resolve in battle.'],
 [20,"(Enraged) Don't question my strength or the strength of this frame, Megatron! It will serve!"],[21,'(Scornfully) Forgive me, Starscream! You have done an excellent job! For now the power of the Earth\'s fiery core will serve the Decepticons!'],
 [24,'Excellent, Laserbeak. It seems we have an intruder... But not for long!'],[29,'No, Grandmother. The ancient gods are history. But if the Crystal of Power has been rediscovered, we have much to fear.'],
 [42,'Skyfire! Are you warm enough to transform?'],[43,'Head back to Autobot headquarters on the double. You gotta pick up Brawn and Windcharger and fly to the Andes Mountains.'],[52,"We just didn't want him to spoil our fun!"],
 [61,"Read you loud and clear, little buddy! I'm switching on my afterburners!"],[65,"Believe me, Windcharger, I'm the readiest! Looks like Laserbeak's ready, too!!"],[76,'Autobots...roll!'],[78,'(Mob panic)'],[94,'(terrified)'],
 [102,'Ravage! Eject! Operation: elimination!'],[104,'Yeah, but even without our new weapon, I can fry your circuits extra crispy! (with wry humor) Megatron would love it! But that geeky Starscream would take all the credit! On the other hand, if I let you wreck our new weapon, Megatron might blame Starscream. Which would make me very happy.'],
 [114,'Perfect! Absolute perfection!'],[160,"Wheeljack, you did it! If I could see you, I'd shake your hand."],[166,"And when we get back home, I want Bumblebee to meet my brother's convertible! We call her Juanita...And I think the two of them will get along just fine!"]
])fix(9,k,en,null);
// E10 all 20 Dialogue pages visually checked. Source's appended battle page placed before the reconciliation, as Full Script pp43–46 confirm.
fix(10,24,'Spike...! Move it!','斯派克，快躲开！');
insert(10,24,'SPIKE','(to Ironhide) Thanks, pal!','（对铁皮）谢了，伙计！',5,24);
insert(10,99,'OPTIMUS PRIME','(weakly, to o.s. Dinobots) Traces of Autobot training...remain in your circuits.','（虚弱地，对画外的机器恐龙）汽车人训练的痕迹……还留在你们的电路里。',15,0);
insert(10,116,'SPIKE',"We can't...but I know who can!",'我们做不到……但我知道谁能做到！',18,0);
{const e=episodes.get(10),moved=e.dialogue.filter(l=>+l.id.slice(-4)>=124&&+l.id.slice(-4)<=134);e.dialogue=e.dialogue.filter(l=>!moved.includes(l));e.dialogue.splice(e.dialogue.findIndex(l=>l.id===id(10,118))+1,0,...moved);changes.push({id:'s1e10-order',before:'0124–0134 after 0123',after:'0124–0134 between 0118 and 0119; Full Script chronological scene order'});}
for(const k of [71,75,127,129])fix(10,k,null,null,'SWOOP');
for(const [k,zh]of [
 [2,'我测不到它的读数……（画外音）这颗流星既神秘又危险！'],[4,'不管有没有流星，擎天柱，难得不用操心霸天虎，感觉真好。'],[9,'（画外音）没错，还得带上强力后援——千斤顶和救护车造的机器恐龙。'],[13,'出色个鬼！机器恐龙能打败你们，是因为你们毫无战术，而我有！找出他们的弱点，然后出击！声波，去查明机器恐龙的弱点。'],
 [17,'擎天柱，谢谢你让我同行。'],[18,'奇普，是你发现流星的，带你来理所应当。'],[19,'没准还会用你的名字命名它，叫什么“奇普流星尼”之类的。'],[28,'（画外音）与此同时，铁渣、钢锁和淤泥留下守护陨石，防止霸天虎来抢。汽车人，变形……'],[29,'不管看多少遍，还是觉得太不可思议了！'],[31,'（画外音）新造的第一只机器恐龙可以用剑龙作原型。第二只嘛，给汽车人增加点空中力量怎么样？（画外音）无齿翼龙！'],
 [33,'什么“剑什么龙”“翼什么龙”的。奇普，还有什么是你不知道的吗？'],[36,'（画外音，混响）我铁渣，要和敌人打！'],[38,'（画外音，混响）我淤泥，服从最强的领袖，永远服从。'],[42,'好，那我铁渣就能打架了！'],[47,'擎天柱现在是领袖。钢锁当领袖，他会反抗。'],[48,'铁渣，你不是喜欢打架吗！'],[49,'对！淤泥，你跟钢锁吗？'],[50,'我淤泥，永远跟随最强的领袖。'],[54,'擎天柱要被消灭！我们消灭擎天柱！'],[56,'向钢锁致敬！'],
 [59,'（画外音）如果这碎片有代表性，整块陨石就充满了躁动、不稳定的能量，随时可能爆炸。'],[60,'有我在就别想！（开玩笑）这一下可真“炸”得过瘾！（笑）'],[63,'那必须在陨石爆炸、危及地球之前摧毁它！时间不多了！赶快组装好新的机器恐龙，我会再联络。'],[67,'（语速较快，音调较高）叫我飞标！'],[77,'（愤怒）你这恐龙蠢货，还挺狡猾！'],[81,'（画外音）陨石和机器恐龙都不见了！擎天柱呼叫汽车人总部……（惊愕）铁渣，你为什么攻击我？'],[82,'（打断擎天柱）我铁渣，不喜欢敌人提问！'],[84,'（画外音）我钢锁认得你，你是以前的领袖！'],[93,'擎天柱……被消灭了？'],[94,'没有。他比我钢锁想的还要强。'],[97,'钢锁，你为什么阻止我铁渣？'],[99,'我淤泥也不知道，但会服从领袖钢锁。'],
 [101,'（画外音，无线电）太好了，强大的机器恐龙，太好了！'],[103,'（讥讽）怎么，红蜘蛛，你怕了？那就别用它来给你的能量核心充电了。你的那份，我很乐意留作自己的储备。'],[105,'（画外音）是那些迟钝的机器恐龙！'],[107,'是擎天柱！他怎么还活着？！'],[109,'别信他，威震天！钢锁根本不会消灭以前的主人。这只机器恐龙的电路深处，仍保留着汽车人奴隶那种感情用事的软弱！'],[112,'你当我是傻瓜吗？你这可笑的谎话，别想阻止我们的工作！'],[113,'斯帕克普拉格，我很担心，不知道擎天柱为什么一直不回答我们的呼叫！'],[115,'能确定它的位置吗？'],[118,'（讥讽）你可真会挑时候，才发现呢！（愤怒）威震天，我早知道会这样！可你选定你的……什么？'],[119,'（画外音）威震天，你骗我们，让我们和好领袖擎天柱打！擎天柱冒着生命危险救我们！威震天坏！'],[120,'霸天虎，撤退！马上！快！立刻！'],[121,'大家都没事，太好了！']
])fix(10,k,null,zh);
for(const [k,en]of [
 [1,"I've never seen a bigger or more weird meteor, Jeff... (VO) And it's headed right for Earth."],[4,"Well, meteor or no meteor, Optimus Prime, it's great not worrying about the Decepticons for a change."],[6,'(VO) Thanks for coming so fast. According to my calculations, the meteor should hit sometime tonight.'],
 [13,'Brilliant my boron compressor! The Dinobots bested you because you had no strategy...But I have! We must probe the Dinobots for their weak points, and when we have found them...strike! Soundwave -- discover the Dinobots\' "soft spots".'],
 [26,'Stay back! This meteorite may contain energies beyond even Autobot science. We must analyze a fragment at once...'],[30,"(VO) ...and roll out! I am pleased with the Dinobots, Spike. I think I'll have Wheeljack and Ratchet build two more."],
 [57,'Just as I predicted...The slow-witted Dinobots now serve the Decepticon cause. (LAUGHS) Starscream...Skywarp...Thundercracker. Transport the meteorite to the place I selected. The rest of you join them -- while I remain behind to discuss a plan with our "brilliant" Dinobot allies. If it please you, O superior ones -- might one as unworthy as I suggest a course of action to assist in the destruction of our enemy -- Optimus Prime?'],
 [63,"Then we must destroy the meteorite before it explodes and jeopardizes this planet. And we don't have much time! Finish assembling the new Dinobots. I will be in contact soon!"],[99,'Me, Sludge, not know, too, but will obey leader, Grimlock.'],
 [101,'(VO) (radio voice) Splendid, O mighty Dinobots. Splendid!'],[103,"(sarcastically) Oh, does that frighten you, Starscream? Then perhaps you'd better not use any to recharge your power core. I'll gladly take your share for my personal supply."]
])fix(10,k,en,null);
// E11 all 25 Dialogue pages visually checked; ambiguous lost labels checked against Full Script.
fix(11,142,'So Megatron, you\'re finally preparing this space bridge to send that "special cargo", eh?','所以，威震天，你终于准备好用太空桥运送那件“特殊货物”了？');
insert(11,142,'MEGATRON','Precisely, Doctor. And the cargo will be nothing less than our home planet of Cybertron!','正是，博士。而这件货物，就是我们的故乡塞伯坦星球！',18,142);
fix(11,179,"Don't call me that --- never again! (shouting, triumphant) Pylon number one...activated!!",'别再这么叫我，永远不许！（得意地喊）一号能量塔启动！');
insert(11,179,'SHOCKWAVE','Entering final countdown phase! If energy pylons are not operational, Cybertron will be catapulted into oblivion!','进入最后倒计时阶段！如果能量塔没有启动，塞伯坦将被抛入虚无！',23,179);
fix(11,184,"If you don't, you will be responsible for Cybertron's destruction!",'不这么做，你就要为塞伯坦的毁灭负责！');
insert(11,184,'OPTIMUS PRIME','Destruction?! But there are still many inhabitants, friends on Cybertron...!','毁灭？！可塞伯坦上还有那么多居民，还有我们的朋友！',24,184);
fix(11,185,'Then make your choice, Optimus Prime!','那就做出选择吧，擎天柱！');
insert(11,185,'OPTIMUS PRIME','(tortured) Very well, Megatron... You win!','（痛苦地）好吧，威震天……你赢了！',24,185);
for(const [k,zh]of [
 [1,'（画外音）在印度马拉巴尔海岸附近，一位王公将宫殿改造成太阳能发电站，作为送给人民的礼物。'],[2,'（画外音，读数）太阳能收集器每秒产生三百单位能量。很好！这是怎么回事？！'],[5,'（画外音）汽车人，启动水翼！'],[6,'千斤顶，谢谢你这些超酷的滑水橇！我早就想当一回摩托艇了！'],[7,'（画外音）真希望它们的颜色和我的车漆相配，现在太不搭了。'],[8,'（画外音）飞毛腿，装饰的事以后再说！先对付霸天虎！'],[12,'真扫兴！（画外音，惊愕）擎天柱！'],[14,'（画外音）擎天柱，接下来可够你忙的了！'],
 [15,'威震天，你答应给我一个实验品，我的实验正需要呢！'],[16,'耐心点，阿克维尔博士。“实验品行动”正按计划进行！声波，听到请回答！'],[17,'（画外音）请讲，威震天。'],[18,'已经成功引开汽车人！开始第二阶段行动！'],[20,'（疼痛）啊！斯帕克普拉格，小心点！'],[22,'机器狗，变形！'],[24,'怎么震起来了？'],[25,'（画外音）震动中心就在那边！'],[26,'是轰隆隆！'],[27,'激光鸟，变形！'],[29,'铁皮！大黄蜂！发生什么事了？'],[31,'（画外音）横炮，小心！'],[32,'（扑咬、拉扯时的咆哮）'],[34,'（拉扯的咆哮，受击后晕眩）'],[35,'横炮，干得好！'],[36,'狠狠收拾那只霸天虎小猫！'],[39,'（画外音，得意的鸟鸣）'],
 [41,'霸天虎，“实验品行动”完成！返回基地！'],[45,'这不合逻辑……'],[46,'擎天柱，霸天虎袭击了汽车人总部！'],[47,'我们中计了！'],[48,'汽车人，变形出发，立刻返回总部！'],[49,'（画外音）阿克维尔博士，你的实验品到了。'],[52,'激光鸟，你的礼貌呢？给客人找个座位！'],[53,'“客人”？我看是囚犯才对！'],[60,'先别走，我有样东西你会感兴趣……'],[61,'（画外音）博士，它最好有效，否则你的命就到头了！'],[62,'威震天，我这么辛苦研究到现在，可不会白费！看着吧！'],[64,'（画外音）闭嘴，可怜的血肉之躯！你将成为新品种的第一个——奴隶！'],[65,'振作点，斯派克。无论付出什么代价，我们都会把你爸爸平安救回来。（转向千斤顶）有合用的发明吗，千斤顶？'],[68,'我们有！变形，出发！'],
 [75,'我的催眠芯片能压制个人意志！只有我，能控制实验对象的行动……'],[77,'博士，来检验一下你的理论！斯帕克普拉格，向你的朋友打个“招呼”！'],[82,'冲进海里，勇敢一点！最后下水的，就是生锈的鲱鱼！'],[83,'但愿海水别把我的车漆泡褪色！'],[84,'飞过山，启动深度计！我们得知道什么时候降到水面以下。'],[85,'水面以上二十七点七英尺，正在下降……'],[86,'擎天柱，正前方有扫描器！'],[87,'看看它能不能扫到这一招！汽车人，前进！'],[88,'（阴笑）还没完呢，好戏还在后头！'],[89,'彼此彼此，威震天大笨蛋，我们也有的是招！'],[90,'大汉，我们不只是到了海平面以下，已经在海床下面了！左转，然后直走。'],[91,'（画外音）惊天雷，这东西是你的吧？'],[93,'你最好从我旁边过去！'],[94,'充电器，磁场启动了吗？'],
 [98,'要不要我给你重新编程，把你变成垃圾压缩机！'],[100,'飞过山，放玻璃气体！'],[102,'得赶快救走斯帕克普拉格！'],[103,'斯帕克普拉格，屏住呼吸！'],[107,'飞毛腿，你能别乱动吗？'],[112,'可不是嘛。'],[113,'嘿，住手！我的后背好好的！'],[115,'斯帕克普拉格，擎天柱的电路没问题，我不是说已经修好了吗？'],[119,'显像一号的贝塔二极管一定烧坏了！'],[121,'汽车人，你们的末日到了！'],[123,'啊！难怪警报没响。（震惊）是爸爸破坏了显像一号！'],[127,'爸爸，他们要你干什么？！'],[128,'（忍着痛）他们要我帮……（痛苦）帮……帮……'],[132,'爸爸，求求你……'],[134,'（画外音）显像一号，全靠你了！'],[137,'再待下去，泡沫会给我们的电路造成永久损伤！反正汽车人已经完了！'],
 [145,'可你们星球的引力会引发地震和海啸，把我的地球毁掉！'],[148,'亲爱的博士，对你这样了不起的天才来说，不过是个小问题。'],[149,'显像一号的故障排除了吗？'],[150,'正在检查！'],[151,'（画外音）很好，显像一号的空中侦察器又能运作了！'],[152,'（画外音）是啊，快看它发现了什么！'],[153,'（画外音）霸天虎！调出读数看看。'],[156,'必须立刻去调查，出发！'],[160,'博士，马上让奴隶们就位！'],[162,'汽车人，变形，前进！威震天，你的把戏结束了！'],[164,'汽车人，停止射击！不能伤害人类！'],[165,'（画外音）擎天柱，你真让我失望！（讥讽）没想到你竟会为了几个没用的血肉之躯，就放弃攻击我们！'],[169,'嘿，这种场面我可应付不来！'],[170,'斯派克，我需要你帮忙！'],[172,'汽车人？朋友？斯派克？怎么了？你有没有——（疼得皱眉）'],[173,'（愤怒）斯帕克普拉格的催眠芯片出现生物反馈！必须重新计算控制码！'],[175,'（略微恍惚）我……我想好些了，儿子！'],[178,'（惊呼）爸爸！'],[181,'威震天，休想再启动下一座能量塔！'],[183,'用地球人的话说——做梦吧，蠢货！'],[186,'（画外音）这才刚刚开始！地球上所有充沛的能源都将归我所有！我赢了！（笑）']
])fix(11,k,null,zh);
for(const [k,en]of [
 [1,'(VO) Off the Malabar coast of India...A Maharajah has converted his palace into a solar power station...as a gift to his people.'],[23,'(snarl!!) (snarl away)'],[39,'(VO) (triumphant condor shrieks)'],[49,'(VO) Your guinea pig has arrived, Doctor Arkeville.'],
 [62,'I have worked too diligently to fail now, Megatron! Watch!'],[89,'Ditto, Mega-dunce! Plenty more!'],[98,'How would you like me to reprogram you into a trash compactor!'],[108,"Be careful with that thing! You'll leave scorch marks on my selenium shin-guards!"],[119,'Teletraan I must have blown his Beta-Diodes!'],
 [123,"AHHHHHHHHHH!!! That's why the alarm didn't go off. (stunned) Dad sabotaged Teletraan!"],[137,'If we stay, this foam will permanently damage our circuitry! The Autobots are through anyway!'],[158,'And we are ready to receive!'],[165,"(VO) You disappoint me, Prime! (sarcastically) I never dreamed you'd let a few worthless flesh creatures stand in the way of attacking us!"],
 [175,'(slightly dazed) I...I think so, son!'],[186,"(VO) This is only the beginning! The sum of Earth's magnificent energy will be mine! I have won! (he laughs)"]
])fix(11,k,en,null);
fix(11,67,"I've got the plan -- if all of you have the cast-iron manifolds for it!",'我有计划，就看大家有没有铁打的胆量了！');
fix(11,74,"That's not your affair! The Earth shall be yours when we are through with it! That's all you need to know! Now give me a demonstration!",'这不关你的事！等我们用完地球，它就归你！你只需要知道这些。现在给我演示！');
fix(11,80,'Sparkplug! Deal with him!','斯帕克普拉格，解决他！');
insert(11,80,'MEGATRON','Excellent, Doctor. Your Hypno-Chip will provide me with the means to conquer Earth and the Autobots, once and for all!','太好了，博士！你的催眠芯片将帮我彻底征服地球和汽车人！',11,80);
// E12 all 25 Dialogue pages visually checked; source print order corrected using Full Script pp39–45.
fix(12,3,'The Decepticons will triumph. Join me, Spike! Join the conquerors!','霸天虎必将胜利！斯派克，跟我来，加入征服者的行列！');
fix(12,4,'But, Dad...!','可是，爸爸……！');
fix(12,30,"(distracted) What'd you say, Bumblebee? Am I okay? (falsely) Yeah! Fine, just fine...",'（心不在焉）大黄蜂，你说什么？我有没有事？（强装）嗯，没事，好得很……','SPIKE');
fix(12,31,'Here are your orders, Thundercracker...I...','惊天雷，你的命令是……我……');
fix(12,97,"I'll increase the pull, but I don't have the power to keep it up for long. (straining) That's it! I'm out of energy!",'我加大拉力，但能量撑不了多久。（吃力地）不行，我的能量耗尽了！');
insert(12,97,'SPIKE','(VO) Hey!!','（画外音）嘿！',14,0);
insert(12,82,'HOUND','Gotcha!','接住你了！',13,0);
insert(12,166,'BUMBLEBEE','You really think so?','你真这么想？',24,0);
fix(12,124,"Hadn't thought of that. Dinobots, transform!",'倒没想到这一点。机器恐龙，变形！');
insert(12,124,'SLAG / SLUDGE','(dinosaur ROARS)','（恐龙咆哮）',19,124);
fix(12,110,null,'（笑）','BLUESTREAK / WINDCHARGER / SPIKE / HOUND');
fix(12,99,'No!!','不！！');
{const e=episodes.get(12);for(const [a,b,anchor]of [[59,69,165],[98,99,183]]){const moved=e.dialogue.filter(l=>+l.id.slice(-4)>=a&&+l.id.slice(-4)<=b);e.dialogue=e.dialogue.filter(l=>!moved.includes(l));e.dialogue.splice(e.dialogue.findIndex(l=>l.id===id(12,anchor))+1,0,...moved);changes.push({id:`s1e12-order-${a}`,before:`${a}–${b} in recording-page order`,after:`${a}–${b} after ${anchor}, verified Full Script scene order`});}}
for(const [k,zh]of [
 [1,'在邪恶科学家阿克维尔博士的帮助下，霸天虎利用催眠芯片控制人类，驱使奴隶大军生产大量能量块。斯派克的父亲斯帕克普拉格被俘，变成没有自主意识的奴隶。威震天成功将塞伯坦带入地球轨道，引发巨大的海啸和地震，几乎要撕裂地球。故事进入《终极末日》第二部分！'],[7,'擎天柱，你别无选择，换成我们任何一个都会这么做！'],[14,'惊天雷，准备开火！'],[15,'可是，我们正迎着风！'],[16,'我说，开火！'],[17,'这就是玩火的下场，惊天雷大笨蛋！'],[18,'是啊，听说过烧脚底的把戏，可烧鼻子我还是头一回见！'],[23,'这才叫糟糕透顶的“震动”……'],[27,'还好，就是电池电路嗡嗡响……斯派克，你呢，没事吧？'],[29,'（画外音，自言自语）声波干扰抵消了催眠芯片的效果！只好再制造更多奴隶！'],[33,'红蜘蛛，再敢违抗我，就把你打成钛合金碎片！'],[35,'等更重要的工作完成，再慢慢收拾他们！这是我给你的唯一一次警告！'],
 [36,'有我精密绝伦的催眠芯片，制造没有自主意识的奴隶简直易如反掌。轰隆隆，把这个奴隶带去拘留室。（装腔作势地接听）这里是阿克维尔！'],[41,'救命！救命！'],[46,'威震天，塞伯坦紧急通报：能量已降至危险水平！'],[47,'（近乎疯狂）告诉冲击波，很快就会有足够能源，让塞伯坦永远运转！'],[49,'（画外音）擎天柱，我就在你后面，可连你的尾灯也看不见！'],[51,'收到，我在后面跟着……'],[54,'哇！风吹得我们东倒西歪。但愿剩余能量还能让我跟得上齿轮。斯派克，爆胎了！'],[58,'（画外音）谢谢帮忙，斯派克，出发！'],[60,'（画外音）真有意思，对我来说，这就是家。'],[62,'（画外音）斯派克，小心那道光束！'],[65,'大汉，跟着他们下去！我们太大，进不去！'],[67,'伙计们，我搞砸了！这下我们完了！'],[69,'（画外音）是什么？'],[72,'快开！'],[75,'不好，有人来了！'],[78,'放开我，你这个铍合金秃鹰！大黄蜂！'],[79,'哎哟！'],[81,'笨鸟，尝尝这招！'],[84,'这一下够那只锡皮火鸡受的了！'],[85,'可算见到你们了！我需要你们帮忙！'],[87,'大黄蜂掉下悬崖了！快来，他就在下面某个地方！'],[91,'探长，快点！那要命的狂风又刮起来了！'],[93,'（画外音）他说他的能量快耗尽了！'],
 [105,'当然归你——如果它还剩下什么的话！（奸笑）'],[107,'大黄蜂！可算松了口气！'],[108,'哎呀，见到你真好！'],[109,'你这模样，像是歧管刚被人狠狠揍过。'],[113,'那就出发回汽车人总部！'],[118,'机器恐龙！他们比我们任何一个都耐打！'],[122,'（画外音）我钢锁，不在乎！整个星球散架，对我钢锁也没区别。'],[123,'可你也在这星球上啊？'],[128,'紧急求救！紧急求救！'],[129,'退后！'],[133,'真不敢相信，这座火山又要喷发了！'],[135,'我的卤素灯啊！别怕，天火来了！'],[136,'这个问题就不用担心了！但总得有人去把火山喷发止住！'],[140,'我不知道，只希望他出来时还能正常运转！'],[141,'有本事，就得使出来！'],[147,'斯派克，情报显示，你爸爸已经被送到塞伯坦……'],[148,'爸爸在塞伯坦？擎天柱，让我搭天火去，我们会救他回来！'],[150,'要是救出爸爸，也许就能弄清威震天怎样控制他和其他地球人！'],[151,'有道理，我跟斯派克去！'],[155,'（轻声）好吧！'],[157,'天火，调出航线图看看！'],[158,'（画外音）收到，马上调出来！'],[159,'（画外音）这就是我们现在的位置。到达这一点，我会启动干扰光束，扰乱他们的扫描器。'],[162,'（画外音）不能浪费能量！坐稳了，我们甩开导弹！'],[163,'这才叫飞行！'],[165,'抱歉，大概是我太急着变形站起来了！'],[179,'有人来了，快躲起来！'],[182,'斯派克！你在这里干什么？入侵者！必须通知霸天虎！']
])fix(12,k,null,zh);
for(const [k,en]of [
 [1,"With the help of the evil scientist Dr. Arkeville, the Decepticons use Hypno-Chips to control the minds of human beings and create an army of slaves to produce a vast supply of energon cubes. Spike's father, Sparkplug, is captured by the Decepticons and turned into a mindless slave, and Megatron succeeds in bringing Cybertron into Earth's orbit, causing huge tidal waves and earthquakes which threaten to rip the planet apart, as we begin the second episode of the Transformers' \"The Ultimate Doom!\""],
 [6,"(to Ironhide) My actions may have cost Earth its future."],[15,"But the wind's against us!"],[28,"What's with them? They look like they just woke up in the middle of a bad dream!"],[29,'(VO) (to himself) The audio disrupter waves have counteracted the effects of my Hypno-Chips! I just have to create more slaves!'],[32,'(VO) (angrily) What is your excuse, Megatron? You let the enemy get away!'],[41,'Help! Help!'],[45,"Okay, who's first? How about you? (laughs) You humans sure can't take it!"],[53,'Polarity switch...on! Ahh! Much better!'],[58,'(VO) Thanks for the hand, Spike. Let\'s roll!'],[60,"(VO) That's funny. To me, it's just home."],[69,'(VO) What is it?'],[78,'Lemme go, you beryllium buzzard! Bumblebee!'],[104,'Remember our agreement, Megatron! The Earth is to be mine when you are through with it.'],[107,'Bumblebee! What a relief!'],[125,'(ROARS)'],[136,"That's one problem we don't have to worry about! But somebody's gotta turn off that volcano!"],[143,'(LOUD ROAR!)'],[151,"Makes sense to me! I'll go with Spike!"],[155,'(quietly) Very well!'],[165,'Sorry! Guess I was a little too anxious to get on my feet!']
])fix(12,k,en,null);
// E13 all 15 Dialogue pages visually checked; ambiguous addressing checked Full Script p15.
for(const [k,zh]of [
 [1,'（失神、无力地）爸爸……？'],[2,'（毫无感情地）原谅我……'],[3,'（焦急地低声说）斯派克，没时间说了，快走！'],[4,'爸爸，我会回来的，我一定救你！'],[5,'（急切地）我们得离开这……哎哟！'],[7,'你们有人想订本杂志吗……？！'],[8,'抓住他们！'],[9,'我可没那么容易被“抓住”！你们出局了，伙计们！再见了，高大阴森的丑八怪！'],[13,'准备受死吧！'],[14,'准备好脑袋开花吧！'],[18,'谁都能来凑热闹，还是得有请柬？'],[19,'（愤怒）不许你插手！'],[20,'见到你们可太好了！'],[21,'我们怕你在这儿太寂寞！'],[22,'你们先撤，我收拾完这里就来！'],[23,'收到，天火！斯派克，上车！'],[30,'不好，上面有麻烦！'],[31,'这正是我的专长！滚开，霸天虎混蛋！'],[32,'千斤顶，又有追兵盯上我们了！'],[33,'得甩掉他们！我的工作室就在前面！'],[34,'我来引开火力，稍后会合！祝你们好运！'],[36,'千斤顶，这里布置得真不错！'],[38,'（惊叹）我敢说，你在这里能创造奇迹！'],[39,'要弄清霸天虎怎样控制你爸爸，还真得创造点奇迹！'],[40,'我在霸天虎总部找到这个小玩意儿！一张存着他们精神控制程序的电脑磁盘！'],
 [42,'铁皮，我的预警扫描器发现了什么东西。'],[43,'我也是，擎天柱！有一座山那么大！而且正在从后面逼近！'],[46,'威震天，海水漏斗快建好了。'],[47,'笨手笨脚的！工作时不许躺下偷懒！'],[48,'（得意地）海啸冲进漏斗，海水的强大力量就能驱动发电机，灌满数千个能量块！（愤怒）可另一台发电机呢？现在就该就位了！'],[49,'漏斗结构不够坚固！海啸会像折火柴一样把它折断！我的奴隶会淹死！'],[53,'我说，把它装上！马上！'],[55,'（讥讽）我还以为人类喜欢在海里玩呢！……你听见我的命令了，红蜘蛛。博士，你不许与他接触！别违抗我的命令！'],[57,'海啸形成了吗？'],[58,'壮观！惊人！能量多得要用天文升来计！（笑）'],[63,'那就让海浪把他们送进坟墓！'],[64,'抓稳，情况不妙！准备承受撞击！汽车人，报告状况！'],[65,'擎天柱，累得够呛，但还能运转。正准备赏威震天一记镍铁拳头！'],[67,'果然又是临阵脱逃！'],[68,'而且，我敢说他的飞船上装满了能量块。'],[69,'威震天有了那么多能量，我真不知道还能怎么打败他！'],[70,'担心的事以后再说，伙计！先去救人！'],[73,'威震天已经不需要你了，可我还需要！'],[74,'首领，能量块已装载固定完毕。'],[75,'很好。我留下红蜘蛛准备收集下一波海啸的能量。等收集完，我们就有足够的能量块，让塞伯坦彻底恢复生机！'],[78,'擎天柱，我们碰上冲击波，没能救出斯帕克普拉格……但弄清了霸天虎怎样把地球人变成受控制的奴隶！'],[79,'好消息！有办法解除他们的控制吗？'],[80,'这么说吧，我们找到了一条很有希望成功的路子。'],[81,'（低声）要是管用的话……！'],[82,'五千天文秒后，我们再次营救斯帕克普拉格，到时就实地试验！'],[83,'祝你们好运。擎天柱，通话完毕。'],[84,'把那个叫斯帕克普拉格的人类准备好。他的汽车人“救兵”会大吃一惊。'],
 [101,'还没脱险，快跑！'],[102,'追！'],[105,'天火，下面的局面越来越吃紧了！'],[106,'那就给他们降降温！大家都上来！'],[107,'谢谢大家没放弃我，尤其是你，斯派克。'],[108,'爸爸，是你教我的：绝不能放弃自己爱的人！'],[111,'（低声）看威震天那样子！我要把他脸上的笑容炸掉！'],[112,'（低声）不行，飞过山！会伤到人类！得先把威震天引离飞船，才能攻击！'],[113,'我来想想办法。'],[117,'（厉声）红蜘蛛，你这是叛变！'],[119,'叛变的惩罚就是……死！（凶狠地）和这世界告别吧，叛徒！'],[123,'快看，奴隶们不听使唤了！'],[127,'纠正一下，威震天，是一群汽车人！你那些奴隶已经安全离开，我们可以进攻了！'],[128,'小把戏，擎天柱！看看你头上！'],[129,'这次你的对手可不是任你欺负的奴隶！'],[130,'我要把你们打成筛子！'],[131,'别急，小子！省点弹药，战斗才刚开始！'],[132,'敌众我寡！建议战术撤退，重新集结。'],[133,'必须打到底！现在输了，塞伯坦再绕一圈，就会把地球撕裂！'],[135,'说来就来！'],[137,'（欢呼）'],[138,'（自言自语）来得正是时候！'],[139,'威震天，你控制奴隶的日子到头了！'],[141,'万岁！他们自由了！'],[143,'谁想来打一场？'],[145,'怎么又来了！'],[148,'他就在这儿！'],[149,'威震天，该是你我算总账的时候了！'],[150,'擎天柱，你还有更大的麻烦！地球和上面的一切，都要毁灭了！'],[152,'我可不留在这里！我要带着足以永远统治的能量，返回塞伯坦！'],[153,'威震天丢下我们自己走了！'],[158,'不可能！那需要相当于一百亿天文升能量的大爆炸！'],[161,'奏效了！塞伯坦正在脱离轨道！'],[162,'海啸！（不好意思地）唉，真可惜，我还想试试我的趴板冲浪呢！'],[164,'擎天柱，今天干得不错吧？爸爸救回来了，塞伯坦离开了，地球安全了，威震天也完蛋了！']
])fix(13,k,null,zh);
for(const [k,en]of [
 [4,"I'll be back, Dad -- I'll save you!"],[19,'(ANGRILY) You will not interfere!'],[22,"You guys move out. I'll join you after I do a little housecleaning here!"],[23,'Roger, Jetfire -- Jump in, Spike!'],[48,"(BOASTING) When the tidal waves hit the funnel, the fury of the ocean will turn the generators and fill thousands of energon cubes! (ANGRILY) But where's the other generator? It should be in position now!"],[55,'(SARCASTICALLY) I thought humans liked to play in the ocean!...You heard my order, Starscream. You are to avoid contact with him! Do not disobey me, Doctor!'],[78,"We had a run-in with Shockwave, Prime, and couldn't rescue Sparkplug... But we've learned how the Decepticons are making Earth people into mind slaves!"],[110,'This should be our final shipment to Cybertron!'],[117,"(SHARPLY) That's mutiny, Starscream!"],[137,'(CHEERS)'],[157,"We can stop it! We've just got to knock Cybertron out of its orbit!"],[161,"It's working! Cybertron is moving out of its orbit!"]
])fix(13,k,en,null);
// E14 all 25 Dialogue scans checked. Last scan belongs to E7, not Countdown to Extinction.
{const e=episodes.get(14);for(const l of e.dialogue.filter(l=>+l.id.slice(-4)>=135)){changes.push({id:l.id,before:{...l,zh:translations.get(14).lines[l.id]},after:null,reason:'Foreign E7 ending appended to E14 Dialogue PDF; E14 Full Script ends with Jazz.'});delete translations.get(14).lines[l.id];}e.dialogue=e.dialogue.filter(l=>+l.id.slice(-4)<135);}
fix(14,20,'Now that Megatron has been destroyed, I am leader of the Decepticons. Understand, Doctor?!','威震天已经被消灭了，我现在就是霸天虎的领袖。博士，听懂了吗？！');
fix(14,40,'(gloating) Very good, Doctor! You understand perfectly! (reading) In exactly...7 hours, 58 minutes and 20 seconds of your time, this planet will erupt in a cosmic shower of free energy!','（得意地）很好，博士！你完全明白了！（读数）按你们的时间，再过七小时五十八分二十秒，这颗星球就会爆炸，在宇宙中释放大量能量！');
let split14=insert(14,40,'DR. ARKEVILLE','(losing control) No! I will not allow it!!!','（失控地）不！我绝不允许！',8,40);
insert(14,split14,'STARSCREAM','You have no say in the matter, puny flesh creature! When Earth explodes, I will be on Cybertron, collecting the resulting energy! It will give me limitless power -- the power to dominate the Universe!','弱小的血肉之躯，你没资格说话！地球爆炸时，我会在塞伯坦收集爆炸释放的能量！我将拥有无穷的力量，足以统治整个宇宙！',8,40);
fix(14,59,'(subdued) Yes, Commander Starscream.','（屈服地）是，红蜘蛛指挥官。');
insert(14,59,'STARSCREAM','We must begin setting up Energy Collectors. In less than three Earth hours, we will begin receiving energy from a limitless new source!','开始架设能量收集器！不到三个地球小时，我们就能从一个新来源获得源源不断的能量！',12,59);
fix(14,60,"(CHUCKLE) You should feel honored. You will be the only member of your species to survive the end of your world! Excellent! All is in readiness.",'（轻笑）你该感到荣幸！你的世界毁灭之后，你将是人类唯一的幸存者！很好，一切准备就绪！');
insert(14,60,'DR. ARKEVILLE','(FRANTICALLY) I may not be able to save the Earth, but I can stop you from collecting the energy of its destruction! Ahhhhhh!','（激动地）我也许救不了地球，但能阻止你收集它毁灭时释放的能量！啊！',12,60);
fix(14,134,'(Laugh)','（笑）','ALL');
insert(14,134,'JAZZ',"I think we've seen the last of ol' Starcreep, alright. That's the first thing that's gone right all day!",'看来再也不用见那个红蜘蛛混蛋了！这可是一整天下来头一件顺心的事！',24,134);
insert(14,55,'SHOCKWAVE','But Megatron is indestructible!','可威震天是无法被消灭的！',11,0);
const sky14=insert(14,59,'SKYWARP',"Megatron -- we're moving off our flight path!",'威震天，我们偏离航线了！',14,0);
// Chronology from Full Script pp25–29: flight diversion before quicksand; Arkeville's shock after departure.
{const e=episodes.get(14),nums=[sky14,69,70,71,72,73,74];const moved=nums.map(k=>e.dialogue.find(l=>l.id===id(14,k)));e.dialogue=e.dialogue.filter(l=>!moved.includes(l));e.dialogue.splice(e.dialogue.findIndex(l=>l.id===id(14,61)),0,...moved);const ids=[60,68];const branch=e.dialogue.filter(l=>ids.includes(+l.id.slice(-4))||l.speaker==='DR. ARKEVILLE'&&l.en.startsWith('(FRANTICALLY)'));e.dialogue=e.dialogue.filter(l=>!branch.includes(l));e.dialogue.splice(e.dialogue.findIndex(l=>l.id===id(14,75))+1,0,...branch);changes.push({id:'s1e14-order',before:'Dialogue page order',after:'Full Script scene order: 69–74 before 61, 60/68 after 75'});}
for(const [k,en]of [
 [1,"By bringing Cybertron into Earth's orbit and harvesting the unleashed energy, Megatron leaves the world in ruins. But Optimus Prime and the Autobots fight back and destroy Megatron's starship, releasing enough energy to knock Cybertron out of Earth's orbit. And now the Autobots begin the repair of the shattered planet!"],[3,"Yo, Gears! Get with it! Put that slab in right or we're gonna be here till the Big Dipper gets rusty!"],[11,"Butt out, Frenzy! Geek work's made for a geek, like you! Get off me, you walking junkyard."],[17,"He's gone! And so is Starscream!"],[22,'Good. Take me to your secret laboratory -- I have use for your other inventions!'],[29,'I, Doctor Arkeville, genius of science, say..."Open Sesame."'],[30,"(sarcastically) How original. A small example of what happens when anyone tries my patience! Especially you! Ah! Just as you told me -- An exponential generator! The ultimate power source!"],[34,'Thundercracker! Skywarp! Stop them!'],[38,"Patience, Doctor! I'm almost finished. All right, Doctor, come in and marvel at my ingenuity. I've improved your exponential generator by interfacing it with a timing device! When I flip this switch, it will begin building power to infinite capacity!"],[41,'I will stay here to make sure nothing goes wrong!'],[42,"(screaming) Do you take me for a fool?!! You would deactivate the timing device the instant I left...Oh, I have much different plans for you!"],[45,'Starscream, I implore you -- The total destruction of my world is unthinkable!'],[52,"(VO) Good work, Autobots! We don't want to lose track of them! Transform and...roll out!"],[54,'Before you continue -- this Earth creature may not enter here! Megatron has so ordered.'],[68,'(LAUGHING) You fool! Only a Decepticon can touch the controls when the sentry monitor is on. Take him to repair bay! (thought) The Doctor must not have the chance to interfere again!'],[72,'(Wondering) Why the aerial stunt show?!'],[84,'As I believe the Earthlings say -- "Lay it on me, man!"'],[89,"If the information we received is true...This exponential generator is the source of ultimate power! Your destiny is to serve me, my potent beauty!"],[90,"(out of breath) Megatron...It's...It's the Autobots!"],[98,'Forgive the crude work of my medicroids, Doctor. You\'re not pretty but you are "functional".'],[100,'You were heavily damaged by the sentry monitor, Doctor. Be grateful you exist at all!'],[102,'You deserve a rest, Dr. Arkeville. You must be exhausted from interfering with my affairs. (ROARING LAUGHTER)'],[103,'(VO) Get away from that, Optimus Prime! It belongs to me!!'],[107,"Gladly. I hate standing at ground zero when an explosion is imminent! Or hadn't you noticed that your possession is in an unstable condition?!!"],[118,'And how do you propose I get there!?! (Oooof!)...on my roller skates?!!'],[131,'Megatron...I thought you were -- I mean everybody was sure you...I...I...']
])fix(14,k,en,null);
for(const [k,zh]of [
 [1,'威震天将塞伯坦带入地球轨道，收集灾难释放的能量，让地球满目疮痍。但擎天柱和汽车人奋起反击，摧毁他的飞船，爆炸释放的能量将塞伯坦推出地球轨道。如今，汽车人开始重建遭到破坏的地球！'],[2,'再来点！扶正！对，就这样！铁渣，干得好！现在把它踏实，牢牢压紧！'],[3,'嘿，齿轮，抓紧干！把那块水泥板放正，不然我们得干到北斗星都生锈！'],[4,'闹翻天，你就不能干对一件事吗？！'],[5,'你这个金属小肉丸，说话小心点！不然我一脚踩扁你！'],[6,'就凭你？叫上你的大军也不行，你这大笨火鸡！'],[7,'你们两个，规矩点！还有那么多损坏要修！'],[8,'惊天雷，你还好意思说别人！'],[10,'嘿，我可没自愿干这倒霉差事！我要干闹翻天的活。'],[11,'少插嘴，迷乱！蠢活就该给你这样的蠢货干！滚开，你这堆会走的废铁！'],[15,'可是，威震天，我们还以为你已经……你懂的……“咔嚓”了……（发出金属割喉般的声音）'],[16,'那就重新想想！我只损失了一艘飞船，可没输掉这场战争！现在该去找那位“好心的阿克维尔博士”算算旧账了！'],[19,'激光鸟带来消息！开始回放……'],[21,'（无奈地）是的，红蜘蛛，我明白。'],[24,'擎天柱，最后调整一下，显像一号就能重新运转了。'],[25,'千斤顶，干得好！接收的图像很清楚！'],[26,'飞过山，看得太清楚了！威震天还活着！不能让他和霸天虎重新集结！汽车人，出发！'],[27,'那里，往下飞，到那片空地！实验室就在附近。没有我的声控指令打开大门，谁也别想进去！'],[28,'（不耐烦）那就赶紧开口！'],[29,'我，科学天才阿克维尔博士，命令……芝麻开门！'],[30,'（讥讽）真“有创意”。这只是给惹怒我的人的一点小教训，尤其是你！啊，果然如你所说，指数发电机！终极能源！'],[33,'威震天，汽车人在下面跟着我们！'],[34,'惊天雷！闹翻天！拦住他们！'],[35,'遵命，威震天！'],[36,'（画外音）进攻！'],[38,'耐心点，博士，快好了。进来欣赏我的聪明才智吧！我把你的指数发电机接上计时装置。拨下开关，它就会不断积蓄能量，直到无限！'],[46,'（画外音）博士，你居然也有同情心？（愤怒）收起你的关心吧！到了塞伯坦，谁也别想妨碍我！用不了多久，红蜘蛛大人就会成为统治苍穹的暴君！'],[47,'（画外音）汽车人，停下！大汉，把大黄蜂挖出来！其他人变形，寻找掩护！'],[48,'我不想躲，我要在开阔地带痛痛快快地打！'],[50,'还击，散开！'],[51,'霸天虎，撤！这些汽车人满脑子英雄主义，都不知道该适可而止！'],[52,'（画外音）干得好，汽车人！别跟丢了他们！变形，出发！'],[54,'先等一下，这个地球生物不准进入！这是威震天的命令。'],[56,'冲击波，那你为什么不联系他？'],[57,'联系不上！干扰场让我们无法与地球通信！但我保证会继续尝试。'],
 [61,'（画外音）逻辑电路嗡嗡作响，我觉得我们被引进了陷阱！'],[62,'（画外音）擎天柱，我在往下陷！'],[63,'有股力量把我们往下拽！'],[64,'是流沙！变形，挣脱出去！'],[66,'（画外音）我知道汽车人会在水里踩水，可在沙子里就不一样了！（狂笑）激光鸟，留下来！等最后一个汽车人也沉下去看不见了，再回来！'],[67,'（画外音）威震天，这还没完！你等着！'],[68,'（笑）蠢货！警戒监控器开着时，只有霸天虎才能碰控制台！把他送到维修舱！（心想）绝不能再给博士机会捣乱！'],[69,'（讥讽）闹翻天，你推理得可真“精彩”。我们要去一处叫不归谷的风景区！'],[73,'（画外音）擎天柱，霸天虎不见了！'],[75,'（画外音）还没，但很快就完了！霸天虎，出发！别再在这些“沉没的宝藏”身上浪费时间！（笑）'],[77,'也许行，擎天柱！（用力呻吟）得先腾出一只手……'],[80,'抓到你了！'],[81,'（画外音）干得好！铁皮，有进展吗？'],[82,'这下能成了！'],[83,'擎天柱，想听听霸天虎热门磁带排行榜的第一名吗？'],[84,'照地球人的说法——“放来听听，伙计！”'],[85,'（画外音）没问题！听听激光鸟录下了什么……'],[87,'（画外音）好，带我去你的秘密实验室。我要利用你的发明。'],[88,'（打断，对大家）汽车人，那就是下一站！变形，出发！'],[89,'如果情报属实，这台指数发电机就是终极力量之源！我强大的宝贝，你注定要为我服务！'],[91,'不可能！他们本该死定了！'],[92,'别担心，我们会让他们后悔逃过一劫！'],[93,'（霸天虎气势汹汹地出动）'],[95,'接着，给你一吨重的“乐子”！'],[97,'（笑）威震天，你打得越来越准了！'],[98,'博士，别介意我的医疗机器人手艺粗糙。虽然不好看，但你还能“运转”。'],[100,'你被警戒监控器伤得很重，博士。还能活着，就该知足！'],[106,'（打断）闭嘴！擎天柱，我向来百发百中，闪开！'],[107,'乐意之至，我可不想站在即将爆炸的中心！你没发现，你的“宝贝”很不稳定吗？！'],[109,'（画外音）呼叫威震天！我是冲击波，收到请回答！如果你还能运转的话，威震天。'],[110,'（厉声）我当然还能运转！以后再说，我忙着呢！'],[111,'威震天，快找到阿克维尔博士的实验室，拆掉指数发电机上的引爆装置！它随时都可能爆炸！'],[112,'计时装置！'],[115,'（画外音）在塞伯坦！他打算毁灭地球，收集爆炸释放的能量！'],[116,'等抓到那个叛徒，我就拆了他的催化数据组件！'],[118,'那你说，我怎么回去？！哎哟……穿着轮滑鞋回去吗？！'],[121,'擎天柱？！我……我工作得太投入了……'],[122,'“迷失”倒说对了！你的玩具都把你外壳熔掉了！'],[123,'小事一桩！（模仿人类）我很快就能让它降温。现在闪开！'],[124,'随你怎么说，威震天，反正得从你手里夺过来！'],[126,'小心，已经到临界状态了！马上要爆炸了！'],[127,'只要我能阻止，就不能让它在这里炸！没时间争了，擎天柱！我变形，你拿着它，然后给我装弹！'],[128,'（接着喊）开火！'],[131,'威震天……我还以为你……我是说，大家都以为你……我……我……'],[132,'（轻笑）擎天柱，你猜威震天会怎么收拾红蜘蛛？'],[133,'（画外音）我想，肯定不会温柔。']
])fix(14,k,null,zh);
// E15 all 28 Dialogue scans visually checked; omitted words recovered from Full Script pp24/37/45/46.
fix(15,20,"Don't worry, Sparkplug! The Skyfire Exterminator Service is on the way!",'斯帕克普拉格，别担心！天火灭虫队这就出发！');
insert(15,20,'BRAWN / WINDCHARGER','Hey! Wait for me! Hold that door!','嘿，等等我！门别关！',4,20);
fix(15,43,'Monsters? What are they talking about?','怪物？他们在说什么？');
insert(15,43,'KICKBACK','(Menacing noises)','（发出威胁的声音）',7,43);
fix(15,83,"It's Optimus and the whole bunch!",'是擎天柱，他们全来了！');
insert(15,83,'SUNSTREAKER / SIDESWIPE','(exuberant battle cries)','（兴奋的战斗呐喊）',13,83);
fix(15,126,'Coming, Brawn!','大汉，我来接你！');
insert(15,126,'BRAWN',"Thanks, Skyfire. I don't mind the take-offs, but the landings are murder!",'谢谢，天火！起飞我不怕，可落地真要命！',19,126);
fix(15,189,'Gee, do you really mean it?','哇，你真这么觉得？');
insert(15,189,'WHEELJACK',"Just say the word and I'll design a vehicle transform for you! Maybe a motorcycle? Now that would be something new!",'只要你开口，我就给你设计个能变形的车身！摩托车怎么样？那可真够新鲜的！',28,189);
fix(15,145,null,null,'OPTIMUS PRIME');
for(const [k,en]of [
 [13,"Yes! We can't let those monsters get to the farm!"],[18,"Dad! It's an S.O.S. from Bali!"],[23,'(VO) Giant insects? Well done, Laserbeak! We must intercept them at once! Prepare for aerial rendezvous! Soundwave, send Ravage to investigate.'],[34,'HIT THE BRAKES!!!'],[60,"(scoffing) Aw...they're probably just optical illusions! I hope!"],[64,'Destroy them now! (NOW!)'],[95,"All right, Insecticons...We'll take care of your clones, you take care of Jetfire!"],[97,"(VO) Uh oh! What I wouldn't give for a laser-powered fly swatter!"],[107,"Thanks, Prime! Keep on truckin'!"],[122,'Gotcha, beetle-brain!!'],[137,'Careful, Shrapnel! You could set the whole place on fire!'],[147,'(evilly elated) Bombshell! Shrapnel! Look! Stormclouds! The day is won!'],[161,"Optimus! Everyone! Rubber tires are insulation! The lightning can't hurt you when you're rolling on them!"],[170,"Trailbreaker! Help!! Use your force field! It's our only chance!"],[172,"He's cut off my control beam! Our clones are doomed! (Doomed!)"],[175,'Megatron -- Catch!!!'],[187,"'Cause we'll be ready for 'em!"],[179,'(Sputtering mad) The traitors! We befriended them and now they steal our power source! Forget the Autobots!!']
])fix(15,k,en,null);
for(const [k,zh]of [
 [1,'（画外音）热带岛屿巴厘岛上，有一片古老神秘、水网密布的丛林，名叫恶魔沼泽。一种奇异的新型机器人，正悄悄逼近毫无防备的过路人……'],[2,'食物来了！来了！'],[7,'快离开这儿！快！'],[10,'（大嚼）反冲，你的饭要跑了，跑了！'],[11,'那我可得赶紧跳过去！（空手道般的呼喊）'],[13,'对，不能让那些怪物到农场去！'],[15,'没错！炸弹，反冲，把这份点心转化成能量，能量！'],[16,'完成了，弹片！'],[17,'去农场，那里有更多食物！'],[18,'爸爸，是巴厘岛发来的求救信号！'],[21,'斯帕克普拉格，再见！'],[22,'（喊）爸爸，快用无线电通知擎天柱！恐怕我们需要尽可能多的支援！'],[23,'（画外音）巨型昆虫？激光鸟，干得好！必须立刻去截住它们，准备空中会合！声波，派机器狗去侦察。'],[24,'机器狗，变形！'],[26,'他发现线索了！跟上！巨型虫子的老窝！'],[27,'不对，惊天雷。这是霸天虎逃生舱！四百万年前，我们的飞船坠毁在地球之前，它就已发射出来！'],[28,'那么，那些巨虫根本不是普通虫子，而是和我们一样的霸天虎！它们的身份电脑把它们改造成机器昆虫，以适应地球生活！'],[29,'机器昆虫，变形，变形！进攻，进攻！'],[33,'根据斯帕克普拉格发来的坐标，我们快到了。随时准备应付突发状况！'],[34,'快刹车！'],[38,'你什么时候对这里的乡间道路这么熟悉了？'],[41,'（试图挽回面子）呃，当然！看，不能从村民中间穿过，就从他们脚底下穿过去！'],[45,'早知道就该给庄稼喷杀虫剂！'],[47,'反冲，收敛点！我们是来吃东西的，不是来玩，玩！'],[49,'给客人们来个致命的欢迎，欢迎！'],[50,'好了，大家跳出去！'],[51,'（即兴欢呼）耶！跳啊！'],[52,'开火！开火！'],[53,'好家伙，这嘴里喷的可真“火热”！'],[54,'可还热不到能烧坏我们这身钢铁！'],[56,'（接充电器的话）我们的火力和人数都占优势！'],[57,'可智谋未必赢得了我们！尝尝我的昆虫炮弹，给双方扳平实力！'],[58,'我的电子克隆光束会带来你们的末日，末日！'],[60,'（不屑地）切，八成只是光学幻影……但愿如此！'],[61,'开火！开火！开火！开火！'],[62,'大汉，还觉得它们是幻影吗？'],[63,'汽车人，这可不是幻影！（凶狠咆哮）准备受死！'],[64,'立刻消灭他们！立刻！'],[65,'但愿擎天柱收到斯帕克普拉格的消息，到这里和我们会合！'],[68,'瞧你带的“捷径”！'],[71,'可躲不了多久，多久！'],[73,'充电器，干得好！但我们还没脱险！'],[74,'我没法带大家飞走了！反冲那一击让我的变形电路短路了！'],[75,'往好处想，至少他们没把轰隆隆那个矮小的讨厌鬼带来！'],[76,'虽然不认识你，但我感觉我们是同类，同类！'],[78,'既然如此，能否请你帮忙，消灭这些会动的废铁堆，废铁堆！'],[79,'乐意奉陪！'],[81,'横炮，退后！轮到我了！'],[84,'见到你们真是太好了！'],[85,'来个“飞机旋转摔”！'],[87,'小家伙，这可不是赶路的好办法！'],[90,'霸天虎、机器昆虫，起飞！炼油厂等着我们光临！夺到能源，就能彻底解决敌人！'],[91,'天火，好了！你的变形机构修好了！'],[92,'谢谢！我会从空中盯着霸天虎。'],[95,'机器昆虫，我们照管你们的克隆体，你们去对付天火！'],[97,'（画外音）不好！要是能有把激光苍蝇拍，付什么代价我都愿意！'],[98,'你这个汽车人笨蛋，有本事拍这一脚！'],[100,'咬紧！只有这样才能抓牢！'],[102,'我不算王牌飞行员，但他需要支援！开火！'],[105,'那再尝尝一脚！'],[106,'千斤顶，接住了！'],[107,'谢了，擎天柱！继续前进！'],[110,'开始制造能量块！'],[111,'惊天雷，接上管道！等补足能量，敌人就完蛋了！（奸笑）'],[112,'拖住天火！我要用特殊控制波对付下面的“朋友”！他们没法抵抗我，我！'],[113,'嘿，我被别人操控了！'],[114,'那只丑陋的大虫子在控制我们！'],[115,'他让我们迎面相撞！'],[116,'擎天柱，快让开！'],[119,'保住轮胎吧，伙计！我用力场来切断他的控制波！'],[120,'擎天柱，把我扔过去！我要教训那只虫子！'],[121,'大汉，去收拾他！'],[122,'抓到你了，甲虫脑袋！'],[124,'（被一脚踢飞）'],[125,'这就叫“败在脚下”！（谐音打趣，怪笑与嗡鸣）'],[128,'惊天雷，多拿些能量块，快！'],[129,'我们不在，你们可真够忙的，不在！'],[134,'嘿，喷火嘴，小心点！'],[137,'弹片，小心！你会把这儿全点着的！'],[138,'又有闯入者！声波，放出机器狗磁带！'],[142,'我来，我来！该用弹片手榴弹了，手榴弹！'],[143,'千万小心！我们漂在随时可能化作火海的油面上！'],[145,'油轮！铁皮，快！火烧到炼油厂，整片地方都会爆炸！'],[147,'（得意地）炸弹！弹片！看，雷雨云！这一仗赢定了！'],[148,'那只脑袋里灌满氦气的蚂蚱在胡说什么？'],[151,'可我们的武器在云里，炸弹的爆炸把它引来了，引来了！'],[152,'你们马上就会知道——现在，现在，尝尝闪电的滋味！'],[155,'总得想点办法，不然我们全得被烧焦！'],[158,'现在就去死，去死！'],[161,'擎天柱，大家听着！橡胶轮胎能绝缘！用轮胎着地行驶，闪电就伤不到你们！'],[162,'这才是好主意！'],[164,'可别刮坏我的车漆！'],[165,'不，你们打不败弹片，弹片！'],[166,'滚开，你这机器昆虫小混蛋！'],[168,'天上的武器也不过如此！我最强的武器还浮在海上呢！炼油厂一爆炸，汽车人还没弄明白就完蛋了！'],[170,'开路先锋，快帮忙！用你的力场，这是唯一的机会！'],[171,'没问题，斯派克！'],[172,'他切断了我的控制光束！克隆体完了，完了！'],[175,'威震天，接着！'],[177,'我们机器昆虫不需要盟友！我们会自保！'],[179,'（气急败坏）叛徒！我们好心结交，他们却偷走我们的能源！先别管汽车人！'],[180,'机器昆虫，起飞，起飞！'],[181,'消灭机器昆虫！'],[183,'可惜对我们来说，机器昆虫也是霸天虎。'],[184,'同样的构造，他们很快又会沆瀣一气！'],[187,'因为我们会做好准备，等着他们！'],[188,'斯派克，说得像个真正的汽车人！'],[191,'一言为定！']
])fix(15,k,null,zh);
// E16 all 24 Dialogue pages checked; Full Script verifies revised words, missing turns and scene chronology.
for(const [k,en]of [
 [1,"So far, we're right on schedule. (VO) Pretty soon these energy-discs will start tapping power from the Earth's magnetic field and we'll have all the heat and electricity we need. Hey, I didn't send for more equipment...! (astounded, worried) Did ya hear me? I said...! Why, there's nobody driving!"],[2,'(VO) Right! No one drives us, stupid human! We are the Constructicons! We drive ourselves!'],[4,'We have what we came for. Constructicons -- TRANSFORM! (loud, booming voice) Foolish man of flesh! If you interfere with us, you will be terminated! We return to our master -- Megatron!'],[5,'My Constructicons have returned to our temporary base right on schedule. They were worth the time we spent building them in these caverns.'],[10,'(respectfully) I am honored to serve, Megatron. (with authority) Interlock the components and synchronize pulse linkage.'],[11,'Soon, Starscream, soon, this invention will give me the power to defeat the Autobots once and for all.'],[17,"Uh, yes! As you know, the Dinobots have always been unpredictable...kind of clumsy sometimes. But I've been reprogramming them! So just watch!"],[26,'Since when have you decided to make yourself a target without fighting back, Megatron?'],[30,'I come about a matter of Cybertron Law, Optimus Prime. Our war has gone on for millions of years...Decepticons fighting Autobots...with no end or victory in sight.'],[32,'(VO) But Cybertron Law may provide a solution to our seeming dilemma. I refer to the age-old code of combat in which opposing leaders -- you and I, Optimus Prime -- may do battle. The loser must exile himself and his army to deep space for eternity. The winner may stay where he chooses. Do you have the courage for that?'],[38,'(eager to please) As you order, Master Megatron. Now, Decepticons, each of you must contribute a power chip rectifier to the exchange furnace...'],[46,"(cutting Starscream off) It won't! (confidently) Scrapper, you and the others have your orders. Constructicons -- TRANSFORM! While all the Autobots are assembled to watch my combat with Optimus Prime, my Constructicons will tunnel their way beneath those headquarters, then enter the control room and destroy Teletraan I! Optimus Prime won't know what hit him! (laughter echoing through the caverns)"],[47,"(VO) (worried) I'm still not crazy about this combat deal, Optimus. We all know how tricky Megatron can be. I mean, they don't call those creeps Decepticons for nothing!"],[48,"The code specifies a fair battle, Spike. Under those rules, I'm confident I can beat Megatron."],[49,'Besides, if he does not abide by the rules, Teletraan I will tell us. The time for the battle approaches. Autobots -- TRANSFORM! ROLL OUT!'],[55,'As soon as our respective armies take their places, we shall correct that small oversight!'],[75,'(sotto) My power chip gives him the use of my cluster bombs!'],[83,"(angry) Well, I'm prepared...to knock these Decepti-bums all the way back to Cybertron!"],[85,'(VO) No! Megatron has beaten me according to Cybertron Law. To violate that law would destroy our honor. We will comply and leave this Earth forever.'],[86,'(Disappointed walla)'],[103,'There! Optimus is as good as the day he rolled off the mechanico line. Better even.'],[111,'(VO) You are a true friend, Huffer. Autobots, roll out! Perhaps for the last time.'],[115,"(VO) Okay, let's mix up some H2SO4 with...or was that HCl with...? Oh, I know! I'll combine some of each of the stronger acids..."],[129,'Is it really over, Optimus? I mean, have we seen the end of this war -- forever?']
])fix(16,k,en,null);
fix(16,37,'Somehow I felt you would, Optimus Prime. You have such a strong sense of honor! Your invention is completed, Scrapper, and we are ready. (VO) Then proceed with the strength-transfer.','我就知道你会答应，擎天柱！你的荣誉感可真强！铲车，发明已经完成，我们准备好了。（画外音）开始力量转移。');
fix(16,72,"(VO) Way to go, Prime! You're not down yet!",'（画外音）好样的，擎天柱！你还没倒下呢！');
const thought16=insert(16,72,'WHEELJACK',"(astounded) Megatron reads Prime's thoughts! Just like Soundwave!",'（惊愕）威震天能读取擎天柱的思想，就像声波一样！',15,72);
insert(16,72,'MEGATRON',"(laughing) Foolish move. I knew you were going to do that!",'（笑）蠢招！我早知道你会这么做！',15,0);
fix(16,71,null,null,'HUMANS / AUTOBOTS');fix(16,109,null,null,'AUTOBOTS / HUMANS');
for(const [k,zh]of [
 [7,'铲车，报告！'],[8,'尊贵的领袖，全员到齐！清扫机、搅拌机、拖斗、推土机、吊钩，还有我！'],[9,'（画外音）能量盘组件拿到了？铲车，太好了！立即卸下来，装到你的新发明上！'],[15,'嗯，擎天柱、各位汽车人，还有人类朋友斯派克、斯帕克普拉格和奇普……'],[29,'好吧，威震天，说吧。'],[30,'擎天柱，我来谈一件与塞伯坦法律有关的事。我们的战争持续了数百万年，霸天虎和汽车人一直打，看不到结束，也看不到胜利。'],[32,'（画外音）塞伯坦法律或许能解决眼前的困局。依照古老的决斗规则，双方领袖——也就是你我——单独决斗。败者必须与军队永远流放到深空，胜者可选择留在哪里。你敢接受吗？'],[42,'我才不管这些条文细节，我只要胜利！'],[45,'汽车人的电脑显像一号，要是发现你作弊，就会通知擎天柱。它……'],[46,'（打断）它不会的！（自信地）铲车，你们按命令行动，建筑金刚，变形！趁汽车人观看我与擎天柱决斗，挖到总部下方，进入控制室摧毁显像一号！擎天柱到时还不知道怎么回事就完了！（笑声在洞穴中回荡）'],[49,'他若不守规则，显像一号会告诉我们。决斗时间快到了！汽车人，变形，出发！'],[51,'好了，我们到了，对手在哪儿？'],[55,'等双方的队伍各就各位，我们马上就能补上这个“小疏漏”！'],[59,'这是地球历史，铁皮，算了，不说了！'],[70,'（画外音）铲车，我收到上方的电脑信号！我们就在显像一号正下方！'],[74,'照相机和惊天雷一定很得意吧，或者说，是他们的能量芯片整流器很得意！'],[82,'（画外音）清扫机，小心！这可不是座死火山！'],[88,'得用显像一号检查他的所有损伤。'],[94,'铲车，不好了！他们出动重火力了！'],[110,'回去路上，我也许能帮擎天柱省点力气。（画外音）擎天柱，让我替你拉车厢！'],[111,'（画外音）拖车，你真够朋友！汽车人，出发，也许这是最后一次了。'],[113,'（画外音）到了，汽车人的电脑显像一号，就在洞顶上方！'],[114,'（画外音）得炸穿这里！搅拌机，需要酸液！'],[116,'显像一号呼叫，机器恐龙回应。'],[117,'显像一号就在那儿！为了威震天，摧毁它！'],[118,'（画外音）不准毁掉显像一号！机器恐龙消灭你们！'],[119,'我淤泥，以前没见过这些霸天虎！']
])fix(16,k,null,zh);
// Reorder existing turns before inserting recovered exchanges (all IDs remain stable).
{const e=episodes.get(16);const move=(a,b,before)=>{const m=e.dialogue.filter(l=>+l.id.slice(-4)>=a&&+l.id.slice(-4)<=b);e.dialogue=e.dialogue.filter(l=>!m.includes(l));e.dialogue.splice(e.dialogue.findIndex(l=>l.id===id(16,before)),0,...m);};move(75,81,70);move(82,82,70);move(63,69,83);move(110,119,91);changes.push({id:'s1e16-order',before:'Dialogue recording-page order',after:'Full Script: combat before defeat; return and alarm before Dinobot battle and repairs'});}
// Add source-confirmed missing exchanges; no read/bookmark inheritance for previously absent dialogue.
let e16a=20;
for(const [s,en,zh]of [
 ['CHIP CHASE',"Well, I am impressed!",'我可是很佩服！'],['SPIKE','Me too, Wheeljack.','我也是，千斤顶！'],['SPARKPLUG','Right! You did a good job with the big guys.','对，你把这几个大家伙教得真不错！'],['OPTIMUS PRIME',"I'm also pleased, Wheeljack. Well done!",'千斤顶，我也很满意，干得好！'],['WHEELJACK','Thank you, Optimus Prime. I try to do my best. Okay, Dinobots -- transform!','谢谢，擎天柱，我会尽力。好了，机器恐龙，变形！'],['GRIMLOCK','Next time, me, Grimlock, do even better.','下次，我钢锁，会做得更好！'],['IRONHIDE',"Hmmph! Now that the Dinobot pageant's over, maybe we can -- Huh?! Those signals spell trouble, and I'm talking Decepticon!",'哼！机器恐龙表演结束了，也许我们能……嗯？！这些信号说明有麻烦，我说的是霸天虎！']
])e16a=insert(16,e16a,s,en,zh,5,0);
let e16b=22;for(const [s,en,zh]of [
 ['CLIFFJUMPER',"I got the speed, so follow my lead!",'我速度快，跟我来！'],['IRONHIDE',"Okay, so you're faster, Cliffjumper, but I'm tougher!",'行，飞过山，你跑得快，可我更耐打！'],['OPTIMUS PRIME','Bumblebee, take our friends out of danger!','大黄蜂，带我们的人类朋友到安全地方！']
])e16b=insert(16,e16b,s,en,zh,6,0);
insert(16,28,'MEGATRON','Perhaps you will do me the courtesy of hearing me out before you doubt me?','在怀疑我之前，能否赏个脸，先把我的话听完？',6,0);
insert(16,79,'OPTIMUS PRIME','He never did that before!','他以前可从没这么干过！',16,0);
let e16c=80;for(const [s,en,zh]of [
 ['DECEPTICONS','(cheers)','（欢呼）'],['RATCHET',"This doesn't print out right! How'd Megatron get so versatile?",'这可不对劲！威震天哪来这么多本事？']
])e16c=insert(16,e16c,s,en,zh,16,0);
insert(16,52,'RATCHET',"No biggie, Ironhide. They probably don't want to take the spotlight away from Megatron.",'铁皮，没什么。他们大概不想抢威震天的风头。',12,0);
insert(16,100,'MEGATRON',"(laughing) That's right -- you must keep your honor and obey the Law!",'（笑）没错，你们必须维护荣誉，遵守法律！',19,0);
// END_DECISIONS
if(process.argv.includes('--apply')){
 const backup=path.join(root,'review/before-recheck-20261215');fs.mkdirSync(backup,{recursive:true});
 const catalog=JSON.parse(fs.readFileSync(path.join(base,'catalog.json'),'utf8'));
 for(const [n,e]of episodes){const epPath=path.join(base,`episodes/${e.id}.json`),trPath=path.join(base,`translations/${e.id}.json`);for(const [src,dst]of [[epPath,`${e.id}.json`],[trPath,`${e.id}-translation.json`]]){const b=path.join(backup,dst);if(!fs.existsSync(b))fs.copyFileSync(src,b);}
 e.lines=e.dialogue.length;catalog.episodes.find(x=>x.id===e.id).lines=e.lines;
 const own=changes.filter(x=>x.id.startsWith(e.id+'-'));if(own.length){e.contentReview??={};e.contentReview.recheck20261215={date:'2026-12-15',changes:own.map(x=>x.id),evidence:'review/recheck-20261215-changes.json'};}
 fs.writeFileSync(epPath,JSON.stringify(e,null,2)+'\n');fs.writeFileSync(trPath,JSON.stringify(translations.get(n),null,2)+'\n');}
 fs.writeFileSync(path.join(base,'catalog.json'),JSON.stringify(catalog,null,2)+'\n');fs.writeFileSync(path.join(root,'review/recheck-20261215-changes.json'),JSON.stringify(changes,null,2)+'\n');
 console.log(JSON.stringify({changes:changes.length,episodes:[...episodes.values()].map(e=>({id:e.id,turns:e.lines}))}));
}else console.log(JSON.stringify(changes,null,2));

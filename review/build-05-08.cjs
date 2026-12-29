const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const episodes={};for(let n=5;n<=8;n++){const e=JSON.parse(fs.readFileSync(path.join(root,`dist/data/episodes/s1e${String(n).padStart(2,'0')}.json`)));episodes[n]={episode:e.id,source:e.source,originalTurns:e.dialogue.length,changes:[],sourceIssues:[],pages:[],_data:e};}
function fix(n,k,en,zh,reason='OCR 字符或标点误识，依据原 PDF 页图恢复',speaker){const e=episodes[n],old=e._data.dialogue.find(x=>x.id===`${e.episode}-${String(k).padStart(4,'0')}`);if(!old)throw Error(k);e.changes.push({action:'replace',id:old.id,original:{speaker:old.speaker,en:old.en},correct:{speaker:speaker||old.speaker,en,zh},source:e.source,page:old.page,reason});}
function add(n,after,suffix,page,speaker,en,zh,reason='OCR 未识别说话人，将不同角色台词错误合并；恢复为独立段'){const e=episodes[n];e.changes.push({action:'insert',id:`${e.episode}-${String(after).padStart(4,'0')}${suffix}`,after:`${e.episode}-${String(after).padStart(4,'0')}`,original:null,correct:{speaker,en,zh},source:e.source,page,reason});}
function note(n,page,text){episodes[n].sourceIssues.push({page,text,policy:'原稿本身如此，严格转写保留，不视作 OCR 错误；如做学习规范版需明确标注原文与规范形式。'});}
// Episode 8: all 17 source page images visually read.
fix(8,8,"This is exciting, Spike! I've never been to a museum--","真令人兴奋，斯派克！我还从没去过博物馆呢——");
fix(8,16,"I'm with you, Wheeljack! We could build robot versions of those oversized iguanas...(VO) If it's okay with Optimus Prime.","我赞同，千斤顶！只要擎天柱同意，我们就能造出那些巨型蜥蜴的机器版本。 ");
fix(8,22,"(VO) And now fellow Autobots (and especially Optimus Prime) it gives me great pleasure to present","现在，各位汽车人，尤其是擎天柱，我很高兴向大家介绍……");
fix(8,28,"(ad-libbed YELLS)","（即兴喊叫）","同一喊叫指示对应三名角色；网页漏掉 Bluestreak 和 Prowl",'SIDESWIPE / BLUESTREAK / PROWL');
fix(8,30,"You'll need help!!","你需要帮手！！","Sparkplug 的独立台词被合并进 Spike 段");
add(8,30,'a',7,'SPARKPLUG','Spike!!','斯派克！！');
fix(8,36,'Just popped a few gaskets...Ratchet! C\'mon, Grimlock! Try stepping on a "bug"!',"只是崩了几个垫圈……救护车！来呀，钢锁！试试踩扁这只“小虫”！");
fix(8,51,'--Unless we are interrupted by the Autobots!','——除非汽车人来捣乱！');
fix(8,65,'Bumblebee! Optimus ordered you to stay at headquarters!','大黄蜂！擎天柱命令你留在总部！','大黄蜂的独立台词被合并进 Spike 段');
add(8,65,'a',11,'BUMBLEBEE',"(VO) I don't like to disobey I had to do something. I hope Optimus won't be mad.",'我也不愿违抗命令，可我必须做点什么。希望擎天柱不会生气。');
fix(8,75,"I designed these new memory components to upgrade the Dinobots brains. They'll make them smarter and easier to control....I hope!",'我设计了这些新记忆元件来升级机器恐龙的大脑，应该能让他们更聪明、更容易控制……但愿如此！');
fix(8,81,'Save leader?!','救首领？！','Sludge 的跨页独立台词被合并进 Grimlock 段');
add(8,81,'a',14,'SLUDGE','Uh...Uh, maybe we should?','呃……呃，也许我们该去？');
fix(8,103,'Indeed. Sometimes even the wisest of men and machines can be in error. I have no reprimand for Wheeljack or Bumbleebee. As for the Dinobots... ...they have proven their value. The Dinobots shall remain among us!','确实如此。即使最聪明的人和机器也会犯错。我不会责备千斤顶和大黄蜂。至于机器恐龙……他们已经证明了自己的价值，将继续留在我们中间！','跨页续句前的省略号被识别为 +..；保留原稿 Bumbleebee 拼写');
note(8,2,'原稿缺 are：the Decepticons behind these shake-ups；原稿 sondar（应为 sonar）；Get you pistons（应为 your）；句尾有省略标点。');
note(8,4,'原稿 dinjosaurs 为原生拼写错误；Not very intelligent because of their brains 为原稿措辞。');
note(8,6,'原稿 However, we\'re working on improving their, huh? 本身缺少宾语，不应凭动画或语法擅补。');
note(8,7,'原稿 Raatchet 为原生拼写错误；最后 Stand back, kid. I got work to 本身截断，下一页无续句。');
note(8,9,'原稿 Bumbleebee、Stay here guard headquarters、zero in on those signals and to hologram their source 均如此；不擅补 except/to/I\'ll 等。');
note(8,10,'原稿 stonger 为原生拼写错误，应为 stronger，但严格版保留。');
note(8,11,'原稿 If were aiming for the sky、He won\'t be anything unless we can some help 本身缺词；不擅补 you/get。');
note(8,12,'原稿 retreive、carcassess、disfunction 原生拼写；and 116 为原稿内印刷数字，不是 OCR 生成。');
note(8,13,'原稿 that that Dinobots、We have do this 均如此，不擅改 the/to。');
note(8,15,'原稿 Scarp metal、I Starscream an now your leader 为原生拼写错误。');
note(8,16,'原稿 Sidewipe\'s、Bumbleebee；缺标点均照原稿。');
function del(n,k,target,reason){const e=episodes[n],old=e._data.dialogue.find(x=>x.id===`${e.episode}-${String(k).padStart(4,'0')}`);e.changes.push({action:'delete',id:old.id,original:{speaker:old.speaker,en:old.en},correct:null,source:e.source,page:old.page,reason,migrateTo:target});}
// Episode 5: all 26 source page images visually read. Three duplicated scan pages.
fix(5,3,'Who needs Megatron! (VO) The earth - energy shall be ours, Soundwave. (VO) ...prepare the Energon Cubes!','谁需要威震天！地球的能源会归我们所有，声波……准备能量块！');
fix(5,4,'Conflict zone up ahead! Autobots, roll!','前方是交战区！汽车人，出发！','PDF 第 3 页重复扫描较清晰，原感叹号可见');
fix(5,7,'Can the chat and start kicking pig-iron!','别聊了，开始收拾这些铁疙瘩吧！');
add(5,9,'a',3,'CLIFFJUMPER','Ouf','呃！','原 PDF 第 3 页清晰可见 CLIFFJUMPER: Ouf，第 2 页此处字迹缺失；保留该唯一台词');
fix(5,10,'Okay, little buddy... ...you feel tough enough another go round?','好啦，小伙计……你觉得还有劲再打一轮吗？','PDF 第 3 页至第 4 页跨页续句恢复；去重后合并至最早 ID');
for(let k=11;k<=21;k++){let target=k===20?'s1e05-0009a':`s1e05-${String(k===21?10:k-10).padStart(4,'0')}`;del(5,k,target,'源 PDF 第 2、3 页同为印刷第 2 页的重复扫描；保留最早 ID，唯一 Ouf 和跨页续句已迁入保留段');}
fix(5,27,'(YELL) CLIFFJUMPER - ABOVE YOU!','（喊）飞过山——小心上面！');
fix(5,36,"Bluestreak! Prowl! Follow them- But don't bite off more than you can shred.",'蓝霹雳！警车！跟上他们——但别逞能，别接下你们应付不了的活。');
fix(5,41,'(VO) Starscream, Thundercracker. two look like Optimus Prime ran you thru... ...a laser-powered trash compactor!','红蜘蛛，惊天雷，你们两个看起来像被擎天柱扔进激光垃圾压缩机里压过！');
fix(5,46,"Leadership my sine function! If we don't get parts to repair ourselves, we'll conk out before we get your precious formula!",'领导个鬼！如果不找零件修好自己，还没拿到你那宝贝公式，我们就先完蛋了！');
fix(5,49,'Greetings, Laserbeak,...Rumble.','你们好，激光鸟……轰隆隆。');
fix(5,54,"Wow! I've never met an autobot before! I don't know who left this here... ...but I dout that they'll mind if I take one picture!! Okay with you?",'哇！我以前从没见过汽车人！不知道谁把它放在这儿了……不过我想他们不会介意我拍张照片吧！你们同意吗？');
fix(5,55,'My pleasure! Say cheese!','乐意效劳！笑一笑！','集体回答被合并进 Chip 段');
add(5,55,'a',7,'BUMBLEBEE / SPIKE / GATE GUARD','Electrons!','电子！');
fix(5,62,"Yes, that's exactly what he is! Our anti-matter formula may be top secret. ...but without Chip's help, it would be a mystery to us as well!",'没错，他就是贵宾！我们的反物质公式虽然是最高机密，但没有奇普的帮助，连我们也弄不明白！');
fix(5,63,'And I thought you were just another pretty face!','我还以为你只是长得好看呢！');
fix(5,67,"Hey! That's no bird! It's.. ...Laserbeak!",'嘿！那不是鸟！那是……激光鸟！');
fix(5,90,"He lies! He uploaded the formula to someone... ...I don't know who...But I soon will! ...Let this human go. We seek another.",'他撒谎！他把公式传给了别人……我还不知道是谁，但很快就会知道！……放走这个人类，我们要找的是另一个人。');
fix(5,91,"Oh wow! Doctor Alcazar sent me the anti-matter formula! I've got to keep it safe.",'哇！阿尔卡萨博士把反物质公式传给我了！我得保护好它。');
fix(5,98,'No. I must link up with another on-line computer-- --searching, searching This is Autobot Prowl calling. I need help badly! Please acknowledge! My battle computer is down. Do you read me?','不，我必须连接另一台在线计算机——正在搜索……这里是汽车人警车，急需帮助！请回答！我的战斗计算机失灵了，听到我的呼叫了吗？');
fix(5,109,'vengefully) In that case, pulverizing it... ...will be... ...a pleasure!','（报复地）既然如此，把它粉碎……会是……一件乐事！');
fix(5,110,'Ravage! Eject!... ...Operation Retrieval!','机器狗！出动！……执行夺回行动！');
fix(5,112,"Oh, no! Decepticons! I've memorized the formula... ..so once I rip this up there's no way the Decepticons can learn ---to make anti-matter! (bravely) You're too late, Ravage! The information's already been destroyed!",'糟了，霸天虎！我已经记住公式，只要撕毁它，霸天虎就无法学会制造反物质了！你来晚了，机器狗，资料已经毁掉了！');
fix(5,115,"(VO) Dr. Alcazar's lab -- I thought we'd nevewr get here! They've got Chip!",'阿尔卡萨博士的实验室——我还以为永远也到不了了！他们抓住奇普了！','原稿 I 被 OCR 读成 1；nevewr 是原生错拼');
fix(5,120,"Who's deserting! We're just following Rumble's advice ...not to do anything stupid Autobots, transform for action! Now here's my plan!",'谁说要抛下他了！我们只是听从轰隆隆的建议，不干傻事。汽车人，变形，准备行动！听我的计划！');
fix(5,121,'Arrogant flesh creature! Did you think you could hide the anti-matter formula inside your primative brain?','狂妄的血肉生物！你以为把反物质公式藏在你那原始的大脑里就行了吗？');
for(let k=122;k<=128;k++)del(5,k,`s1e05-${String(k-7).padStart(4,'0')}`,'源 PDF 第 15、16 页同为印刷第 15 页重复扫描；保留更早 ID 并迁移学习记录');
fix(5,131,'gestures to Soundwave, very excited about their information) Get rid of the boy! The time has come to create anti-matter!','（向声波示意，为情报而兴奋）处理掉这个孩子！制造反物质的时刻到了！');
fix(5,134,'So were -- was.. --we! I...that is...me ...and my two.. ...holographic twins!','我们也——是……我们！我……也就是说，我……和我的两个……全息分身！');
fix(5,147,'We did!!!! We did...we did. we did...we did...etc.','是我们！是我们……是我们……','did 的感叹号被识别成 i');
fix(5,151,'Stick it in your optic sensor, garbage can!','把它塞进你的光学传感器里吧，垃圾桶！');
fix(5,156,'Yiiiii!!','呀——！！');
fix(5,161,'(evilly gloating chuckle) The destruction of the Autobots is now at hand! Powered by anti-matter energon cubes, I will reduce them to dust molecules!','（邪恶得意地笑）汽车人的末日到了！靠反物质能量块的力量，我要把他们化成尘埃分子！','后半 There\'s a little project... 是缺失印刷页 20 之后的未知角色续句，不能归威震天，暂独立标未决');
add(5,161,'a',21,'UNKNOWN',"There's a little project I'm working on and I think you two guys can help!",'我正在研究一个小项目，我想你们两个能帮上忙！','原稿印刷页 20 缺失，页 21 顶部续句无说话人；须从 Full Script 证实，不可猜');
fix(5,167,"When we're done with 'em..",'等我们收拾完他们……','依据 PDF 页 21，原稿说话人 SUNSTREAK 是 Sunstreaker 的简称','SUNSTREAKER');
fix(5,169,"Okay, big noise...let's see how tough you are!",'好啦，大嗓门……看看你到底有多厉害！','OCR 把下一重复页顶部的未知角色续句误接在孙行者段尾');
for(let k=170;k<=177;k++)del(5,k,`s1e05-${String(k-8).padStart(4,'0')}`,'源 PDF 第 21、22 页同为印刷第 21 页重复扫描；保留更早 ID 并迁移学习记录');
fix(5,181,'Oufff!!!!','呃啊！！');
fix(5,185,'And I am about to transform the Autobots into atomic particles!','而我要把汽车人变成原子微粒！','删除原稿句后孤立扫描污点（不是台词星号）');
fix(5,194,'What?!!!! Skywarp, help! Get the anti-matter gun!!','什么？！闹翻天，帮忙！拿起反物质枪！');
fix(5,201,"What's going on! I'm not in control of my own winches.",'怎么回事！我控制不了自己的绞盘了。');
fix(5,203,"Skywarp, you fool! Teletran has overridden your reflexes! And, my anti-matter's reaching ignition temperature!!! I've got to get rid of it before it destroys me! We've been cheated of our victory. Decepticons, retreat!",'闹翻天，你这蠢货！显像一号控制了你的反应系统！我的反物质快达到起爆温度了，得赶快丢掉，不然会把我毁掉！胜利被夺走了。霸天虎，撤退！');
fix(5,206,'I am? I did? Really?','我是英雄？是我做到的？真的吗？');
note(5,1,'源文件第一页为封面，第一张台词页已从场次 27、印刷页 2 开始；缺印刷页 1 的疑似开场台词需以 Full Script 查补。');
note(5,5,'原稿 two look like... 缺 You；thru 是原稿非正式拼写，不擅补。');
note(5,7,'原稿 dout，规范建议 doubt（原生漏 b）。');
note(5,10,'原稿 Braown，规范建议 Brawn。He sure can\'t manifold mouth 本身缺漏，不擅补。');
note(5,11,'PDF 页 10、11 交界 evil / terrified scream) 是原稿本身破损或脱漏的表演指示，不凭上下文补 laugh，也不把它误归连续台词。');
note(5,13,'此 PDF 页印刷页 12；下一 PDF 页印刷页 14，印刷页 13 缺失，可能丢台词。');
note(5,14,'And I wouldn\'t surprised 原稿缺 be；vengefully) 原稿缺左括号。');
note(5,15,'原稿 nevewr 建议 never，primative 建议 primitive；原生错误，不静默更改。');
note(5,20,'此 PDF 页印刷页 19；下一 PDF 页印刷页 21，印刷页 20 缺失，未知角色 project 续句不能凭剧情猜。');
note(5,26,'原稿 Autoabot 建议 Autobot（原生多 a）。');
// More episodes are appended below.
function save(){for(const n of [5,6,7,8]){const e=episodes[n];delete e._data;e.correctedTurns=e.originalTurns+e.changes.filter(c=>c.action==='insert').length-e.changes.filter(c=>c.action==='delete').length;e.issueCount=e.changes.length;}fs.writeFileSync(path.join(__dirname,'episodes-05-08.json'),JSON.stringify({schemaVersion:1,policy:'逐页视觉核对 Dialogue script 原稿。仅恢复可见原文，不把动画成片、通用字幕或语言常识冒充原稿。原生错拼单列。',episodes:Object.values(episodes)},null,2)+'\n');}
// SAVE_CALL
save();

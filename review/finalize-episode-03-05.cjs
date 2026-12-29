const fs=require('node:fs');const path=require('node:path');
const data=path.resolve(__dirname,'../dist/data');
const fixes={
  s1e03:{en:{'s1e03-0101':'You could not lead androids to a picnic! How can you pretend to lead the Decepticons?','s1e03-0142':'Rumble...Laserbeak...Ravage! Prepare for battle. Operation: warfare! Eject! Eject! Eject!'},zh:{'s1e03-0101':'你连一群机器人都带不好，还想领导霸天虎？'}},
  s1e04:{en:{
    's1e04-0002':'Look out!...Decepticon!','s1e04-0011':'(VO) ...losing power...must try to communicate with Megatron...it is our only hope... (VO, over transmitter) Megatron! Planet Cybertron to Megatron! Are you there, Megatron?',
    's1e04-0017':"That's not...huh?! What is...?",'s1e04-0023':'Wow! You picked up a great beat on your super car stereo, Jazz!',
    's1e04-0031':'Ah...there is the problem – the solar power station. Megatron lives! Autobots, assemble at once! Ironhide, Ratchet, Prowl, Cliffjumper, Gears. Half of our force is out on patrol.',
    's1e04-0034':'Autobots...transform! Head out for the power station!','s1e04-0037':'Run for cover!','s1e04-0049':'A concussion blast! Back...move back!',
    's1e04-0056':'Ratchet!...Prowl!','s1e04-0075':'Hey, I want to go along. Can I, Bumblebee?','s1e04-0086':"Let's see what they're doing.",
    's1e04-0087':'Prepare for the test run, Shockwave. The space bridge will open in five seconds.',
    's1e04-0091':'Four, three, two, one!','s1e04-0092':'Release the test vehicle!','s1e04-0094':'Shockwave, report!',
    's1e04-0108':'Load the prisoners. You should be proud.','s1e04-0109':'You will go down in Cybertronian history!',
    's1e04-0110':'Whether or not you successfully make it over the space bridge! Megatron to Cybertron. Come in, Shockwave.',
    's1e04-0113':"I didn't know human teeth had skin.",'s1e04-0122':"Change? That's...",'s1e04-0126':'Go, Bumblebee! Roll out!',
    's1e04-0128':"Too close for comfort! I hope Spike's okay. I shouldn't have left him alone.",'s1e04-0139':"(furious) Wait a minute...Nobody's sending my kid anywhere!",
    's1e04-0148':'Laserbeak...report!','s1e04-0151':'(softly) Strange...no guards! Bumblebee, are you certain this is the cave?',
    's1e04-0159':'Spike! Are you...?','s1e04-0164':'Laserbeak...eject!','s1e04-0175':"My foot...it's caught!",'s1e04-0180':'Megatron, respond!','s1e04-0207':'Hurry, Spike – jump! Gotcha! Now hold on!'
  },zh:{
    's1e04-0002':'当心！霸天虎！','s1e04-0003':'悬崖跳跃者！','s1e04-0004':'停火！','s1e04-0007':'霸天虎！几个月前我们就把那些大铁罐送到海底去了。',
    's1e04-0011':'（画外音）……动力快耗尽了……必须设法联系威震天……这是唯一的希望……（通过通讯器）威震天！赛博坦呼叫威震天！你在吗？',
    's1e04-0017':'这不是……啊？！这是什么？','s1e04-0023':'哇！爵士，你这超级汽车音响节奏真棒！','s1e04-0025':'好啊，尽情摇摆吧。',
    's1e04-0028':'整座城市停电了！我们最好向汽车人总部报告！','s1e04-0031':'啊……问题找到了——太阳能发电站。威震天还活着！汽车人，立刻集合！铁皮、救护车、警车、悬崖跳跃者、齿轮。我们有一半人正在外面巡逻。',
    's1e04-0034':'汽车人……变形！赶往发电站！','s1e04-0037':'快找掩护！','s1e04-0049':'冲击波！后退……大家后退！',
    's1e04-0056':'救护车！警车！','s1e04-0060':'可是威震天要逃跑了！','s1e04-0067':'那只是你的看法，救护车。别把夹钳碰到我的……',
    's1e04-0075':'嘿，我也想一起去。我能跟着大黄蜂吗？','s1e04-0085':'（画外音）好主意！霸天虎！','s1e04-0086':'看看他们在做什么。',
    's1e04-0087':'准备试运行，冲击波。五秒后开启太空桥。','s1e04-0089':'太空桥！','s1e04-0091':'四、三、二、一！',
    's1e04-0092':'释放测试飞行器！','s1e04-0094':'冲击波，报告！','s1e04-0096':'你的太空桥毫无用处。','s1e04-0097':'我会想办法把能量块运过去。',
    's1e04-0102':'快走，大黄蜂！','s1e04-0103':'哇啊！','s1e04-0106':'什么？','s1e04-0108':'把囚犯装上去。你们应该感到荣幸。',
    's1e04-0109':'你们会被载入赛博坦史册！','s1e04-0110':'不管能不能成功穿过太空桥！威震天呼叫赛博坦。冲击波，听到吗？',
    's1e04-0113':'我不知道人类的牙齿还有皮肤。','s1e04-0114':'启动第二次测试。','s1e04-0115':'抱歉，斯派克……看来我们没时间了。',
    's1e04-0116':'威震天也没时间了……看！','s1e04-0117':'第二次测试中止！','s1e04-0118':'太空桥什么时候能重新开启？',
    's1e04-0122':'好转？那是……','s1e04-0125':'机器狗，弹出！执行捕获行动！','s1e04-0126':'快走，大黄蜂！快开溜！',
    's1e04-0128':'真是险到极点。希望斯派克没事，我不该把他独自留下。','s1e04-0135':'斯派克和大黄蜂肯定出事了。我们得赶快……',
    's1e04-0139':'（愤怒）等等……谁也别想把我儿子送走！','s1e04-0148':'激光鸟，报告！','s1e04-0151':'（低声）奇怪……这里没有守卫！大黄蜂，你确定这是那个洞穴吗？',
    's1e04-0159':'斯派克！你……？','s1e04-0164':'激光鸟……弹出！','s1e04-0170':'这次我要让你不止掉一边肩膀！铁皮，小心！',
    's1e04-0175':'我的脚……卡住了！','s1e04-0180':'威震天，请回答！','s1e04-0184':'红蜘蛛会撤退？休想！霸天虎，跟我来！起飞，前往……',
    's1e04-0191':'四分钟足够了。','s1e04-0194':'我想我已经服完刑，可以走了吧？','s1e04-0195':'（平淡地）你可以去……赛博坦！',
    's1e04-0204':'放心……我会把它们炸成粉末，送去赛博坦！','s1e04-0205':'住手！斯派克还在里面！','s1e04-0207':'快，斯派克——跳！抓到你了！抓紧！',
    's1e04-0210':'返回基地。威震天已经死了。','s1e04-0211':'我现在是领袖！跟我来！','s1e04-0212':'（欢呼）','s1e04-0214':'（按响喇叭）这是我一生中最开心的一天！威震天掉进了自己的太空桥，永远迷失了！'
  }},
  s1e05:{en:{
    's1e05-0049':'Greetings, Laserbeak...Rumble.','s1e05-0055':'My pleasure! Say cheese! (BUMBLEBEE, SPIKE, and GUARD take the picture.) Electrons!','s1e05-0074':"He sure can't manifold-mouth!",
    's1e05-0109':'(vengefully) In that case, pulverizing it...will be a pleasure!','s1e05-0115':"(VO) Dr. Alcazar's lab – I thought we'd never get here! They've got Chip!",
    's1e05-0135':"Fine! Now let's begin Operation Antimatter...and be careful!",'s1e05-0163':"Hey, everybody, listen up! Teletraan just picked up the Decepticons! They're on their way!",
    's1e05-0199':'Computer override accomplished. New target selected.','s1e05-0203':"Skywarp, you fool! Teletraan has overridden your reflexes! My antimatter is reaching ignition temperature! I've got to get rid of it before it destroys me! We've been cheated of our victory. Decepticons, retreat!"
  },zh:{
    's1e05-0049':'你好，激光鸟……隆隆。','s1e05-0055':'乐意奉陪！说“奶酪”！（大黄蜂、斯派克和警卫合影）电子！',
    's1e05-0074':'他连嘴都合不上！','s1e05-0109':'（复仇地）既然如此，把它砸个粉碎……一定很痛快！',
    's1e05-0115':'（画外音）阿尔卡扎博士的实验室！我还以为我们赶不到呢！他们抓住了奇普！',
    's1e05-0135':'好！开始执行反物质行动……小心！','s1e05-0163':'大家听着！电脑一号发现霸天虎了！他们正赶过来！',
    's1e05-0199':'电脑控制权覆盖成功。已选择新目标。','s1e05-0203':'闹翻天，你这个蠢货！电脑一号覆盖了你的反射控制！我的反物质快达到点火温度了！得赶在它毁掉我之前处理掉！我们的胜利被搅黄了。霸天虎，撤退！'
  }}
};
for(const [id,change] of Object.entries(fixes)){
 const episodePath=path.join(data,`episodes/${id}.json`),translationPath=path.join(data,`translations/${id}.json`);
 const episode=JSON.parse(fs.readFileSync(episodePath,'utf8')),translation=JSON.parse(fs.readFileSync(translationPath,'utf8'));
 for(const [lineId,after] of Object.entries(change.en??{})){
  const line=episode.dialogue.find(item=>item.id===lineId);if(!line)throw new Error(`Missing ${lineId}`);
  const prior=episode.contentReview.englishCorrections.find(item=>item.id===lineId&&item.field==='en');
  if(line.en!==after){episode.contentReview.englishCorrections=episode.contentReview.englishCorrections.filter(item=>!(item.id===lineId&&item.field==='en'));episode.contentReview.englishCorrections.push({id:lineId,field:'en',before:prior?.before??line.en,after});line.en=after;}
 }
 for(const [lineId,value] of Object.entries(change.zh??{}))if(episode.dialogue.some(item=>item.id===lineId))translation.lines[lineId]=value;
 fs.writeFileSync(episodePath,JSON.stringify(episode,null,2)+'\n');fs.writeFileSync(translationPath,JSON.stringify(translation,null,2)+'\n');
}
console.log('Finished the remaining clear spelling, punctuation, role-context, and translation fixes.');

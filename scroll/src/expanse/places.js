// A work can have several addresses. An address can hold several works.
// Views store an aim point in metres, the height of the frame, yaw and pitch.
// No predecessor or successor is needed to enter any place.
window.ShanPlaces=(()=>{
 // The two railway models used to overlap in x. Allow the cutting to end
 // and a stretch of country to pass before the first modern tunnel.
 // Measure independent reaches once, regardless of their number of works.
 const pass=1404,oldBridge=1570,tile=200
 const cuttingEnd=pass+84,country=106,approach=175
 const deficit=cuttingEnd+country+approach-oldBridge
 const extra=tile*Math.max(0,Math.ceil(deficit/tile))
 const bridge=oldBridge+extra,sky=bridge+108
 // A new coastal reach after the old end. The railway offset is also a
 // published coordinate transform: do not translate existing addresses again.
 const coast=320,bay=sky+282
 const scroll=Object.freeze({
   extra,coast,bay,bridge,sky,street:bridge-116,end:sky+12+coast,east:bridge+210+coast,
   center:20+(extra+coast)/2,width:3900+extra+coast,
   modernStart:1370,pass,cuttingEnd,oldBridge,oldBank:1476
 })
 const eras=[
  [-1455,'远古','聚落',17],[-1080,'先秦','山野',0],[-735,'秦汉','山河',-74],
  [-385,'魏晋南北朝','山野',3],[30,'隋唐','山河',52],[410,'两宋','山河',10],
  [803,'元','山野',15],[1170,'明清','湖山',8],[oldBridge+extra/2,'近现代','山河',0]
 ]
 // The unused corner of the drying mat, clear of both the potter and the painted basin.
 const coil={x:-1462.33,z:21.355,y:2.135,step:20,limit:240,start:160,
   near(v,d=7){return Math.hypot(v.x-this.x,v.z-this.z)<d},
   at(id){return id==='coilSide'||id==='coilRim'}}
 // Front right of the model maker's desk, just outside the stone plinth.
 const joint={x:1519.344,z:-48.97,y:5.3425,travel:85,clear:40,
   near(v,d=5){return Math.hypot(v.x-this.x,v.z-this.z)<d},
   at(id){return id==='woodLock'||id==='woodSlots'}}
 // The wooden trestle stands under the west lodge window. The baker faces
 // the lane east of the gate. The tenons occupy the unused left table edge.
 const benches={
   hanTile:{x:-764.13,y:5.30,z:-83.32,views:['tileLip','tileFace'],top:1,zoom:2.06,fit:1.9},
   moonMold:{x:1530.54,y:5.38,z:-48.24,views:['cakeBench','cakeTop'],top:2,zoom:3.35,fit:3.18},
   tenon:{x:1518.105,y:5.2925,z:-48.97,views:['squarePin','pinTop'],top:1,zoom:4.35,fit:3.78}
 }
 const benchAt=id=>Object.keys(benches).find(k=>benches[k].views.includes(id))
 const nearBench=(key,v,d=4)=>{const b=benches[key];return !!b&&Math.hypot(v.x-b.x,v.z-b.z)<d}
 const {hanTile:tileStudy,moonMold:cake,tenon:pin}=benches
 // Specify the standing point on the bank. The camera uses a focus three
 // metres in front of it at walking scale.
 function gardenEye(id,label,x,z,yaw,pitch=.07){
   const a=1312.5+x,b=-46.875+z
   return [id,label,[a,3.18,b],2.4,[a-3.05*Math.sin(yaw),b-3.05*Math.cos(yaw),3.18,yaw,pitch],['garden'],null,9]
 }
 const spots=[
 ['poolPath','隔竹闻水',[145.1,12.3,237.5],4.1,[142.3,237.6,2.71,1.5,.02],['stonePool'],['隔篁竹','闻水声','柳宗元'],21],
 ['pool','小石潭',[134.375,8.56,237.5],10,[134.7,237.5,6.15,1.54,-.27],['stonePool'],['伐竹取道','下见小潭','柳宗元'],137],
 ['poolRock','卷石出水',[131,8.8,235.1],3,[131.9,235.2,3.54,.94,-.54],['stonePool'],null,13],
 ['poolFish','游鱼与影',[134.375,8.17,237.6],2,[134.375,237.62,1.59,.16,-.86],['stonePool'],['日光下澈','影布石上','柳宗元'],10],
 ['poolStream','西南望',[130.89,8.65,240.87],6,[129.5,242.6,5.3,2.45,-.81],['stonePool'],null,20],
 ['poolShade','竹树环合',[134.4,8.65,237.1],6,[134.4,237.1,5.95,-.18,-.175],['stonePool'],['坐潭上','四面竹树环合','柳宗元'],25],
 ['kiteBank','二月春堤',[1225,3.3,425],17,[1224,425,13,.46,.26],['cunju'],['草长莺飞二月天','高鼎'],295],
 ['kiteWillow','拂堤杨柳',[1230.8,3,422],5,[1229.5,422,5.8,.65,.172],['cunju'],['拂堤杨柳醉春烟','高鼎'],28],
 ['kiteFriends','散学归来',[1226.74,1.96,426],3,[1226.67,426.1,3.73,.02,-.145],['cunju'],['儿童散学归来早','高鼎'],13],
 ['kiteSky','趁东风',[1219.5,8.84,419],8,[1221,420,8.55,.72,.65],['cunju'],['忙趁东风放纸鸢','高鼎'],42],
 ['kiteFace','纸鸢迎风',[1219.5,8.84,419],2,[1219.5,419,2.52,.61,.50,0,8.84],['cunju'],null,13],
 ['kiteBack','竹骨与燕尾',[1219.5,8.84,419],2,[1219.5,419,2.61,-2.34,-.321,0,8.84],['cunju'],null,12],
 ['palace','故宫外朝',[1121.875,12,-240],71,[1121.875,-245,118,0,-.127],['palace'],null,330],
 ['southGate','午门',[1121.875,12,-203.64],12,[1121.875,-203.64,18.9,0,.065],['palace'],null,55],
 ['gateArch','午门洞中',[1121.875,8.41,-205.2],2.6,[1121.875,-205.2,1.8,0,.112],['palace'],null,12],
 ['goldWater','内金水桥',[1121.875,8,-216.03],11,[1121.875,-216.03,23.5,1.25,-.189],['palace'],null,43],
 ['bridgeWay','石桥上',[1121.875,8.25,-216.8],3.5,[1121.875,-216.8,3.5,0,.154],['palace'],null,12],
 ['courtGate','太和门',[1121.875,9.3,-228.63],11,[1121.875,-228.63,15.2,.034,.061],['palace'],null,36],
 ['harmony','太和殿',[1121.875,11.7,-264.12],16,[1121.875,-260.3,16.8,0,.105],['palace'],null,51],
 ['threeHalls','三大殿',[1121.875,10,-278.19],21,[1121.875,-278.19,32.4,1.375,-.156],['palace'],null,79],
 ['centralHall','中和殿',[1121.875,11.3,-278.19],7,[1121.875,-278.19,10.3,1.08,.125],['palace'],null,19],
 ['rearHall','保和殿',[1121.875,11,-290.79],10,[1121.875,-290.79,15,1.13,.115],['palace'],null,32],
 ['paperYard','水边纸坊',[-759.375,2,125],13,[-759.375,124.5,9.6,.124,-.116],['paperMill'],null,185],
 ['paperDip','竹帘抄纸',[-759.375,1.39,125],2.8,[-759.375,125,1.67,.052,-.397],['paperMill'],null,16],
 ['paperPulp','捣料成浆',[-762,1.05,124.85],3.4,[-762.1,124.55,2.86,.126,-.296],['paperMill'],null,18],
 ['paperDry','晒纸',[-756.375,1.42,123.5],3.65,[-756.375,123.5,2.5,-.418,-.229],['paperMill'],null,18],
 ['loomHouse','木兰家院',[-337.5,7.02,-90.625],24,[-337.5,-90.625,5.24,-.32,-.033],['mulan'],['木兰当户织','北朝民歌'],225],
 ['loom','门前织机',[-337.5,6.25,-90.43],3.6,[-337.5,-90.47,2.32,.44,-.265],['weave','mulan'],['不闻机杼声','北朝民歌'],24],
 ['loomGate','院门',[-339.72,6.76,-84.125],6,[-339.72,-84.125,3.6,2.94,-.052],['mulan'],['从此替爷征','北朝民歌'],43],
 ['dressing','窗下',[-334.47,6.41,-90.93],3,[-334.47,-90.93,1.72,-.41,-.3],['mulan'],['对镜帖花黄','北朝民歌'],11],
 ['twoHares','陌上双兔',[-334,5.69,-82.5],5,[-334,-82.5,3.54,-.095,-.32],['mulan'],['双兔傍地走','北朝民歌'],23],
 // id, inscription, pin x y z, range, nearby gaze, works, words and attribution
 ['lampYard','元宵灯摊',[1727.75,22.93,-101.55],2.05,[1727.75,-101.55,3.57,-1.774,-.015],['paperLamp'],null,54],
 ['lampFish','鲤鱼灯',[1728.09,23.42,-100.83],.62,[1728.09,-100.83,1.18,-1.783,.31],['paperLamp'],null,7],
 ['lampStar','无骨花灯',[1727.68,22.51,-101.505],.22,[1727.98,-101.539,1.18,-1.458,-.563],['paperLamp'],null,5],
 ['lampLeaf','五边形灯片',[1727.62,22.39,-101.945],.18,[1727.98,-101.958,1.18,-1.535,-.714],['paperLamp'],null,4],
 ['springWindow','灯下窗花',[1715.806,23.19,-107.14],1.32,[1715.806,-107.14,2.77,-2.87,.066],['paperCut'],null,26],
 ['cutBird','剪只鸡',[1715.806,23.19,-107.14],.59,[1715.806,-107.14,1.39,-3.123,.08],['paperCut'],null,4],
 ['fair','乡间皮影',[1724,25,-117],29,[1724,-115,11.6,.018,.103],['yingxi'],null,349],
 ['curtain','灯下看戏',[1724,23.2,-116.9],6,[1724,-117,3.63,.021,.077],['yingxi'],null,46],
 ['wings','影窗背后',[1724.3,23.21,-117.45],4,[1724,-117.13,2.38,2.564,-.06],['yingxi'],null,9],
 ['shadow','鹤舞莲塘',[1724,23.19,-117],3,[1724,-117,1.63,0,.093],['yingxi'],null,5],
 ['passFeast','关下歇马',[16.9,6.28,-231.15],2.6,[16.53,-231.83,5.47,.584,-.094],['liangzhou','lute'],['醉卧沙场君莫笑','王翰'],28],
 ['jadeCup','案上玉盏',[16.96,6.17,-231.06],.28,[16.96,-231.06,1.18,.56,-.685],['liangzhou','lute'],null,5],
 ['passHorse','月下系马',[14.9,7.03,-234.19],1.67,[14.98,-234.19,3.27,.119,-.109],['liangzhou','lute'],null,9],
 ['border','塞上河山',[50,7,-225],57,[50,-226,57,.071,.176],['frontier','chusai'],null,376],
 ['sandRoad','雁过沙路',[41,8,-210],16,[41,-210,16,-.105,.309],['frontier'],['征蓬出汉塞','归雁入胡天','王维'],109],
 ['longRiver','长河落日',[55,6,-239],19,[55,-239,27,-.02,.123],['frontier','chusai'],['大漠孤烟直','长河落日圆','王维'],120],
 ['moonPass','关山月色',[15,10,-227],19,[15,-227,19,.399,.257],['chusai','frontier','liangzhou'],['秦时明月汉时关','万里长征人未还','王昌龄'],133],
 ['garden','园中圆窗',[1312.5,3.12,-40.625],2.6,[1312.5,-40.625,3.18,0,.046],['garden'],null,12],
 ['gardenWest','花墙漏窗',[1308.9,3.12,-40.625],1.8,[1308.9,-40.625,3.18,0,.046],['garden'],null,5],
 ['gardenEast','六角洞窗',[1316.1,3.12,-40.625],1.8,[1316.1,-40.625,3.18,0,.046],['garden'],null,5],
 ['gardenView','拙政园中部拟景',[1300.5,4,-90.875],44,[1299,-94.75,71,0,-.174],['garden'],null,155],
 gardenEye('gardenGate','廊口入园',9.53,-14.2,.34),
 gardenEye('gardenHall','远香堂前',-7.8,-41.25,-.224,.064),
 gardenEye('gardenIslet','荷风四面亭',-28.08,-52.83,-2.23,.045),
 gardenEye('gardenBoat','桥上望香洲',-28.65,-24.43,.627,.066),
 gardenEye('gardenBridge','小飞虹桥头',-24.45,-26.16,1.961),
 gardenEye('gardenWestBank','廊桥西岸',-35.05,-22.1,-.382),
 gardenEye('gardenPool','小沧浪望小飞虹',-29.12,-13.53,-.043,.075),
 ['gusu','姑苏桥市',[1336,4.5,8],39,[1336,9,39,.668,-.194],['suzhou'],null,270],
 ['guLane','沿街看铺',[1336,3.24,25],14,[1336,25.6,4.08,.016,.129],['suzhou'],null,68],
 ['guBridge','桥头看船',[1336,6.4,8],10,[1340.91,8.494,3.4,-1.723,-.308],['suzhou'],null,47],
 ['ya','沧源崖画',[-1312.5,9.03,-49.89],31,[-1312.5,-47.55,14.2,.095,.221],['cangyuan']],
 ['yaLook','岩上的人形',[-1313.24,9.08,-49.82],6.25,[-1313.28,-49.75,4.23,.022,.442],['cangyuan'],null,41],
 ['zhao','赵州桥',[-109.375,9,243.75],47,[-109.375,263.75,20,.06,.071],['anji']],
 ['zhaoDeck','洨河桥上',[-119,10.1,243.75],14,[-119.375,243.75,3.55,-1.571,.126],['anji'],null,73],
 ['zhaoArch','石拱之下',[-109.375,5,247.25],12,[-112.75,243,3.46,1,.39,.12],['anji'],null,72],
 ['kuimen','三峡',[-111,48,-138],90,[-109,-139,125,.058,-.152],['sanxia','whiteKing'],['两岸连山','略无阙处','郦道元']],
 ['baidi','白帝城',[-91,34,-208],23,[-113,-208,23,-1.649,.355],['whiteKing','sanxia'],['朝辞白帝彩云间','千里江陵一日还','李白'],143],
 ['balcony','白帝临江台',[-106.7,30,-202],10,[-108.6936,-199.5758,3.56,2.623,-.317],['sanxia','whiteKing'],['有时朝发白帝','暮到江陵','郦道元'],51],
 ['tarn','潭边听峡',[-104,3,-112],17,[-108,-130,7.1,-2.84,.196],['sanxia','whiteKing'],['空谷传响','哀转久绝','郦道元'],108],
 ['skiff','峡中轻舟',[-100.5,2,-235],9,[-101,-233,2.26,2.99,.039],['whiteKing','sanxia'],['两岸猿声啼不住','轻舟已过万重山','李白'],51],
 ['he','黄鹤楼',[60,29,0],54,[60,6,50,-.185,.067],['tower','moon','canal'],['故人西辞黄鹤楼','烟花三月下扬州','李白']],
 ['guest','江头夜送客',[-58,3,110],24,[-58,109,11.25,.542,.152],['pipa','xunyang','lute'],['浔阳江头夜送客','枫叶荻花秋瑟瑟','白居易']],
 ['arch','汴河虹桥',[410,7,0],43,[410,3,35,.11,-.035],['qingming','canal']],
 ['nets','晒网滩',[-377.16,2.32,266.70],8,[-377.52,267.20,3.62,-.15,.059],['tao'],['武陵人捕鱼为业','陶渊明'],57],
 ['wharf','货埠',[703.03,2.41,247.87],9,[702.65,248.54,6.05,1.5,-.03],['fuchun','yuanWater'],null,59],
 ['grainPort','船到埠头',[703,2.2,248.4],8,[703,248.6,12.1,.52,-.115],['yuanWater','songTrade'],null,37],
 ['carryGrain','埠头挑担人',[702.42,1.8,245.6],3,[702.35,245.6,5.19,1.22,-.025],['yuanWater'],null,12],
 ['steppe','敕勒川',[-454,14,-130],53,[-454,-130,48,1.21,.037],[],['敕勒川','阴山下','北朝民歌']],
 ['windGrass','草间仰望',[-448.5,11.15,-129],9,[-448.5,-129,5.8,1.369,.112],[],['天似穹庐','笼盖四野','北朝民歌'],83],
 ['herd','牛羊',[-454,11,-132],7,[-454,-132,4.4,1.17,-.136],[],['风吹草低见牛羊','北朝民歌'],62],
 ['orchid','兰亭雅集',[-302,2,139],24,[-301.6,136.1,9.2,.094,-.17],['lanting','shenlong'],['崇山峻岭','茂林修竹','王羲之'],246],
 ['cupBend','曲水流觞',[-302,.36,139],5,[-302,139,1.18,.18,-.48],['lanting','shenlong'],['一觞一咏','亦足以畅叙幽情','王羲之'],45],
 ['spring','武陵溪',[-385,6,16],70,[-385,13,52,-.18,-.11],['tao','farm','south'],['阡陌交通','鸡犬相闻','陶渊明']],
 ['snowfall','湖心亭',[1170,7,0],57,[1168.7,6,32,.246,-.1],['snow','lake','nut'],['天与云与山与水','上下一白','张岱']],
 ['qinMarket','秦市粮铺',[-868,5,-51],20,[-868,-51,4.36,-.44,.015],['fangsheng'],null,270],
 ['desert','河西走廊',[-735,13,-88],66,[-735,-80,55,.065,-.06],['silk','west','post']],
 ['fieldScript','田野里的字',[-1195,3.1,-20.2],23,[-1195,-20.2,34,.39,0,0,0,1],['oracle'],null,168],
 ['fieldPath','走在田埂上',[-1195,3.6,-20.2],5,[-1195,-20.2,5.65,.39,-.102],['oracle'],null,21],
 ['chime','江汉钟声',[-1080,6,0],47,[-1080,1,22,.23,-.005],['bells','boya','qin']],
 ['marshFlute','贾湖水岸',[-1524,1,143],23,[-1524,140.8,5.12,.04,-.167],['jiahu'],null,183],
 ['hearth','河畔聚落',[-1455,6,17],49,[-1455,13,32,-.36,-.04],['banpo']],
 ['sky','山巅天线',[sky,50.6,-224],46,[sky,-224,40,.35,.116],['cosmosEdge','nanStar']],
 ['observer','观测员',[sky-4.6,39.5,-216.9],6,[sky-4.02,-216.7,4.4,-1.32,-.005],['cosmosEdge','nanStar'],null,58],
 ['fast','中国天眼',[sky+5.85,39.1,-217.5],2.9,[sky+5.85,-218.19,2.9,0,-.84],['nanStar'],null,23],
 ['feed','馈源舱',[sky+5.85,39.165,-217.5],.65,[sky+5.85,-218.0,1.22,0,-.581],['nanStar'],null,3.9],
 ['loopRim','圈梁',[sky+5.85,39.11,-216.29],1.47,[sky+5.85,-217.35,1.62,0,-.489],['nanStar'],null,4.1],
 ['train','临窗过江',[bridge-47,15.18,16],4,[bridge-46.64,17.25,2.3,-2.85,-.115],['railway'],null,5],
 ['railUnder','桥下听江',[bridge-40,2.6,12],7,[bridge-37.25,13.3,3.1,-1.74,.153],['riverBridge'],null,32],
 ['railWalk','江边步道',[bridge-40,3,24],11,[bridge-37.3,24,3.5,-1.15,.257],['riverBridge','railway'],null,77],
 ['switchback','京张铁路',[scroll.pass,13,-94],61,[scroll.pass,-94,55,.052,-.077],['jingzhang'],null,410],
 ['turnout','折返处',[1406,12.2,-94],8,[1407,-94,29.4,.194,.013],['jingzhang'],null,66],
 ['operaStage','赵庄戏台',[1543.75,3.6,153.125],18,[1543.75,152.8,10.65,-3.07,.143],['opera'],null,271],
 ['operaSail','白篷航船',[1456,1.2,16.5],7,[1460.58,16.5,2.02,-1.571,.046],['opera'],null,48],
 ['operaBend','月下叉港',[1535,1,92],8,[1535,92,3.4,-3.002,.082],['opera'],null,65],
 ['operaBow','船头看戏',[1542,1.5,128],6,[1542.1,132.23,2.15,-3.063,.146],['opera'],null,25],
 ['operaWake','回望戏台',[1542.9,1.65,129.4],5,[1542.81,131.38,2.33,-3.081,.072],['opera'],null,32],
 ['operaEcho','归途笛声',[1522.5,1.5,43.1],6,[1522.5,43.1,3.75,.74,.075],['opera'],null,38],
 ['riceValley','山坳里的稻田',[1671.875,13,303.125],28,[1671.875,302.4,24,.52,-.219],['riceField'],null,156],
 ['ricePath','讲义夹留在田埂上',[1671.55,12.65,303.6],3.5,[1671.53,303.56,2.86,-.48,-.285],['riceField'],null,12],
 ['riceEar','一蔸早稻',[1671.875,12.91,303.125],.44,[1671.875,303.125,1.2,-.106,.117],['riceField'],null,4],
 ['terraceLook','黄土坡上',[1581.25,42,-151],23,[1581.25,-151,22.4,.39,-.265],['loessCourt'],null,175],
 ['canyonYard','窑院',[1581.25,40.1,-146.875],8,[1581.25,-146.875,9.55,.147,-.084],['loessCourt'],null,41],
 ['caveSill','窑里看院子',[1581.25,39.52,-147.225],2,[1581.25,-147.225,3.69,3.14159,-.109],['loessCourt'],null,9],
 ['roofPath','窑顶小路',[1581.25,43.9,-150.5],5,[1581.25,-148.68,9.5,2.65,-.615],['loessCourt'],null,13],
 ['millStone','院里的石碾',[1578.3,38.8,-143.525],3,[1578.3,-143.525,3.67,.52,-.205],['loessCourt'],null,11],
 ['millRing','俯看碾盘',[1578.3,38.8,-143.525],2,[1578.3,-143.525,3.35,.31,-1.375],['loessCourt'],null,6],
 ['drillBank','三脚耧车',[-657.15,4.12,27.45],2.16,[-656.45,27.45,3.51,.64,-.319],['seedDrill'],null,8],
 ['drillFoot','耧脚落种',[-657.15,3.94,27.45],1.14,[-657.15,27.45,1.28,.94,-.732],['seedDrill'],null,4],
 ['ploughBank','田埂看牛耕',[-650,4.45,25],12,[-650,25,10.57,3.085,-.036],['oxPlough','labour'],null,104],
 ['ploughTeam','两牛合牵',[-648.6,4.75,25],3,[-648.6,25,4.23,2.46,-.193],['oxPlough'],null,13],
 ['ploughHand','扶犁的人',[-651.45,4.5,25],2,[-651.45,25,3.16,-2.63,-.137],['oxPlough','seedDrill'],null,9],
 ['tileYard','驿舍前的试檐',[tileStudy.x,tileStudy.y,tileStudy.z],2.4,[tileStudy.x,tileStudy.z,3.48,.49,-.146],['hanTile'],null,34],
 ['tileLip','筒瓦与板瓦',[tileStudy.x,tileStudy.y+.08,tileStudy.z-.165],.78,[tileStudy.x,tileStudy.z-.165,1.2,.84,-.414],['hanTile'],null,7],
 ['tileFace','汉并天下',[tileStudy.x,tileStudy.y,tileStudy.z],.42,[tileStudy.x,tileStudy.z,1.2,.035,-.112],['hanTile'],null,4],
 ['cakeShop','巷口饼铺',[cake.x,cake.y,cake.z],2.4,[cake.x,cake.z,3.08,-.234,-.158],['moonMold'],null,32],
 ['cakeBench','印月饼',[cake.x,cake.y+.03,cake.z],.53,[cake.x,cake.z,1.2,.21,-.834],['moonMold'],null,5],
 ['cakeTop','玉兔与桂枝',[cake.x,cake.y+.02,cake.z],.45,[cake.x,cake.z,1.2,0,-1.29],['moonMold'],null,4],
 ['squarePin','方枘与圆凿',[pin.x,pin.y+.057,pin.z],.32,[pin.x,pin.z,1.2,-.21,-.55],['tenon'],null,3],
 ['pinTop','俯看方圆',[pin.x,pin.y+.051,pin.z],.3,[pin.x,pin.z,1.2,0,-1.382],['tenon'],null,3],
 ['woodLock','六根鲁班锁',[joint.x,joint.y,joint.z],.32,[joint.x-.018,joint.z,1.20,.365,-.39],['luban'],null,3],
 ['woodSlots','俯看榫槽',[joint.x,joint.y,joint.z],.31,[joint.x-.018,joint.z,1.20,-.19,-.842],['luban'],null,3],
 ['timberHouse','三间房',[1518.72,5.68,-49.55],1.47,[1518.72,-49.55,2.22,.45,-.154],['woodFrame'],null,16],
 ['timberSide','从侧面看梁架',[1519.25,5.76,-49.55],.61,[1519.25,-49.55,1.68,1.473,-.209],['woodFrame'],null,5],
 ['beiping','北平院落',[1522,7,-56],23,[1522,-54,28,.346,.061],['autumn'],null,348],
 ['hutong','巷口望院',[1523.9,5.6,-49.5],5,[1523.9,-50.6,3.42,0,.083],['autumn'],null,58],
 ['locust','槐荫下',[1521.25,6,-55],5,[1521.73,-55,3.85,-.74,.426],['autumn'],null,39],
 ['morning','墙腰牵牛',[1526.91,5.49,-55.3],3,[1526.78,-55.38,2.22,-1.505,-.067],['autumn'],null,24],
 ['baini','百坭村果园',[1870,22,184],27,[1870,181.1,15.8,-.05,.063],['wenxiu'],null,279],
 ['fruitRoad','橘树下',[1870,22.5,186],6,[1870,185.8,4.47,.03,-.094],['wenxiu'],null,74],
 ['dyeYard','蓝印花布',[2056.25,4.15,165.625],12,[2056.25,166,11.4,3.027,.022],['indigo'],null,245],
 ['dyeBoard','刮浆案',[2059.25,3.1,165.625],1.48,[2059.25,165.59,1.38,3.14,-.446],['indigo'],null,12],
 ['dyeCloth','晾布架',[2054.53,4,166.905],1.6,[2054.53,166.905,2.62,-2.935,.159],['indigo'],null,14],
 ['harbour','维多利亚港',[bay,18,-45],92,[bay+7,62,26,-.025,.293],['harbourLights'],null,550],
 ['starPier','渡轮经过',[bay-9,3,76],19,[bay-9,78,5.4,-.062,.203],['harbourLights'],null,103],
 ['promenade','沿岸灯火',[bay-28,3,-64],13,[bay-28,-63,18.5,-1.23,-.09],['harbourLights'],null,75],
 ['commute','树荫街',[scroll.street,6,-49],24,[scroll.street,-43.98,4.2,-1.085,.056],['railway'],null,181],
 ['rail','大江飞虹',[bridge,18,12],81,[bridge,6,64,-.31,-.02],['riverBridge','railway']],
 ['inn','古道',[803,7,0],60,[803,1,22,-.37,.048],['fall','post','fuchun'],['枯藤老树昏鸦','小桥流水人家','马致远']],
 ['jade','青绿江山',[576,103,-70],95,[597,-68,94,1.36,.286],['qianli']],
 ['jadeBridge','水上长桥',[594,76,-65],29,[591,-70,38,2.17,-.095],['qianli','ridge'],null,115],
 ['jadeWalk','湖上行人',[594,74,-54],8,[594,-57,3.4,0,.088],['qianli','ridge'],null,42],
 ['noriaBank','河湾筒车',[-74.4,4.8,26.83],10,[-74.4,28.82,16,.285,.015],['noria'],null,92],
 ['noriaScoop','轮下取水',[-73.55,.5,26.83],2.13,[-72.43,25,3.59,3.31,-.189],['noria'],null,13],
 ['noriaLip','筒口与水槽',[-74.75,8.65,25.3],2.45,[-74.75,24.98,4.58,2.93,-.275,0,8.41],['noria'],null,14],
 ['hanjia','含嘉仓剖面',[173.4375,10.94,0],1.11,[173.4375,0,2.06,2.92,-.212],['canal'],null,14],
 ['pitLining','窖底分层示意',[173.37,10.8,-.18],.6,[173.37,-.12,1.25,3.08,-.335],['canal'],null,3],
 ['noriaField','田边回望',[-82.8125,6.37,15.1],2.64,[-82.85,12.81,4.18,3.38,-.24],['noria'],null,14],
 ['glazeYard','渭城陶案',[25.18,4.422,-81.62],1.46,[25.18,-81.62,3.19,-.098,-.133],['sancai'],null,27],
 ['stripeCamel','竖纹毯',[24.775,4.42,-81.62],.29,[24.775,-81.62,1.24,.049,-.34],['sancai'],null,6],
 ['lozengeCamel','菱格毯',[25.585,4.42,-81.62],.29,[25.585,-81.62,1.24,-.093,-.34],['sancai'],null,6],
 ['innRain','渭城朝雨',[12,6.23,-82],21,[12.8,-82,13,-.305,.228],['west','sun','frontier'],['渭城朝雨浥轻尘','客舍青青柳色新','王维'],294],
 ['farewell','客舍送别',[13.15,4.85,-82],4.6,[13.11,-82,2.65,-.085,-.086],['west','sun'],['劝君更尽一杯酒','西出阳关无故人','王维'],18],
 ['road','西行路',[9,5,-77.4],6.1,[9,-77.4,5.71,1.44,.034],['west','frontier','sun'],null,21],
 ['lanterns','金陵灯火',[218,9.8,8],21,[218,9,18,-.12,.175],['banquet'],null,142],
 ['salon','夜宴听乐',[218,6.78,5.67],5.5,[218,5.67,4.38,0,-.095],['banquet','lute'],null,32],
 ['luteSeat','琵琶声起',[216.05,6.75,5.45],3,[216.89,5.42,3.5,-.537,-.218],['banquet','lute','pipa'],null,12],
 ['hostSeat','榻前听客',[219.79,6.84,5.33],3,[219.25,5.14,3.25,-.49,-.181],['banquet'],null,12],
 ['nightBell','枫桥夜泊',[184,3,130],40,[184,130,15.4,.17,.06],[],null],
 ['qinRock','石上知音',[782,5,218],23,[782,218,3.78,0,-.153],['zhiyin','boya','stream','qin']],
 ['boPlayer','伯牙抚琴',[780.75,5.23,217.9],4,[780.98,218.03,2.17,.355,-.307],['zhiyin','boya','stream','qin'],null,14],
 ['ziListener','子期静听',[782.94,5.14,218.4],3,[782.93,218.4,2.12,-.78,-.33],['boya','zhiyin','stream'],null,14],
 ['attendant','侍童',[783.83,5.25,217.84],3,[783.81,217.91,2.45,-.349,-.142],['zhiyin','boya','tingqin'],null,14],
 ['pine','松下听琴',[267,6,51],19,[266.84,51,6.7,-.037,.177],['tingqin','stream','qin','bamboo','boya']],
 ['pineGreen','仰听',[265.67,4.7,51.85],3,[266.21,51.41,2.2,.82,-.19],['boya','stream','tingqin','qin'],null,4],
 ['pineRed','垂目',[268.27,4.7,51.96],3,[267.83,51.72,2.18,-.975,-.158],['boya','stream','tingqin','qin'],null,4],
 ['fisher','舟中人',[303,1.37,153],6,[303,153,2.57,.56,-.134],['riverSnow'],null,32],
 ['cold','寒江独钓',[302,2,153],31,[302,153,18.6,-.106,.054],[],null],
 ['westLake','西湖',[305,3,346],43,[302,345.5,17.2,.988,.029],['haichao'],['重湖叠𪩘清嘉','柳永']],
 ['westDyke','柳堤',[311,2,348],9,[311,348,3.5,0,-.015],['westSpring'],['最爱湖东行不足','绿杨阴里白沙堤','白居易'],42],
 ['westBoat','湖上饮',[301,1.45,346],7,[301,346,2.83,.78,-.068],['westWeather'],['水光潋滟晴方好','苏轼'],30],
 ['westCup','凭舷望湖',[300.19,1.51,345.91],2,[300.19,345.91,1.47,1.164,-.144,.12],['westWeather'],['水光潋滟晴方好','苏轼'],8],
 ['westLotus','映日荷花',[307,1.26,355],5,[307,355,1.6,1.06,-.27],['westSummer'],['映日荷花别样红','杨万里'],23],
 ['chao','钱塘潮',[422,6,261],55,[426,268,28.3,-2.09,-.055],['haichao'],['云树绕堤沙','怒涛卷霜雪','天堑无涯','柳永']],
 ['chaoBank','堤上候潮',[410,5.5,257],8,[412,258.5,4.46,-2.346,.018],['haichao'],null,62],
 ['cliff','黄州赤壁',[585,3,107],45,[585,107,17,-.13,.144],['red','niannu','chibi','nut'],['清风徐来','水波不兴','苏轼']],
 ['redBoat','七月既望',[585.1,1.37,107],5.2,[585.13,107,3.86,-.145,-.14,.12],['red','niannu','chibi','nut'],['客有吹洞箫者','倚歌而和之','苏轼'],24],
 ['redBank','临江石上',[575.11,2.4,88.41],5.8,[575.11,88.41,5,-2.68,-.34],['niannu','red','chibi'],['江山如画','一时多少豪杰','苏轼'],48],
 ['warmRiver','竹外春江',[480,1.74,164],14,[480,164,4.2,-2.12,-.207],[],['竹外桃花三两枝','春江水暖鸭先知','苏轼'],114],
 ['reeds','在水一方',[-960,2.6,130],39,[-960,129,18.9,.093,-.157],['jianjia','boya','stream'],['蒹葭苍苍','白露为霜','诗经']],
 ['reedPath','溯洄',[-962,1.56,135.4],6,[-961.35,135,3.74,-.107,-.108],['jianjia'],['溯洄从之','道阻且长','诗经'],24],
 ['reedIsle','水中洲',[-958.8,1.74,124.7],6,[-958.8,124.7,5,.4,-.085],['jianjia'],['溯游从之','宛在水中央','诗经'],24],
 ['capes','东临碣石',[-820,22,265],41,[-819.48,265.04,6.21,3.08,.115],['sea'],['东临碣石','以观沧海','曹操']],
 ['compass','临海人',[-820,22.32,265],7,[-819.7,265.28,2.8,1.97,-.095],['sea'],['水何澹澹','山岛竦峙','曹操'],35],
 ['grass','风过草木',[-817.2,21.24,264],6,[-817.2,264,2.26,2.8,-.53],['sea'],['树木丛生','百草丰茂','曹操'],24],
 ['foam','洪波涌起',[-821,21.54,268],8,[-821.31,271.85,4,2.89,-.611],['sea'],['秋风萧瑟','洪波涌起','曹操'],26],
 ['stars','海上星河',[-821,22.43,267],7,[-820.33,266.3,4.81,3.007,.269],['sea'],['星汉灿烂','若出其里','曹操'],18],
 ['lotus','江南水泽',[-638,3,107],53,[-638.28,107.38,10.1,-.29,-.122],['jiangnan'],['江南可采莲','莲叶何田田','汉乐府']],
 ['fu','富春江',[946,5,72],65,[928,87,45,-.142,.072],['fuchun','letter','stream']],
 ['fuBoat','富春渔舟',[942.76,1.41,78],9,[942.1,78,3.9,-.216,-.061],['fuchun','letter'],null,36],
 ['fuFish','游鱼细石',[943,.04,79],4,[943,79,2,.37,-.84],['letter','fuchun'],['游鱼细石','直视无碍','吴均'],12],
 ['fuHut','松间茅舍',[953,4,58],10,[953,58,11,.17,.18],['fuchun','letter'],null,29],
 ['fuWindow','倚门望江',[953.65,3.85,58.15],4,[952.52,60.48,2.8,2.623,-.112],['fuchun','letter'],null,13],
 ['moon','春江',[32,4,315],53,[32,315,24,1.153,.076],['moon'],['春江潮水连海平','海上明月共潮生','张若虚']],
 ['moonRoom','明月楼',[38.585,5.28,306.57],5,[38.49,306.48,2.19,1.395,-.119],['moon'],['此时相望不相闻','愿逐月华流照君','张若虚'],37],
 ['moonSkiff','扁舟子',[8.14,1.30,293.88],8,[8.13,293.88,2.43,-1.95,-.092],['moon'],['谁家今夜扁舟子','何处相思明月楼','张若虚'],55],
 ['ripple','湖上画舫',[1285,3.18,69],30,[1285,69,13.5,.23,.015],['xunyang','pipa','nut']],
 ['studio','画中浔阳',[1285,1.61,69],3.2,[1285,69,1.67,.075,-.055,.12],['xunyang','nut','pipa'],null,19],
 ['lotusSong','采莲人',[-638.4,1.38,107],13,[-638.4,107.25,3.4,-.25,-.16],['jiangnan','south'],['鱼戏莲叶间','汉乐府'],44],
 ['fish','莲叶间',[-638,.17,109],6,[-638,109,1.53,.2,-.64],['jiangnan'],['鱼戏莲叶间','汉乐府'],7],
 ['table','江上茶肆',[82,10.65,15.2],7,[82,15.2,3.16,-.67,0],['tower','canal'],null,22],
 ['coilSide','泥条盘筑',[coil.x,coil.y+.17,coil.z],.47,[coil.x,coil.z,1.22,-.28,-.366],['coilPot'],null,4],
 ['coilRim','俯看陶口',[coil.x,coil.y+.17,coil.z],.43,[coil.x,coil.z,1.21,-.14,-.85],['coilPot'],null,3],
 ['pots','制陶',[-1462,3,20],12,[-1462,20,4.8,.28,-.15],['banpo','danceBasin'],null,47],
 ['flame','火塘',[-1455,3,16],12,[-1455,16,7,-.04,-.12],['banpo'],null,49],
 ['ferry','渡口',[59,3,46],16,[59,44,13.5,.33,.17],['tower','moon','canal'],['孤帆远影碧空尽','唯见长江天际流','李白'],108],
 ['send','临江送别',[60,10.9,22],13,[59,23,3.4,-2.92,.017],['tower','west','sun'],['孤帆远影碧空尽','唯见长江天际流','李白'],48],
 ['gate','楼下人家',[81,12,12],15,[82,14.75,4.3,-.57,-.014],['tower','canal'],null,60],
 ['player','近听',[-58,1.73,107.37],5,[-58.139,107.44,1.46,-.062,-.038,.12],['pipa','lute','xunyang'],['大弦嘈嘈如急雨','小弦切切如私语','白居易'],20],
 ['autumn','江心秋月',[-61,.12,118],18,[-64,112.6,20.2,.211,.002],['pipa','xunyang','lute'],['东船西舫悄无言','唯见江心秋月白','白居易'],30],
 ['poet','白居易',[-57.47,1.9,112.84],5,[-57.66,112.92,1.25,-2.34,-.041,.12],['pipa','moon','xunyang'],['同是天涯沦落人','相逢何必曾相识','白居易'],20],
 ['wine','设酒杀鸡作食',[-383.3,3.1,10.08],11,[-383.4,10,3.2,-.47,-.09],['tao','farm'],['便要还家','设酒杀鸡作食','陶渊明'],47],
 ['field','南山下',[-398,3,17],13,[-398,17,7.2,.6,-.05],['farm','tao','south'],['暧暧远人村','依依墟里烟','陶渊明'],55],
 ['city','城门里外',[347,11,13],29,[358,18,23,1.17,.23],['qingming','canal'],null,236],
 ['wayfarer','入城',[339,2.58,9.14],13,[337,8.18,3.6,-2.02,.10],['qingming'],null,38],
 ['print','汴京印坊',[382.263,2.46,30.64],5.3,[382.263,30.64,4.4,-2.704,.011],['huoban','qingming'],['每字为一印','沈括'],20],
 ['lane','西市',[381,2.86,27],14,[377,27,3.6,-1.57,.04],['qingming'],null,69],
 ['bazaar','东巷',[431,2.53,14.5],13,[429.7,14.54,3.67,-1.498,.034],['qingming'],null,76],
 ['market','桥上人家',[417,5,0],13,[413.5,0,4.7,1.56,-.06],['qingming'],null,53],
 ['watch','凭栏候舟',[412.6,7,2.4],4.6,[412,6.76,4.6,2.98,-.22],['qingming','canal'],null,9],
 ['wake','回身望舟',[410,7,-2.35],4.6,[410,-7.05,5.2,0,-.24],['qingming','canal'],null,9],
 ['barge','漕船过桥',[410,3,20],6,[410.57,18.59,3,.03,.071],['qingming','canal'],null,49],
 ['bank','汴河码头',[400,2,13],15,[400,14,5.2,-.67,-.02],['qingming','canal'],null,47],
 ['fire','炉火正红',[1170,2,0],9,[1170,0,4.3,.048,-.16],['snow','lake'],['湖中焉得更有此人','张岱'],30],
 ['hexiTrail','驼队身旁',[-730,5.5,-66.7],2,[-729.9,-65,4.6,1.003,.051],['silk'],null,6],
 ['caravan','驼铃',[-735,6,-72],24,[-735,-73,13,.56,0],['silk','west','sun'],null,75],
 ['horse','古道西风',[801.7,4.2,3.68],18,[802.1,3.55,5.201,-.289,-.082],['fall','post'],['古道西风瘦马','马致远'],61],
 ['metal','击钟',[-1080,6,1],17,[-1080,0,12.6,0,.152],['bells','stream','qin'],null,52]
 ].map(([id,name,pin,r,view,works,verse,limit=420])=>({id,name,pin,r,view,works,verse,limit}))
 const lookup=Object.fromEntries(spots.map(p=>[p.id,p]))
 lookup.fast.framing=1.05
 lookup.feed.framing=.93
 lookup.loopRim.framing=.87
 lookup.curtain.framing=1.18
 lookup.wings.framing=.93
 lookup.shadow.framing=1.12
 // Sight lines lead to people and actions. Sources, distant echoes and
 // further readings remain reachable without being printed over a person.
 const paths={
   riceValley:[['ricePath','走上田埂'],['riceEar','看稻穗'],['baini','去百坭村']],
   ricePath:[['riceEar','循着布条看'],['riceValley','回到坡上']],
   riceEar:[['ricePath','退到田埂上'],['riceValley','望向远处']],
   terraceLook:[['canyonYard','下到院里'],['roofPath','到窑顶'],['beiping','进北平小院']],
   canyonYard:[['caveSill','进窑'],['millStone','到石碾旁'],['terraceLook','回望山坡']],
   caveSill:[['roofPath','上窑顶'],['canyonYard','回到院里']],
   roofPath:[['caveSill','进窑听脚步'],['terraceLook','退到坡外']],
   millStone:[['millRing','俯看碾盘'],['canyonYard','回到院里']],
   millRing:[['millStone','侧看碾磙'],['canyonYard','回到院里']],
   ploughBank:[['ploughTeam','近看双牛'],['ploughHand','到犁边'],['drillBank','看耧车'],['lotus','去江南采莲']],
   ploughTeam:[['ploughHand','循辕看犁'],['ploughBank','退到田边']],
   ploughHand:[['drillBank','到邻畦看播种'],['ploughTeam','回看双牛'],['ploughBank','退到田边']],
   poolPath:[['pool','下到潭边']],
   pool:[['poolFish','俯看游鱼'],['poolRock','看卷石'],['poolStream','向西南望'],['poolShade','坐潭上'],['poolPath','回竹径']],
   poolRock:[['poolFish','看鱼影'],['pool','回到岸边']],
   poolFish:[['poolStream','寻水源'],['pool','退到岸边']],
   poolStream:[['poolShade','坐潭上'],['pool','回到岸边']],
   poolShade:[['pool','回到岸边'],['poolPath','回竹径'],['cold','读《江雪》']],
   drillBank:[['drillFoot','近看耧脚'],['ploughHand','回看犁尖']],
   drillFoot:[['drillBank','看整架耧'],['ploughBank','退到田边']],
   tileYard:[['tileLip','近看筒瓦'],['tileFace','看当面'],['desert','回望关城']],
   tileLip:[['tileFace','正看四字'],['tileYard','退到驿舍前']],
   tileFace:[['tileLip','侧看瓦缝'],['tileYard','退到驿舍前']],
   cakeShop:[['cakeBench','看看木模'],['hutong','回巷口']],
   cakeBench:[['cakeTop','俯看花纹'],['cakeShop','回到铺前']],
   cakeTop:[['cakeBench','侧看木模'],['cakeShop','回到铺前']],
   squarePin:[['pinTop','俯看孔口'],['timberHouse','回到木案']],
   pinTop:[['squarePin','侧看方榫'],['timberHouse','回到木案']],
   palace:[['southGate','午门'],['goldWater','内金水桥'],['threeHalls','三大殿']],
   southGate:[['gateArch','入门洞'],['goldWater','内金水桥'],['palace','俯看外朝']],
   gateArch:[['southGate','门外'],['bridgeWay','石桥上']],
   goldWater:[['bridgeWay','桥面'],['courtGate','太和门'],['palace','俯看外朝']],
   bridgeWay:[['goldWater','看五座桥'],['courtGate','太和门'],['gateArch','午门洞中']],
   courtGate:[['goldWater','内金水桥'],['harmony','太和殿']],
   harmony:[['courtGate','太和门'],['threeHalls','侧看三殿'],['centralHall','中和殿']],
   threeHalls:[['harmony','太和殿'],['centralHall','中和殿'],['rearHall','保和殿'],['palace','俯看外朝']],
   centralHall:[['harmony','太和殿'],['rearHall','保和殿'],['threeHalls','侧看三殿']],
   rearHall:[['centralHall','中和殿'],['threeHalls','侧看三殿'],['palace','俯看外朝']],
   kiteBank:[['kiteWillow','看堤柳'],['kiteFriends','散学归来'],['kiteSky','看纸鸢']],
   kiteWillow:[['kiteBank','望春堤'],['kiteFriends','看孩子们']],
   kiteFriends:[['kiteSky','抬头看'],['kiteBank','望春堤']],
   kiteSky:[['kiteFace','近看纸鸢'],['kiteFriends','看牵线人']],
   kiteFace:[['kiteBack','看竹骨'],['kiteSky','回到堤上']],
   kiteBack:[['kiteFace','看正面'],['kiteSky','回到堤上']],
   paperYard:[['paperPulp','看原料'],['paperDip','到纸槽边'],['paperDry','晒纸']],
   paperDip:[['paperYard','退回纸坊'],['paperDry','看晒纸']],
   paperPulp:[['paperYard','退回纸坊'],['paperDip','看竹帘']],
   paperDry:[['paperYard','退回纸坊'],['paperDip','看湿纸']],
   loomHouse:[['loom','近看织机'],['loomGate','出门'],['dressing','到窗前']],
   loom:[['loomHouse','退到院里']],
   loomGate:[['loomHouse','回望家门'],['twoHares','看双兔'],['steppe','去草原']],
   twoHares:[['loomGate','回到门前'],['loomHouse','去织户']],
   dressing:[['loom','到织机旁'],['loomHouse','退到院里']],
   lampYard:[['lampFish','看鲤鱼灯'],['lampStar','近看花灯'],['lampLeaf','折一片纸']],
   lampStar:[['lampLeaf','折一片纸'],['lampYard','回灯摊']],
   lampLeaf:[['lampStar','看整灯'],['lampYard','回灯摊']],
   lampFish:[['lampYard','回灯摊'],['lampStar','看案上灯']],
   fair:[['curtain','坐到幕前'],['wings','绕到幕后'],['springWindow','看窗花']],
   springWindow:[['cutBird','近看剪纸'],['fair','回到院里']],
   cutBird:[['springWindow','退看整窗']],
   curtain:[['shadow','走近试影'],['wings','绕到幕后'],['fair','回到院里']],
   shadow:[['wings','看操杆'],['curtain','退看全台']],
   wings:[['shadow','到幕前'],['curtain','退看全台']],
   border:[['longRiver','去看落日'],['moonPass','月下望关'],['sandRoad','听风看雁']],
   sandRoad:[['longRiver','到河边'],['moonPass','望关山'],['road','回望渭城']],
   longRiver:[['sandRoad','仰看归雁'],['moonPass','月下望关'],['border','退看河山']],
   moonPass:[['longRiver','看长河落日'],['border','退看河山'],['passFeast','去读凉州词']],
   passFeast:[['jadeCup','近看玉盏'],['passHorse','看系马'],['moonPass','月下望关']],
   jadeCup:[['passHorse','看系马'],['passFeast','退看关下']],
   passHorse:[['passFeast','回到案前'],['moonPass','望关山']],
   gusu:[['guLane','下到街上'],['guBridge','上桥看船'],['garden','入园']],
   garden:[['gardenGate','穿过东廊'],['gardenEast','右看六角窗'],['gardenWest','左看漏窗'],['gardenView','俯看园子'],['gusu','回桥市']],
   gardenWest:[['garden','回到圆窗'],['gardenEast','走到六角窗'],['gardenGate','穿过东廊']],
   gardenEast:[['gardenGate','穿过东廊'],['garden','回到圆窗'],['gardenWest','走到漏窗']],
   gardenView:[['gardenHall','远香堂前'],['gardenPool','看小飞虹'],['garden','到窗前'],['gusu','回桥市']],
   gardenGate:[['gardenHall','沿池去远香堂'],['gardenPool','看小飞虹'],['garden','回到窗前'],['gardenView','俯看园子']],
   gardenHall:[['gardenIslet','去水亭'],['gardenBridge','沿水到小飞虹'],['gardenGate','回东廊'],['gardenView','俯看园子']],
   gardenIslet:[['gardenHall','回远香堂'],['gardenBridge','去小飞虹'],['gardenView','俯看园子']],
   gardenBoat:[['gardenWestBank','走到西岸'],['gardenBridge','回到桥头'],['gardenView','俯看园子']],
   gardenBridge:[['gardenBoat','桥上望香洲'],['gardenWestBank','穿过廊桥'],['gardenHall','远香堂前'],['gardenView','俯看园子']],
   gardenWestBank:[['gardenPool','回看小飞虹'],['gardenBoat','桥上望香洲'],['gardenBridge','走回桥头'],['gardenView','俯看园子']],
   gardenPool:[['gardenGate','回东廊'],['gardenWestBank','走到西岸'],['gardenView','俯看园子']],
   guLane:[['guBridge','走上石桥'],['gusu','回望桥市']],
   guBridge:[['guLane','回到街边'],['gusu','看桥市']],
   ya:[['yaLook','走近岩壁']],yaLook:[['ya','退到林间']],
   zhao:[['zhaoDeck','走上桥面'],['zhaoArch','仰看拱圈']],
   zhaoDeck:[['zhao','看全桥'],['zhaoArch','到拱下去']],
   zhaoArch:[['zhao','看全桥'],['zhaoDeck','走上桥面']],
   kuimen:[['baidi','望白帝城'],['skiff','下峡'],['tarn','听空谷']],
   baidi:[['skiff','登上轻舟'],['balcony','倚栏看江'],['kuimen','俯看两岸']],
   balcony:[['skiff','登上轻舟'],['baidi','看白帝城'],['kuimen','俯看两岸']],
   skiff:[['tarn','听回声'],['baidi','回望白帝']],
   tarn:[['skiff','随舟东下'],['kuimen','俯看两岸']],
   lanterns:[['salon','入席听乐']],salon:[['luteSeat','到她身旁'],['hostSeat','看听客']],
   luteSeat:[['hostSeat','回望听客'],['playPipa','试拨现代琵琶']],hostSeat:[['luteSeat','循声望去'],['salon','看全席']],
   westLake:[['westDyke','去柳堤'],['westBoat','到船上'],['westLotus','入荷深处'],['chao','去钱塘观潮']],
   westDyke:[['westBoat','到船上'],['westLake','回望全湖']],westBoat:[['westCup','坐到舟中'],['westLotus','近看荷花'],['westLake','回望全湖']],
   westCup:[['westBoat','回望画舫'],['westLake','遥望西湖']],
   westLotus:[['westBoat','回到船上'],['westDyke','看柳堤']],
   chao:[['westLake','去西湖'],['chaoBank','走上长堤'],['arch','去北宋东京']],chaoBank:[['chao','看潮头']],
   jade:[['jadeBridge','到山间长桥']],jadeBridge:[['jadeWalk','步入桥亭'],['jade','仰观群峰']],jadeWalk:[['jadeBridge','看全桥']],
   fu:[['fuBoat','下到舟中'],['fuHut','去松间']],fuBoat:[['fuFish','俯看游鱼'],['fuHut','望向茅舍']],fuFish:[['fuBoat','回到渔舟']],fuHut:[['fuWindow','到檐下望江']],fuWindow:[['fuBoat','去江心']],
   reeds:[['reedPath','走到岸边'],['reedIsle','望向水中洲']],reedPath:[['reedIsle','望向水中洲']],reedIsle:[['reedPath','回望来路']],
   moon:[['moonRoom','登明月楼'],['moonSkiff','到舟中']],
   moonRoom:[['moonSkiff','望向扁舟'],['moon','俯瞰春江']],moonSkiff:[['moonRoom','回望楼上'],['moon','随月望江']],
   ripple:[['studio','走近书案']],studio:[['peach','掌中核舟']],
   cliff:[['redBoat','坐到舟中'],['redBank','临江回望']],redBank:[['redBoat','江上听箫']],
   cold:[['fisher','近看渔翁'],['press','印下江雪']],fisher:[['cold','看江面'],['press','去排诗句']],
   sky:[['fast','看天眼沙盘'],['observer','到观测员身旁'],['stars','望诗中星汉']],
   observer:[['sky','看天线转向'],['fast','看天眼沙盘'],['stars','望诗中星汉']],
   fast:[['feed','推近看舱'],['loopRim','俯看圈梁'],['sky','回望山巅']],
   feed:[['fast','拉远看山势'],['loopRim','俯看圈梁']],
   loopRim:[['feed','近看馈源舱'],['fast','拉远看山势'],['sky','回望山巅']],
   switchback:[['turnout','俯看折返'],['beiping','去北平小院'],['rail','看今天的列车']],turnout:[['switchback','回望山间'],['train','坐上今天的列车']],
   operaStage:[['operaSail','乘白篷船'],['operaBow','到船头'],['operaWake','回望']],
   operaSail:[['operaBend','叉港'],['operaBow','船头看戏']],
   operaBend:[['operaSail','上船'],['operaBow','船头看戏'],['operaStage','近看戏台']],
   operaBow:[['operaStage','近看戏台'],['operaWake','回望'],['operaSail','乘白篷船']],
   operaWake:[['operaEcho','听横笛'],['operaBow','船头看戏']],
   operaEcho:[['operaWake','回望'],['operaSail','上船']],
   beiping:[['hutong','下到巷中'],['locust','坐到槐荫下'],['terraceLook','到黄土坡上']],
   hutong:[['locust','进门看天'],['beiping','回望屋顶'],['timberHouse','巷边看木构'],['cakeShop','巷口印饼']],
   woodLock:[['woodSlots','俯看榫槽'],['timberHouse','回到木案']],
   woodSlots:[['woodLock','从侧面看'],['timberHouse','回到木案']],
   timberHouse:[['timberSide','侧看梁架'],['woodLock','鲁班锁'],['squarePin','方枘圆凿'],['hutong','回巷口']],
   timberSide:[['timberHouse','正看三间']],
   locust:[['morning','近看牵牛花'],['hutong','到巷里去']],
   morning:[['locust','抬头望槐荫'],['beiping','看整座院落']],
   baini:[['fruitRoad','到橘树下'],['commute','到城里去']],
   fruitRoad:[['baini','回望果园']],
   commute:[['baini','到山里收果'],['fair','去看皮影'],['beiping','回望北平'],['rail','望向江桥'],['train','坐到车窗边']],
   dyeYard:[['dyeBoard','走到刮浆案前'],['dyeCloth','近看晾布']],
   dyeBoard:[['dyeCloth','看染好的布'],['dyeYard','回到院里']],
   dyeCloth:[['dyeBoard','看花版'],['dyeYard','回到院里']],
   harbour:[['starPier','临水看渡轮'],['promenade','走到对岸'],['rail','回望江桥']],
   starPier:[['harbour','看两岸暮色'],['promenade','看车灯']],
   promenade:[['harbour','看海湾'],['starPier','望向港岛']],
   rail:[['harbour','到维港看灯'],['railWalk','沿江走走'],['train','上车过江'],['commute','到街上去'],['switchback','遥望京张']],railWalk:[['railUnder','到桥下'],['train','乘车过江'],['rail','回望全桥']],
   railUnder:[['railWalk','回到岸边'],['train','到列车上']],train:[['railWalk','回到江边'],['rail','看全桥']],
   coilSide:[['coilRim','俯看陶口'],['pots','回到席边']],
   coilRim:[['coilSide','侧看陶坯'],['pots','回到席边']],
   pots:[['coilSide','试盘泥条'],['fishPot','看半坡鱼纹'],['bowl','看青海彩陶'],['flame','围坐火塘']],flame:[['pots','看人制陶'],['hearth','看整个聚落']],
   marshFlute:[['boneFlute','近看骨笛'],['hearth','去河畔聚落']],
   hearth:[['flame','围坐火塘'],['pots','看制陶'],['marshFlute','往贾湖水岸']],inn:[['horse','近看人马']],
   snowfall:[['fire','到亭上去']],fire:[['snowfall','回望雪湖']],
   lotusSong:[['fish','俯看游鱼'],['desert','去河西关塞']],lotus:[['lotusSong','看鱼戏莲叶'],['ploughBank','到田边看牛耕']],
   ferry:[['hanjia','看含嘉仓剖面']],
   hanjia:[['pitLining','分层看窖底'],['ferry','去长江渡口']],
   pitLining:[['hanjia','合起看全貌']],
   noriaBank:[['noriaScoop','到水边'],['noriaLip','看水槽'],['noriaField','去田边']],
   noriaScoop:[['noriaLip','看水槽'],['noriaBank','退看全轮']],
   noriaLip:[['noriaField','沿槽到田边'],['noriaBank','退看全轮']],
   noriaField:[['noriaLip','回到槽边'],['noriaBank','退看全轮']],
   glazeYard:[['stripeCamel','近看竖纹毯'],['lozengeCamel','近看菱格毯'],['innRain','回客舍']],
   stripeCamel:[['lozengeCamel','看菱格毯'],['glazeYard','退看两件']],
   lozengeCamel:[['stripeCamel','看竖纹毯'],['glazeYard','退看两件']],
   innRain:[['farewell','檐下话别'],['road','望西去的路'],['glazeYard','去看唐三彩']],farewell:[['road','望西去的路']],road:[['border','去唐诗里的塞上'],['caravan','回望汉代河西'],['innRain','回客舍']],
   hexiTrail:[['caravan','回望关城'],['tileYard','到驿舍前']],
   caravan:[['hexiTrail','随驼队走'],['tileYard','驿舍前看瓦'],['innRain','唐人渭城送别'],['border','唐诗里的塞上']],
   qinMarket:[['grainMeasure','量一升粟']],
   desert:[['hexiTrail','随驼队走'],['tileYard','驿舍前看瓦'],['lotus','去江南采莲'],['capes','去碣石看海'],['qinMarket','回到秦市量粟']],
   capes:[['compass','走到他身边'],['foam','望惊涛'],['desert','去河西关塞']],
   compass:[['grass','俯看百草'],['foam','临海听风'],['stars','望星河']],
   grass:[['foam','听风看海'],['compass','回望故人']],
   foam:[['stars','仰看星汉'],['capes','回望碣石']],
   stars:[['foam','俯看洪波'],['sky','看今人观天'],['compass','回到身旁']],
   guest:[['player','循声近听']],
   arch:[['market','上桥'],['barge','乘船'],['city','望城门']],
   city:[['wayfarer','随行人入城'],['lane','转入西市']],wayfarer:[['lane','去西市']],lane:[['print','走进印坊'],['bank','到河边']],print:[['press','排字试印'],['lane','回西市']],bazaar:[['market','到桥上']],
   market:[['bank','到岸边'],['watch','凭栏看船'],['bazaar','去东巷']],
   watch:[['wake','转向桥那边'],['market','入市']],wake:[['watch','转回身来'],['market','入市']],barge:[['bank','上岸'],['market','到桥上']],bank:[['barge','上船'],['lane','入西市']],he:[['send','临江送别'],['gate','楼下茶肆']],
   steppe:[['windGrass','入草间'],['herd','循风望去'],['loomHouse','山下织户']],
   windGrass:[['herd','近看牛羊'],['steppe','回望四野']],
   herd:[['windGrass','仰望天空'],['steppe','回望四野']],
   fieldScript:[['fieldPath','到田埂上']],fieldPath:[['fieldScript','俯看田野']],
   chime:[['metal','走到钟前']],spring:[['wine','入村'],['nets','寻渔人'],['orchid','往山阴']],
   orchid:[['cupBend','坐到水边'],['spring','寻武陵溪']],cupBend:[['orchid','回望竹林']],
   nets:[['spring','缘溪行']],wharf:[['grainPort','看船靠岸'],['horse','上古道']],
   grainPort:[['carryGrain','近看挑担人'],['wharf','上码头']],
   carryGrain:[['grainPort','回望水面'],['horse','上古道']],
   horse:[['wharf','到货埠']],
   qinRock:[['ziListener','到子期身旁'],['boPlayer','看伯牙抚琴'],['playBoya','试膝上琴']],
   boPlayer:[['playBoya','试膝上琴'],['ziListener','回望子期'],['qinRock','退看五人']],
   ziListener:[['boPlayer','望向伯牙'],['attendant','回看侍童'],['qinRock','退看五人']],
   attendant:[['ziListener','看子期'],['qinRock','退看五人'],['pine','松下琴席']],
   pine:[['playQin','试今制七弦'],['pineGreen','看听琴人']],
   pineGreen:[['pineRed','转向朱衣客'],['playQin','试今制七弦'],['pine','望松下']],
   pineRed:[['pineGreen','转向绿衣客'],['playQin','试今制七弦'],['pine','望松下']],
   player:[['playPipa','试拨现代琵琶'],['poet','到诗人身旁']],autumn:[['player','回到舟中']],poet:[['player','回到琴边']]
 }
 for(const [id,options] of Object.entries(paths))lookup[id].paths=options
 // Empty room is part of a site too. Keep procedurally scattered trunks,
 // dwellings and passing hulls outside these ellipses, in world metres.
 const clearings=[
   ['ploughBank',18,8],
   ['kiteBank',17,18],['paperYard',10.3,9],
   ['operaStage',27,22],['operaSail',14,9],
   ['palace',31,61,0,0],
   ['loomHouse',22,19,0,2],
   ['marshFlute',44,45],['qinMarket',20,11,0,-3],
   ['dyeYard',19,17],['harbour',162,93,0,-42],['orchid',41,47],['baini',46,32],['fair',29,31],['border',108,157,6,-58],['gardenView',47,39,0,7],['gusu',67,49],['ya',47,35],['zhao',58,42],
   ['beiping',15.6,12.5],['commute',65,22],['cliff',30,25],['cliff',24,19,-3,-34],['ripple',20,17],['pine',17,16],['nightBell',28,26],['cold',30,20],['guest',20,18],
   ['hanjia',4.7,4.4],['lotus',21,13],['ferry',23,11],['nightBell',28,29,-7,-40],
   ['sky',19,19],['sky',13,13,-36,-3],['sky',11,11,27,-29]
 ].map(([id,w,h,dx=0,dz=0])=>[lookup[id].pin[0]+dx,lookup[id].pin[2]+dz,w,h])
 clearings.push([-462,-135,112,61],[782,218,36,33],[-820,253,36,27],[218,6,21,17],[287,351,69,53],[243,323,43,42],[12,-82,34,26],[32,315,55,34],[941,74,46,40],[923,34,19,16],[966,39,31,24],[-960,131,37,29],[592,-65,58,78],[419,258,51,19],[460,316,122,67],[522,259,62,43])
 function reserved(x,z,margin=0){
   if(window.ShanChannel&&z>-284-margin&&z<12+margin&&Math.abs(x-ShanChannel.axis(z))<ShanChannel.width(z)+21+margin)return true
   for(const [u,v,w,h] of clearings){
     if(Math.abs(x-u)<w+margin&&Math.abs(z-v)<h+margin&&
       ((x-u)/(w+margin))**2+((z-v)/(h+margin))**2<1)return true
   }
   return false
 }
 // Let selected paintings lead when the landscape and the work coincide.
 // The city can also be entered on foot, without having to open the scroll.
 lookup.press={id:'press',name:'印案',source:'print',desk:true,works:['huoban','riverSnow'],view:[382.263,30.64,1.28,3.139,-.727],pin:[382.263,2.145,30.64],limit:6,r:1}
 lookup.boneFlute={id:'boneFlute',name:'贾湖骨笛',source:'marshFlute',desk:true,works:['jiahu'],view:[-1524,143,1.28,0,-.83],pin:[-1524,.499,143],limit:6,r:.55}
 lookup.grainMeasure={id:'grainMeasure',name:'一升粟',source:'qinMarket',desk:true,works:['fangsheng'],view:[-868,-51,1.28,0,-.83],pin:[-868,4.36,-51],limit:6,r:.55}
 const worksInView=[
   {id:'zhiyin',pin:[782,6,218],site:'qinRock',range:[21,340]},
   {id:'banquet',caption:'南唐夜宴 · 南宋摹本',pin:[218,10,5],site:'salon',range:[41,295]},
   {id:'qingming',pin:[376,10,-24],site:'arch',range:[74,375]},
   {id:'qianli',pin:[558,47,-32],site:'jade',range:[124,386]}
 ]
 const readings=Object.fromEntries((window.ShanCurriculum||[]).map(item=>[item.id,item]))
 for(const item of Object.values(readings)){
   for(const place of item.places){
     const s=lookup[place]
     if(!s)throw Error('找不到'+item.id+'的地点 '+place)
     if(!s.works.includes(item.id))s.works.push(item.id)
   }
 }
 const homes={stonePool:'poolPath',indigo:'dyeYard',garden:'garden',loessCourt:'canyonYard',yuanWater:'grainPort',songTrade:'grainPort',seedDrill:'drillBank',oxPlough:'ploughBank',labour:'ploughBank',hanTile:'tileLip',moonMold:'cakeBench',tenon:'squarePin',luban:'woodLock',coilPot:'coilSide',paperCut:'springWindow',woodFrame:'timberHouse',oracle:'fieldScript',noria:'noriaBank',sancai:'glazeYard',liangzhou:'passFeast',harbourLights:'harbour',jiahu:'boneFlute',lanting:'orchid',shenlong:'orchid',wenxiu:'baini',nanStar:'fast',cosmosEdge:'sky',yingxi:'curtain',autumn:'beiping',suzhou:'gusu',cangyuan:'yaLook',anji:'zhao',jingzhang:'switchback',chile:'steppe',banpo:'hearth',danceBasin:'bowl',fishBasin:'fishPot',railway:'train',riverBridge:'rail',nut:'peach',pipa:'guest',bower:'guest',tower:'he',tao:'spring',farm:'field',moon:'moon',qingming:'arch',qianli:'jade',
   paperLamp:'lampYard',paperMill:'paperYard',opera:'operaSail',palace:'palace',weave:'loom',fangsheng:'qinMarket',fuchun:'fu',tingqin:'pine',chibi:'cliff',xunyang:'ripple',banquet:'salon',qin:'pine',stream:'pine',sun:'innRain',
   haichao:'chao',post:'inn',silk:'desert',south:'field',lute:'player',letter:'fu',bamboo:'pine',west:'innRain',bells:'metal',lake:'snowfall',boya:'qinRock',zhiyin:'qinRock',canal:'ferry'}
 function at(x){
  // Sliding the inscription to the middle of a longer passage must not
  // reassign the late Qing cutting to the neighbouring era.
  if(x>=scroll.modernStart)return eras[8]
  return eras.reduce((a,b)=>Math.abs(x-a[0])<Math.abs(x-b[0])?a:b)
 }
 function forWork(id){
  const home=homes[id]||readings[id]?.places[0]
  if(home)return lookup[home]
  if(!Object.hasOwn(DB,id))return null
  const x=eras[DB[id].period??DB[id].era+1][0]
  return spots.filter(p=>p.works.includes(id)).sort((a,b)=>Math.abs(a.view[0]-x)-Math.abs(b.view[0]-x))[0]
 }
 // Seats in a conversation give the lens a common subject, at every
 // viewport size. Their positions are world coordinates, not screen crops.
 lookup.poolPath.glances={'隔篁竹，闻水声，如鸣珮环':[141.35,238.1,3.45,1.35,-.045]}
 lookup.poolRock.glances={'全石以为底':[133.5,237.25,6.37,.79,-.72]}
 lookup.pool.glances={'青树翠蔓，蒙络摇缀':[130.2,235.6,3.62,.65,.056]}
 lookup.poolFish.glances={
   '潭中鱼可百许头':[134.3,237.5,4.82,.19,-.82],
   '日光下澈，影布石上':[134.24,237.62,2.97,.12,-.86]
 }
 lookup.poolStream.glances={'其岸势犬牙差互':[129.38,242.52,4.22,2.17,-.62]}
 lookup.poolShade.glances={'以其境过清':[134.25,237.34,6.67,-.24,.092]}
 lookup.westLake.glances={
   '接天莲叶无穷碧':[302,355,8,1.13,.043],
   '山外青山楼外楼':[274,334,26,1.22,-.022]
 }
 lookup.westBoat.glances={'西湖歌舞几时休':[301,346,8.5,1.15,-.072]}
 lookup.westDyke.glances={'暖风熏得游人醉':[311,346,5.7,.075,-.047]}
 lookup.city.glances={'直把杭州作汴州':[362,13,37,1.14,.066]}
 // Change the sightline alone. The tide and the crowd keep the same clock.
 lookup.chaoBank.glances={
   '八月涛声吼地来':[416,260,5.5,-2.29,-.11],
   '卷起沙堆似雪堆':[416,265,18,-1.18,-.19]
 }
 lookup.chao.glances={
   '头高数丈触山回':[431,279,39,-2.12,-.1],
   '须臾却入海门去':[448,287,20,-1.55,.04]
 }
 lookup.westLake.vista={min:7,direction:[-.91,.147,-.416]}
 for(const id of ['salon','hostSeat','luteSeat','lanterns'])lookup[id].epoch='南唐'
 lookup.windGrass.seats=lookup.herd.seats=[[-456,11.38,-130],[-453.73,11.07,-133.94]]
 lookup.salon.seats=[[216.05,6.75,5.45],[219.79,6.84,5.33]]
 lookup.hostSeat.seats=[[219.11,6.85,4.38],[219.79,6.84,5.33]]
 lookup.westBoat.seats=[[300.17,1.54,346.815],[301.71,1.54,345.07]]
 lookup.farewell.seats=[[12.52,4.91,-82],[13.78,4.91,-82]]
 lookup.poet.seats=[lookup.poet.pin]
 lookup.redBoat.seats=[[584.22,1.33,107.32],[585.89,1.35,106.88]]
 lookup.studio.seats=[[1284.46,1.67,68.61],[1285.54,1.67,68.61]]
 lookup.qinRock.seats=[[780.01,5.36,217.24],[784.25,5.3,218.17]]
 lookup.ziListener.seats=[lookup.ziListener.pin]
 lookup.boPlayer.seats=[lookup.boPlayer.pin]
 lookup.attendant.seats=[lookup.attendant.pin]
 lookup.capes.seats=[lookup.compass.pin]
 lookup.stars.seats=[lookup.compass.pin]
 lookup.pine.seats=[lookup.pineGreen.pin,lookup.pineRed.pin]
 lookup.innRain.seats=lookup.farewell.seats
 lookup.kuimen.glances={'至于夏水襄陵，沿溯阻绝':[-107,-132,67,.017,-.196]}
 lookup.tarn.glances={
   '重岩叠嶂，隐天蔽日':[-105,-114,4.72,.179,.869],
   '素湍绿潭，回清倒影':[-104,-108,4.82,-.077,-.16],
   '悬泉瀑布，飞漱其间':[-106,-115,8.4,-1.17,.36],
   '空谷传响，哀转久绝':[-104,-119,7.6,-3.091,.148]
 }
 lookup.farewell.glances={'劝君更尽':[13.15,-82,2.35,.08,-.082]}
 lookup.spring.glances={
   '阡陌交通，鸡犬相闻':[-385,27,10,.03,.115],
   '既出，得其船':[-385,33,30,2.96,.04],
   '寻向所志，遂迷':[-385,50,19,2.24,.15]
 }
 lookup.steppe.glances={'天苍苍，野茫茫':[-455,-130,25,1.369,.16]}
 lookup.loomGate.glances={
   '送儿还故乡':[-339.72,-84.125,5.84,.27,-.039],
   '出门看火伴，火伴皆惊忙':[-339,-84.9,4.25,-2.4,-.072]
 }
 lookup.loomHouse.glances={'开我东阁门，坐我西阁床':[-335.46,-90.7,3.63,.29,-.103]}
 for(const [id,extent] of Object.entries({palace:.61,southGate:1.52,goldWater:1.02,courtGate:1.31,harmony:1.23,threeHalls:1.29,centralHall:.88,rearHall:1.06})){
   lookup[id].framing=extent
 }
 lookup.passFeast.framing=1.47
 // 给画册留出位置，手机对照图版时仍能看见驼背和毯纹。
 for(const spot of [lookup.glazeYard,lookup.stripeCamel,lookup.lozengeCamel])spot.reservePlate=true
 for(const spot of [lookup.noriaBank,lookup.noriaScoop,lookup.noriaLip,lookup.noriaField])spot.reservePlate=true
 for(const [id,value] of Object.entries({terraceLook:1.31,canyonYard:1.22,caveSill:.9,roofPath:1.26,millStone:1.41,millRing:1.55})){
   lookup[id].reservePlate=true
   lookup[id].framing=value
 }
 for(const spot of [lookup.grainPort,lookup.carryGrain])spot.reservePlate=true
 for(const spot of [lookup.hanjia,lookup.pitLining])spot.reservePlate=true
 lookup.hanjia.framing=1.14
 lookup.pitLining.framing=1.14
 lookup.grainPort.framing=1.35
 lookup.carryGrain.framing=1.18
 lookup.wharf.framing=1.26
 for(const spot of [lookup.ploughBank,lookup.ploughTeam,lookup.ploughHand,lookup.drillFoot,lookup.drillBank])spot.reservePlate=true
 lookup.drillBank.framing=1.16
 lookup.drillFoot.framing=.93
 lookup.ploughBank.framing=1.49
 lookup.ploughTeam.framing=1.075
 lookup.ploughHand.framing=1.01
 lookup.fieldScript.reservePlate=lookup.fieldPath.reservePlate=true
 for(const {views} of Object.values(benches))for(const id of views){
   lookup[id].reservePlate=true
   lookup[id].framing=1.27
 }
 lookup.woodLock.reservePlate=lookup.woodSlots.reservePlate=true
 lookup.woodLock.framing=lookup.woodSlots.framing=1.28
 lookup.timberHouse.reservePlate=lookup.timberSide.reservePlate=true
 lookup.timberHouse.framing=1.12
 lookup.timberSide.framing=.99
 lookup.fieldScript.framing=1.34
 lookup.noriaBank.framing=.92
 lookup.noriaScoop.framing=.65
 lookup.noriaLip.framing=.81
 lookup.noriaField.framing=.88
 lookup.glazeYard.framing=1.42
 lookup.stripeCamel.framing=.51
 lookup.lozengeCamel.framing=.51
 lookup.jadeCup.framing=.62
 lookup.passHorse.framing=1.05
 lookup.lampYard.framing=.95
 lookup.coilSide.reservePlate=lookup.coilRim.reservePlate=true
 lookup.coilSide.framing=lookup.coilRim.framing=.88
 lookup.springWindow.reservePlate=lookup.cutBird.reservePlate=true
 lookup.springWindow.framing=1.38
 lookup.cutBird.framing=.89
 lookup.lampFish.framing=.91
 lookup.lampStar.framing=.42
 lookup.lampLeaf.framing=.41
 lookup.kiteBank.framing=1.21
 lookup.kiteFriends.framing=.87
 lookup.kiteWillow.framing=.85
 lookup.kiteSky.framing=1.16
 lookup.kiteFace.framing=.84
 lookup.kiteBack.framing=.84
 lookup.paperYard.framing=1.43
 lookup.paperPulp.framing=.97
 lookup.paperDip.framing=1.32
 lookup.paperDry.framing=.96
 lookup.loom.framing=1.02
 lookup.twoHares.framing=1.39
 for(const id of ['garden','gardenWest','gardenEast']){
   lookup[id].framing=1.02
   lookup[id].reservePlate=true
 }
 for(const spot of [lookup.dyeYard,lookup.dyeBoard,lookup.dyeCloth])spot.reservePlate=true
 lookup.dyeYard.framing=1.36
 lookup.dyeBoard.framing=.85
 lookup.dyeCloth.framing=1.18
 lookup.garden.framingX=[lookup.gardenWest.view[0],lookup.gardenEast.view[0]]
 for(const id of 'gardenGate gardenHall gardenIslet gardenBoat gardenBridge gardenWestBank gardenPool'.split(' '))lookup[id].framing=1.02
 lookup.gardenHall.framing=1.2
 lookup.gardenPool.framing=1.48
 lookup.gardenView.framing=1.29
 lookup.gusu.seats=[[1325,3,8],[1347,3,8]]
 lookup.guLane.seats=[[1333.1,3.29,20],[1338.9,3.29,20]]
 lookup.ya.seats=[[-1316,8.7,-50],[-1309,8.7,-50]]
 lookup.yaLook.seats=[[-1314.45,8.91,-50],[-1312,9.18,-50]]
 lookup.zhao.seats=[[-133.5,6.6,247.8],[-85.25,6.6,247.8]]
 lookup.steppe.vista={min:20,direction:[-.98,.115,-.2]}
 lookup.inn.glances={'夕阳西下，断肠人在天涯':[799,.65,15.4,2.091,.167]}
 lookup.inn.vista={min:12,direction:[-1,.134,.243],foreground:[803.087,3.8,4.33]}
 lookup.snowfall.glances={
   '天与云与山与水，上下一白':[1166,3,110,.03,.012],
   '长堤一痕、湖心亭一点':[1164,5,84,-.246,.059]
 }
 lookup.reedPath.seats=[[-962.11,1.88,135.34],[-958.88,1.9,124.75]]
 // The two paths on the water, not the pin above the tree, set the
 // visible centre on a narrow screen with the poem open.
 lookup.warmRiver.seats=[[479.116,.13,163.89],[479.18,.14,164.84]]
 lookup.warmRiver.glances={
   '竹外桃花三两枝':lookup.warmRiver.view,
   '春江水暖鸭先知':[479.34,164.03,2.51,-2.12,-.481],
   '蒌蒿满地芦芽短':[480,165.21,2.23,-2.014,-.487],
   '正是河豚欲上时':[480.67,163.06,4.48,-1.397,-.176]
 }
 lookup.reeds.glances={'关关雎鸠，在河之洲':[-959.6,127.4,5,.028,-.213]}
 // Eye-height passages. An offset describes the centre of the doorway
 // in the horizontal plane, keeping both directions on the same path.
 lookup.compass.glances={'水何澹澹':[-819.9,265.19,1.87,1.91,-.141]}
 lookup.stars.glances={'日月之行':[-820.33,266.3,4.81,3.007,.105]}
 for(const id of ['capes','compass','grass','foam','stars'])lookup[id].epoch='东汉末'
 const passages=[
   ['locust','morning',-.17,-.45],
   ['boPlayer','ziListener',0,.22],['ziListener','attendant',0,.25],['qinRock','boPlayer',0,0],['qinRock','ziListener',0,0],['qinRock','attendant',0,0],
   ['pineGreen','pineRed',0,.24],['pine','pineGreen',0,0],['pine','pineRed',0,0],
   ['windGrass','herd',0,0],
   ['compass','grass',0,.21],['grass','foam',.18,0],['compass','foam',.18,0],
   ['compass','stars',.18,0],['foam','stars',0,0],
   ['print','press',0,0],['lane','print',-.08,-.15],['qinMarket','grainMeasure',0,0],['marshFlute','boneFlute',0,0],
   ['watch','wake',.34,0],['watch','market',0,.69],['wake','market',0,-.39],
   ['salon','luteSeat',0,.23],['salon','hostSeat',0,.19],['hostSeat','luteSeat',0,.48],
   ['fuWindow','fuHut',-.69,0],['fuWindow','fuBoat',0,0]
 ]
 function passage(from,to){
   return passages.find(([a,b])=>a===from&&b===to||b===from&&a===to)
 }
 lookup.fuBoat.glances={'从流飘荡，任意东西':[942.75,76.95,2.4,-.81,-.046]}
 lookup.fu.vista={min:7,direction:[.57,.075,-1],foreground:[924,8,87]}
 lookup.fu.glances={'夹岸高山，皆生寒树':[944,66,9,-.072,.508],'好鸟相鸣，嘤嘤成韵':[947,70,15,-.035,.407]}
 lookup.moon.vista={min:6,direction:[-1,.144,-.3]}
 lookup.moonRoom.springMoon=lookup.moonSkiff.springMoon=true
 lookup.moon.glances={
   '江流宛转':[36,316.7,6.29,1.13,.195],
   '江畔何人':[24,308,13.46,1.464,.16],
   '江水流春':[11,300,13,1.12,.095],
   '斜月沉沉':[28,317,14.5,1.36,.036],
   '不知乘月':[33,315,17.6,.986,.107]
 }
 lookup.moonRoom.glances={'可怜楼上':[39,304.9,2.21,-.024,-.235],'玉户帘中':[38.53,306.56,1.96,3.104,-.138]}
 lookup.moonSkiff.glances={'昨夜闲潭':[8.13,293.88,1.89,2.26,-.18]}
 lookup.redBoat.glances={
   '举酒属客':[584.24,107.36,1.31,.606,-.448,.12],
   '扣舷而歌之':[584.25,107.28,1.23,.681,-.405,.12],
   '客有吹洞箫者，倚歌而和之':[585.9,106.99,1.33,-.62,-.49,.12],
   '苏子愀然，正襟危坐':[584.24,107.36,1.31,.606,-.448,.12],
   '客亦知夫水与月乎':[585.13,107,3.86,-.145,-.14,.12]
 }
 lookup.cliff.glances={
   '月出于东山之上':[584.3,106,14.4,-.239,.19],
   '耳得之而为声，目遇之而成色':[585.16,108.21,9.1,-.146,.15],
   '白露横江，水光接天':[584,107.5,10.67,-.226,.062],
   '大江东去':[585,107,24.6,.174,.097],
   '一尊还酹江月':[585,107,15,-.21,.137]
 }
 lookup.nightBell.glances={
   '月落乌啼霜满天，江枫渔火对愁眠':[184,130,11.24,.062,.149],
   '姑苏城外寒山寺，夜半钟声到客船':[185.418,127.04,3.22,.328,.138],
   '微微风簇浪，散作满河星':[185.74,132.05,6.87,-.281,-.23]
 }
 lookup.cold.glances={
   '千山鸟飞绝，万径人踪灭':[302,153,34,.121,.06],
   '孤舟蓑笠翁，独钓寒江雪':[303,153,6.81,.257,-.024]
 }
 lookup.longRiver.vista={min:6,direction:[.138,.112,-1],foreground:[36,17,-285]}
 lookup.moonPass.vista={min:6,direction:[-.143,.347,-1],foreground:[7,14,-242]}
 lookup.moonPass.glances={'旦辞黄河去，暮至黑山头':[21,-227,30,.24,.075],'但使龙城飞将在，不教胡马度阴山':[8.3,-239.35,3.56,.068,.139]}
 // 隔舟望帘、近看弦轴，再从客舟听。琴架是形制参照，帘影不作指法示范。
 lookup.guest.glances={'弦弦掩抑':[-58.29,110.29,5.14,.018,-.34,.12]}
 lookup.player.glances={
   '千呼万唤':[-58.45,107.06,2.9,-.32,.018,.12],
   '转轴拨弦':[-58.14,107.02,1.18,.08,.28,.12],
   '低眉信手':[-58.58,107.15,1.5,-.29,.034,.12],
   '轻拢慢捻':[-58.28,107.25,1.18,.27,-.32,.12],
   '嘈嘈切切':[-58.37,107.36,2.25,.65,-.18,.12]
 }
 // Reach for an object already at this location. These addresses are
 // available for direct return but do not add new map pins or nearby titles.
 for(const [id,source,name,hand,view] of [
   ['playPipa','player','现代琵琶','pipa',[-58.036,107.637,.996,-.276,-.122,.12]],
   ['playBoya','boPlayer','膝上琴','qin',[781.13,218.05,1.22,.628,-.7]],
   ['playQin','pine','七弦古琴','qin',[267,50.74,1.18,0,-.734]]
 ]){
   lookup[id]={id,source,name,hand,view,works:[],limit:10,r:2,pin:lookup[source].pin}
 }
 lookup.fishPot={id:'fishPot',source:'pots',name:'变体鱼纹彩陶盆',object:'clay',view:[-1461.55,21.61,1.54,.22,-.28],
   works:['fishBasin'],limit:12,r:1,pin:[-1461.55,2.244,21.61]}
 lookup.bowl={id:'bowl',source:'pots',name:'舞蹈纹彩陶盆',object:'clay',view:[-1461.48,20.78,1.54,-.34,-.48],
   works:['danceBasin'],limit:12,r:1,pin:[-1461.48,2.50,20.78]}
 lookup.peach={id:'peach',source:'studio',name:'核舟',object:'nut',view:[1285,69,1.53,.04,-.095,.12],
   works:['nut'],limit:12,r:1,pin:[1285,1.55,69]}
 // A visit, return or fold always refers to the same physical point.
 // The lens is fitted to each pane separately by ShanFraming.
 function pose([x,z,span,yaw=0,pitch=0,seat=0,loft=0,survey=0]){
   const a={x,z,span,yaw,pitch,seat}
   if(loft)a.loft=loft
   if(survey)a.survey=survey
   return a
 }
 function nearPaperWindow(view,reach=19){
   const [x,,z]=lookup.springWindow.pin
   return Math.hypot(view.x-x,view.z-z)<reach
 }
 return {scroll,eras,spots,lookup,at,forWork,pose,readings,reserved,worksInView,passage,nearPaperWindow,coil,joint,benches,benchAt,nearBench}
})()

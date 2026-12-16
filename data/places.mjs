const basePlaces = [
 {id:'01',mapNumber:'01',name:'前校門',label:'前校門',category:'公共空間',description:'校園南側入口的示意地點。此處以簡化的入口門架與引導道路表示，實際入口構造以現場為準。',position:[-18,18],size:[4,2.4,4],color:'#d7b89a',type:'gate',dataStatus:'圖面判讀／示意模型',source:'使用者提供的校園分布圖'},
 {id:'02',mapNumber:'02',name:'新聞 J（圖面縮寫）',label:'新聞 J',category:'教學',description:'分布圖標示為「新聞 J」。目前保留圖面文字；完整官方名稱仍待確認。建築位置與模型為示意。',position:[-32,23],size:[6.7,5.8,5.6],color:'#c8b3a5',type:'building',dataStatus:'縮寫待確認／位置示意',source:'使用者提供的校園分布圖'},
 {id:'03',mapNumber:'03',name:'世界 W（圖面縮寫）',label:'世界 W',category:'教學',description:'分布圖標示為「世界 W」。目前保留圖面文字，不將 W 自行擴寫為其他官方名稱。',position:[-4,20],size:[7.7,12,6.7],color:'#b98572',type:'tower',dataStatus:'縮寫待確認／位置示意',source:'使用者提供的校園分布圖'},
 {id:'04',mapNumber:'04',name:'翠谷餐廳／諮商中心／學生宿舍',label:'翠谷餐廳・諮商・宿舍',category:'學生生活',description:'圖面在同一區域標示翠谷餐廳、諮商中心與學生宿舍。本原型以同一地點群組呈現多棟低層設施。',position:[12,12],size:[7.5,4.6,6.8],color:'#c9b4a0',type:'cluster',dataStatus:'圖面地點群組／模型示意',source:'使用者提供的校園分布圖'},
 {id:'05',mapNumber:'05',name:'行政大樓',label:'行政大樓',category:'行政',description:'校園行政機能地點。此模型用不同高度、外牆與窗格表現建築量體，實際樓層與外觀未按測繪資料建置。',position:[-29,5],size:[6.5,8.2,6],color:'#c6c4b3',type:'building',dataStatus:'位置與模型為示意',source:'使用者提供的校園分布圖'},
 {id:'06',mapNumber:'06',name:'言論廣場',label:'言論廣場',category:'公共空間',description:'校園公共活動與通行空間的示意位置，以鋪面、座椅與周邊植栽表示。',position:[-13,4],size:[6.4,0.5,5.2],color:'#d9c5a9',type:'plaza',dataStatus:'位置與模型為示意',source:'使用者提供的校園分布圖'},
 {id:'07',mapNumber:'07',name:'廣電 T（圖面縮寫）',label:'廣電 T',category:'教學',description:'分布圖標示為「廣電 T」。縮寫完整名稱尚未確認，因此保留原圖面標示。',position:[7,5],size:[4.8,7.8,4.9],color:'#c1a69a',type:'building',dataStatus:'縮寫待確認／位置示意',source:'使用者提供的校園分布圖'},
 {id:'08',mapNumber:'08',name:'圖書館 L（圖面標示）',label:'圖書館 L',category:'教學',description:'分布圖標示為「圖書館 L」。本模型以中低樓層建築呈現，實際樓層、尺寸與細節為示意。',position:[-36,-5],size:[7.3,6.5,6.2],color:'#b9c8c2',type:'building',dataStatus:'位置與模型為示意',source:'使用者提供的校園分布圖'},
 {id:'09',mapNumber:'09',name:'通識 G（圖面縮寫）',label:'通識 G',category:'教學',description:'分布圖標示為「通識 G」。目前保留原始縮寫，完整官方名稱待核對。',position:[-16,-7],size:[4.9,5.8,4.6],color:'#d1b4a0',type:'building',dataStatus:'縮寫待確認／位置示意',source:'使用者提供的校園分布圖'},
 {id:'10',mapNumber:'10',name:'廣電 B（圖面縮寫）',label:'廣電 B',category:'教學',description:'分布圖標示為「廣電 B」。目前保留原始縮寫，沒有推測其完整官方含義。',position:[6,-0.4],size:[4.9,7.3,4.8],color:'#bba28f',type:'building',dataStatus:'縮寫待確認／位置示意',source:'使用者提供的校園分布圖'},
 {id:'11',mapNumber:'11',name:'管院 M（圖面縮寫）',label:'管院 M',category:'教學',description:'分布圖標示為「管院 M」。目前以圖面標示為準，完整官方名稱仍待確認。',position:[31,1.5],size:[5.7,12.4,5.2],color:'#c6c5b2',type:'tower',dataStatus:'縮寫待確認／位置示意',source:'使用者提供的校園分布圖'},
 {id:'12',mapNumber:'12',name:'舍我 R（圖面縮寫）',label:'舍我 R',category:'教學',description:'分布圖標示為「舍我 R」。目前保留圖面縮寫；此處的建築尺寸與位置為示意。',position:[2,-8],size:[5.6,10.5,5.5],color:'#b99681',type:'tower',dataStatus:'縮寫待確認／位置示意',source:'使用者提供的校園分布圖'},
 {id:'13',mapNumber:'13',name:'舍我 S（圖面縮寫）',label:'舍我 S',category:'教學',description:'分布圖標示為「舍我 S」。目前保留圖面縮寫；此處的建築尺寸與位置為示意。',position:[-15,-17],size:[5.8,11.7,5.3],color:'#ae7f6d',type:'tower',dataStatus:'縮寫待確認／位置示意',source:'使用者提供的校園分布圖'},
 {id:'14',mapNumber:'14',name:'學校廣場',label:'學校廣場',category:'公共空間',description:'校園開放廣場的示意位置，以圓形鋪面與周邊低矮植栽表現。',position:[4.8,-14.5],size:[4.8,0.5,4.1],color:'#d7c4a7',type:'plaza',dataStatus:'位置與模型為示意',source:'使用者提供的校園分布圖'},
 {id:'15',mapNumber:'15',name:'八風舞台',label:'八風舞台',category:'公共空間',description:'圖面標示的舞台／活動空間。原型以層疊舞台平台呈現，實際造型與尺寸為示意。',position:[24.8,-7.7],size:[4.4,1.3,3.5],color:'#c99e8c',type:'stage',dataStatus:'位置與模型為示意',source:'使用者提供的校園分布圖'},
 {id:'16',mapNumber:'16',name:'後校門',label:'後校門',category:'公共空間',description:'校園北側出入口的示意地點，使用門架、立柱與連接道路表示；非精確實景模型。',position:[0.5,-23],size:[3.8,2.3,3.8],color:'#d7b89a',type:'gate',dataStatus:'圖面標示／示意模型',source:'使用者提供的校園分布圖'},
 {id:'17',mapNumber:'17',name:'大禮堂 A（圖面標示）',label:'大禮堂 A',category:'公共空間',description:'分布圖標示為「大禮堂 A」。保留圖面縮寫，以較寬的建築量體呈現，外觀及尺寸為示意。',position:[10.8,-22],size:[7.5,7.3,6.6],color:'#d3b7a3',type:'auditorium',dataStatus:'縮寫待確認／位置示意',source:'使用者提供的校園分布圖'},
 {id:'18',mapNumber:'18',name:'操場',label:'操場',category:'運動設施',description:'以橢圓跑道與草地場心呈現操場示意，跑道大小及方向僅依分布圖概略配置。',position:[16.9,-24.2],size:[10.2,0.3,7.2],color:'#c98270',type:'field',dataStatus:'位置與尺寸為示意',source:'使用者提供的校園分布圖'},
 {id:'19',mapNumber:'19',name:'傳播 C（圖面縮寫）',label:'傳播 C',category:'教學',description:'分布圖標示為「傳播 C」。本原型保留該標示，不自行擴寫完整官方名稱。',position:[21.2,-26.6],size:[7.1,6.4,6.7],color:'#b7c6bd',type:'building',dataStatus:'縮寫待確認／位置示意',source:'使用者提供的校園分布圖'},
 {id:'20',mapNumber:'20',name:'全媒體大樓',label:'全媒體大樓',category:'教學',description:'圖面標示的全媒體大樓，配置在校園右側中下區域。建築比例與外觀為示意。',position:[18.9,6.8],size:[5.3,6.4,4.9],color:'#b9c6bb',type:'building',dataStatus:'位置與模型為示意',source:'使用者提供的校園分布圖'},
 {id:'21',mapNumber:'21',name:'智能攝製基地',label:'智能攝製基地',category:'教學',description:'圖面標示的智能攝製基地。本模型採用簡化的低層工作空間外觀，實際建築細節為示意。',position:[30.2,-17.8],size:[6.5,4.8,5.7],color:'#c7c9b8',type:'studio',dataStatus:'位置與模型為示意',source:'使用者提供的校園分布圖'}
];
export const campusOutline=[[-40,15],[-41,4],[-38,-6],[-33,-13],[-24,-22],[-14,-27],[-2,-30],[9,-30],[20,-28],[30,-23],[36,-15],[38,-4],[36,7],[30,14],[19,18],[7,20],[-6,21],[-19,22],[-31,20]];
const officialNames=['','新聞大樓','世界大廈','學生宿舍、諮商中心、翠谷餐廳','行政大樓','言論廣場','廣電大樓','圖書館','通識(綜合)大樓','廣電大樓','管院大樓','舍我樓教學大樓','舍我樓研究大樓','學校廣場','八風舞台','後校門','大禮堂','操場','傳播大廈','全媒體大樓','智能攝製基地'];
const codes={2:'J',3:'W',7:'T',8:'L',9:'G',11:'M',12:'R',13:'S',17:'A',19:'C'};
const entrances=[[-18,18],[-31,19],[-9,20],[11,13],[-29,1],[-14,4],[3,5],[-36,-1],[-16,-10],[6,-4],[31,-2],[-2,-8],[-19,-17],[4,-15],[25,-10],[0,-23],[6,-22],[16,-24],[21,-22],[19,10],[30,-14]];
export const locations=basePlaces.map((p,i)=>{
 const official=officialNames[i], code=codes[i+1];
 const name=official?(code?official+'（'+code+'）':i===9?'廣電大樓（廣播電視教學中心）':official):p.name;
 const description=official&&p.dataStatus.includes('縮寫待確認')?'校方導覽標示為'+name+'。遊戲以示意外觀呈現。':p.description;
 return {...p,name,description,placeId:p.id,aliases:official?[official,...(i===9?['廣播電視教學中心']:[])]:[],
  entrances:[entrances[i]],usage:p.category,verifiedAt:official?'2026-12-15':null,
  sourceUrl:official?'https://www.shu.edu.tw/SHU-Location.aspx':null,
  verificationStatus:official?'校方名稱已查證；場景座標與入口為示意':'校方名稱待確認；場景示意'};
});

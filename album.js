// Reusable original scenery and portraits. All drawing stays outside the physics loop.
(function(root){
const A={},ink='#362135',paper='#fff6df';
const places=[
 ['Spring picnic','#a3e4dc','#fff0b8','#73c9ab','#409c86','#fffefa'],
 ['Summer cove','#86d5f2','#fff1ae','#42bec7','#248aa5','#fff6da'],
 ['Autumn orchard','#ffb79d','#ffdf92','#e98550','#a64842','#ffed9b'],
 ['Winter sky','#433770','#c99fe6','#7665af','#4a4684','#fff6ca'],
 ['Lavender hills','#bfadee','#ffd4df','#9982cf','#7561af','#fff3ad'],
 ['Lantern night','#34407a','#ef8394','#774580','#503363','#ffd874']
];
A.places=places;
A.themes={classic:1,peach:2,lavender:4,mint:0,night:3,festival:5};
const quests=[
 [0,0,'Picnic pals','Merge 12 pairs in one game','merges',12],
 [0,5,'Sleepy picnic','Wake 2 sleepers in one game','naps',2],
 [0,7,'Flower crown','Reach Patches','best',7],
 [1,1,'First wave','Earn 450 purrs in one game','score',450],
 [1,14,'Surf’s up','Make a 3-merge chain','chain',3],
 [1,4,'Shell seeker','Make 3 ear matches in one game','earN',3],
 [2,2,'Pumpkin pile','Drop 50 cats in one game','drops',50],
 [2,9,'Apple harvest','Reach Moose','best',9],
 [2,10,'Harvest moon','Earn 2,000 purrs in one game','score',2000],
 [3,3,'Snow day','Make 6 combo merges in one game','combo',6],
 [3,6,'Warm paws','Wake 4 sleepers in one game','naps',4],
 [3,12,'Northern lights','Reach Luna','best',12]
];
A.quests=quests.map(([place,cat,title,goal,key,target],id)=>({place,cat,title,goal,key,target,id}));
A.featured=(date=new Date())=>[3,3,0,0,0,1,1,1,2,2,2,3][date.getUTCMonth()];
A.load=o=>({best:A.quests.map(q=>Math.min(q.target,Number.isSafeInteger(o?.best?.[q.id])?Math.max(0,o.best[q.id]):0))});
A.finish=(album,g,run)=>{
 const won=[];
 for(const q of A.quests){
  const value=q.key==='chain'?run.chain:g[q.key];
  if(!Number.isSafeInteger(value)||value<=album.best[q.id])continue;
  album.best[q.id]=Math.min(value,q.target);
  if(value>=q.target)won.push(q);
 }
 return won;
};
function dot(c,x,y,r,f,ry=r){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);c.fill()}
function star(c,x,y,r,f){c.fillStyle=f;c.beginPath();for(let i=0;i<8;i++){const t=i*Math.PI/4,d=i%2?r*.32:r;c.lineTo(x+d*Math.cos(t),y+d*Math.sin(t))}c.closePath();c.fill()}
function flower(c,x,y,r,f){for(let i=0;i<5;i++)dot(c,x+Math.cos(i*1.257)*r,y+Math.sin(i*1.257)*r,r*.69,f);dot(c,x,y,.65*r,'#ffc455')}
function tree(c,x,y,h,f,pine){
 c.fillStyle=f;c.fillRect(x-h*.04,y-h,h*.08,h);
 if(pine){for(let j=0;j<3;j++){const d=h*(.19+.04*j),t=y-h+j*h*.2;c.beginPath();c.moveTo(x,t);c.lineTo(x+d,t+h*.48);c.lineTo(x-d,t+h*.48);c.fill()}}
 else{dot(c,x,y-h*.8,h*.31,f);dot(c,x-h*.17,y-h*.6,h*.22,f);dot(c,x+h*.18,y-h*.61,h*.21,f)}
}
A.scene=(c,i,x,y,w,h)=>{
 c.save();c.translate(x,y);c.scale(w/400,h/400);c.beginPath();c.rect(0,0,400,400);c.clip();
 const [,sky,horizon,far,near,light]=places[i],night=i===3||i===5;
 const grad=c.createLinearGradient(0,0,0,300);grad.addColorStop(0,sky);grad.addColorStop(1,horizon);c.fillStyle=grad;c.fillRect(0,0,400,400);
 dot(c,309,82,52,light+'40');dot(c,309,82,39,light);
 if(night){for(let j=0;j<25;j++)star(c,(j*119+13)%400,12+(j*43)%192,2+j%5,light)}
 else for(const [a,b] of [[53,82],[172,42],[362,146]]){dot(c,a,b,54,'#ffffffa6',11);dot(c,a-11,b-10,21,'#ffffffa6');dot(c,a+13,b-6,14,'#ffffffa6')}
 for(let j=0;j<2;j++){
  const f=j?near:far,Y=229+j*63;c.fillStyle=f;c.beginPath();c.moveTo(0,Y);
  c.bezierCurveTo(100,Y-91+j*75,235,Y+72-j*100,400,Y-39);c.lineTo(400,400);c.lineTo(0,400);c.fill();
  if(i!==1)for(let l=0;l<5;l++)tree(c,[9,59,102,333,387][l],Y+10,50+(l*47+j*37)%98,f,night||i===4);
 }
 if(i===1){for(let j=0;j<30;j++)dot(c,(j*113)%400,250+j*5,8+j%11,'#ffffff88',2);dot(c,28,395,290,'#f5cd90',55)}
 if(i===3)dot(c,310,393,450,'#e7e4ff',87);
 if(i===5){for(const a of [30,83,347,390]){const b=a%70+18;c.fillStyle=ink;c.fillRect(a-1,0,2,b);dot(c,a,b,15,'#ff764b',19);dot(c,a,b,7,'#ffcf72',16)}}
 for(let j=0;j<20;j++){const a=j*73%400,b=321+j*43%79;
 if(i===0||i===4)flower(c,a,b,4+j%4,j%2?paper:'#ff9ba6');
 if(i===2)dot(c,a,b,7,j%2?'#ffc666':'#f68546',4);
 if(night)star(c,a,b,3+j%6,i===3?'#ada5ed':light)}
 c.restore();
};
A.portrait=(c,cats,k,place,x,y,size,v)=>{
 c.save();c.translate(x,y);c.scale(size/400,size/400);c.beginPath();c.roundRect(0,0,400,400,34);c.clip();
 A.scene(c,place,0,0,400,400);dot(c,200,340,142,'#40203742',23);
 cats.draw(c,k,200,224,123,{variant:v,a:(k%3-1)*.09,wow:k===14});
 for(const sign of [-1,1]){dot(c,200+sign*64,335,32,ink,23);dot(c,200+sign*64,333,27,v?.colors?.[0]||cats.LIST[k][1],18)}
 for(const [a,b,r] of [[49,144,16],[355,225,11],[338,193,19],[66,121,8]])star(c,a,b,r,paper);
 if(place===0)flower(c,126,123,13,'#fff7e2');
 c.restore();
};
A.medal=(c,k,earned)=>{
 c.save();c.translate(40,40);const f=earned?['#ff9869','#71d8ce','#baa4fa','#ffd35a'][k%4]:'#d6cfc7';
 c.fillStyle=ink;c.beginPath();c.moveTo(-24,11);c.lineTo(-27,39);c.lineTo(0,30);c.lineTo(27,39);c.lineTo(24,11);c.fill();
 dot(c,0,-6,32,ink);dot(c,0,-6,29,f);dot(c,0,-6,23,paper);
 if(k%3===0)star(c,0,-6,20,ink);
 if(k%3===1){dot(c,0,0,11,ink,8);for(let j=-1;j<2;j++)dot(c,j*11,-13+Math.abs(j)*3,4,ink,5)}
 if(k%3===2){dot(c,-3,-5,15,ink);dot(c,4,-11,13,paper);star(c,10,-8,6,ink)}
 c.restore();
};
root.Album=A;if(typeof module!=='undefined')module.exports=A;
})(typeof self!=='undefined'?self:globalThis);

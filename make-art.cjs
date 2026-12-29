// npm install --no-save @napi-rs/canvas
const {createCanvas}=require('@napi-rs/canvas'),fs=require('node:fs');
require('./cats.js');
const ink='#362135',paper='#fff6df';
function dot(c,x,y,r,f,ry=r){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);c.fill()}
function star(c,x,y,r,f){c.fillStyle=f;c.beginPath();for(let i=0;i<8;i++){const t=i*Math.PI/4,d=i%2?r*.32:r;c.lineTo(x+d*Math.cos(t),y+d*Math.sin(t))}c.closePath();c.fill()}
const poster=(c,cats)=>{
 const grad=c.createLinearGradient(0,0,0,630);grad.addColorStop(0,'#ff8958');grad.addColorStop(1,'#f45849');c.fillStyle=grad;c.fillRect(0,0,1200,630);
 for(let j=0;j<28;j++)star(c,(j*229+23)%1200,(j*77+40)%620,6+j%12,'#ffce84');
 c.save();c.translate(68,214);c.rotate(-.055);c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=19;
 for(const [str,y,size,col] of [['Too Many',0,110,paper],['Cats 2',158,151,'#ffe273']]){
  c.font='900 '+size+'px "Bagel Fat One", Nunito, sans-serif';c.strokeText(str,0,y,506);c.fillStyle=col;c.fillText(str,0,y,506);
 }
 c.restore();
 c.fillStyle=ink;c.font='900 32px Nunito, sans-serif';c.fillText('Drop. Merge. Meet the whole crew.',66,462,510);
 c.font='700 23px Nunito, sans-serif';c.fillText('zach-smith1.github.io/too-many-cats/',66,542,500);
 for(const [id,x,y,r,a] of [[12,861,183,132,.09],[3,742,282,112,-.3],[5,1012,288,125,.28],[0,668,382,62,-.18],[2,875,358,134,-.11],[1,1072,394,72,.15]]){
  cats.draw(c,id,x,y,r,{a,wow:id===0});
 }
 c.fillStyle='#df9a50';c.lineWidth=10;c.strokeStyle=ink;c.beginPath();c.roundRect(634,432,490,148,15);c.fill();c.stroke();
 c.fillStyle='#f9c778';c.beginPath();c.roundRect(610,426,538,49,13);c.fill();c.stroke();
 for(const x of [817,925]){dot(c,x,434,38,ink,30);dot(c,x,431,32,'#ff9b3d',24)}
 for(let j=0;j<3;j++)star(c,810+j*68,525,j===1?34:21,paper);
};
const v=createCanvas(1200,630);poster(v.getContext('2d'),Cats);fs.writeFileSync('cat-poster.png',v.toBuffer('image/png'));
for(const size of [180,192,512]){
 const icon=createCanvas(size,size),c=icon.getContext('2d');
 c.scale(size/512,size/512);c.fillStyle='#ff714a';c.fillRect(0,0,512,512);
 star(c,63,109,41,paper);star(c,435,140,39,paper);
 Cats.draw(c,2,256,271,169,{a:-.06});
 c.fillStyle='#ffcc73';c.fillRect(0,376,512,136);c.fillStyle=ink;c.fillRect(0,368,512,12);
 for(const x of [178,334]){dot(c,x,377,49,ink,39);dot(c,x,374,40,'#ff9b3d',29)}
 fs.writeFileSync('marmalade-'+size+'.png',icon.toBuffer('image/png'));
}

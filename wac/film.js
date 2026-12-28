// 한 편의 영상. 같은 이야기를 화면 비율(w/h)에 맞춰 다시 짠다. draw(ctx,w,h,t초) 10초 되풀이.
(function(){
const INK='#1B1210',SUN='#FF5226',APR='#FFA45C',BUT='#FFDFA8',WHT='#FFF9F0',T=10,PI=Math.PI;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),seg=(t,a,b)=>cl((t-a)/(b-a)),out=x=>1-Math.pow(1-x,4),io=x=>x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2,back=x=>{const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
function words(c,W,x,y,s,col,p,align,lh=1.16){ // 낱말이 아래에서 차례로 올라온다
  c.fillStyle=col;c.font=`700 ${s}px Pretendard,sans-serif`;c.textBaseline='alphabetic';let n=0;
  W.forEach((line,i)=>{const ws=line.split(' '),sp=s*.25,w=ws.map(q=>c.measureText(q).width),tot=w.reduce((a,b)=>a+b,0)+sp*(ws.length-1);let X=align==='c'?x-tot/2:x,Y=y+i*s*lh;
    ws.forEach((q,k)=>{const e=out(cl(p*1.9-n*.22));n++;c.save();c.beginPath();c.rect(X-s*.1,Y-s*.98,w[k]+s*.2,s*1.26);c.clip();c.fillText(q,X,Y+(1-e)*s*1.25);c.restore();X+=w[k]+sp})})}
const fit=(c,W,mw,mh,lh=1.16)=>{c.font='700 100px Pretendard,sans-serif';const m=Math.max(...W.map(l=>c.measureText(l).width));return Math.min(mw/m*100,mh/(W.length*lh))};
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
function sheet(c,x,y,h,p,a){const w=h*.74;c.save();c.translate(x,y);c.rotate(a);c.shadowColor='rgba(150,60,10,.28)';c.shadowBlur=h*.09;c.shadowOffsetY=h*.035;c.fillStyle=WHT;rr(c,-w/2,-h/2,w,h,h*.03);c.fill();c.shadowColor='transparent';
  const L=(yy,ww,q,col,th)=>{const e=out(cl(p*2.6-q));if(e>0){c.fillStyle=col;rr(c,-w*.36,-h/2+h*yy,w*ww*e,h*th,h*th/2);c.fill()}};L(.11,.42,.1,INK,.05);L(.21,.72,.35,'#E6D3BE',.022);L(.262,.62,.5,'#E6D3BE',.022);
  const e=back(cl(p*2.2-.7));c.save();c.beginPath();c.rect(-w*.36,-h/2+h*.34,w*.72,h*.32);c.clip();c.fillStyle=BUT;c.fillRect(-w*.36,-h/2+h*.34,w*.72,h*.32);c.fillStyle=SUN;c.beginPath();c.arc(0,-h/2+h*.66,Math.max(0,h*.2*e),0,PI*2);c.fill();c.restore();
  L(.72,.72,1.0,'#E6D3BE',.022);L(.772,.5,1.15,'#E6D3BE',.022);L(.824,.66,1.3,'#E6D3BE',.022);c.restore()}
function tile(c,x,y,s,k,e,t,dk){ // 조각 그림: 해, 재생, 막대, 반원, 물결, 고리
  const P=[[SUN,BUT],[BUT,INK],[APR,WHT],[WHT,SUN],['#7A1E12',APR],[INK,SUN],[APR,'#7A1E12'],[SUN,INK]][dk?[7,4,5,6][k%4]:k%6];c.save();c.translate(x+s/2,y+s/2);c.scale(Math.max(.001,e),1);c.beginPath();c.rect(-s/2,-s/2,s,s);c.clip();c.fillStyle=P[0];c.fillRect(-s/2,-s/2,s+1,s+1);c.fillStyle=c.strokeStyle=P[1];const m=k*1.7+t*1.5;
  switch((k*5+(k>>2))%6){case 0:c.beginPath();c.arc(0,0,s*(.27+.05*Math.sin(m)),0,7);c.fill();break;
  case 1:c.beginPath();c.moveTo(-s*.15,-s*.24);c.lineTo(s*.27,0);c.lineTo(-s*.15,s*.24);c.closePath();c.fill();break;
  case 2:for(let i=0;i<4;i++){const h=s*(.2+.24*(1+Math.sin(m+i*1.1)));c.fillRect(-s*.33+i*s*.175,s*.32-h,s*.115,h)}break;
  case 3:c.beginPath();c.arc(0,s*.5,s*(.44+.03*Math.sin(m)),PI,0);c.fill();break;
  case 4:c.lineWidth=s*.075;for(let j=-1;j<2;j++){c.beginPath();for(let i=0;i<=24;i++){const X=-s/2+i/24*s;c.lineTo(X,j*s*.21+Math.sin(i/24*PI*2+m)*s*.07)}c.stroke()}break;
  default:c.lineWidth=s*.085;c.beginPath();c.arc(0,0,s*.27,m*.5,m*.5+PI*1.45);c.stroke()}
  c.restore()}
window.film=function(c,w,h,time){const t=((time%T)+T)%T,a=w/h,u=Math.min(w,h),tall=a<1.1,wide=a>2.2;
  // 1 기획안 한 장
  c.fillStyle=BUT;c.fillRect(0,0,w,h);const t1=t>8?0:t,p1=seg(t1,0,2.2),g=c.createRadialGradient(w/2,h*1.1,0,w/2,h*1.1,Math.max(w,h)*.95);g.addColorStop(0,'rgba(255,140,70,.75)');g.addColorStop(1,'rgba(255,190,120,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  const W1=wide?['기획안 한 장이']:['기획안','한 장이'];let sx,sy,sh;
  if(tall){sh=h*.40;sx=w/2;sy=h*.63;const s=fit(c,W1,w*.78,h*.25);words(c,W1,w*.10,h*.13+s*.55,s,INK,seg(t1,.15,1.9))}
  else{sh=h*(wide?.8:.6);sx=w*(wide?.17:.77);sy=h*(wide?.53:.53);const s=fit(c,W1,w*(wide?.58:.44),h*.5);words(c,W1,w*(wide?.34:.08),h*.5+s*(wide?.35:-.18),s,INK,seg(t1,.15,1.9))}
  sheet(c,sx,sy+(1-out(seg(t1,0,.8)))*1.4*h*.5,sh,p1,-.045+.03*Math.sin(t));
  // 2 해가 종이에서 커져 화면을 덮고 고리가 퍼진다
  const e2=t>8?0:io(seg(t,2.3,3.2));if(e2>0){const R=Math.hypot(w,h)*1.02,oy=sy+sh*.10;c.save();c.beginPath();c.arc(sx,oy,sh*.12+R*e2,0,7);c.clip();c.fillStyle=SUN;c.fillRect(0,0,w,h);const cx=w/2,cy=h*(tall?.86:1.04),k=t-2.6;
    for(let i=9;i>=0;i--){const r=((i+k*.9+10)%10)/10,q=Math.max(w,h*1.15)*r;c.globalAlpha=(1-r)*.9;c.strokeStyle=i%2?BUT:APR;c.lineWidth=u*.012+q*.016;c.beginPath();c.arc(cx,cy,q,0,7);c.stroke()}c.globalAlpha=1;
    c.fillStyle=BUT;c.beginPath();c.arc(cx,cy,u*(tall?.30:.42)*(1+.03*Math.sin(t*3)),0,7);c.fill();
    const W2=tall?['움직이기','시작하면']:['움직이기 시작하면'],s=fit(c,W2,w*(tall?.8:wide?.62:.78),h*(tall?.28:.32));words(c,W2,w/2,h*(tall?.27:.42)+(tall?0:s*.1),s,WHT,seg(t,3.0,4.6),'c');c.restore()}
  // 3 조각으로 갈라져 비율에 맞게 다시 짜인다
  const e3=seg(t,5.0,6.4);if(e3>0){const cols=tall?3:wide?12:6,B=a<.6?[0,2,3,3]:tall?[0,1,3,2]:wide?[3,1,6,2]:[1,1,4,2],s=w/cols,rows=Math.ceil(h/s-.02),off=(h-rows*s)/2,x=io(seg(t,8.7,9.7));for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const d=(i/cols+j/rows)/2,e=out(cl(e3*2.1-d*1.1))*(1-io(cl(x*1.9-d*.9)));if(e>.002){tile(c,i*s,off+j*s,s,i*7+j*11+3,e,t,i>=B[0]-1&&i<=B[0]+B[2]&&j>=B[1]-1&&j<=B[1]+B[3])}}
    const W3=a<.6?['모든','화면이','됩니다']:wide?['모든 화면이 됩니다']:['모든 화면이','됩니다'],b=io(seg(t,6.1,6.8))*(1-io(seg(t,8.5,9.0)));if(b>0){const bw=B[2]*s,bh=B[3]*s,bx=B[0]*s,by=off+B[1]*s,cy=by+bh/2;c.fillStyle=WHT;c.save();c.beginPath();c.rect(bx-.5,cy-bh/2*b-.5,bw+1,bh*b+1);c.fill();c.clip();const s3=fit(c,W3,bw*.80,bh*.74),y=cy-(W3.length*s3*1.16)/2+s3*.92;words(c,W3,w/2,y,s3,INK,seg(t,6.4,7.8),'c');c.restore()}}
};window.film.T=T})();

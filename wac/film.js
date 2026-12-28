// 화면 속 예시 영상. 3D로 구운 한 파일(네 비율이 한 장에)을 잘라 쓰고, 글자는 화면 크기에 맞춰 그 위에 또렷하게 그린다.
(function(){
const INK='#1B1210',AT={stage:[0,0,1920,640],laptop:[0,640,1024,640],city:[1024,640,480,640],phone:[1504,640,294,640]};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),seg=(t,a,b)=>cl((t-a)/(b-a)),out=x=>1-Math.pow(1-x,4),inn=x=>x*x*x;
const W={ // 화면마다 줄, 자리, 크기를 다시 짠다: [줄, 가운데 x, 가운데 y, 너비, 높이, 정렬]
 phone:[[['기획안','하나가'],.1,.2,.8,.25,'l'],[['움직이기','시작하면'],.5,.83,.76,.2,'c'],[['모든 화면의','영상이','됩니다'],.5,.5,.62,.3,'c']],
 laptop:[[['기획안','하나가'],.09,.5,.44,.46,'l'],[['움직이기 시작하면'],.5,.5,.66,.2,'c'],[['모든 화면의','영상이 됩니다'],.5,.5,.5,.42,'c']],
 stage:[[['기획안 하나가'],.07,.5,.5,.4,'l'],[['움직이기 시작하면'],.5,.5,.54,.36,'c'],[['모든 화면의 영상이 됩니다'],.5,.5,.6,.3,'c']],
 city:[[['기획안','하나가'],.1,.2,.7,.24,'l'],[['움직이기','시작하면'],.5,.83,.66,.22,'c'],[['모든 화면의','영상이','됩니다'],.5,.5,.58,.3,'c']]};
const TM=[[.25,2.75],[3.2,4.3],[6.75,9.05]];
function say(c,w,h,[L,ax,ay,mw,mh,al,col],p,q){c.font='600 100px Pretendard,sans-serif';const m=Math.max(...L.map(l=>c.measureText(l).width)),s=Math.min(mw*w/m*100,mh*h/(L.length*1.16));c.font=`600 ${s}px Pretendard,sans-serif`;c.letterSpacing=`${-s*.035}px`;c.fillStyle=col||INK;let n=0;
  L.forEach((line,i)=>{const ws=line.split(' '),sp=s*.24,W=ws.map(x=>c.measureText(x).width),tot=W.reduce((a,b)=>a+b,0)+sp*(ws.length-1);let X=al==='c'?ax*w-tot/2:ax*w;const Y=ay*h-(L.length*s*1.16)/2+s*.95+i*s*1.16;
    ws.forEach((x,k)=>{const e=out(cl(p*1.7-n*.16)),g=inn(cl(q*1.5-n*.1));n++;if(e<=0||g>=1){X+=W[k]+sp;return}c.save();c.beginPath();c.rect(X-s*.12,Y-s*.98,W[k]+s*.24,s*1.25);c.clip();c.fillText(x,X,Y+(1-e)*s*1.25-g*s*1.25);c.restore();X+=W[k]+sp})});c.letterSpacing='0px'}
const put=(c,n,w,h,src)=>{const a=AT[n],i=2,k=src&&(src.videoWidth||src.naturalWidth)/1920;if(k)c.drawImage(src,(a[0]+i)*k,(a[1]+i)*k,(a[2]-i*2)*k,(a[3]-i*2)*k,0,0,w,h);else{c.fillStyle='#ffe3c0';c.fillRect(0,0,w,h)}
};
// 작업마다 다른 예시 영상. 글자만 여기서 얹는다
const WK={phone:[['요즘,','어때요?'],.5,.2,.74,.2,'c','#2b0f1e'],laptop:[['로봇수술센터'],.5,.79,.42,.14,'c','#2b0f1e'],stage:[['Physical AI'],.5,.3,.44,.3,'c','#fff'],city:[['대한민국','혁신박람회'],.5,.165,.7,.2,'c','#2b0f1e']};
window.work=function(c,n,w,h,src){put(c,n,w,h,src);say(c,w,h,WK[n],1,0)};
window.film=function(c,n,w,h,t,src){put(c,n,w,h,src);
  W[n].forEach((x,k)=>{const[f,z]=TM[k];if(t>f&&t<z+.45)say(c,w,h,x,seg(t,f,f+1.1),seg(t,z,z+.45))})};
})();

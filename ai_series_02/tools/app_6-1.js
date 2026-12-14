/* ══ 6-1 동작 라이브러리 · 페이지 동작 (코드 1·2와 같은 계산) ══ */
var APP=(function(){
'use strict';
var LIB=JSON.parse(document.getElementById('motion-lib').textContent);
var CH=LIB.channels, RIGS=LIB.rigs, CL=LIB.clips, FPS=LIB.fps, CM=170;
var reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var FF='"Pretendard","IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
function $(id){return document.getElementById(id)}
function rad(a){return a*Math.PI/180}
function dv(p){p=rad(p);return [Math.sin(p),-Math.cos(p)]}
function add(a,b,k){return [a[0]+b[0]*k,a[1]+b[1]*k]}
function F(row){var f={};for(var i=0;i<CH.length;i++)f[CH[i]]=row[i];return f}
function fx(x,d){d=d==null?3:d;var m=Math.pow(10,d),r=Math.round(x*m)/m;if(Math.abs(r)<0.5/m)r=0;return (r<0?'−':'')+Math.abs(r).toFixed(d)}
function seg(sel,fn){var bs=document.querySelectorAll(sel);bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});fn(b)})})}
function kpis(el,arr){el.style.setProperty('--n',arr.length);el.innerHTML=arr.map(function(k){return '<div class="kpi '+(k[2]||'')+'"><b>'+k[0]+'</b><span>'+k[1]+'</span></div>'}).join('')}

/* ── 정방향 운동학: build_library.py 의 fk 와 같은 계산 ── */
var JN=LIB.joints;
function fk(rig,f,view,x){
  var k=view==='front'?1:0.2, rot=f.rot, spine=rot+f.lean;
  var up=dv(spine);up=[-up[0],-up[1]];
  var sp=[Math.cos(rad(rot)),Math.sin(rad(rot))], ss=[Math.cos(rad(spine)),Math.sin(rad(spine))];
  var P=[0,0], N=add(P,up,rig.torso), H=add(N,dv(spine+f.head),-rig.neck), J={'머리':H};
  [['오른',-1,f.shR,f.elR],['왼',1,f.shL,f.elL]].forEach(function(q){
    var S=add(N,ss,q[1]*rig.shoulder*k), E=add(S,dv(spine+q[2]),rig.upper_arm), W=add(E,dv(spine+q[2]+q[3]),rig.forearm);
    J[q[0]+'어깨']=S;J[q[0]+'팔꿈치']=E;J[q[0]+'손목']=W;});
  [['오른',-1,f.hipR,f.knR],['왼',1,f.hipL,f.knL]].forEach(function(q){
    var Hp=add(P,sp,q[1]*rig.hip*k), K=add(Hp,dv(rot+q[2]),rig.thigh), A=add(K,dv(rot+q[2]+q[3]),rig.shin);
    J[q[0]+'엉덩이']=Hp;J[q[0]+'무릎']=K;J[q[0]+'발목']=A;});
  var lift=-Math.min(J['오른발목'][1],J['왼발목'][1])+f.dy, ox=x||0;
  function o(p){return [p[0]+ox,p[1]+lift]}
  var out={};Object.keys(J).forEach(function(n){out[n]=o(J[n])});
  return {J:out,N:o(N),P:o(P)};
}
function clipFrame(name,i){var c=CL[name];return F(c.frames[((i%c.frame_count)+c.frame_count)%c.frame_count])}

/* ── 픽셀 그리기 ── */
var INK='#1b1b2b',FAR='#8d90a8',WARM='#ff6a3d',COOL='#22a7e0',PINK='#ff7ab8',BERET='#33385a',GLASS='#18b88f',TOG='#f2b705',CHEEK='#ff9cc0';
function P(ctx){
  var o={c:ctx};
  o.rect=function(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  o.line=function(x0,y0,x1,y1,t,col){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);ctx.fillStyle=col;
    var dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy,h=t>>1,g=0;
    while(true){ctx.fillRect(x0-h,y0-h,t,t);if(x0===x1&&y0===y1)break;var e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}if(++g>2000)break}};
  o.disc=function(cx,cy,r,col){ctx.fillStyle=col;cx=Math.round(cx);cy=Math.round(cy);var R=Math.max(1,Math.round(r));
    for(var y=-R;y<=R;y++){var h=Math.floor(Math.sqrt(R*R-y*y+R*0.6));ctx.fillRect(cx-h,cy+y,2*h+1,1)}};
  o.ring=function(cx,cy,r,col){ctx.fillStyle=col;cx=Math.round(cx);cy=Math.round(cy);var R=Math.max(1,Math.round(r));
    for(var a=0;a<64;a++){var t=a/64*Math.PI*2;ctx.fillRect(Math.round(cx+Math.cos(t)*R),Math.round(cy+Math.sin(t)*R),1,1)}};
  o.tri=function(ax,ay,bx,by,cx,cy,col){ctx.fillStyle=col;var minY=Math.round(Math.min(ay,by,cy)),maxY=Math.round(Math.max(ay,by,cy));
    function ix(y,x0,y0,x1,y1){if((y<y0&&y<y1)||(y>y0&&y>y1)||y0===y1)return null;return x0+(y-y0)*(x1-x0)/(y1-y0)}
    for(var y=minY;y<=maxY;y++){var xs=[ix(y,ax,ay,bx,by),ix(y,bx,by,cx,cy),ix(y,cx,cy,ax,ay)].filter(function(v){return v!=null});
      if(xs.length<2)continue;var l=Math.min.apply(null,xs),r=Math.max.apply(null,xs);ctx.fillRect(Math.round(l),y,Math.max(1,Math.round(r-l)+1),1)}};
  return o;
}
/* 몸 하나 그리기. opt: ox(골반이 놓일 화면 x), gy(땅의 화면 y), S(1단위 = S픽셀), cam(화면 가운데로 올 세계 x),
   ghost(한 색으로만), joints(관절 점), look(장식에 쓸 몸: 대결 (가)용) */
function drawFig(px,rigKey,f,view,opt){
  var rig=RIGS[opt.body||rigKey], look=opt.look||rigKey, lookRig=RIGS[look], S=opt.S;
  var r=opt.pre||fk(rig,f,view,opt.x||0), cam=opt.cam||0;
  function sc(p){return [opt.ox+(p[0]-cam)*S,opt.gy-p[1]*S]}
  var J={};Object.keys(r.J).forEach(function(n){J[n]=sc(r.J[n])});var N=sc(r.N),Pv=sc(r.P);
  var t=Math.max(2,Math.round(S*0.022)), ink=opt.ghost||INK, far=opt.ghost||(view==='side'?FAR:INK);
  var hide=opt.hide||'';
  function limb(a,b,c,col){if(hide&&a===hide)return;px.line(J[a][0],J[a][1],J[b][0],J[b][1],t,col);px.line(J[b][0],J[b][1],J[c][0],J[c][1],t,col)}
  var hr=Math.max(3,lookRig.head_r*S), H=J['머리'], face=view==='side'?1:0;
  // 뒤쪽 장식 (X1 포니테일)
  if(!opt.ghost&&look==='X1'){ if(face){px.disc(H[0]-hr*0.95,H[1]-hr*0.15,hr*0.62,INK);px.line(H[0]-hr*1.25,H[1],H[0]-hr*1.55,H[1]+hr*1.15,t,INK);}
    else{px.disc(H[0]+hr*0.9,H[1]-hr*0.75,hr*0.5,INK);px.line(H[0]+hr*1.2,H[1]-hr*0.6,H[0]+hr*1.45,H[1]+hr*0.7,t,INK);} }
  // 먼 쪽 팔다리
  limb('왼엉덩이','왼무릎','왼발목',far); limb('왼어깨','왼팔꿈치','왼손목',far);
  // 몸통·목·어깨선·엉덩이선
  px.line(Pv[0],Pv[1],N[0],N[1],t,ink); px.line(N[0],N[1],H[0],H[1],t,ink);
  px.line(J['오른어깨'][0],J['오른어깨'][1],J['왼어깨'][0],J['왼어깨'][1],t,ink);
  px.line(J['오른엉덩이'][0],J['오른엉덩이'][1],J['왼엉덩이'][0],J['왼엉덩이'][1],t,ink);
  limb('오른엉덩이','오른무릎','오른발목',ink);
  // 발 (옆모습에서는 앞쪽으로 짧게)
  if(view==='side'){[['오른발목',ink],['왼발목',far]].forEach(function(q){var a=J[q[0]];px.line(a[0],a[1],a[0]+Math.max(2,S*0.04),a[1],t,q[1])})}
  // 머리
  px.disc(H[0],H[1],hr,ink);
  if(!opt.ghost){
    var ex=face?[H[0]+hr*0.12,H[0]+hr*0.55]:[H[0]-hr*0.38,H[0]+hr*0.38], ey=H[1]-hr*0.05, es=hr>=7?2:1;
    if(look==='X2'){ // 베레모
      px.disc(H[0]+(face?-hr*0.15:hr*0.1),H[1]-hr*0.78,hr*0.78,BERET); px.rect(H[0]+(face?-hr*0.15:hr*0.1)-1,H[1]-hr*1.62,2,2,BERET);
      px.disc(H[0],H[1],hr*0.92,ink); }
    if(look==='X3'){ // 고양이 귀
      var e1=face?[H[0]-hr*0.75,H[0]+hr*0.1]:[H[0]-hr*0.75,H[0]+hr*0.75];
      e1.forEach(function(x0,i){px.tri(x0-hr*0.42,H[1]-hr*0.55,x0+hr*0.42,H[1]-hr*0.55,x0+(i===0?-hr*0.12:hr*0.12),H[1]-hr*1.5,ink)}); }
    ex.forEach(function(x){px.rect(x-es/2,ey-es/2,es,es,'#fff')});
    px.rect(ex[0]-es/2-(face?0:1),ey+es+1,es,1,CHEEK); px.rect(ex[1]-es/2+(face?0:1),ey+es+1,es,1,CHEEK);
    if(look==='X2'){ex.forEach(function(x){px.ring(x,ey,Math.max(2,hr*0.3),GLASS)})}
    if(look==='X1'){var bx=face?H[0]-hr*0.75:H[0]+hr*0.6, by=H[1]-hr*0.95;px.disc(bx-hr*0.22,by,hr*0.24,PINK);px.disc(bx+hr*0.22,by,hr*0.24,PINK);px.rect(bx-1,by-1,2,2,'#e0559a')}
    if(look==='X3'){px.rect(N[0]-2,N[1]+2,2,2,TOG);px.rect(N[0]+1,N[1]+2,2,2,TOG)}
  }
  // 가까운 쪽 팔 (옆모습이면 몸통 앞)
  limb('오른어깨','오른팔꿈치','오른손목',ink);
  if(opt.joints!==false&&!opt.ghost){var js=t+1;
    ['오른어깨','오른팔꿈치','오른손목','오른엉덩이','오른무릎','오른발목'].forEach(function(n){px.rect(J[n][0]-js/2,J[n][1]-js/2,js,js,WARM)});
    ['왼어깨','왼팔꿈치','왼손목','왼엉덩이','왼무릎','왼발목'].forEach(function(n){if(hide==='왼어깨'&&(n==='왼팔꿈치'||n==='왼손목'))return;px.rect(J[n][0]-js/2,J[n][1]-js/2,js,js,COOL)});}
  return {J:J,N:N,P:Pv,world:r,hr:hr};
}
function ground(px,x0,x1,gy,cam,S,ticks){px.rect(x0,gy,x1-x0,1,'#c9cede');
  if(ticks){var step=0.25*S, off=((-cam*S)%step+step)%step;for(var x=x0+off;x<x1;x+=step)px.rect(x,gy+1,1,3,'#b4b9cc')}}
function clear(c,col){var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle=col||'#f8f9fd';x.fillRect(0,0,c.width,c.height);return x}

/* 겹침 캔버스(글자용): 픽셀 캔버스와 같은 크기로 맞춘다 */
function ov(o,pix){var r=o.getBoundingClientRect(),d=window.devicePixelRatio||1;o.width=Math.max(1,Math.round(r.width*d));o.height=Math.max(1,Math.round(r.height*d));
  var x=o.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,r.width,r.height);return {x:x,k:r.width/pix.width,w:r.width,h:r.height}}
function label(o,txt,px,py,col,size,align,bg){var x=o.x;x.font='700 '+(size||12)+'px '+FF;x.textAlign=align||'center';x.textBaseline='middle';
  var X=px*o.k,Y=py*o.k;if(bg){var w=x.measureText(txt).width+8;x.fillStyle='rgba(255,255,255,.88)';x.fillRect(align==='left'?X-3:X-w/2,Y-9,w,18)}
  x.fillStyle=col||'#1d2030';x.fillText(txt,X,Y)}

/* ── 애니메이션 루프: 보이는 위젯만 ── */
var ticks=[];
function addTick(el,fn){var o={el:el,fn:fn,on:true};ticks.push(o);
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){o.on=e.isIntersecting})},{rootMargin:'80px'}).observe(el)}}
var last=0;function loop(t){var dt=Math.min(0.1,(t-(last||t))/1000);last=t;ticks.forEach(function(o){if(o.on)o.fn(dt,t/1000)});requestAnimationFrame(loop)}

/* ── 아바타 ── */
function avatars(){document.querySelectorAll('canvas[data-avatar]').forEach(function(c){var k=c.getAttribute('data-avatar');
  var x=clear(c,'#eef0f7'),px=P(x),f=clipFrame('idle',0),S=c.width*2.6,r=fk(RIGS[k],f,'front',0),top=(r.J['머리'][1]+RIGS[k].head_r*1.6)*S;
  drawFig(px,k,f,'front',{ox:c.width/2,gy:top+c.height*0.06,S:S,cam:0,joints:false});})}
/* ── 히어로: 셋이 함께 춤 ── */
function hero(){var c=$('cHero'),o=$('oHero'),x=c.getContext('2d'),px=P(x),T=0,xs=[65,160,255],ks=['X1','X2','X3'];
  function draw(){clear(c);ground(px,0,320,142,0,100,false);var fi=Math.floor(T*FPS)%CL.dance.frame_count;
    ks.forEach(function(k,i){drawFig(px,k,clipFrame('dance',fi),'front',{ox:xs[i],gy:142,S:100})});
    var O=ov(o,c);ks.forEach(function(k,i){label(O,k+' → '+RIGS[k].becomes,xs[i],10,'#5d6278',11.5)})}
  if(reduce){T=12/FPS;draw();window.addEventListener('resize',draw);return}
  addTick(c,function(dt){T+=dt;draw()});window.addEventListener('resize',draw);draw()}

/* ── 2 뼈대 ── */
function bone(){var c=$('cBone'),o=$('oBone'),x=c.getContext('2d'),px=P(x),mode='num',norm=false,ks=['X1','X2','X3'],xs=[66,160,254];
  var NUM=['머리','오른어깨','왼어깨','오른팔꿈치','왼팔꿈치','오른손목','왼손목','오른엉덩이','왼엉덩이','오른무릎','왼무릎','오른발목','왼발목'];
  var TREE=[['P','N'],['N','머리'],['N','오른어깨'],['오른어깨','오른팔꿈치'],['오른팔꿈치','오른손목'],['N','왼어깨'],['왼어깨','왼팔꿈치'],['왼팔꿈치','왼손목'],['P','오른엉덩이'],['오른엉덩이','오른무릎'],['오른무릎','오른발목'],['P','왼엉덩이'],['왼엉덩이','왼무릎'],['왼무릎','왼발목']];
  var f=F(CL.idle.frames[0]);f.shR=-14;f.shL=14;f.elR=-6;f.elL=6;
  function draw(){clear(c);ground(px,0,320,160,0,1,false);var H2=RIGS.X2.height,O=ov(o,c),res=[];
    ks.forEach(function(k,i){var S=norm?118*H2/RIGS[k].height:118;res.push(drawFig(px,k,f,'front',{ox:xs[i],gy:160,S:S}));});
    ks.forEach(function(k,i){var r=res[i];label(O,k+' · '+Math.round(RIGS[k].height*CM)+'cm'+(norm?' (늘려 봄)':''),xs[i],8,'#1d2030',12,'center',true);
      if(mode==='num'&&i===0){NUM.forEach(function(n,j){var p=r.J[n],dx=n.indexOf('오른')===0?-9:n.indexOf('왼')===0?9:0,hipd=n.indexOf('엉덩이')>0?7:0;label(O,String(j+1),p[0]+dx,p[1]+hipd-(n==='머리'?r.hr+6:0),n.indexOf('오른')===0?'#c2410c':n.indexOf('왼')===0?'#0e7fb0':'#8a6d00',10.5,'center',true)})}
      if(mode==='tree'){var X=O.x;X.strokeStyle='#0f766e';X.fillStyle='#0f766e';X.lineWidth=1.6;
        TREE.forEach(function(e){var a=e[0]==='P'?r.P:e[0]==='N'?r.N:r.J[e[0]],b=r.J[e[1]]||r.N;var ax=a[0]*O.k,ay=a[1]*O.k,bx=b[0]*O.k,by=b[1]*O.k,
          mx=(ax*0.35+bx*0.65),my=(ay*0.35+by*0.65),an=Math.atan2(by-ay,bx-ax);X.beginPath();X.moveTo(ax,ay);X.lineTo(bx,by);X.stroke();
          X.beginPath();X.moveTo(mx+Math.cos(an)*5,my+Math.sin(an)*5);X.lineTo(mx+Math.cos(an+2.5)*6,my+Math.sin(an+2.5)*6);X.lineTo(mx+Math.cos(an-2.5)*6,my+Math.sin(an-2.5)*6);X.fill();});
        label(O,'골반',r.P[0]+16,r.P[1]+2,'#0f766e',10.5,'center',true)}});
    $('insBone').innerHTML=mode==='tree'?'<p>화살표는 <b>부모 → 자식</b> 방향이다. 모든 화살표가 골반에서 출발한다. 골반이 움직이면 몸 전체가, 어깨가 돌면 팔꿈치와 손목이 함께 움직인다.</p>':
      norm?'<p>세 몸의 키를 똑같이 늘려 보면 <b>비율</b>만 남는다. X2는 다리가 몸의 절반을 넘고(0.54 ÷ 1.03), X3는 머리가 크고 다리가 짧다(0.36 ÷ 0.82). 관절 13개와 연결 방식은 셋이 같다.</p>':
      '<p>번호는 X1에만 붙였다. 1 머리, 2~7 어깨·팔꿈치·손목(오른쪽 주황, 왼쪽 하늘색), 8~13 엉덩이·무릎·발목. 앞모습이라 화면 왼쪽이 몸의 "오른쪽"이다. <b>관절 수는 셋 모두 13, 다른 것은 뼈 길이뿐</b>이다.</p>';}
  var rows=[['몸통','torso'],['목~머리','neck'],['위팔','upper_arm'],['아래팔','forearm'],['허벅지','thigh'],['정강이','shin']];
  $('boneTab').innerHTML='<thead><tr><th>뼈</th><th>X1 → 하루</th><th>X2 → 시아</th><th>X3 → 모아</th><th>X3 ÷ X1</th></tr></thead><tbody>'+
    rows.map(function(r){return '<tr><td>'+r[0]+'</td>'+['X1','X2','X3'].map(function(k){return '<td class="n">'+RIGS[k][r[1]].toFixed(2)+' ('+Math.round(RIGS[k][r[1]]*CM)+'cm)</td>'}).join('')+'<td class="n">'+(RIGS.X3[r[1]]/RIGS.X1[r[1]]).toFixed(2)+'</td></tr>'}).join('')+
    '<tr class="hl"><td><b>키</b></td>'+['X1','X2','X3'].map(function(k){return '<td class="n"><b>'+RIGS[k].height.toFixed(3)+' ('+Math.round(RIGS[k].height*CM)+'cm)</b></td>'}).join('')+'<td class="n">'+(RIGS.X3.height/RIGS.X1.height).toFixed(2)+'</td></tr></tbody>';
  seg('[data-bl]',function(b){mode=b.getAttribute('data-bl');draw()});
  $('boneNorm').addEventListener('click',function(){norm=!norm;this.setAttribute('aria-pressed',norm?'true':'false');draw()});
  window.addEventListener('resize',draw);draw()}

/* ── 3 정방향 운동학 ── */
function fkw(){var svg=$('fkSvg'),rk='X1',A=90,B=30,c=$('cFk'),px=P(c.getContext('2d'));
  var S=420,O=[210,160],NS='http://www.w3.org/2000/svg';
  function el(t,a,txt){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;svg.appendChild(e);return e}
  function sp(p){return [O[0]+p[0]*S,O[1]-p[1]*S]}
  function arc(cx,cy,r,a0,a1,col){var p0=[cx+r*Math.sin(rad(a0)),cy+r*Math.cos(rad(a0))],p1=[cx+r*Math.sin(rad(a1)),cy+r*Math.cos(rad(a1))];
    var large=Math.abs(a1-a0)>180?1:0,sweep=a1>a0?0:1;el('path',{d:'M'+p0[0]+' '+p0[1]+' A'+r+' '+r+' 0 '+large+' '+sweep+' '+p1[0]+' '+p1[1],fill:'none',stroke:col,'stroke-width':2})}
  function draw(){while(svg.firstChild)svg.removeChild(svg.firstChild);var r=RIGS[rk],r1=RIGS.X1;
    for(var g=-0.45;g<=0.451;g+=0.05){var gx=O[0]+g*S;el('line',{x1:gx,y1:0,x2:gx,y2:320,stroke:Math.abs(g)<1e-6?'#9aa1b8':'#eceef5','stroke-width':1});}
    for(var g2=-0.35;g2<=0.351;g2+=0.05){var gy=O[1]-g2*S;el('line',{x1:0,y1:gy,x2:420,y2:gy,stroke:Math.abs(g2)<1e-6?'#9aa1b8':'#eceef5','stroke-width':1});}
    el('text',{x:412,y:O[1]-6,'text-anchor':'end','font-size':11,fill:'#8a8fa3'},'x');el('text',{x:O[0]+6,y:12,'font-size':11,fill:'#8a8fa3'},'y');
    el('text',{x:O[0]-0.2*S,y:O[1]+14,'font-size':10.5,fill:'#8a8fa3','text-anchor':'middle'},'−0.2');el('text',{x:O[0]-4,y:O[1]-0.2*S+4,'font-size':10.5,fill:'#8a8fa3','text-anchor':'end'},'0.2');
    // 아래 방향 기준선
    el('line',{x1:O[0],y1:O[1],x2:O[0],y2:O[1]+58,stroke:'#b7791f','stroke-width':1.5,'stroke-dasharray':'4 3'});el('text',{x:O[0]+4,y:O[1]+70,'font-size':11,fill:'#b7791f'},'0° (아래)');
    var E=dv(A),Ep=[E[0]*r.upper_arm,E[1]*r.upper_arm],W2=dv(A+B),Wp=[Ep[0]+W2[0]*r.forearm,Ep[1]+W2[1]*r.forearm],s2y=O[1]-Wp[1]*S;
    if(rk!=='X1'){var e1=dv(A),e1p=[e1[0]*r1.upper_arm,e1[1]*r1.upper_arm],w1=[e1p[0]+W2[0]*r1.forearm,e1p[1]+W2[1]*r1.forearm],a=sp([0,0]),b=sp(e1p),cc=sp(w1);
      el('polyline',{points:a+' '+b+' '+cc,fill:'none',stroke:'#c9cede','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'});el('text',{x:cc[0],y:cc[1]+(cc[1]>s2y?18:-10),'font-size':11,fill:'#8a8fa3','text-anchor':'middle'},'X1의 손목');}
    var s0=sp([0,0]),s1=sp(Ep),s2=sp(Wp);
    arc(s0[0],s0[1],34,0,A,'#b7791f');
    var ext=sp([Ep[0]+E[0]*0.09,Ep[1]+E[1]*0.09]);el('line',{x1:s1[0],y1:s1[1],x2:ext[0],y2:ext[1],stroke:'#1d64c8','stroke-width':1.5,'stroke-dasharray':'4 3'});
    arc(s1[0],s1[1],26,A,A+B,'#1d64c8');
    el('line',{x1:s0[0],y1:s0[1],x2:s1[0],y2:s1[1],stroke:'#ff6a3d','stroke-width':7,'stroke-linecap':'round'});
    el('line',{x1:s1[0],y1:s1[1],x2:s2[0],y2:s2[1],stroke:'#ff9a76','stroke-width':6,'stroke-linecap':'round'});
    function tag(p,txt,dx,dy,anchor){el('circle',{cx:p[0],cy:p[1],r:5,fill:'#fff',stroke:'#1d2030','stroke-width':2});
      var w=txt.length*7.4,x0=p[0]+dx;if(anchor==='start'&&x0+w>414){anchor='end';dx=-Math.abs(dx)-6;dy=dy<0?dy-8:dy+8}
      else if(anchor==='end'&&x0-w<6){anchor='start';dx=Math.abs(dx)+6;dy=dy<0?dy-8:dy+8}
      else if(anchor==='middle'){if(x0+w/2>414){anchor='end';dx=-8}else if(x0-w/2<6){anchor='start';dx=8}}
      el('text',{x:p[0]+dx,y:p[1]+dy,'font-size':12.5,'font-weight':700,fill:'#1d2030','text-anchor':anchor,'paint-order':'stroke',stroke:'#fbfcff','stroke-width':4},txt)}
    el('circle',{cx:s0[0],cy:s0[1],r:6,fill:'#1d2030'});
    el('text',{x:s0[0]-10,y:s0[1]+20,'font-size':12.5,'font-weight':700,fill:'#1d2030','text-anchor':'end','paint-order':'stroke',stroke:'#fbfcff','stroke-width':4},'어깨 (0, 0)');
    var nx=-(s1[1]-s0[1]),ny=(s1[0]-s0[0]),nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;var fd=[s2[0]-s1[0],s2[1]-s1[1]];if(nx*fd[0]+ny*fd[1]>0){nx=-nx;ny=-ny}
    tag(s1,'팔꿈치 ('+fx(Ep[0])+', '+fx(Ep[1])+')',nx*16,ny*16+4,nx<-0.3?'end':nx>0.3?'start':'middle');
    var fl=Math.hypot(fd[0],fd[1])||1,ux=fd[0]/fl,uy=fd[1]/fl;
    tag(s2,'손목 ('+fx(Wp[0])+', '+fx(Wp[1])+')',ux*14,uy*14+(uy>0.3?12:uy<-0.3?-4:4),ux<-0.3?'end':ux>0.3?'start':'middle');
    el('text',{x:s0[0]+38*Math.sin(rad(A/2))+4,y:s0[1]+38*Math.cos(rad(A/2))+4,'font-size':12,'font-weight':700,fill:'#b7791f'},'θ₁');
    el('text',{x:s1[0]+30*Math.sin(rad(A+B/2))+2,y:s1[1]+30*Math.cos(rad(A+B/2))+4,'font-size':12,'font-weight':700,fill:'#1d64c8'},'θ₂');
    var p2=A+B;
    $('fkRead').innerHTML='몸: <b>'+rk+'</b> (위팔 L₁ = '+r.upper_arm.toFixed(2)+', 아래팔 L₂ = '+r.forearm.toFixed(2)+')<br>'+
      '① ψ₁ = θ₁ = '+A+'°<br>   팔꿈치 = '+r.upper_arm.toFixed(2)+' × ('+fx(Math.sin(rad(A)))+', '+fx(-Math.cos(rad(A)))+') = <b>('+fx(Ep[0])+', '+fx(Ep[1])+')</b><br>'+
      '② ψ₂ = '+A+'° + '+(B<0?'('+B+'°)':B+'°')+' = '+p2+'°<br>   손목 = 팔꿈치 + '+r.forearm.toFixed(2)+' × ('+fx(Math.sin(rad(p2)))+', '+fx(-Math.cos(rad(p2)))+') = <b>('+fx(Wp[0])+', '+fx(Wp[1])+')</b>';
    var reach=Math.hypot(Wp[0],Wp[1]);
    if(rk==='X1') $('insFk').innerHTML='<p>슬라이더를 움직여도 표에 적을 숫자는 <b>두 개(θ₁, θ₂)</b>뿐이다. 팔꿈치와 손목의 좌표는 매번 계산해서 얻는다. 90°·30°에서 손목이 (0.290, 0.075)이면 위의 손계산과 같다.</p>';
    else {var e1=dv(A),w1=[e1[0]*r1.upper_arm+W2[0]*r1.forearm,e1[1]*r1.upper_arm+W2[1]*r1.forearm],gap=Math.hypot(Wp[0]-w1[0],Wp[1]-w1[1]);
      $('insFk').innerHTML='<p>각도는 그대로인데 손목이 X1(회색 팔)보다 <b>'+fx(gap)+' ('+Math.round(gap*CM)+'cm)</b> '+(r.upper_arm<r1.upper_arm?'안쪽':'바깥쪽')+'에 온다. 팔의 <b>모양(굽은 정도와 방향)</b>은 같고, 닿는 거리만 몸에 맞게 바뀌었다. 각도는 "동작", 뼈 길이는 "몸"이다.</p>';}
    // 픽셀 미리 보기 (왼팔 = 화면 오른쪽 팔에 적용)
    var x=clear(c);ground(px,0,120,90,0,1,false);var f=clipFrame('idle',0);f.shL=A;f.elL=B;drawFig(px,rk,f,'front',{ox:56,gy:90,S:78});}
  function sync(){A=+$('fkA').value;B=+$('fkB').value;$('fkAv').textContent=A+'°';$('fkBv').textContent=B+'°';draw()}
  $('fkA').addEventListener('input',sync);$('fkB').addEventListener('input',sync);
  seg('[data-fr]',function(b){rk=b.getAttribute('data-fr');draw()});sync()}

/* ── 4 사이 채우기 ── */
function tween(){var c=$('cTween'),o=$('oTween'),g=$('gTween'),px=P(c.getContext('2d')),mode='pos',playing=false,T=0,N=12,A=30,B=150,rig=RIGS.X1,L=rig.upper_arm+rig.forearm;
  function smooth(t){return t*t*(3-2*t)}
  function armAt(i){var t=i/N;if(mode==='hold')return {ang:i<N?A:B,len:1};
    if(mode==='lin'||mode==='ease'){var s=mode==='lin'?t:smooth(t);return {ang:A+(B-A)*s,len:1}}
    var pa=dv(A),pb=dv(B),h=[(pa[0]+(pb[0]-pa[0])*t)*L,(pa[1]+(pb[1]-pa[1])*t)*L];var ang=Math.atan2(h[0],-h[1])*180/Math.PI;return {ang:ang,len:Math.hypot(h[0],h[1])/L,hand:h,t:t}}
  var base=clipFrame('idle',0);
  var GH=['#dbeef0','#d2e9ec','#c9e4e8','#c0dfe4','#b7dae0','#aed5dc','#a5d0d8','#9ccbd4','#93c6d0','#8ac1cc','#81bcc8','#78b7c4','#6fb2c0'];
  function draw(){var x=clear(c);ground(px,0,320,140,0,1,false);var cur=Math.min(N,Math.floor(T));
    if(mode==='pos'){ // 몸은 한 번, 팔은 프레임마다 직접 그린다
      var f=Object.assign({},base);f.shL=0;f.elL=0;var d=drawFig(px,'X1',f,'front',{ox:150,gy:140,S:118,hide:'왼어깨'});
      var Sx=d.J['왼어깨'];
      for(var i=0;i<=N;i++){var t=i/N,ea=dv(A),eb=dv(B),k=118,E=[Sx[0]+(ea[0]+(eb[0]-ea[0])*t)*rig.upper_arm*k,Sx[1]-(ea[1]+(eb[1]-ea[1])*t)*rig.upper_arm*k],W=[Sx[0]+(ea[0]+(eb[0]-ea[0])*t)*L*k,Sx[1]-(ea[1]+(eb[1]-ea[1])*t)*L*k];
        var col=i===cur?INK:GH[i];px.line(Sx[0],Sx[1],E[0],E[1],2,col);px.line(E[0],E[1],W[0],W[1],2,col);if(i===cur){px.rect(E[0]-1.5,E[1]-1.5,3,3,COOL);px.rect(W[0]-1.5,W[1]-1.5,3,3,COOL)}}
    } else {
      for(var j=0;j<=N;j++){if(j!==cur){var a=armAt(j),f2=Object.assign({},base);f2.shL=a.ang;f2.elL=0;drawFig(px,'X1',f2,'front',{ox:150,gy:140,S:118,ghost:GH[j]})}}
      var a2=armAt(cur),f3=Object.assign({},base);f3.shL=a2.ang;f3.elL=0;drawFig(px,'X1',f3,'front',{ox:150,gy:140,S:118});
    }
    var O=ov(o,c);label(O,'키 포즈 A (0프레임)',262,128,'#5d6278',11,'center',true);label(O,'키 포즈 B (12프레임)',262,16,'#5d6278',11,'center',true);label(O,'지금 '+cur+'프레임',40,14,'#0f766e',12,'center',true);
    graph(cur)}
  function graph(cur){var r=g.getBoundingClientRect(),d=window.devicePixelRatio||1;g.width=Math.round(r.width*d);g.height=Math.round(r.height*d);var x=g.getContext('2d');x.setTransform(d,0,0,d,0,0);
    var W=r.width,H=r.height,l=48,rr=48,tp=16,bt=26,pw=W-l-rr,ph=H-tp-bt;x.clearRect(0,0,W,H);x.font='11px '+FF;
    function X(i){return l+pw*i/N}function YA(v){return tp+ph*(1-(v-0)/180)}function YL(v){return tp+ph*(1-v/1.1)}
    x.strokeStyle='#30334a';x.lineWidth=1;for(var i=0;i<=N;i++){x.beginPath();x.moveTo(X(i),tp);x.lineTo(X(i),tp+ph);x.stroke()}
    x.fillStyle='#8a8fa3';x.textAlign='center';for(i=0;i<=N;i+=2)x.fillText(i,X(i),H-10);x.fillText('프레임',W/2,H-0);
    x.textAlign='right';[0,90,180].forEach(function(v){x.fillText(v+'°',l-6,YA(v)+4)});x.textAlign='left';[0,0.5,1].forEach(function(v){x.fillText(Math.round(v*100)+'%',W-rr+6,YL(v)+4)});
    var pts=[];for(i=0;i<=N;i++)pts.push(armAt(i));
    x.strokeStyle='#b7791f';x.lineWidth=2.2;x.beginPath();pts.forEach(function(p,i){var yy=YA(p.ang);if(mode==='hold'&&i===N){x.lineTo(X(i),YA(pts[i-1].ang))}i?x.lineTo(X(i),yy):x.moveTo(X(i),yy)});x.stroke();
    x.strokeStyle='#c0367a';x.setLineDash([5,4]);x.beginPath();pts.forEach(function(p,i){var yy=YL(p.len);i?x.lineTo(X(i),yy):x.moveTo(X(i),yy)});x.stroke();x.setLineDash([]);
    x.fillStyle='#0f766e';x.beginPath();x.arc(X(cur),YA(pts[cur].ang),4,0,7);x.fill();
    x.font='700 11.5px '+FF;x.fillStyle='#b7791f';x.textAlign='left';x.fillText('━ 팔 각도',l+4,tp+2);x.fillStyle='#c0367a';x.fillText('┅ 팔 길이(손끝까지)',l+78,tp+2);
    var mid=pts[N/2].len,first=Math.abs(pts[1].ang-pts[0].ang),mx=0;for(i=1;i<=N;i++)mx=Math.max(mx,Math.abs(pts[i].ang-pts[i-1].ang));
    kpis($('kTween'),[[Math.round(mid*100)+'%','한가운데(6프레임) 팔 길이',mid<0.99?'r':'t'],[first.toFixed(1)+'°','첫 프레임의 움직임',first<0.1?'r':first<5?'t':'a'],[mx.toFixed(1)+'°','가장 크게 움직인 프레임',mx>60?'r':'']]);
    var msg={hold:'<p class="r">12프레임 동안 그대로 있다가 마지막 프레임에 <b>120°를 한 번에</b> 바꾼다. 영상에서는 툭 끊겨 보인다(저더).</p>',
      pos:'<p class="r">손끝 위치를 곧게 섞으니 한가운데에서 손끝이 어깨 쪽으로 들어와 <b>팔 길이가 50%</b>가 된다. 팔이 접혀 보인다. 연구실 로봇의 방법은 관절에서 통하지 않는다.</p>',
      lin:'<p>팔 길이는 100%로 지켜진다. 다만 첫 프레임부터 매 프레임 <b>10°씩 똑같이</b> 움직여, 출발과 도착이 딱딱하다.</p>',
      ease:'<p class="g">팔 길이 100%, 첫 프레임 2.4°로 천천히 출발해 한가운데에서 가장 빠르고(15°) 다시 천천히 멈춘다. <b>각도를, 부드럽게</b> 섞는 것이 기본값이다.</p>'};
    $('insTween').innerHTML=msg[mode]}
  seg('[data-tw]',function(b){mode=b.getAttribute('data-tw');draw()});
  var btn=$('twPlay');btn.addEventListener('click',function(){playing=!playing;if(playing&&T>=N)T=0;btn.textContent=playing?'❚❚ 정지':'▶ 재생'});
  addTick(c,function(dt){if(!playing)return;T+=dt*8;if(T>N+0.99){T=N;playing=false;btn.textContent='▶ 재생'}draw()});
  T=6;window.addEventListener('resize',draw);draw()}

/* ── 5 라이브러리 재생기 ── */
function library(){var c=$('cLib'),o=$('oLib'),px=P(c.getContext('2d')),clip='walk',body='X1',playing=!reduce,T=0,speed=1,move=true,trail=false,trails={};
  var names=Object.keys(CL);$('libClips').innerHTML=names.map(function(n){return '<button class="bt" data-lc="'+n+'" aria-pressed="'+(n===clip)+'">'+CL[n].ko+'</button>'}).join('');
  var prevRow=null;
  function n(){return CL[clip].frame_count}
  function fi(){var N=n();return CL[clip].loop?Math.floor(T)%N:Math.min(N-1,Math.floor(T))}
  function bodies(){return body==='all'?['X1','X2','X3']:[body]}
  function draw(){var x=clear(c),C=CL[clip],N=n(),i=fi(),cyc=CL[clip].loop?Math.floor(T/N):0,bs=bodies(),lane=320/bs.length,S=bs.length>1?96:108,f=clipFrame(clip,i),O=ov(o,c);
    bs.forEach(function(k,j){var cx=lane*(j+0.5),wx=0,cam=0;var mv=move&&C.stride[k]>0;
      if(mv){wx=C.root_x[k][i]+cyc*C.stride[k];cam=wx;}
      var x0=lane*j,x1=lane*(j+1);ground(px,x0+3,x1-3,150,cam,S,mv);
      var d=drawFig(px,k,f,C.view,{ox:cx,gy:150,S:S,x:wx,cam:cam});
      if(trail){var tr=trails[k]=trails[k]||[];tr.push(['오른손목','왼손목','오른발목','왼발목'].map(function(nm){return [d.world.J[nm][0],d.world.J[nm][1]]}));if(tr.length>N)tr.shift();
        tr.forEach(function(q,qi){q.forEach(function(p,pi){var sx=cx+(p[0]-cam)*S,sy=150-p[1]*S;px.rect(sx,sy,1,1,pi%2?'#7cc9ec':'#ffae92')})})}
      if(bs.length>1)label(O,k+' → '+RIGS[k].becomes,cx,10,'#5d6278',11,'center',true)});
    label(O,C.ko+' · '+i+' / '+(N-1)+'프레임',8,10,'#0f766e',12,'left',true);
    $('libScrub').max=N-1;$('libScrub').value=i;$('libF').textContent=i;
    var row=C.frames[i];$('libRow').innerHTML='<thead><tr>'+LIB.channels_ko.map(function(h){return '<th>'+h.replace(' ','<br>')+'</th>'}).join('')+'</tr></thead><tbody><tr>'+
      row.map(function(v,j){var ch=prevRow&&Math.abs(prevRow[j]-v)>0.05;return '<td'+(ch?' class="chg"':'')+'>'+(j===11?v.toFixed(2):(Math.round(v*10)/10).toFixed(1))+'</td>'}).join('')+'</tr></tbody>';prevRow=row;
    document.querySelectorAll('#libFilm button').forEach(function(b){var kf=+b.getAttribute('data-kf'),keys=C.key_frames,cur=keys.filter(function(k){return k<=i}).pop();b.setAttribute('aria-current',kf===cur?'true':'false')})}
  function film(){var C=CL[clip];$('libFilm').innerHTML=C.key_frames.map(function(k){return '<button type="button" data-kf="'+k+'" aria-label="'+k+'프레임 키 포즈로 가기"><canvas width="56" height="56"></canvas>'+k+'프레임</button>'}).join('');
    document.querySelectorAll('#libFilm button').forEach(function(b){var k=+b.getAttribute('data-kf'),cv=b.querySelector('canvas'),xx=clear(cv,'#f8f9fd'),pp=P(xx);
      drawFig(pp,body==='all'?'X1':body,clipFrame(clip,Math.min(k,C.frame_count-1)),C.view,{ox:28,gy:54,S:46,cam:0,joints:false,x:0});
      b.addEventListener('click',function(){T=Math.min(k,C.frame_count-1)+(CL[clip].loop?0:0);playing=false;$('libPlay').textContent='▶ 재생';draw()})})}
  function info(){var C=CL[clip],N=n(),bs=bodies();
    var sp=bs.map(function(k){return Math.round(C.stride[k]*CM/(N/FPS))}).join(' / ');
    kpis($('kLib'),[[N,'프레임 수'],[(N/FPS).toFixed(2)+'초','길이 (24fps)'],[C.key_frames.length+'장','키 포즈 (나머지는 계산)','t'],[C.loop?'반복':'한 번','반복 고리',C.loop?'b':''],[C.stride.X1>0?sp:'0','1초 이동 cm ('+bs.join('/')+')',C.stride.X1>0?'a':'']]);
    var tip={idle:'숨 쉬듯 어깨와 고개가 아주 조금 움직인다. 가만히 서 있는 캐릭터도 완전히 멈추면 그림처럼 보이기 때문이다.',
      walk:'키 포즈는 네 장: 오른발 내딛기 → 지나가기 → 왼발 내딛기 → 지나가기. 팔은 다리와 반대로 흔든다. "이동"을 켜면 땅에 닿은 발이 바닥 눈금 위에 멈춰 있다.',
      run:'걷기보다 몸을 더 숙이고(−12°), 팔꿈치를 90° 가까이 접는다. 두 발이 모두 땅에서 떨어지는 순간이 있다.',
      jump:'웅크리기(8프레임) → 박차기(12) → 가장 높이(18, 띄우기 0.35) → 착지(24) → 서기(32). 한 번만 하는 동작이라 "부드럽게" 섞었다.',
      wave:'앞모습. 오른팔을 들고 팔꿈치만 −40°에서 +35°로 오간다. 고개도 살짝 따라 기운다.',
      bow:'옆모습. 허리를 50° 숙이고 12프레임 동안 멈췄다가 일어선다. 멈춤도 키 포즈 두 장(12, 24프레임)으로 만든다.',
      dance:'앞모습 4박자: 만세 → 한 팔 찌르기 → 팔 모으기 → 반대 팔 찌르기. "셋 다"로 보면 키가 다른 셋이 같은 숫자로 춘다.'};
    var mv=CL[clip].stride.X1>0;
    $('insLib').innerHTML='<p>'+tip[clip]+'</p>'+(mv&&body!=='X1'?'<p>'+bodies().map(function(k){return k+' '+Math.round(CL[clip].stride[k]*CM/(n()/FPS))+'cm/초'}).join(', ')+' — 각도는 같아도 다리 길이가 달라 1초에 가는 거리가 다르다. 골반 이동만 몸마다 따로 저장한 이유다.</p>':'')}
  document.querySelectorAll('[data-lc]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('[data-lc]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});clip=b.getAttribute('data-lc');T=0;trails={};prevRow=null;film();info();draw()})});
  seg('[data-lb]',function(b){body=b.getAttribute('data-lb');trails={};film();info();draw()});
  seg('[data-ls]',function(b){speed=+b.getAttribute('data-ls')});
  $('libPlay').textContent=playing?'❚❚ 정지':'▶ 재생';
  $('libPlay').addEventListener('click',function(){playing=!playing;this.textContent=playing?'❚❚ 정지':'▶ 재생'});
  $('libScrub').addEventListener('input',function(){playing=false;$('libPlay').textContent='▶ 재생';var N=n();T=(CL[clip].loop?Math.floor(T/N)*N:0)+(+this.value);draw()});
  $('libMove').addEventListener('click',function(){move=!move;this.setAttribute('aria-pressed',move?'true':'false');trails={};draw()});
  $('libTrail').addEventListener('click',function(){trail=!trail;this.setAttribute('aria-pressed',trail?'true':'false');trails={};draw()});
  var hold=0;
  addTick(c,function(dt){if(!playing)return;var N=n();T+=dt*FPS*speed;if(!CL[clip].loop&&T>=N){hold+=dt;T=N-0.001;if(hold>0.8){hold=0;T=0}}draw()});
  film();info();window.addEventListener('resize',draw);draw()}

/* ── 6 대결 ── */
function footSlide(rig,frames,xs,view){var tot=0;for(var i=1;i<frames.length;i++){var a=fk(rig,F(frames[i-1]),view,xs[i-1]).J,b=fk(rig,F(frames[i]),view,xs[i]).J,
  ar=fk(rig,F(frames[i-1]),view,0).J,br=fk(rig,F(frames[i]),view,0).J,cand=['오른발목','왼발목'].filter(function(n){return br[n][0]<ar[n][0]});
  if(!cand.length)continue;var st=cand.sort(function(p,q){return ar[p][1]-ar[q][1]})[0];tot+=Math.abs(b[st][0]-a[st][0])}return tot*CM}
function duel(){var pick=null,opened=false,c=$('cDuel'),o=$('oDuel'),px=P(c.getContext('2d')),T=0,W=CL.walk,N=W.frame_count;
  var r1=RIGS.X1,r3=RIGS.X3,ratio=(r3.thigh+r3.shin)/(r1.thigh+r1.shin),xs1=W.root_x.X1,xsS=xs1.map(function(v){return v*ratio});
  var bonesK=['torso','upper_arm','forearm','thigh','shin'],berr=Math.max.apply(null,bonesK.map(function(b){return Math.abs(r1[b]-r3[b])/r3[b]}));
  var sl2=footSlide(r3,W.frames,xs1,'side'),sl3=footSlide(r3,W.frames,xsS,'side');
  var lanes=[{t:'(가) 위치 저장',body:'X1',look:'X3',xs:xs1,stride:W.stride.X1},{t:'(나) 각도 저장',body:'X3',look:'X3',xs:xs1,stride:W.stride.X1},{t:'(다) 각도 + 골반 이동 맞춤',body:'X3',look:'X3',xs:xsS,stride:W.stride.X1*ratio}];
  var prints=[[],[],[]];
  document.querySelectorAll('[data-pick]').forEach(function(b){b.addEventListener('click',function(){pick=b.getAttribute('data-pick');document.querySelectorAll('[data-pick]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});$('duelOpen').disabled=false})});
  $('duelOpen').addEventListener('click',function(){opened=true;$('duelBody').hidden=false;table();verdict();draw()});
  function draw(){if(!opened)return;clear(c);var i=Math.floor(T)%N,cyc=Math.floor(T/N),O=ov(o,c),f=F(W.frames[i]);
    lanes.forEach(function(L,j){var cx=60+120*j,wx=L.xs[i]+cyc*L.stride,S=88;ground(px,120*j+4,120*(j+1)-4,118,wx,S,true);
      var d=drawFig(px,L.body,f,'side',{ox:cx,gy:118,S:S,x:wx,cam:wx,look:L.look});
      var a=fk(RIGS[L.body],f,'side',0).J,b=fk(RIGS[L.body],F(W.frames[(i+1)%N]),'side',0).J,cand=['오른발목','왼발목'].filter(function(n){return b[n][0]<a[n][0]});
      if(cand.length){var st=cand.sort(function(p,q){return a[p][1]-a[q][1]})[0];prints[j].push(d.world.J[st][0]);if(prints[j].length>N)prints[j].shift()}
      prints[j].forEach(function(xw){var sx=cx+(xw-wx)*S;if(sx>120*j+4&&sx<120*(j+1)-4)px.rect(sx-1,120,2,2,j===1?'#e0452b':'#0f9488')});
      label(O,L.t,cx,10,j===1?'#c2410c':'#1d2030',11,'center',true)});}
  function table(){$('duelTab').innerHTML='<thead><tr><th>방법</th><th>뼈 길이 어긋남 (최대)</th><th>한 바퀴(1초) 발 미끄러짐</th><th>1초 이동</th><th>판정</th></tr></thead><tbody>'+
    '<tr><td>(가) 위치 저장 — X1의 좌표를 그대로</td><td class="n">'+(berr*100).toFixed(1)+'%</td><td class="n">0.2cm (X1의 몸 그대로)</td><td class="n">'+Math.round(W.stride.X1*CM)+'cm</td><td>X3가 아니라 X1이 움직인다</td></tr>'+
    '<tr><td>(나) 각도 저장 — 골반 이동은 X1의 것</td><td class="n">0.0%</td><td class="n" style="color:#c2410c"><b>'+sl2.toFixed(1)+'cm</b></td><td class="n">'+Math.round(W.stride.X1*CM)+'cm</td><td>몸은 맞지만 발이 미끄러진다</td></tr>'+
    '<tr class="hl"><td>(다) 각도 저장 + 골반 이동 × '+ratio.toFixed(3)+'</td><td class="n">0.0%</td><td class="n"><b>'+sl3.toFixed(1)+'cm</b></td><td class="n">'+Math.round(W.stride.X1*ratio*CM)+'cm</td><td>몸도 발도 맞는다</td></tr></tbody>'}
  function verdict(){var m={bot:'연구실 로봇을 골랐다면: 좌표는 X1의 몸에만 맞는 답이었다. (가)는 뼈 길이가 최대 '+(berr*100).toFixed(1)+'% 어긋나 X3로 "변신"하지 못한다.',
      fly:'초파리 연구원을 골랐다면: 맞았다. 다만 각도만 옮긴 (나)는 발이 '+sl2.toFixed(1)+'cm 미끄러졌다. 골반 이동까지 몸에 맞춘 (다)가 완전한 답이다.',
      tie:'"둘 다 문제 있음"을 골랐다면: 날카롭다. (가)는 몸이, (나)는 발이 틀렸다. 그래도 고칠 수 있는 쪽은 각도 저장이다. 골반 이동만 맞추면 (다)가 된다.'};
    $('duelVerdict').innerHTML='<div class="say doc"><img src="assets/chars/doc_judge.webp" alt="박사"><div class="bub"><span class="who">박사의 판정</span><b>각도 저장 승.</b> '+m[pick]+' 숫자의 뜻을 업무 말로 바꾸면 이렇습니다. "동작은 각도로 한 번만 만들고, 캐릭터마다 골반 이동만 다시 계산하면 된다."</div></div>'}
  addTick(c,function(dt){if(!opened||reduce)return;T+=dt*FPS*0.75;draw()});window.addEventListener('resize',draw)}

/* ── 아웃트로: 셋이 함께 인사 ── */
function outro(){var c=$('cOutro'),px=P(c.getContext('2d')),T=0,xs=[50,120,190];
  function draw(){clear(c);ground(px,0,240,130,0,1,false);var N=CL.bow.frame_count,i=Math.min(N-1,Math.floor(T)%(N+12));
    ['X1','X2','X3'].forEach(function(k,j){drawFig(px,k,clipFrame('bow',i),'side',{ox:xs[j],gy:130,S:90})})}
  if(reduce){T=18;draw();return}addTick(c,function(dt){T+=dt*FPS;draw()});draw()}

function init(){avatars();hero();bone();fkw();tween();library();duel();outro();requestAnimationFrame(loop)}
return {init:init,LIB:LIB,fk:fk,footSlide:footSlide};
})();

/* ══ 시리즈 목록 ══ */
var SERIES=[{f:'6-1_motion_library.html',n:'6-1',t:'동작 창고',ready:1},{f:'6-2_pixel_characters.html',n:'6-2',t:'변신 준비',ready:1},{f:'6-3_inbetween.html',n:'6-3',t:'사이를 채워라',ready:1},{n:'6-4',t:'얼굴을 지켜라'},{n:'6-5',t:'셋이 함께'},{n:'6-6',t:'최종 검수'}];
(function(){var el=document.getElementById('series');if(!el)return;var cur=el.getAttribute('data-cur');
  el.innerHTML='<span class="lab">애니메이션 생성 · 2차 지령</span><a href="index.html">미션 목록</a>'+SERIES.map(function(s){
    if(s.n===cur)return '<a class="cur" href="#top" aria-current="page">'+s.n+' '+s.t+'</a>';
    if(s.ready)return '<a href="'+s.f+'">'+s.n+' '+s.t+'</a>';return '<span class="off" title="준비 중">'+s.n+' '+s.t+'</span>'}).join('')})();

/* ══ 공통 A: 코드 패널 ══ */
var CODE={};
(function(){
function src(id){var el=document.getElementById('src-'+id);return el?el.textContent.replace(/^\n/,''):''}
CODE.code1={name:'6-1_code1_motion_library',title:'6-1 동작 라이브러리 · 코드 1: 뼈대와 동작 일곱 개, JSON·BVH 저장',text:src('code1')};
CODE.code2={name:'6-1_code2_checks',title:'6-1 동작 라이브러리 · 코드 2: 사이 채우기, 반복 고리, 위치 저장 대 각도 저장',text:src('code2')};
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
var KW=/\b(import|from|as|def|return|for|in|if|else|elif|lambda|with|while|True|False|None|and|or|not|try|except|pass)\b/g;
function hl(code){return code.split('\n').map(function(line){var out='',i=0,q=null,start=0;
  for(;i<line.length;i++){var ch=line[i];
    if(q){if(ch==='\\'){i++;continue}if(ch===q){out+='<span class="cm-s">'+esc(line.slice(start,i+1))+'</span>';q=null;start=i+1}continue}
    if(ch==='"'||ch==="'"){out+=esc(line.slice(start,i)).replace(KW,'<span class="cm-k">$1</span>');q=ch;start=i;continue}
    if(ch==='#'){out+=esc(line.slice(start,i)).replace(KW,'<span class="cm-k">$1</span>')+'<span class="cm-c">'+esc(line.slice(i))+'</span>';start=line.length;break}}
  if(start<line.length)out+=q?'<span class="cm-s">'+esc(line.slice(start))+'</span>':esc(line.slice(start)).replace(KW,'<span class="cm-k">$1</span>');
  return out}).join('\n')}
function toast(msg){var t=document.getElementById('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},1800)}
function copy(text,msg){function fb(){var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast(msg||'복사했습니다')}catch(e){toast('복사하지 못했습니다. 직접 선택해 복사해 주세요')}document.body.removeChild(ta)}
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(function(){toast(msg||'복사했습니다')},fb);else fb()}
function download(name,text,mime){try{var b=new Blob([text],{type:mime}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);toast(name+' 내려받기')}catch(e){toast('이 환경에서는 내려받기가 막혀 있습니다. "복사"를 써 주세요')}}
function notebook(c){var cells=[{cell_type:'markdown',metadata:{},source:['# '+c.title+'\n','\n','애니메이션 생성 시리즈 6-1 · 글 안상선. CC BY-NC 4.0 (비상업적 이용, 출처 표기 필수). 위에서부터 차례로 실행한다(Shift + Enter).']}];
  var chunks=[],cur=[];c.text.split('\n').forEach(function(l){if(/^# ─{6,}/.test(l)&&cur.length){chunks.push(cur);cur=[]}cur.push(l)});if(cur.length)chunks.push(cur);
  chunks.forEach(function(ch){while(ch.length&&ch[ch.length-1].trim()==='')ch.pop();cells.push({cell_type:'code',execution_count:null,metadata:{},outputs:[],source:ch.map(function(l,i){return l+(i<ch.length-1?'\n':'')})})});
  return JSON.stringify({cells:cells,metadata:{kernelspec:{display_name:'Python 3',language:'python',name:'python3'},language_info:{name:'python'},colab:{provenance:[]}},nbformat:4,nbformat_minor:5},null,1)}
document.querySelectorAll('.codepanel').forEach(function(p){var c=CODE[p.getAttribute('data-code')];p.querySelector('pre code').innerHTML=hl(c.text);
  p.querySelectorAll('[data-act]').forEach(function(b){b.addEventListener('click',function(){var a=b.getAttribute('data-act');
    if(a==='copy')copy(c.text,'코드를 복사했습니다');else if(a==='py')download(c.name+'.py',c.text,'text/x-python');else download(c.name+'.ipynb',notebook(c),'application/x-ipynb+json')})})});
document.getElementById('run1').textContent=RUN1;document.getElementById('run2').textContent=RUN2;
CODE.copy=copy;
})();

/* ══ 공통 B: 프롬프트 ══ */
(function(){var cur='code1';
var PR=[
 {t:'내 캐릭터의 동작 목록 만들기',use:'게임·광고·교육 콘텐츠에 필요한 동작을 정리할 때',tip:'캐릭터가 등장하는 장면을 구체적으로 적을수록 빠진 동작을 잘 찾아 준다.',
  p:'너는 게임·애니메이션 제작 감독이다. 아래 파이썬 코드는 입문 자료 "6-1 동작 라이브러리"의 실습 코드로, 막대 인형 세 몸(X1·X2·X3)의 뼈대와 동작 일곱 개(서 있기·걷기·뛰기·제자리 점프·손 흔들기·인사·춤)를 관절 각도로 저장한다.\n\n- 내 콘텐츠: 〔예) 30초 브랜드 광고, 캐릭터 3명〕\n- 등장 장면: 〔예) 사무실에 들어와 인사하고, 제품을 들어 보이고, 함께 춤춘다〕\n\n1. 장면에 필요한 동작 목록을 표로 만들어 줘: 동작 이름, 옆모습/앞모습, 한 번/반복, 길이(프레임, 24fps), 키 포즈 수.\n2. 이 라이브러리에 이미 있는 동작과 새로 만들어야 할 동작을 나눠 줘.\n3. 새 동작마다 키 포즈를 말로 설명해 줘(예: "0프레임 차렷, 12프레임 허리 30° 숙임").\n4. 세 캐릭터의 키가 다를 때 주의할 점(보폭, 손이 닿는 높이)을 짚어 줘.'},
 {t:'새 동작의 키 포즈 숫자 만들기',use:'CLIPS에 넣을 키 포즈 각도를 AI와 함께 정할 때',tip:'받은 숫자는 반드시 코드 1로 그려 보고 고친다. AI는 각도의 부호를 자주 헷갈린다.',
  p:'아래 코드의 CLIPS 형식으로 새 동작 "〔예) 앉았다 일어서기〕"의 키 포즈를 만들어 줘.\n\n규칙:\n- 각도는 아래 방향에서 재고, 시계 반대 방향이 양수다(도 단위).\n- 팔(shR, shL)은 몸통에, 아래팔(elR, elL)은 위팔에, 다리(hipR, hipL)는 골반에, 무릎(knR, knL)은 허벅지에 대한 상대 각도다.\n- 옆모습(view=\'side\')은 캐릭터가 화면 오른쪽을 본다. 허리를 앞으로 숙이면 lean이 음수, 무릎을 굽히면 kn이 음수다.\n- 한 번 하는 동작은 interp=\'smooth\', 반복 동작은 interp=\'spline\', loop=True.\n\n1. 키 포즈 3~6장을 K(...) 형식의 파이썬 코드로 써 줘.\n2. 키 포즈마다 왜 그 각도인지 한 줄씩 설명해 줘.\n3. 내가 그려 보고 확인할 체크리스트(무릎이 반대로 꺾이지 않나, 발이 땅을 뚫지 않나)를 줘.'},
 {t:'Blender로 옮기기',use:'BVH 파일을 3D 프로그램에서 열어 보고 싶을 때',tip:'Blender 버전마다 메뉴 이름이 조금씩 다르다. 내 버전을 함께 적는다.',
  p:'너는 Blender 강사다. 아래 코드가 만든 BVH 파일(예: X1_walk.bvh)을 Blender 〔버전〕에서 열고 싶다. 이 BVH는 평면 뼈대라 Z축 회전 값만 들어 있고 1단위 = 170cm로 저장되어 있다.\n\n1. BVH를 가져오는 순서를 단계별로 알려 줘(크기 조절 값 포함).\n2. 가져온 뼈대에 간단한 막대 모양 몸을 붙여 렌더링하는 가장 쉬운 방법을 알려 줘.\n3. 걷기를 반복 재생하면서 앞으로 나아가게 하려면 무엇을 확인해야 하는지(골반 이동, 반복 구간) 알려 줘.\n4. 평면 뼈대라서 생기는 한계와, 3D로 넓히려면 코드에서 무엇을 바꿔야 하는지 짚어 줘.'},
 {t:'AI 영상 도구용 첫·끝 장면 기획',use:'Google Flow 같은 도구로 변신·동작 영상을 만들기 전에',tip:'첫 장면과 끝 장면의 포즈를 같게 두고 겉모습만 바꾸는 것이 시작하기 가장 쉽다.',
  p:'너는 AI 영상 제작 디렉터다. 아래 코드의 동작 라이브러리에서 키 포즈를 골라, 첫 장면·끝 장면 두 장으로 영상을 만드는 도구(예: Google Flow의 Frames to Video)에 넣을 계획을 세우려 한다.\n\n- 캐릭터: 막대 인형 X1(분홍 리본) → 16비트 픽셀아트 소녀 하루(분홍 머리, 양쪽 쪽머리)\n- 원하는 장면: 〔예) X1이 손을 흔들다가 같은 포즈의 하루로 변신〕\n\n1. 라이브러리에서 어떤 동작의 몇 프레임을 첫 장면·끝 장면으로 쓰면 좋을지 추천하고 이유를 써 줘.\n2. 두 장면 그림을 만들 때 지킬 점(같은 포즈, 같은 카메라, 단색 배경, 같은 크기)을 체크리스트로 써 줘.\n3. 영상 도구에 넣을 영어 프롬프트 초안을 3개 써 줘(변신 방식만 다르게).\n4. 결과 영상을 확인할 기준(포즈가 바뀌지 않았나, 몸이 뭉개지지 않았나)을 알려 줘.'}];
function render(){var c=CODE[cur];document.getElementById('prompts').innerHTML=PR.map(function(o,i){return '<article class="pcard"><h4>'+o.t+'</h4><div class="use">'+o.use+'</div><pre>'+o.p.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'\n\n[아래에 '+(cur==='code1'?'코드 1 (라이브러리 만들기)':'코드 2 (점검)')+'가 함께 붙습니다]</pre><div class="tip">팁 · '+o.tip+'</div><button class="bt" data-pi="'+i+'">프롬프트 + 코드 복사</button></article>'}).join('');
  document.querySelectorAll('#prompts [data-pi]').forEach(function(b){b.addEventListener('click',function(){var o=PR[+b.getAttribute('data-pi')];CODE.copy(o.p+'\n\n```python\n'+c.text+'\n```','프롬프트와 코드를 복사했습니다')})})}
var bs=document.querySelectorAll('#prompt [data-pcode]');bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});cur=b.getAttribute('data-pcode');render()})});
render()})();

/* ══ 공통 C: 용어 사전 ══ */
var GL={
 "동작 라이브러리":["동작 라이브러리 (Motion library)","애니메이션·게임","캐릭터와 떼어 따로 모아 둔 동작 모음. 여러 캐릭터가 함께 꺼내 쓴다.","lib"],
 "뼈대":["뼈대 (Skeleton, Rig)","애니메이션","관절과 뼈의 부모·자식 관계. 부모가 움직이면 자식이 함께 움직인다.","bone"],
 "골반":["골반 (Pelvis, Root)","애니메이션","뼈대의 뿌리. 몸 전체의 위치가 곧 골반의 위치다.","bone"],
 "정방향 운동학":["정방향 운동학 (Forward kinematics, FK)","로봇공학·애니메이션","관절 각도와 뼈 길이로 골반에서 손끝 쪽으로 차례로 관절 위치를 계산하는 방법.","fk"],
 "역운동학":["역운동학 (Inverse kinematics, IK)","로봇공학·애니메이션","손이나 발을 둘 위치를 먼저 정하고, 거기에 닿는 관절 각도를 거꾸로 구하는 방법.","duel"],
 "키 포즈":["키 포즈 (Key pose, Keyframe)","애니메이션","동작에서 중요한 순간의 자세. 사람이 직접 정하고, 사이는 채운다.","tween"],
 "사이 채우기":["사이 채우기 (Interpolation, In-betweening)","애니메이션","두 키 포즈 사이의 프레임을 계산으로 만드는 일. 보간이라고도 한다.","tween"],
 "곡선 보간":["곡선 보간 (Catmull–Rom spline)","수치해석","키 포즈를 지나면서도 속도가 끊기지 않게 잇는 곡선. 반복 동작에 쓴다.","tween"],
 "저더":["저더 (Judder)","영상","같은 장면이 반복되다 한 번에 바뀌어 툭툭 끊겨 보이는 현상.","tween"],
 "반복 고리":["반복 고리 (Loop cycle)","애니메이션","마지막 프레임 다음이 다시 첫 프레임이 되도록 만든 동작. 걷기·뛰기·춤.","lib"],
 "리타기팅":["리타기팅 (Motion retargeting)","애니메이션","한 몸의 동작을 뼈 길이가 다른 몸에 옮기는 일.","duel"],
 "발 미끄러짐":["발 미끄러짐 (Foot sliding, footskate)","애니메이션","땅에 닿아 있어야 할 발이 미끄러지듯 움직이는 오류.","duel"],
 "BVH":["BVH (Biovision Hierarchy)","파일 형식","뼈대 계층과 프레임별 관절 각도를 글자로 적는 동작 파일 형식. Blender 등에서 연다.","fk"],
 "JSON":["JSON (JavaScript Object Notation)","파일 형식","숫자와 글을 이름표와 함께 담는 표준 텍스트 형식.","lib"]};
(function(){var SEC={bone:'2 뼈대',fk:'3 각도로 저장',tween:'4 사이 채우기',lib:'5 라이브러리',duel:'6 대결'};
  var rows=Object.keys(GL).map(function(k){var g=GL[k],m=g[0].match(/^(.*?)\s*\((.*)\)\s*$/);
    return '<tr><td><b>'+(m?m[1]:g[0])+'</b></td><td>'+(m?m[2]:'')+'</td><td>'+g[2]+'</td><td><a href="#'+g[3]+'">'+SEC[g[3]]+'</a></td></tr>'});
  document.getElementById('termTable').innerHTML='<thead><tr><th>용어</th><th>영어</th><th>뜻</th><th>처음 나온 곳</th></tr></thead><tbody>'+rows.join('')+'</tbody>'})();
(function(){var b=document.getElementById('heroLive'),st=document.getElementById('heroStage');if(!b||!st)return;
  if(!st.querySelector('img.cover')){b.remove();return}
  b.addEventListener('click',function(){var on=st.classList.toggle('live');b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'표지 보기':'움직여 보기'});
  var hb=document.getElementById('heroBones');if(hb)hb.addEventListener('click',function(){if(!st.classList.contains('live')){st.classList.add('live');b.setAttribute('aria-pressed','true');b.textContent='표지 보기'}});})();
APP.init();
Gloss(GL,{scope:'section.level, header.hero',skip:['codepanel','prompts','series','str','reflist','prereq','quiz','common','formula','readout','datarow','cast','tagline','sys','dl','film','eq'],noAuto:[]});

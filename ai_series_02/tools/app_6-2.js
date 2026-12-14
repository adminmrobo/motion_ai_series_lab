/* ══ 6-2 키 포즈를 픽셀 캐릭터로 · 페이지 동작 (6-1의 계산 위에 그림 조각을 붙인다) ══ */
/* 위쪽 공용 부분(LIB, fk, 픽셀 도구, drawFig, 루프)은 빌드 때 6-1에서 그대로 가져온다 */

/* ── 캐릭터: 몸(뼈대)과 겉모습(색·머리 모양) ── */
var OL='#2a2233';
var CHAR={
 haru:{rig:'X1',ko:'하루',skin:'#ffe1d0',hair:'#f29bbf',hair2:'#2f3f86',eye:'#3b82c4',top:'#c9b6ea',sleeve:'#f6f6fa',coat:'#f6f6fa',leg:'#4d6ea8',shoe:'#b9a6dc',hairLen:2.3,hairW:1.0,buns:true,coat_on:true},
 sia:{rig:'X2',ko:'시아',skin:'#fde3d3',hair:'#1f1f2b',hair2:'#3a3a4c',eye:'#5b6070',top:'#26262f',sleeve:'#26262f',apron:'#f3f3f6',leg:'#2b2b35',shoe:'#121216',hairLen:2.6,hairW:1.05,skirt:'#26262f',skirtLen:0.62,bow:'#8c8c99'},
 moa:{rig:'X3',ko:'모아',skin:'#ffe4d2',hair:'#caa27a',hair2:'#a9825c',eye:'#c98a1e',top:'#b9834f',sleeve:'#b9834f',blouse:'#ffffff',bow:'#c4382f',apron:'#ffffff',leg:'#f4f1ea',shoe:'#7a4b2a',hairLen:2.2,hairW:1.2,skirt:'#26262f',skirtLen:0.7,band:true}};
var KEYS={X1:'haru',X2:'sia',X3:'moa'};
var HEADK=1.9;   /* 스프라이트 머리 크기: 뼈대의 머리 반지름 × 1.9 */
function shade(h,k){var r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);function c(v){return Math.max(0,Math.min(255,Math.round(v*k)))}return '#'+[c(r),c(g),c(b)].map(function(v){return ('0'+v.toString(16)).slice(-2)}).join('')}
function poly(px,pts,fill,edge){var ctx=px.c,minY=Math.round(Math.min.apply(null,pts.map(function(p){return p[1]}))),maxY=Math.round(Math.max.apply(null,pts.map(function(p){return p[1]})));
  ctx.fillStyle=fill;for(var y=minY;y<=maxY;y++){var xs=[];for(var i=0;i<pts.length;i++){var a=pts[i],b=pts[(i+1)%pts.length];if((y>=a[1]&&y<b[1])||(y>=b[1]&&y<a[1])){xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}}
    xs.sort(function(p,q){return p-q});for(var j=0;j+1<xs.length;j+=2)ctx.fillRect(Math.round(xs[j]),y,Math.max(1,Math.round(xs[j+1]-xs[j])+1),1)}
  if(edge)for(var e=0;e<pts.length;e++){var p=pts[e],q=pts[(e+1)%pts.length];px.line(p[0],p[1],q[0],q[1],1,edge)}}
/* 캐릭터 그리기. opt: ox,gy,S,x,cam, bones(뼈대 겹쳐 보기), parts(조각 색칠), gaps(관절 틈), body(뼈 길이에 쓸 몸: 대결용) */
var PARTCOL=['#ff6b6b','#ffa94d','#ffd43b','#69db7c','#38d9a9','#4dabf7','#748ffc','#da77f2','#f783ac','#a9e34b','#3bc9db','#9775fa','#ff8787','#63e6be','#e599f7','#ffc078','#74c0fc'];
function drawChar(px,ck,f,view,opt){var st=CHAR[ck],look=RIGS[st.rig],rig=RIGS[opt.body||st.rig],S=opt.S,back=view==='back',v=back?'front':view;
  var r=opt.pre||fk(rig,f,v,opt.x||0),cam=opt.cam||0,mir=back?-1:1;
  function sc(p){return [opt.ox+mir*(p[0]-cam)*S,opt.gy-p[1]*S]}
  var J={};Object.keys(r.J).forEach(function(n){J[n]=sc(r.J[n])});var N=sc(r.N),Pv=sc(r.P),H=J['머리'],side=view==='side';
  var k=v==='front'?1:0.2,spine=f.rot+f.lean,ss=[Math.cos(rad(spine)),-Math.sin(rad(spine))],sp=[Math.cos(rad(f.rot)),-Math.sin(rad(f.rot))],down=[Math.sin(rad(f.rot)),Math.cos(rad(f.rot))];
  if(back){ss=[-ss[0],ss[1]];sp=[-sp[0],sp[1]];down=[-down[0],down[1]]}
  var tl=Math.max(5,S*0.085),ts=Math.max(4,S*0.066),ta=Math.max(4,S*0.058),tf=Math.max(3,S*0.048),hr=look.head_r*S*HEADK,pi=0,parts=0;
  function col(c){if(opt.parts){return PARTCOL[(pi++)%PARTCOL.length]}return c}
  function seg(a,b,t,c){var A=a,B=b;if(opt.gaps){var dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,tr=Math.min(l*0.3,t*0.9);A=[a[0]+dx/l*tr,a[1]+dy/l*tr];B=[b[0]-dx/l*tr,b[1]-dy/l*tr]}
    px.line(A[0],A[1],B[0],B[1],t+2,OL);px.line(A[0],A[1],B[0],B[1],t,c);parts++}
  function disc(x,y,rr,c){px.disc(x,y,rr+1,OL);px.disc(x,y,rr,c)}
  /* 두께가 있는 조각: a에서 b로 폭 w1 → w2, 한쪽에 그림자 */
  function taper(a,b,w1,w2,c){var A=a,B=b,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
    if(opt.gaps){var tr=Math.min(l*0.3,Math.max(w1,w2)*0.6);A=[a[0]+dx/l*tr,a[1]+dy/l*tr];B=[b[0]-dx/l*tr,b[1]-dy/l*tr]}
    var nx=-dy/l,ny=dx/l,h1=w1/2,h2=w2/2;
    poly(px,[[A[0]+nx*h1,A[1]+ny*h1],[B[0]+nx*h2,B[1]+ny*h2],[B[0]-nx*h2,B[1]-ny*h2],[A[0]-nx*h1,A[1]-ny*h1]],c,OL);
    if(!opt.parts){var g1=Math.max(1,h1*0.55),g2=Math.max(1,h2*0.55);poly(px,[[A[0]+nx*(h1-1),A[1]+ny*(h1-1)],[B[0]+nx*(h2-1),B[1]+ny*(h2-1)],[B[0]+nx*(h2-g2),B[1]+ny*(h2-g2)],[A[0]+nx*(h1-g1),A[1]+ny*(h1-g1)]],shade(c,0.8),null)}
    parts++}
  function limb(pre,t,c,end,endc,far){var a=pre==='팔'?['어깨','팔꿈치','손목']:['엉덩이','무릎','발목'];
    var w=pre==='팔'?[ta,ta*0.9,tf]:[tl,ts*1.05,ts*0.85];
    return function(nm){var cc=far?shade(c,0.78):c,c1=col(cc),c2=col(cc);var p0=J[nm+a[0]],p1=J[nm+a[1]],p2=J[nm+a[2]];
      taper(p0,p1,w[0],w[1],c1);taper(p1,p2,w[1],w[2],c2);if(!opt.gaps){px.disc(p1[0],p1[1],w[1]/2-0.5,c2)}
      var e=p2;if(end==='hand'){disc(e[0],e[1],Math.max(2,tf*0.62),col(far?shade(st.skin,0.85):st.skin));parts++}
      else{var sw=side?Math.max(5,S*0.1):w[2]+3,sh=Math.max(3,Math.round(S*0.035));px.rect(e[0]-(side?2:sw/2)-1,e[1]-sh+1,sw+2,sh+2,OL);px.rect(e[0]-(side?2:sw/2),e[1]-sh+2,sw,sh,col(far?shade(endc,0.8):endc));parts++}}}
  var arm=function(far){return limb('팔',ta,st.sleeve,'hand',null,far)},leg=function(far){return limb('다리',tl,st.leg,'foot',st.shoe,far)};
  // ① 뒷머리
  function backHair(){var L=hr*st.hairLen*1.55,w=hr*st.hairW*1.08,cx=H[0]+(side?-hr*0.45:0);
    poly(px,[[cx-w-1,H[1]-1],[cx+w+(side?-hr*0.4:1),H[1]-1],[cx+(side?w*0.2:w*1.08)+1,H[1]+L+1],[cx-w*1.08-1,H[1]+L+1]],OL);
    poly(px,[[cx-w,H[1]],[cx+w+(side?-hr*0.4:0),H[1]],[cx+(side?w*0.2:w*1.08),H[1]+L],[cx-w*1.08,H[1]+L]],col(back?st.hair:shade(st.hair,0.85)));parts++}
  if(side){arm(true)('왼');leg(true)('왼')}
  if(!back)backHair();
  if(!side){leg(false)('오른');leg(false)('왼')}else leg(false)('오른');
  // ② 치마
  if(st.skirt){var w0=Math.max(rig.hip*k*S+tl*0.8,S*0.09),w1=w0*1.7,L=rig.thigh*S*st.skirtLen,b0=[Pv[0]+down[0]*L,Pv[1]+down[1]*L];
    var sk=[[Pv[0]-sp[0]*w0,Pv[1]-sp[1]*w0],[Pv[0]+sp[0]*w0,Pv[1]+sp[1]*w0],[b0[0]+sp[0]*w1,b0[1]+sp[1]*w1],[b0[0]-sp[0]*w1,b0[1]-sp[1]*w1]];
    poly(px,sk,col(st.skirt),OL);parts++;
    if(st.apron&&!back){var a0=w0*0.55,a1=w1*0.55;poly(px,[[Pv[0]-sp[0]*a0,Pv[1]-sp[1]*a0+1],[Pv[0]+sp[0]*a0,Pv[1]+sp[1]*a0+1],[b0[0]+sp[0]*a1,b0[1]+sp[1]*a1-1],[b0[0]-sp[0]*a1,b0[1]-sp[1]*a1-1]],col(st.apron),OL);parts++}}
  // ③ 몸통 (하루는 흰 가운 위에 후드)
  var wt=Math.max(rig.shoulder*k*S*1.15,S*0.075),wb=Math.max(rig.hip*k*S*1.35,S*0.07);
  if(st.coat_on){var cl=rig.thigh*S*0.45,cb=[Pv[0]+down[0]*cl,Pv[1]+down[1]*cl];
    poly(px,[[N[0]-ss[0]*(wt+1),N[1]-ss[1]*(wt+1)],[N[0]+ss[0]*(wt+1),N[1]+ss[1]*(wt+1)],[cb[0]+sp[0]*(wb+3),cb[1]+sp[1]*(wb+3)],[cb[0]-sp[0]*(wb+3),cb[1]-sp[1]*(wb+3)]],col(st.coat),OL);parts++;
    if(!back){poly(px,[[N[0]-ss[0]*wt*0.5,N[1]-ss[1]*wt*0.5],[N[0]+ss[0]*wt*0.5,N[1]+ss[1]*wt*0.5],[Pv[0]+sp[0]*wb*0.5,Pv[1]+sp[1]*wb*0.5],[Pv[0]-sp[0]*wb*0.5,Pv[1]-sp[1]*wb*0.5]],col(st.top),null);parts++}}
  else{poly(px,[[N[0]-ss[0]*wt,N[1]-ss[1]*wt],[N[0]+ss[0]*wt,N[1]+ss[1]*wt],[Pv[0]+sp[0]*wb,Pv[1]+sp[1]*wb],[Pv[0]-sp[0]*wb,Pv[1]-sp[1]*wb]],col(st.top),OL);parts++;
    if(st.blouse&&!back){poly(px,[[N[0]-ss[0]*wt*0.35,N[1]-ss[1]*wt*0.35],[N[0]+ss[0]*wt*0.35,N[1]+ss[1]*wt*0.35],[Pv[0]+sp[0]*wb*0.3,Pv[1]+sp[1]*wb*0.3],[Pv[0]-sp[0]*wb*0.3,Pv[1]-sp[1]*wb*0.3]],col(st.blouse),null);parts++}
    if(st.apron&&!st.blouse&&!back){var mid=[(N[0]+Pv[0])/2,(N[1]+Pv[1])/2];poly(px,[[mid[0]-ss[0]*wt*0.45,mid[1]-ss[1]*wt*0.45],[mid[0]+ss[0]*wt*0.45,mid[1]+ss[1]*wt*0.45],[Pv[0]+sp[0]*wb*0.55,Pv[1]+sp[1]*wb*0.55],[Pv[0]-sp[0]*wb*0.55,Pv[1]-sp[1]*wb*0.55]],col(st.apron),null);parts++}}
  if(back)backHair();
  // ④ 팔
  if(!side){arm(false)('오른');arm(false)('왼')}else arm(false)('오른');
  // ⑤ 목과 머리
  var nk=[N[0]+(H[0]-N[0])*0.35,N[1]+(H[1]-N[1])*0.35];seg(N,nk,Math.max(3,ta*0.8),col(st.skin));
  if(st.bow&&!back){px.rect(N[0]-3,N[1]+1,2,3,st.bow);px.rect(N[0]+1,N[1]+1,2,3,st.bow);px.rect(N[0]-1,N[1]+2,2,2,shade(st.bow,0.7))}
  disc(H[0],H[1],hr,col(back?st.hair:st.skin));parts++;
  if(!back){ // 앞머리
    var cut=H[1]-hr*0.2,R=Math.round(hr+1),cx=Math.round(H[0]+(side?-hr*0.12:0)),cy=Math.round(H[1]-hr*0.12),hc=col(st.hair);
    for(var y=-R;y<=R;y++){if(cy+y>cut)break;var h=Math.floor(Math.sqrt(Math.max(0,R*R-y*y+R*0.6)));px.rect(cx-h,cy+y,2*h+1,1,y===-R?OL:hc)}
    px.rect(cx-R,cy-1,3,Math.round(hr*1.25),hc);if(!side)px.rect(cx+R-2,cy-1,3,Math.round(hr*1.25),hc);parts++;
    if(st.hair2&&ck==='haru'){px.rect(cx+Math.round(hr*0.2),cy-R+1,2,Math.round(hr*0.9),st.hair2)}
    // 얼굴
    var ey=H[1]+hr*0.15,ex=side?[H[0]+hr*0.5]:[H[0]-hr*0.4,H[0]+hr*0.4],eh=hr>=10?4:hr>=7?3:2,ew=hr>=12?3:2;
    ex.forEach(function(x){px.rect(x-1,ey-1,ew,eh+1,OL);px.rect(x-1,ey,ew,eh,st.eye);px.rect(x-1,ey,1,1,'#ffffff');px.rect(x-1+(side?0:(x<H[0]?-1:1)),ey+eh+1,ew,1,'#ffb3c7')});
    px.rect(side?H[0]+hr*0.62:H[0]-0.5,ey+eh+1,1,1,'#c45c6a');
  }
  if(st.buns){var bz=side?[[H[0]-hr*0.7,H[1]-hr*0.85]]:[[H[0]-hr*0.78,H[1]-hr*0.82],[H[0]+hr*0.78,H[1]-hr*0.82]];bz.forEach(function(b){disc(b[0],b[1],hr*0.42,col(st.hair))});parts+=bz.length}
  if(st.band){px.line(H[0]-hr*0.95,H[1]-hr*0.55,H[0]+(side?hr*0.2:hr*0.95),H[1]-hr*0.75,2,'#ffffff');px.line(H[0]-hr*0.95,H[1]-hr*0.55+2,H[0]+(side?hr*0.2:hr*0.95),H[1]-hr*0.75+2,1,'#d8d8e0')}
  if(opt.bones){var X=px.c;['오른어깨','오른팔꿈치','오른손목','왼어깨','왼팔꿈치','왼손목','오른엉덩이','오른무릎','오른발목','왼엉덩이','왼무릎','왼발목'].forEach(function(n){px.rect(J[n][0]-1,J[n][1]-1,3,3,n.indexOf('오른')===0?WARM:COOL)});
    [['오른어깨','오른팔꿈치'],['오른팔꿈치','오른손목'],['왼어깨','왼팔꿈치'],['왼팔꿈치','왼손목'],['오른엉덩이','오른무릎'],['오른무릎','오른발목'],['왼엉덩이','왼무릎'],['왼무릎','왼발목']].forEach(function(e){px.line(J[e[0]][0],J[e[0]][1],J[e[1]][0],J[e[1]][1],1,'#0f9488')});
    px.line(Pv[0],Pv[1],N[0],N[1],1,'#0f9488');px.line(N[0],N[1],H[0],H[1],1,'#0f9488')}
  return {J:J,N:N,P:Pv,H:H,hr:hr,parts:parts,world:r};
}
function colorsIn(c,x0,y0,w,h,bg){var d=c.getContext('2d').getImageData(x0,y0,w,h).data,s={};for(var i=0;i<d.length;i+=4){var k=(d[i]<<16)|(d[i+1]<<8)|d[i+2];s[k]=1}var n=Object.keys(s).length;return bg?n-1:n}

/* ── 히어로: 하루·시아·모아가 같은 숫자로 춤 ── */
function hero(){var c=$('cHero'),o=$('oHero'),px=P(c.getContext('2d')),T=0,xs=[65,160,255],ks=['haru','sia','moa'],bones=false;
  function draw(){clear(c);ground(px,0,320,146,0,1,false);var fi=Math.floor(T*FPS)%CL.dance.frame_count;
    ks.forEach(function(k,i){drawChar(px,k,clipFrame('dance',fi),'front',{ox:xs[i],gy:146,S:100,bones:bones})});
    var O=ov(o,c);ks.forEach(function(k,i){label(O,CHAR[k].rig+' → '+CHAR[k].ko,xs[i],10,'#5d6278',11.5)})}
  $('heroBones').addEventListener('click',function(){bones=!bones;this.setAttribute('aria-pressed',bones?'true':'false');draw()});
  if(reduce){T=12/FPS;draw();window.addEventListener('resize',draw);return}
  addTick(c,function(dt){T+=dt;draw()});window.addEventListener('resize',draw);draw()}

/* ── 3 캐릭터 시트 ── */
function sheet(){var c=$('cSheet'),o=$('oSheet'),px=P(c.getContext('2d')),ck='haru',bones=false;
  function draw(){clear(c,'#ffffff');ground(px,0,320,150,0,1,false);var st=CHAR[ck],f=clipFrame('idle',0),xs=[60,160,260],vs=['front','side','back'],tag=['앞','옆','뒤'];
    vs.forEach(function(v,i){drawChar(px,ck,f,v,{ox:xs[i],gy:150,S:128,bones:bones})});
    var O=ov(o,c);tag.forEach(function(t,i){label(O,t,xs[i],10,'#5d6278',12,'center',true)});
    var n=colorsIn(c,0,0,320,150,true),rig=RIGS[st.rig];
    $('sheetPal').innerHTML=['skin','hair','hair2','eye','top','sleeve','coat','blouse','apron','skirt','bow','leg','shoe'].filter(function(k){return st[k]}).map(function(k){
      var nm={skin:'피부',hair:'머리',hair2:'머리 그림자',eye:'눈',top:'윗옷',sleeve:'소매',coat:'가운',blouse:'블라우스',apron:'앞치마',skirt:'치마',bow:'리본',leg:'다리',shoe:'신발'}[k];
      return '<span class="sw"><i style="background:'+st[k]+'"></i>'+nm+'</span>'}).join('')+'<span class="sw"><i style="background:'+OL+'"></i>외곽선</span>';
    kpis($('kSheet'),[[st.rig,'뼈대 (6-1의 몸)','t'],[Math.round(rig.height*170)+'cm','키'],[(rig.head_r*2*HEADK/rig.height*100).toFixed(1)+'%','머리 지름 ÷ 키 (스프라이트 비율)',''],[n+'색','이 그림에 실제로 쓴 색','b']]);
    var msg={haru:'하루는 X1의 뼈대 그대로다. 분홍 쪽머리와 긴 머리, 남색 앞머리 줄, 라벤더 후드 위의 흰 가운, 청바지. 옆모습에서는 쪽머리 하나가 뒤통수에 보인다.',
      sia:'시아는 X2의 뼈대다. 다리가 가장 길어서(허벅지+정강이 0.54) 같은 치마도 짧아 보인다. 긴 검은 머리가 허리까지 내려온다.',
      moa:'모아는 X3의 뼈대다. 키가 가장 작고 머리가 커서(머리 지름이 키의 '+(RIGS.X3.head_r*2*HEADK/RIGS.X3.height*100).toFixed(0)+'%) 귀여운 비율이 된다. 흰 프릴 머리띠와 빨간 리본이 표시다.'};
    $('insSheet').innerHTML='<p>'+msg[ck]+' 뒷모습은 앞모습의 좌우를 뒤집고 얼굴 대신 뒷머리를 그린다. <b>세 그림 모두 같은 각도 숫자</b>(서 있기 0프레임)에서 나왔다.</p>'}
  seg('[data-sc]',function(b){ck=b.getAttribute('data-sc');draw()});
  $('sheetBones').addEventListener('click',function(){bones=!bones;this.setAttribute('aria-pressed',bones?'true':'false');draw()});
  window.addEventListener('resize',draw);draw()}

/* ── 4 조각 붙이기 재생기 ── */
function cutout(){var c=$('cCut'),o=$('oCut'),px=P(c.getContext('2d')),clip='walk',who='haru',playing=!reduce,T=0,bones=false,parts=false,gaps=false,move=true;
  $('cutClips').innerHTML=Object.keys(CL).map(function(n){return '<button class="bt" data-cc="'+n+'" aria-pressed="'+(n===clip)+'">'+CL[n].ko+'</button>'}).join('');
  function draw(){clear(c);var C=CL[clip],N=C.frame_count,i=C.loop?Math.floor(T)%N:Math.min(N-1,Math.floor(T)),cyc=C.loop?Math.floor(T/N):0,ks=who==='all'?['haru','sia','moa']:[who],lane=320/ks.length,S=ks.length>1?96:112,O=ov(o,c),info=null;
    ks.forEach(function(k,j){var rk=CHAR[k].rig,cx=lane*(j+0.5),mv=move&&C.stride[rk]>0,wx=mv?C.root_x[rk][i]+cyc*C.stride[rk]:0;ground(px,lane*j+3,lane*(j+1)-3,152,wx,S,mv);
      info=drawChar(px,k,clipFrame(clip,i),C.view,{ox:cx,gy:152,S:S,x:wx,cam:wx,bones:bones,parts:parts,gaps:gaps});
      if(ks.length>1)label(O,CHAR[k].ko,cx,10,'#5d6278',11,'center',true)});
    label(O,C.ko+' · '+i+' / '+(N-1)+'프레임',8,10,'#0f766e',12,'left',true);
    if(!draw.k||draw.k!==clip+who+parts){draw.k=clip+who+parts;var n=colorsIn(c,0,0,320,160,true),rk=CHAR[ks[0]].rig;
      kpis($('kCut'),[[info.parts+'개','그림 조각 (머리·몸통·팔다리 마디·손·신발·머리카락)','t'],['12개','프레임마다 바뀌는 숫자 (6-1과 같음)','b'],[n+'색',parts?'화면에 쓴 색 (조각 색칠 중이라 많다)':'화면에 쓴 색 (16비트 느낌의 작은 팔레트)'],[C.stride[rk]>0?Math.round(C.stride[rk]*170/(N/FPS))+'cm':'0','1초 이동 ('+ks.map(function(k){return CHAR[k].ko}).join('/')+(ks.length>1?' 중 첫째':'')+')','a']])}
    var tips={false:'',true:''};
    $('insCut').innerHTML=gaps?'<p class="r">관절 틈을 켜면 팔꿈치·무릎이 굽을 때 조각 사이가 벌어진다. 실제 조각 애니메이션은 관절 자리에 둥근 덮개 조각을 하나 더 두거나, 조각을 살짝 겹쳐 그려 틈을 숨긴다.</p>':
      parts?'<p>조각마다 다른 색을 칠했다. 조각은 뼈 하나에 하나씩 붙어서 <b>뼈의 각도만큼 돌고, 관절 위치로 옮겨질 뿐</b> 모양은 바뀌지 않는다. 그래서 모든 프레임에서 얼굴과 옷이 똑같다.</p>':
      bones?'<p>초록 선이 6-1의 뼈대다. 그림 조각은 이 선을 따라 붙어 있다. 동작을 바꿔도 숫자 12개만 바뀌고 그림 조각은 그대로다.</p>':
      '<p>6-1 라이브러리의 숫자를 그대로 썼다. 동작을 바꾸면 하루·시아·모아가 같은 숫자로 움직인다. "셋 다"로 보면 키가 달라도 같은 동작이 된다.</p>'}
  document.querySelectorAll('[data-cc]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('[data-cc]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});clip=b.getAttribute('data-cc');T=0;draw()})});
  seg('[data-cw]',function(b){who=b.getAttribute('data-cw');draw()});
  [['cutBones',function(v){bones=v}],['cutParts',function(v){parts=v}],['cutGaps',function(v){gaps=v}],['cutMove',function(v){move=v}]].forEach(function(q){var b=$(q[0]);b.addEventListener('click',function(){var v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',v?'true':'false');q[1](v);draw()})});
  var pb=$('cutPlay');pb.textContent=playing?'❚❚ 정지':'▶ 재생';pb.addEventListener('click',function(){playing=!playing;pb.textContent=playing?'❚❚ 정지':'▶ 재생'});
  var hold=0;addTick(c,function(dt){if(!playing)return;var N=CL[clip].frame_count;T+=dt*FPS;if(!CL[clip].loop&&T>=N){hold+=dt;T=N-0.001;if(hold>0.8){hold=0;T=0}}draw()});
  window.addEventListener('resize',draw);draw()}

/* ── 5 포즈 맵 ── */
var LIMBS=[['목','머리','#0000ff'],['목','오른어깨','#ff5500'],['오른어깨','오른팔꿈치','#ffaa00'],['오른팔꿈치','오른손목','#ffff00'],['목','왼어깨','#aaff00'],['왼어깨','왼팔꿈치','#55ff00'],['왼팔꿈치','왼손목','#00ff00'],
 ['목','골반','#00ffaa'],['골반','오른엉덩이','#00ffff'],['오른엉덩이','오른무릎','#00aaff'],['오른무릎','오른발목','#0055ff'],['골반','왼엉덩이','#5500ff'],['왼엉덩이','왼무릎','#aa00ff'],['왼무릎','왼발목','#ff00ff']];
function drawPoseMap(ctx,size,rk,clip,i,alpha,bodyScaleTo){var rig=RIGS[rk],C=CL[clip],r=fk(rig,clipFrame(clip,i),C.view,0),S=size*0.8/RIGS.X2.height;
  if(bodyScaleTo)S=S*RIGS[bodyScaleTo].height/rig.height;
  var pts=Object.assign({},r.J,{'목':r.N,'골반':r.P}),ox=size/2,gy=size*0.92;function sc(p){return [ox+p[0]*S,gy-p[1]*S]}
  ctx.globalAlpha=alpha==null?1:alpha;ctx.lineCap='round';ctx.lineWidth=Math.max(3,size/90);
  LIMBS.forEach(function(l){var a=sc(pts[l[0]]),b=sc(pts[l[1]]);ctx.strokeStyle=l[2];ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()});
  Object.keys(pts).forEach(function(n){var p=sc(pts[n]);ctx.fillStyle=(n==='목'||n==='골반')?'#ffffff':'#ff3c3c';ctx.beginPath();ctx.arc(p[0],p[1],Math.max(2.5,size/110),0,7);ctx.fill()});ctx.globalAlpha=1;return {pts:pts,sc:sc}}
function posemap(){var c=$('cPose'),clip='dance',ki=1,body='X1',over=false;
  function keys(){return CL[clip].key_frames}
  function fill(){$('poseClips').innerHTML=Object.keys(CL).map(function(n){return '<button class="bt" data-pc="'+n+'" aria-pressed="'+(n===clip)+'">'+CL[n].ko+'</button>'}).join('');
    $('poseKeys').innerHTML=keys().map(function(k,j){return '<button class="bt" data-pk="'+j+'" aria-pressed="'+(j===ki)+'">'+k+'프레임</button>'}).join('');
    document.querySelectorAll('[data-pc]').forEach(function(b){b.addEventListener('click',function(){clip=b.getAttribute('data-pc');ki=Math.min(ki,keys().length-1);fill();draw()})});
    document.querySelectorAll('[data-pk]').forEach(function(b){b.addEventListener('click',function(){ki=+b.getAttribute('data-pk');fill();draw()})})}
  function draw(){var r=c.getBoundingClientRect(),d=window.devicePixelRatio||1,W=Math.round(r.width*d);c.width=W;c.height=W;var x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,W);
    var f=keys()[ki];if(over){['X1','X2','X3'].forEach(function(k,j){drawPoseMap(x,W,k,clip,f,0.75)});x.fillStyle='#fff';x.font=(13*d)+'px '+FF;x.fillText('X1·X2·X3 겹쳐 보기 (같은 축척)',10*d,20*d)}
    else{drawPoseMap(x,W,body,clip,f,1);x.fillStyle='#fff';x.font=(13*d)+'px '+FF;x.fillText(body+'('+CHAR[KEYS[body]].ko+')의 포즈 맵 · '+CL[clip].ko+' '+f+'프레임',10*d,20*d)}
    var rig=RIGS[body];$('insPose').innerHTML=over?'<p>같은 각도 숫자를 세 몸으로 그렸다. 관절의 <b>방향</b>은 같고 <b>길이</b>만 다르다. 그림 생성 AI는 이 길이를 따라 몸을 그리므로, 모아를 그릴 때는 X3의 포즈 맵을 줘야 한다.</p>':
      '<p>검은 바탕, 뼈마다 정해진 색. 오른팔은 주황~노랑, 왼팔은 연두~초록, 다리는 하늘색~보라다. 그림 생성 AI(포즈 조건 모델)는 이 색으로 <b>어느 쪽 팔인지</b>를 구별한다 <a href="#ref-openpose">[R1]</a> <a href="#ref-controlnet">[R2]</a>. 내려받으면 1024×1024 PNG가 된다.</p>'}
  seg('[data-pb]',function(b){var v=b.getAttribute('data-pb');over=v==='all';if(!over)body=v;draw()});
  $('poseDl').addEventListener('click',function(){var cv=document.createElement('canvas');cv.width=cv.height=1024;var x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,1024);
    var f=keys()[ki];if(over)['X1','X2','X3'].forEach(function(k){drawPoseMap(x,1024,k,clip,f,0.75)});else drawPoseMap(x,1024,body,clip,f,1);
    save(cv,'posemap_'+(over?'all':body)+'_'+clip+'_'+f+'.png')});
  fill();window.addEventListener('resize',draw);draw()}
function save(cv,name){try{var a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download=name;document.body.appendChild(a);a.click();a.remove();if(window.CODE&&CODE.toast)CODE.toast(name+' 내려받기')}catch(e){}}

/* ── 6 대결: 포즈 맵 하나로 셋 다? ── */
var BONES=[['몸통','torso'],['목~머리','neck'],['위팔','upper_arm'],['아래팔','forearm'],['허벅지','thigh'],['정강이','shin']];
function propGap(a,b){a=RIGS[a];b=RIGS[b];return BONES.map(function(q){return [q[0],(a[q[1]]/a.height)/(b[q[1]]/b.height)-1]})}
function duel(){var pick=null,opened=false,c=$('cDuel'),o=$('oDuel'),px=P(c.getContext('2d'));
  document.querySelectorAll('[data-pick]').forEach(function(b){b.addEventListener('click',function(){pick=b.getAttribute('data-pick');document.querySelectorAll('[data-pick]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});$('duelOpen').disabled=false})});
  $('duelOpen').addEventListener('click',function(){opened=true;$('duelBody').hidden=false;draw();table()});
  function draw(){if(!opened)return;clear(c,'#ffffff');ground(px,0,320,150,0,1,false);var f=clipFrame('dance',12),h3=RIGS.X3.height;
    // (가) X1의 포즈 맵을 따라 그린 모아: 뼈 길이는 X1의 것, 키는 모아에 맞춤
    drawChar(px,'moa',f,'front',{ox:80,gy:150,S:120*h3/RIGS.X1.height,body:'X1'});
    drawChar(px,'moa',f,'front',{ox:240,gy:150,S:120});
    var O=ov(o,c);label(O,'(가) X1의 포즈 맵으로 그린 모아',80,10,'#c2410c',11.5,'center',true);label(O,'(나) X3의 포즈 맵으로 그린 모아',240,10,'#0f766e',11.5,'center',true)}
  function table(){var g3=propGap('X1','X3'),g2=propGap('X1','X2');
    $('duelTab').innerHTML='<thead><tr><th>키를 맞췄을 때 뼈 길이 차이</th>'+BONES.map(function(b){return '<th>'+b[0]+'</th>'}).join('')+'</tr></thead><tbody>'+
      '<tr><td>X1 포즈 맵 → 모아</td>'+g3.map(function(g){return '<td class="n"'+(Math.abs(g[1])>0.1?' style="color:#c2410c;font-weight:700"':'')+'>'+(g[1]>=0?'+':'−')+Math.abs(g[1]*100).toFixed(1)+'%</td>'}).join('')+'</tr>'+
      '<tr><td>X1 포즈 맵 → 시아</td>'+g2.map(function(g){return '<td class="n"'+(Math.abs(g[1])>0.1?' style="color:#c2410c;font-weight:700"':'')+'>'+(g[1]>=0?'+':'−')+Math.abs(g[1]*100).toFixed(1)+'%</td>'}).join('')+'</tr>'+
      '<tr class="hl"><td>몸마다 포즈 맵 (X2→시아, X3→모아)</td>'+BONES.map(function(){return '<td class="n">0.0%</td>'}).join('')+'</tr></tbody>';
    var m={bot:'연구실 로봇을 골랐다면: 편하긴 하다. 그러나 모아의 목~머리가 19.2% 짧아지고 다리가 11.8% 길어져 "모아처럼 옷을 입은 하루"가 된다.',
      fly:'초파리 연구원을 골랐다면: 맞았다. 포즈 맵은 "자세"만이 아니라 "몸 비율"까지 알려 준다. 6-1의 각도 표에서 몸마다 다시 그리면 된다.',
      tie:'"상관없다"를 골랐다면: 시아는 가장 큰 차이가 10.4%(목~머리)지만 모아는 19.2%다. 몸이 다를수록 차이가 커진다.'};
    $('duelVerdict').innerHTML='<div class="say doc"><img src="assets/chars/doc_judge.webp" alt="박사"><div class="bub"><span class="who">박사의 판정</span><b>몸마다 포즈 맵 승.</b> '+m[pick]+' 업무 말로 바꾸면 이렇습니다. "포즈 맵은 캐릭터마다 그 캐릭터의 뼈대로 뽑는다. 각도 표가 있으니 1초면 된다."</div></div>'}
  window.addEventListener('resize',draw)}

/* ── 7 변신의 첫 장면·끝 장면 ── */
function poseGap(rk,a,b){var rig=RIGS[rk],p1=fk(rig,clipFrame(a[0],a[1]),CL[a[0]].view,0).J,p2=fk(rig,clipFrame(b[0],b[1]),CL[b[0]].view,0).J,s=0,mx=0,mj='';
  JN.forEach(function(n){var dd=Math.hypot(p1[n][0]-p2[n][0],p1[n][1]-p2[n][1])*170;s+=dd;if(dd>mx){mx=dd;mj=n}});return {mean:s/JN.length,max:mx,joint:mj}}
function morph(){var pair='X1',clip='wave',key=0,last='same',c1=$('cFirst'),c2=$('cLast'),p1=P(c1.getContext('2d')),p2=P(c2.getContext('2d'));
  function fill(){$('mClips').innerHTML=Object.keys(CL).map(function(n){return '<button class="bt" data-mc="'+n+'" aria-pressed="'+(n===clip)+'">'+CL[n].ko+'</button>'}).join('');
    $('mKeys').innerHTML=CL[clip].key_frames.map(function(k){return '<button class="bt" data-mk="'+k+'" aria-pressed="'+(k===key)+'">'+k+'프레임</button>'}).join('');
    document.querySelectorAll('[data-mc]').forEach(function(b){b.addEventListener('click',function(){clip=b.getAttribute('data-mc');key=CL[clip].key_frames[0];fill();draw()})});
    document.querySelectorAll('[data-mk]').forEach(function(b){b.addEventListener('click',function(){key=+b.getAttribute('data-mk');fill();draw()})})}
  function lastPose(){return last==='same'?[clip,key]:['jump',18]}
  function scene(px,cv,who,pose,isChar){clear(cv,'#ffffff');var C=CL[pose[0]];ground(px,0,320,166,0,1,false);
    if(isChar)drawChar(px,KEYS[who],clipFrame(pose[0],pose[1]),C.view,{ox:160,gy:166,S:112});else drawFig(px,who,clipFrame(pose[0],pose[1]),C.view,{ox:160,gy:166,S:112})}
  function draw(){scene(p1,c1,pair,[clip,key],false);scene(p2,c2,pair,lastPose(),true);var g=poseGap(pair,[clip,key],lastPose()),ok=g.mean<1;
    kpis($('kMorph'),[[g.mean.toFixed(1)+'cm','관절 13점 평균 거리',ok?'t':'r'],[g.max.toFixed(1)+'cm','가장 크게 어긋난 관절 ('+(g.max>0?g.joint:'없음')+')',ok?'t':'r'],[ok?'통과':'다시','포즈 일치 판정',ok?'t':'r']]);
    $('insMorph').innerHTML=ok?'<p class="g">첫 장면의 '+pair+'와 끝 장면의 '+CHAR[KEYS[pair]].ko+'는 <b>같은 숫자 12개</b>에서 나왔다. 관절이 하나도 움직이지 않으니, AI 영상 도구는 겉모습을 바꾸는 일에만 집중할 수 있다.</p>':
      '<p class="r">끝 장면 포즈가 첫 장면과 다르다. 관절이 평균 '+g.mean.toFixed(1)+'cm, 가장 크게 '+g.max.toFixed(1)+'cm('+g.joint+') 움직여야 한다. 변신과 동작을 한 번에 시키면 몸이 뭉개지기 쉽다. 변신을 먼저 하고, 동작은 6-3에서 따로 잇는다.</p>';
    $('mPrompt').value='A smooth magical transformation. The black stick figure '+pair+' ('+{X1:'high ponytail with a pink bow',X2:'navy beret and round green glasses',X3:'cat-ear hood with yellow toggles'}[pair]+') turns into '+
      {X1:'Haru, a 16-bit pixel art girl with pink twin buns, navy streaks, lavender hoodie and white lab coat',X2:'Sia, a tall 16-bit pixel art girl with long straight black hair in a black dress with a white apron',X3:'Moa, a short 16-bit pixel art girl with long light-brown hair, white headband, brown cardigan and red bow'}[pair]+
      '. The pose, size and position stay exactly the same; only the appearance changes, from the feet up. Plain white background, fixed camera, no camera movement, crisp pixel art, no text.'}
  seg('[data-mp]',function(b){pair=b.getAttribute('data-mp');draw()});
  $('mBot').addEventListener('click',function(){last=last==='same'?'bot':'same';this.setAttribute('aria-pressed',last==='bot'?'true':'false');draw()});
  function big(cv,name){var b=document.createElement('canvas');b.width=1280;b.height=720;var x=b.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#fff';x.fillRect(0,0,1280,720);x.drawImage(cv,0,0,320,180,0,0,1280,720);save(b,name)}
  $('dlFirst').addEventListener('click',function(){big(c1,'first_'+pair+'_'+clip+'_'+key+'.png')});
  $('dlLast').addEventListener('click',function(){var lp=lastPose();big(c2,'last_'+CHAR[KEYS[pair]].ko+'_'+lp[0]+'_'+lp[1]+'.png')});
  $('mCopy').addEventListener('click',function(){if(window.CODE&&CODE.copy)CODE.copy($('mPrompt').value,'프롬프트를 복사했습니다')});
  fill();draw()}

/* ── 아바타·아웃트로 ── */
function avatars(){document.querySelectorAll('canvas[data-avatar]').forEach(function(c){var k=c.getAttribute('data-avatar'),x=clear(c,'#eef0f7'),px=P(x),f=clipFrame('idle',0);
  if(CHAR[k]){var rig=RIGS[CHAR[k].rig],S=c.width*1.3,r=fk(rig,f,'front',0),top=(r.J['머리'][1]+rig.head_r*HEADK*1.9)*S;drawChar(px,k,f,'front',{ox:c.width/2,gy:top+2,S:S})}
  else{var rg=RIGS[k],S2=c.width*2.6,r2=fk(rg,f,'front',0),t2=(r2.J['머리'][1]+rg.head_r*1.6)*S2;drawFig(px,k,f,'front',{ox:c.width/2,gy:t2+c.height*0.06,S:S2,joints:false})}})}
function outro(){var c=$('cOutro'),px=P(c.getContext('2d')),T=0,xs=[50,120,190];
  function draw(){clear(c);ground(px,0,240,132,0,1,false);var N=CL.wave.frame_count,i=Math.floor(T)%N;['haru','sia','moa'].forEach(function(k,j){drawChar(px,k,clipFrame('wave',i),'front',{ox:xs[j],gy:132,S:88})})}
  if(reduce){draw();return}addTick(c,function(dt){T+=dt*FPS;draw()});draw()}

function init(){avatars();hero();sheet();cutout();posemap();duel();morph();outro();requestAnimationFrame(loop)}
return {init:init,drawChar:drawChar,propGap:propGap,poseGap:poseGap};
})();

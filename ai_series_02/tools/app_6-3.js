/* ══ 6-3 사이를 채워라 · 페이지 동작 (6-1 계산 + 6-2 캐릭터 그리기 위에 얹는다) ══ */
var SEGS={walk:{clip:'walk',a:0,b:12,mid:6,ko:'걷기 반 걸음 (0 → 12)'},jump:{clip:'jump',a:8,b:18,mid:12,ko:'점프: 웅크리기 → 꼭대기 (8 → 18)'},
  dance:{clip:'dance',a:0,b:12,mid:null,ko:'춤: 만세 → 한 팔 찌르기 (0 → 12)'},wave:{clip:'wave',a:0,b:12,mid:6,ko:'손 흔들기 (0 → 12)'}};
function smooth3(t){return t*t*(3-2*t)}
function lerpF(fa,fb,s){var o={};CH.forEach(function(c){o[c]=fa[c]+(fb[c]-fa[c])*s});return o}
/* 각도 보간: 가운데 키 포즈를 쓰면 a→mid, mid→b 두 구간으로 */
function angAt(sg,t,ease,useMid){var c=sg.clip,n=sg.b-sg.a,f=function(i){return clipFrame(c,i)};
  if(useMid&&sg.mid!=null){var tm=(sg.mid-sg.a)/n;if(t<=tm){var u=t/tm;return lerpF(f(sg.a),f(sg.mid),ease?smooth3(u):u)}var u2=(t-tm)/(1-tm);return lerpF(f(sg.mid),f(sg.b),ease?smooth3(u2):u2)}
  return lerpF(f(sg.a),f(sg.b),ease?smooth3(t):t)}
/* 위치 보간: 관절 좌표를 곧게 섞는다 (가운데 키 포즈를 쓰면 두 구간) */
function posAt(rig,sg,t,useMid){var c=sg.clip,v=CL[c].view;function lp(i,j,u){var A=fk(rig,clipFrame(c,i),v,0),B=fk(rig,clipFrame(c,j),v,0),o={J:{}};
    Object.keys(A.J).forEach(function(n){o.J[n]=[A.J[n][0]+(B.J[n][0]-A.J[n][0])*u,A.J[n][1]+(B.J[n][1]-A.J[n][1])*u]});o.N=[A.N[0]+(B.N[0]-A.N[0])*u,A.N[1]+(B.N[1]-A.N[1])*u];o.P=[A.P[0]+(B.P[0]-A.P[0])*u,A.P[1]+(B.P[1]-A.P[1])*u];return o}
  var n=sg.b-sg.a;if(useMid&&sg.mid!=null){var tm=(sg.mid-sg.a)/n;return t<=tm?lp(sg.a,sg.mid,t/tm):lp(sg.mid,sg.b,(t-tm)/(1-tm))}return lp(sg.a,sg.b,t)}
function jointsOf(r){return JN.map(function(n){return r.J[n]})}
function meanDist(A,B){var s=0;for(var i=0;i<A.length;i++)s+=Math.hypot(A[i][0]-B[i][0],A[i][1]-B[i][1]);return s/A.length*170}
/* 코드 1의 compare와 같은 계산: 사이 프레임마다 관절 13점 평균 거리(cm)를 정답과 비교 */
function compareSeg(sg,useMid){var rig=RIGS.X1,v=CL[sg.clip].view,n=sg.b-sg.a,R={hold:0,pos:0,ang:0,ease:0},armMin=1,L=rig.upper_arm+rig.forearm;
  for(var i=1;i<n;i++){var t=i/n,T=jointsOf(fk(rig,clipFrame(sg.clip,sg.a+i),v,0));
    R.hold+=meanDist(T,jointsOf(fk(rig,clipFrame(sg.clip,sg.a),v,0)));
    var pp=posAt(rig,sg,t,useMid);R.pos+=meanDist(T,jointsOf(pp));
    ['오른','왼'].forEach(function(s){armMin=Math.min(armMin,Math.hypot(pp.J[s+'손목'][0]-pp.J[s+'어깨'][0],pp.J[s+'손목'][1]-pp.J[s+'어깨'][1])/L)});
    R.ang+=meanDist(T,jointsOf(fk(rig,angAt(sg,t,false,useMid),v,0)));R.ease+=meanDist(T,jointsOf(fk(rig,angAt(sg,t,true,useMid),v,0)))}
  Object.keys(R).forEach(function(k){R[k]/=(n-1)});R.armMin=armMin;return R}

/* 한 레인에 한 방법을 그린다. look: 'stick'(X1) 또는 'haru' */
function drawLane(px,look,method,sg,t,useMid,ox,gy,S,ghost){var c=sg.clip,v=CL[c].view,n=sg.b-sg.a,rig=RIGS.X1;
  function D(f,pre,g){if(look==='haru')drawChar(px,'haru',f,v,{ox:ox,gy:gy,S:S,pre:pre,ghost:g});else drawFig(px,'X1',f,v,{ox:ox,gy:gy,S:S,pre:pre,ghost:g,joints:!g})}
  if(ghost){var fi=Math.round(t*n);var tr=clipFrame(c,sg.a+fi);if(look==='haru')drawFig(px,'X1',tr,v,{ox:ox,gy:gy,S:S,ghost:'#3fc79a',joints:false});else drawFig(px,'X1',tr,v,{ox:ox,gy:gy,S:S,ghost:'#3fc79a',joints:false});return}
  if(method==='hold'){D(clipFrame(c,t<1?sg.a:sg.b))}
  else if(method==='pos'){var pp=posAt(rig,sg,t,useMid);D(angAt(sg,t,false,useMid),pp)}
  else if(method==='ang'){D(angAt(sg,t,true,useMid))}
  else if(method==='truth'){D(clipFrame(c,sg.a+Math.round(t*n)))}
}
/* 섞기: 첫 장면과 끝 장면 그림을 겹쳐 그린다 (픽셀을 섞는다) */
var _off={};function offCanvas(k,w,h){var c=_off[k];if(!c){c=document.createElement('canvas');_off[k]=c}c.width=w;c.height=h;return c}
function drawBlend(ctx,look,sg,t,x0,w,h,gy,S){var v=CL[sg.clip].view;['A','B'].forEach(function(k,i){var cv=offCanvas(k,w,h),x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#f8f9fd';x.fillRect(0,0,w,h);
    var f=clipFrame(sg.clip,i?sg.b:sg.a);if(look==='haru')drawChar(P(x),'haru',f,v,{ox:w/2,gy:gy,S:S});else drawFig(P(x),'X1',f,v,{ox:w/2,gy:gy,S:S})});
  ctx.globalAlpha=1;ctx.drawImage(_off.A,x0,0);ctx.globalAlpha=t;ctx.drawImage(_off.B,x0,0);ctx.globalAlpha=1}

/* ── 히어로: 하루가 걷는다 ── */
function hero(){var c=$('cHero'),px=P(c.getContext('2d')),T=0;
  function draw(){clear(c);var C=CL.walk,N=C.frame_count,i=Math.floor(T)%N,cyc=Math.floor(T/N),wx=C.root_x.X1[i]+cyc*C.stride.X1;ground(px,0,320,146,wx,110,true);drawChar(px,'haru',clipFrame('walk',i),'side',{ox:160,gy:146,S:110,x:wx,cam:wx})}
  if(reduce){draw();return}addTick(c,function(dt){T+=dt*FPS;draw()});window.addEventListener('resize',draw);draw()}

/* ── 2 네 가지 계산 ── */
var MNAME={hold:'① 반복',blend:'② 섞기',pos:'③ 위치 보간',ang:'④ 각도 보간'};
function methods(){var c=$('cMeth'),o=$('oMeth'),ctx=c.getContext('2d'),px=P(ctx),sk='walk',look='stick',useMid=false,ghost=true,playing=!reduce,T=0;
  var LW=100,GY=140,S=82,MS=['hold','blend','pos','ang'];
  function sg(){return SEGS[sk]}
  function draw(){var g=sg(),n=g.b-g.a,i=Math.min(n,Math.floor(T)),t=i/n;ctx.imageSmoothingEnabled=false;ctx.fillStyle='#f8f9fd';ctx.fillRect(0,0,c.width,c.height);
    MS.forEach(function(m,j){var ox=LW*(j+0.5);if(m==='blend'){drawBlend(ctx,look,g,t,LW*j,LW,c.height,GY,S)}else{if(ghost)drawLane(px,look,'truth',g,t,useMid,ox,GY,S,true);drawLane(px,look,m,g,t,useMid,ox,GY,S,false)}
      ground(px,LW*j+3,LW*(j+1)-3,GY,0,1,false);if(j)px.rect(LW*j,4,1,c.height-8,'#d6d9e6')});
    var O=ov(o,c);MS.forEach(function(m,j){label(O,MNAME[m],LW*(j+0.5),9,'#1d2030',11.5,'center',true)});label(O,'사이 '+i+' / '+n+(ghost?' · 연두 = 정답':''),6,c.height-8,'#0f766e',11,'left',true);
    $('methScrub').max=n;$('methScrub').value=i;$('methF').textContent=i+' / '+n}
  function stats(){var g=sg(),R=compareSeg(g,useMid);
    kpis($('kMeth'),[[R.hold.toFixed(1)+'cm','① 반복: 관절 평균 오차','r'],['정할 수 없음','② 섞기: 두 자세가 겹친다 (코드 2에서 그림으로 잰다)','a'],[R.pos.toFixed(1)+'cm · 팔 '+Math.round(R.armMin*100)+'%','③ 위치 보간: 오차 · 가장 짧은 팔',R.armMin<0.8?'r':''],[R.ease.toFixed(1)+'cm','④ 각도 보간(부드럽게): 관절 평균 오차','t']]);
    var tip={walk:'반 걸음 사이에는 뒷발이 앞으로 지나가는 "지나가기" 자세(6프레임)가 있다. 첫·끝만 주면 각도 보간도 이 자세를 정확히는 모른다(무릎을 덜 굽힌다).',
      jump:'웅크리기와 꼭대기 사이에는 다리를 쭉 펴고 땅을 박차는 자세(12프레임)가 있다. 첫·끝 장면에는 둘 다 무릎이 굽어 있어서, 어떤 계산도 "쭉 편 다리"를 만들어 내지 못한다.',
      dance:'이 구간은 사이에 키 포즈가 없다. 그래서 각도 보간이 정답과 거의 같다. 위치 보간은 팔을 크게 돌리는 곳에서 팔이 55%까지 줄어든다.',
      wave:'팔꿈치만 오가는 작은 동작이라 모든 방법의 오차가 작다. 작은 동작에서는 방법의 차이가 잘 드러나지 않는다.'};
    $('insMeth').innerHTML='<p>'+tip[sk]+(useMid&&g.mid!=null?' <b class="g">가운데 키 포즈('+g.mid+'프레임)를 주자 ④의 오차가 '+R.ease.toFixed(1)+'cm로 줄었다.</b>':'')+'</p>';
    var mb=$('methMid');mb.disabled=g.mid==null;if(g.mid==null){useMid=false;mb.setAttribute('aria-pressed','false')}}
  seg('[data-ms]',function(b){sk=b.getAttribute('data-ms');T=0;stats();draw()});
  seg('[data-ml]',function(b){look=b.getAttribute('data-ml');draw()});
  $('methMid').addEventListener('click',function(){useMid=!useMid;this.setAttribute('aria-pressed',useMid?'true':'false');stats();draw()});
  $('methGhost').addEventListener('click',function(){ghost=!ghost;this.setAttribute('aria-pressed',ghost?'true':'false');draw()});
  var pb=$('methPlay');pb.textContent=playing?'❚❚ 정지':'▶ 재생';pb.addEventListener('click',function(){playing=!playing;pb.textContent=playing?'❚❚ 정지':'▶ 재생'});
  $('methScrub').addEventListener('input',function(){playing=false;pb.textContent='▶ 재생';T=+this.value;draw()});
  var hold=0;addTick(c,function(dt){if(!playing)return;var n=sg().b-sg().a;T+=dt*8;if(T>n){hold+=dt;T=n;if(hold>0.9){hold=0;T=0}}draw()});
  stats();window.addEventListener('resize',draw);draw()}

/* ── 3 대결: 점프 가운데 프레임 ── */
function duel(){var pick=null,opened=false,c=$('cDuel'),o=$('oDuel'),px=P(c.getContext('2d')),g=SEGS.jump;
  document.querySelectorAll('[data-pick]').forEach(function(b){b.addEventListener('click',function(){pick=b.getAttribute('data-pick');document.querySelectorAll('[data-pick]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});$('duelOpen').disabled=false})});
  $('duelOpen').addEventListener('click',function(){opened=true;$('duelBody').hidden=false;draw();table()});
  function draw(){if(!opened)return;clear(c,'#f8f9fd');var t=0.4,S=78,GY=140,xs=[60,180,300];
    [['pos',false],['ang',false],['ang',true]].forEach(function(q,j){drawLane(px,'stick','truth',g,t,q[1],xs[j],GY,S,true);drawLane(px,'stick',q[0],g,t,q[1],xs[j],GY,S,false);ground(px,120*j+4,120*(j+1)-4,GY,0,1,false)});
    var O=ov(o,c);['③ 위치 보간','④ 각도 보간','④ + 가운데 키 포즈'].forEach(function(s,j){label(O,s,xs[j],9,j===2?'#0f766e':'#c2410c',11.5,'center',true)});label(O,'12프레임 (정답: 땅을 박차는 자세, 연두)',6,c.height-8,'#0f766e',11,'left',true)}
  function table(){var A=compareSeg(g,false),B=compareSeg(g,true);
    $('duelTab').innerHTML='<thead><tr><th>방법 (점프 8 → 18)</th><th>관절 평균 오차</th><th>가장 짧아진 팔</th><th>판정</th></tr></thead><tbody>'+
      '<tr><td>③ 위치 보간</td><td class="n">'+A.pos.toFixed(1)+'cm</td><td class="n" style="color:#c2410c"><b>'+Math.round(A.armMin*100)+'%</b></td><td>오차는 작아 보여도 팔이 쪼그라든다</td></tr>'+
      '<tr><td>④ 각도 보간 (부드럽게)</td><td class="n">'+A.ease.toFixed(1)+'cm</td><td class="n">100%</td><td>몸은 지키지만 박차는 자세를 모른다</td></tr>'+
      '<tr class="hl"><td>④ + 가운데 키 포즈 (12프레임)</td><td class="n"><b>'+B.ease.toFixed(1)+'cm</b><br><span class="small muted">앞 0.0 · 뒤 0.5</span></td><td class="n">100%</td><td>몸도 자세도 맞는다</td></tr></tbody>';
    var m={bot:'연구실 로봇을 골랐다면: 숫자 하나(평균 오차)만 보면 위치 보간이 '+A.pos.toFixed(1)+'cm로 각도 보간('+A.ease.toFixed(1)+'cm)보다 작다. 그러나 팔이 '+Math.round(A.armMin*100)+'%로 쪼그라든 그림을 "정확하다"고 할 수는 없다.',
      fly:'초파리 연구원을 골랐다면: 몸을 지킨다는 점은 맞다. 그러나 평균 오차는 오히려 더 크다. 첫·끝 장면 어디에도 "쭉 편 다리"가 없기 때문이다.',
      none:'"둘 다 아님"을 골랐다면: 정답이다. 문제는 계산 방법이 아니라 정보다. 가운데 키 포즈 하나를 주자 오차가 '+B.ease.toFixed(1)+'cm로 떨어졌다.'};
    $('duelVerdict').innerHTML='<div class="say doc"><img src="assets/chars/doc_judge.webp" alt="박사"><div class="bub"><span class="who">박사의 판정</span><b>가운데 키 포즈 승.</b> '+m[pick]+' 업무 말로 바꾸면 이렇습니다. "첫·끝 장면 사이에 꼭 거쳐야 할 자세가 있으면, 그 자세를 장면으로 하나 더 준다." AI 영상 도구도 마찬가지예요.</div></div>'}
  window.addEventListener('resize',draw)}

/* ── 5 내 영상 점검기 ── */
function checker(){var vid=$('ckVideo'),sheet=$('cSheet3'),sctx=sheet.getContext('2d'),sk='walk',overlay=true,frames=[],marks=[],busy=false,src='demo_ease';
  var W=320,H=180,work=document.createElement('canvas');work.width=W;work.height=H;var wx=work.getContext('2d',{willReadFrequently:true});
  function setDemo(name){src=name;vid.innerHTML='<source src="assets/video/'+name+'.webm" type="video/webm"><source src="assets/video/'+name+'.mp4" type="video/mp4">';vid.load();$('ckName').textContent='예시 영상: '+{demo_truth:'정답(라이브러리)',demo_hold:'① 반복',demo_blend:'② 섞기',demo_pos:'③ 위치 보간',demo_ease:'④ 각도 보간'}[name]}
  function seek(t){return new Promise(function(res){var done=false;function f(){if(done)return;done=true;vid.removeEventListener('seeked',f);res()}vid.addEventListener('seeked',f);vid.currentTime=t;setTimeout(f,1500)})}
  function gray(d){var ink=0,g=0;for(var i=0;i<d.length;i++){if(d[i]<230){ink++;if(d[i]>70&&d[i]<190)g++}}return ink?g/ink*100:0}
  async function analyze(){if(busy)return;busy=true;$('ckGo').disabled=true;$('ckStat').textContent='영상을 재생하며 프레임을 꺼내는 중…';
    try{if(vid.readyState<1)await new Promise(function(r){vid.addEventListener('loadedmetadata',r,{once:true})});
      var dur=vid.duration||0.5,rate=dur<2?0.25:1,i;frames=[];
      function grab(){wx.drawImage(vid,0,0,W,H);var d=wx.getImageData(0,0,W,H).data,gr=new Uint8Array(W*H);for(var p=0,q=0;p<d.length;p+=4,q++)gr[q]=0.299*d[p]+0.587*d[p+1]+0.114*d[p+2];frames.push(gr)}
      vid.pause();vid.loop=false;await seek(0);
      /* 영상을 재생하면서 새로 그려지는 프레임마다 하나씩 꺼낸다 (멈춘 채 건너뛰기는 브라우저마다 그림이 안 바뀌기도 한다) */
      await new Promise(function(res){var last=-1,done=false,tid;function fin(){if(done)return;done=true;clearInterval(tid);vid.pause();res()}
        if(vid.requestVideoFrameCallback){var onf=function(now,meta){if(done)return;if(meta.mediaTime!==last){last=meta.mediaTime;grab()}if(!vid.ended)vid.requestVideoFrameCallback(onf)};vid.requestVideoFrameCallback(onf)}
        else{tid=setInterval(grab,1000/24/rate)}
        vid.addEventListener('ended',fin,{once:true});setTimeout(fin,dur/rate*1000+2500);vid.playbackRate=rate;vid.play().catch(fin)});
      vid.playbackRate=1;vid.loop=true;var n=frames.length;if(n<2)throw new Error('frames');
      var ch=[];for(i=1;i<n;i++){var s=0,A=frames[i],B=frames[i-1];for(var k=0;k<A.length;k++)s+=Math.abs(A[k]-B[k]);ch.push(s/A.length/2.55)}
      var sorted=ch.slice().sort(function(a,b){return a-b}),med=sorted[Math.floor(sorted.length/2)],mean=ch.reduce(function(a,b){return a+b},0)/ch.length,ref=med>0.02?med:mean;
      var still=ch.filter(function(v){return v<0.02}).length,jumps=ch.filter(function(v){return v>3*ref}).length,gs=frames.map(gray),ghostv=Math.max.apply(null,gs)-Math.min(gs[0],gs[gs.length-1]);
      marks=[];var show=Math.min(12,n);for(i=0;i<show;i++)marks.push(0);
      kpis($('kCheck'),[[n+'장','읽은 프레임'],[still,'멈춘 사이',still>n*0.5?'r':''],[jumps,'튄 사이',jumps>0?'a':'t'],[ghostv.toFixed(1)+'%p','겹침 흔적 (흐린 회색↑)',ghostv>20?'r':'t'],['—','뼈대와 맞는 프레임 (아래에서 판정)']]);
      var msg=[];if(still>n*0.5)msg.push('<b class="r">절반 넘는 사이가 멈춰 있다.</b> 앞 장면을 반복하다 한 번에 바꾼 영상일 수 있다.');
      if(ghostv>20)msg.push('<b class="r">가운데 프레임에서 흐린 회색이 크게 늘었다.</b> 두 장면을 겹쳐 섞은(크로스페이드) 흔적이다.');
      if(jumps>0&&still<=n*0.5)msg.push('평소의 3배 넘게 바뀐 사이가 '+jumps+'번 있다. 그 자리의 프레임을 아래 모아 보기에서 확인한다.');
      if(!msg.length)msg.push('<b class="g">멈춤·튐·겹침 흔적이 모두 작다.</b> 이제 아래 모아 보기에서 자세가 라이브러리 뼈대와 맞는지 눈으로 판정한다.');
      $('insCheck').innerHTML='<p>'+msg.join(' ')+'</p>';$('ckStat').textContent='';drawSheet()}
    catch(e){$('ckStat').textContent='영상을 읽지 못했습니다. 다른 형식(mp4·webm)으로 다시 시도해 주세요.'}
    busy=false;$('ckGo').disabled=false}
  function bbox(gr){var x0=W,y0=H,x1=-1,y1=-1;for(var y=0;y<H;y++)for(var x=0;x<W;x++){if(gr[y*W+x]<200){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}return x1<0?null:[x0,y0,x1,y1]}
  function drawSheet(){var n=frames.length,show=marks.length,cols=6,tw=160,th=90,rows=Math.ceil(show/cols);sheet.width=cols*tw;sheet.height=rows*th;sctx.fillStyle='#fff';sctx.fillRect(0,0,sheet.width,sheet.height);
    var g=SEGS[sk],img=sctx.createImageData(W,H),tmp=offCanvas('tile',W,H),tx=tmp.getContext('2d');
    for(var j=0;j<show;j++){var fi=Math.round(j*(n-1)/Math.max(1,show-1)),gr=frames[fi];for(var p=0;p<gr.length;p++){img.data[p*4]=img.data[p*4+1]=img.data[p*4+2]=gr[p];img.data[p*4+3]=255}
      tx.putImageData(img,0,0);var X=(j%cols)*tw,Y=Math.floor(j/cols)*th;sctx.drawImage(tmp,X,Y,tw,th);
      if(overlay){var bb=bbox(gr);if(bb){var t=fi/Math.max(1,n-1),lf=g.a+Math.round(t*(g.b-g.a)),r=fk(RIGS.X1,clipFrame(g.clip,lf),CL[g.clip].view,0),ys=[],xs=[];
          Object.keys(r.J).forEach(function(k){xs.push(r.J[k][0]);ys.push(r.J[k][1])});var hy=Math.max.apply(null,ys)+RIGS.X1.head_r,ly=Math.min.apply(null,ys),sc=(bb[3]-bb[1])/Math.max(0.1,hy-ly)*(th/H),cx=X+(bb[0]+bb[2])/2*(tw/W),by=Y+bb[3]*(th/H);
          sctx.strokeStyle='rgba(15,148,136,.9)';sctx.lineWidth=2;function L(a,b){sctx.beginPath();sctx.moveTo(cx+(a[0]-0)*sc,by-(a[1]-ly)*sc);sctx.lineTo(cx+(b[0]-0)*sc,by-(b[1]-ly)*sc);sctx.stroke()}
          [['오른어깨','오른팔꿈치'],['오른팔꿈치','오른손목'],['왼어깨','왼팔꿈치'],['왼팔꿈치','왼손목'],['오른엉덩이','오른무릎'],['오른무릎','오른발목'],['왼엉덩이','왼무릎'],['왼무릎','왼발목']].forEach(function(e){L(r.J[e[0]],r.J[e[1]])});L(r.P,r.N);L(r.N,r.J['머리'])}}
      var mk=marks[j];sctx.fillStyle=mk===1?'rgba(15,148,136,.9)':mk===2?'rgba(194,65,12,.9)':'rgba(29,32,48,.55)';sctx.fillRect(X+4,Y+4,mk?22:40,18);sctx.fillStyle='#fff';sctx.font='bold 12px '+FF;sctx.fillText(mk===1?'✓':mk===2?'✗':'판정',X+8,Y+17);
      sctx.strokeStyle='#d6d9e6';sctx.lineWidth=1;sctx.strokeRect(X+0.5,Y+0.5,tw-1,th-1)}
    var ok=marks.filter(function(m){return m===1}).length,bad=marks.filter(function(m){return m===2}).length,el=document.querySelector('#kCheck .kpi:last-child b');if(el)el.textContent=(ok+bad)?Math.round(ok/(ok+bad)*100)+'% ('+ok+'/'+(ok+bad)+')':'—'}
  sheet.addEventListener('click',function(e){if(!marks.length)return;var r=sheet.getBoundingClientRect(),x=(e.clientX-r.left)*sheet.width/r.width,y=(e.clientY-r.top)*sheet.height/r.height,j=Math.floor(y/90)*6+Math.floor(x/160);if(j<marks.length){marks[j]=(marks[j]+1)%3;drawSheet()}});
  seg('[data-cd]',function(b){setDemo(b.getAttribute('data-cd'));frames=[];marks=[];$('kCheck').innerHTML='';$('insCheck').innerHTML='';sctx.clearRect(0,0,sheet.width,sheet.height)});
  seg('[data-cs]',function(b){sk=b.getAttribute('data-cs');if(frames.length)drawSheet()});
  $('ckOverlay').addEventListener('click',function(){overlay=!overlay;this.setAttribute('aria-pressed',overlay?'true':'false');if(frames.length)drawSheet()});
  $('ckFile').addEventListener('change',function(){var f=this.files&&this.files[0];if(!f)return;vid.innerHTML='';vid.src=URL.createObjectURL(f);vid.load();$('ckName').textContent='내 영상: '+f.name;frames=[];marks=[];document.querySelectorAll('[data-cd]').forEach(function(x){x.setAttribute('aria-pressed','false')})});
  $('ckGo').addEventListener('click',analyze);setDemo('demo_ease')}

/* ── 아바타·아웃트로 ── */
function avatars(){document.querySelectorAll('canvas[data-avatar]').forEach(function(c){var k=c.getAttribute('data-avatar'),x=clear(c,'#eef0f7'),px=P(x),f=clipFrame('idle',0);
  if(CHAR[k]){var rig=RIGS[CHAR[k].rig],S=c.width*1.3,r=fk(rig,f,'front',0),top=(r.J['머리'][1]+rig.head_r*HEADK*1.9)*S;drawChar(px,k,f,'front',{ox:c.width/2,gy:top+2,S:S})}})}
function outro(){var c=$('cOutro'),px=P(c.getContext('2d')),T=0,xs=[50,120,190];
  function draw(){clear(c);ground(px,0,240,132,0,1,false);var N=CL.jump.frame_count,i=Math.floor(T)%(N+10);i=Math.min(N-1,i);['haru','sia','moa'].forEach(function(k,j){drawChar(px,k,clipFrame('jump',i),'side',{ox:xs[j],gy:132,S:80})})}
  if(reduce){T=18;draw();return}addTick(c,function(dt){T+=dt*FPS;draw()});draw()}

function init(){avatars();hero();methods();duel();checker();outro();requestAnimationFrame(loop)}
return {init:init,compareSeg:compareSeg};
})();

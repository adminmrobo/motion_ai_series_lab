/* ══ 공통 B: 프롬프트 ══ */
(function(){var cur='code1';
var PR=[
 {t:'영상 도구용 첫·끝 장면과 프롬프트 설계',use:'Flow·니지저니 같은 도구로 동작 영상을 만들기 전에',tip:'꼭 거쳐야 할 가운데 자세가 있는지 먼저 묻는다. 있으면 영상을 둘로 나눈다.',
  p:'너는 AI 영상 제작 디렉터다. 아래 코드는 입문 자료 "6-3 사이를 채워라"의 실습 코드로, 첫 장면과 끝 장면 사이를 반복·섞기·위치 보간·각도 보간으로 채우고 정답(동작 라이브러리의 실제 중간 프레임)과 비교한다.\n\n- 만들 동작: 〔예) 하루가 웅크렸다가 점프해서 꼭대기에 이른다〕\n- 쓰는 도구: 〔예) Google Flow의 Frames to Video, 4초〕\n\n1. 이 동작의 첫 장면과 끝 장면 사이에 반드시 거쳐야 할 자세(가운데 키 포즈)가 있는지 판단하고, 있으면 몇 개의 영상으로 나눌지 정해 줘.\n2. 영상마다 첫 장면·끝 장면 그림이 지켜야 할 조건(같은 크기·위치·배경)을 써 줘.\n3. 영상마다 영어 프롬프트를 써 줘. 동작을 몸 부위별로 구체적으로 적고, "고정 카메라, 흰 배경, 글자 없음"을 넣어 줘.\n4. 결과 영상을 확인할 기준(멈춘 사이, 튄 사이, 겹침 흔적, 가운데 자세)을 표로 정리해 줘.'},
 {t:'내 영상 점검 결과 해석',use:'코드 2나 페이지 점검기로 잰 숫자가 무슨 뜻인지 모를 때',tip:'숫자와 함께 모아 보기 그림을 같이 보여 주면 훨씬 정확하게 해석해 준다.',
  p:'아래 코드 2(AI 영상 프레임 점검기)로 내 영상을 점검했다. 결과는 다음과 같다.\n\n- 프레임 수: 〔 〕, 멈춘 사이: 〔 〕, 튄 사이: 〔 〕, 겹침 흔적: 〔 〕%p\n- 뼈대와 맞는 프레임: 〔 〕/〔 〕\n- 영상 내용: 〔예) 하루가 반 걸음 걷는 4초 영상, Flow로 만듦〕\n\n1. 각 숫자가 무엇을 뜻하는지, 이 영상에서 어떤 문제를 의심해야 하는지 설명해 줘.\n2. 문제가 있다면 첫·끝 장면, 프롬프트, 영상 길이 가운데 무엇을 먼저 바꿔 볼지 순서를 정해 줘.\n3. 이 점검기가 못 잡는 문제(손가락, 얼굴, 옷 색 바뀜 등)를 알려 주고, 어떻게 확인할지 알려 줘.'},
 {t:'점검기를 내 영상에 맞게 고치기',use:'배경이 흰색이 아니거나 캐릭터가 여럿인 영상을 점검할 때',tip:'영상 한 장면을 캡처해 함께 보여 주면 임계값을 더 잘 정해 준다.',
  p:'아래 코드 2는 흰 배경의 캐릭터 한 명 영상을 가정하고, 밝기 차이와 흐린 회색 픽셀로 멈춤·튐·겹침을 잰다.\n\n- 내 영상: 〔예) 어두운 연구실 배경, 캐릭터 3명〕\n\n1. 배경이 어둡거나 복잡할 때 이 지표들이 어떻게 틀어지는지 설명해 줘.\n2. 배경을 빼고 캐릭터만 재도록 코드를 고쳐 줘(첫 프레임 배경 빼기, 또는 색으로 캐릭터 영역 찾기).\n3. 캐릭터가 여럿일 때 사람마다 따로 재는 방법을 제안해 줘.\n4. 고친 코드를 내가 확인할 수 있도록 작은 예시 영상을 만들어 시험하는 부분도 넣어 줘.'},
 {t:'가운데 키 포즈 찾기',use:'새 동작을 몇 장면으로 나눠 영상으로 만들지 정할 때',tip:'AI가 고른 가운데 자세는 반드시 6-1 라이브러리 재생기나 내 몸으로 직접 따라 해 보고 확인한다.',
  p:'아래 코드 1은 첫·끝 장면만으로 사이를 채울 때의 오차를 재고, 가운데 키 포즈를 하나 더 주면 오차가 얼마나 줄어드는지 보여 준다.\n\n- 새 동작: 〔예) 앉았다 일어서서 손을 흔든다〕\n\n1. 이 동작을 사람이 할 때 꼭 거치는 자세들을 순서대로 써 줘.\n2. 그 가운데 첫·끝 장면만으로는 계산이나 AI가 짐작하기 어려운 자세를 골라 이유를 설명해 줘.\n3. 코드 1의 CLIPS 형식(K(...) 각도)으로 그 자세들의 키 포즈를 써 줘.\n4. 영상 도구로 만들 때 몇 개의 영상으로 나눌지, 각 영상의 첫·끝 장면을 정해 줘.'}];
function render(){var c=CODE[cur];document.getElementById('prompts').innerHTML=PR.map(function(o,i){return '<article class="pcard"><h4>'+o.t+'</h4><div class="use">'+o.use+'</div><pre>'+o.p.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'\n\n[아래에 '+(cur==='code1'?'코드 1 (사이 채우기 비교)':'코드 2 (영상 점검기)')+'가 함께 붙습니다]</pre><div class="tip">팁 · '+o.tip+'</div><button class="bt" data-pi="'+i+'">프롬프트 + 코드 복사</button></article>'}).join('');
  document.querySelectorAll('#prompts [data-pi]').forEach(function(b){b.addEventListener('click',function(){var o=PR[+b.getAttribute('data-pi')];CODE.copy(o.p+'\n\n```python\n'+c.text+'\n```','프롬프트와 코드를 복사했습니다')})})}
var bs=document.querySelectorAll('#prompt [data-pcode]');bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});cur=b.getAttribute('data-pcode');render()})});
render()})();

/* ══ 공통 C: 용어 사전 ══ */
var GL={
 "사이 프레임":["사이 프레임 (In-between frame)","애니메이션","두 키 포즈 사이에 들어가는 그림. 계산으로 채우거나 AI가 생성한다.","methods"],
 "섞기":["섞기 (Cross-fade, Blending)","영상","두 그림의 픽셀을 비율대로 섞는 것. 움직이는 부분은 두 자세가 겹쳐 흐리게 보인다.","methods"],
 "위치 보간":["위치 보간 (Position interpolation)","애니메이션","관절 좌표를 곧게 섞는 것. 관절이 직선으로 움직여 팔다리가 짧아진다.","methods"],
 "각도 보간":["각도 보간 (Angle interpolation)","애니메이션","관절 각도를 섞고 뼈 길이로 다시 계산하는 것. 뼈 길이가 지켜진다(6-1).","methods"],
 "가운데 키 포즈":["가운데 키 포즈 (Breakdown pose)","애니메이션","첫·끝 장면 사이에서 꼭 거쳐야 하는 자세. 애니메이터는 이것을 따로 그려 둔다.","duel"],
 "생성":["생성 (Generation)","AI","주어진 장면을 섞는 대신, 학습한 것을 바탕으로 새 픽셀을 그려 내는 것.","ai"],
 "Frames to Video":["Frames to Video","영상 생성","Google Flow에서 첫 장면(과 끝 장면) 그림을 주고 그 사이를 채워 영상을 만드는 방식.","ai"],
 "멈춘 사이":["멈춘 사이 (Still interval)","영상 점검","바로 앞 프레임과 거의 같은 프레임 사이. 많으면 반복한 영상이다.","check"],
 "튄 사이":["튄 사이 (Jump)","영상 점검","평소의 3배 넘게 크게 바뀐 프레임 사이. 몸이 갑자기 다른 자리로 간 흔적이다.","check"],
 "겹침 흔적":["겹침 흔적 (Ghosting)","영상 점검","가운데 프레임에서 흐린 회색 픽셀이 늘어난 정도. 두 장면을 섞기만 한 영상에서 크다.","check"]};
(function(){var SEC={methods:'2 네 가지 계산',duel:'3 대결',ai:'4 AI가 채우는 법',check:'5 내 영상 점검'};
  var rows=Object.keys(GL).map(function(k){var g=GL[k],m=g[0].match(/^(.*?)\s*\((.*)\)\s*$/);
    return '<tr><td><b>'+(m?m[1]:g[0])+'</b></td><td>'+(m?m[2]:'')+'</td><td>'+g[2]+'</td><td><a href="#'+g[3]+'">'+SEC[g[3]]+'</a></td></tr>'});
  document.getElementById('termTable').innerHTML='<thead><tr><th>용어</th><th>영어</th><th>뜻</th><th>처음 나온 곳</th></tr></thead><tbody>'+rows.join('')+'</tbody>'})();
(function(){var b=document.getElementById('heroLive'),st=document.getElementById('heroStage');if(!b||!st)return;
  if(!st.querySelector('img.cover')){b.remove();return}
  b.addEventListener('click',function(){var on=st.classList.toggle('live');b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'표지 보기':'움직여 보기'});})();
APP.init();
Gloss(GL,{scope:'section.level, header.hero',skip:['codepanel','prompts','series','str','reflist','prereq','quiz','common','formula','readout','datarow','cast','tagline','sys','dl','film','eq','pal','kpis'],noAuto:[]});

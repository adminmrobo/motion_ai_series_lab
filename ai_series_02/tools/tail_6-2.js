/* ══ 공통 B: 프롬프트 ══ */
(function(){var cur='code1';
var PR=[
 {t:'내 캐릭터 시트 만들기',use:'새 캐릭터를 조각 붙이기나 그림 생성에 쓰기 전에',tip:'키와 머리 크기 비율을 숫자로 적으면 AI가 비율을 덜 바꾼다.',
  p:'너는 16비트 픽셀아트 캐릭터 디자이너다. 아래 코드는 입문 자료 "6-2 키 포즈를 픽셀 캐릭터로"의 실습 코드다. 막대 인형의 각도 표(6-1 동작 라이브러리)에 캐릭터 그림을 입힌다.\n\n- 내 캐릭터: 〔이름, 나이대, 성격 한 줄〕\n- 겉모습: 〔머리 모양·색, 옷, 소품〕\n- 몸: 〔키 cm, 머리가 키의 몇 %인지, 다리가 긴 편/짧은 편〕\n\n1. 앞·옆·뒤 세 방향 캐릭터 시트의 요구 사항을 표로 써 줘(방향마다 보여야 할 것, 가려지는 것).\n2. 16비트 느낌을 지키는 팔레트를 12~16색으로 제안하고, 색마다 쓰임(피부·머리·그림자·외곽선)을 적어 줘.\n3. 그림 생성 AI에 넣을 영어 프롬프트를 앞·옆·뒤 각각 써 줘. "흰 단색 배경, 같은 크기, 같은 자세(차렷)"를 반드시 넣어 줘.\n4. 코드의 CHAR에 넣을 색 값(16진수)을 같은 형식으로 써 줘.'},
 {t:'포즈 맵으로 그림 만들기',use:'포즈 맵 PNG를 그림 생성 AI에 넣을 때',tip:'도구마다 포즈 맵을 받는 방법이 다르다. 쓰는 도구 이름을 적으면 메뉴 위치까지 알려 준다.',
  p:'너는 그림 생성 AI 실무자다. 아래 코드가 만든 포즈 맵(검은 바탕에 OpenPose 색 막대, 1024×1024)과 캐릭터 참고 그림으로 같은 자세의 캐릭터 그림을 만들고 싶다.\n\n- 쓰는 도구: 〔예) ComfyUI + ControlNet OpenPose, 또는 포즈 그림을 참고로 받는 다른 서비스〕\n- 캐릭터: 〔예) 16비트 픽셀아트 소녀 하루, 분홍 쪽머리, 라벤더 후드와 흰 가운〕\n\n1. 포즈 맵, 캐릭터 참고 그림, 글 프롬프트를 함께 넣는 순서를 단계별로 알려 줘.\n2. 포즈 맵의 영향을 얼마나 세게 줄지(강도) 정하는 기준과, 너무 셀 때·약할 때 생기는 문제를 알려 줘.\n3. 결과 그림을 확인하는 체크리스트(왼팔·오른팔이 바뀌지 않았나, 머리 크기 비율이 캐릭터와 맞나, 손가락)를 써 줘.\n4. 픽셀아트 느낌을 살리는 후처리(축소, 팔레트 맞추기)를 짧게 알려 줘.'},
 {t:'스프라이트 시트를 게임에 넣기',use:'코드 2가 만든 스프라이트 시트를 게임 엔진에서 쓸 때',tip:'엔진 이름과 버전을 적는다. 프레임 크기(가로×세로 픽셀)를 꼭 함께 알려 준다.',
  p:'너는 2D 게임 개발 강사다. 아래 코드가 만든 스프라이트 시트(걷기 24프레임, 한 장에 8×3 배치)를 〔예) Godot 4, Unity, Phaser〕에서 쓰고 싶다.\n\n1. 시트를 가져와 프레임을 자르는 방법을 단계별로 알려 줘(프레임 크기, 여백, 순서).\n2. 1초 24프레임으로 반복 재생하고, 캐릭터가 앞으로 걸어가게 하려면 무엇을 맞춰야 하는지(6-1의 1초 이동 거리) 알려 줘.\n3. 픽셀아트가 흐려지지 않게 하는 설정(필터, 정수배 확대)을 알려 줘.\n4. 서 있기·뛰기·점프로 상태를 바꾸는 간단한 상태 전환표를 만들어 줘.'},
 {t:'변신 영상 첫·끝 장면 점검',use:'Google Flow 같은 도구에 첫 장면·끝 장면을 넣기 전에',tip:'결과 영상에서 포즈가 바뀌었다면 프롬프트의 "same pose" 문장을 앞쪽으로 옮겨 본다.',
  p:'너는 AI 영상 제작 디렉터다. 아래 코드로 변신 영상의 첫 장면(막대 인형 X1)과 끝 장면(픽셀 캐릭터 하루)을 같은 포즈로 만들었다. 두 그림을 첫·끝 장면으로 받아 사이를 채우는 영상 도구(예: Google Flow의 Frames to Video)에 넣으려 한다.\n\n1. 두 그림이 지켜야 할 조건(같은 화면 크기, 같은 위치, 같은 배경, 같은 포즈)을 체크리스트로 써 줘.\n2. 변신 방식만 다른 영어 프롬프트 3개(빛이 아래에서 위로, 픽셀이 흩어졌다 모이며, 실루엣이 채워지며)를 써 줘.\n3. 영상 길이(4·6·8초)에 따라 무엇이 달라지는지 알려 줘.\n4. 결과 영상을 6-6처럼 다시 막대 인형으로 되돌려 포즈를 확인하는 방법을 짧게 알려 줘.'}];
function render(){var c=CODE[cur];document.getElementById('prompts').innerHTML=PR.map(function(o,i){return '<article class="pcard"><h4>'+o.t+'</h4><div class="use">'+o.use+'</div><pre>'+o.p.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'\n\n[아래에 '+(cur==='code1'?'코드 1 (포즈 맵과 첫·끝 장면)':'코드 2 (조각 붙이기)')+'가 함께 붙습니다]</pre><div class="tip">팁 · '+o.tip+'</div><button class="bt" data-pi="'+i+'">프롬프트 + 코드 복사</button></article>'}).join('');
  document.querySelectorAll('#prompts [data-pi]').forEach(function(b){b.addEventListener('click',function(){var o=PR[+b.getAttribute('data-pi')];CODE.copy(o.p+'\n\n```python\n'+c.text+'\n```','프롬프트와 코드를 복사했습니다')})})}
var bs=document.querySelectorAll('#prompt [data-pcode]');bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});cur=b.getAttribute('data-pcode');render()})});
render()})();

/* ══ 공통 C: 용어 사전 ══ */
var GL={
 "조각 붙이기":["조각 붙이기 (Cutout animation, 2D skeletal animation)","애니메이션","캐릭터 그림을 머리·몸통·팔다리 조각으로 나눠 뼈대에 매달고, 뼈의 각도대로 돌려 움직이는 방법.","two"],
 "캐릭터 시트":["캐릭터 시트 (Character sheet, Turnaround)","애니메이션","한 캐릭터를 앞·옆·뒤에서 같은 크기로 그린 기준 그림. 그리는 사람과 AI가 모두 이것을 기준으로 삼는다.","sheet"],
 "팔레트":["팔레트 (Palette)","픽셀아트","그림에 쓰는 색의 목록. 16비트 게임 그림은 캐릭터 하나에 십수 가지 색만 썼다.","sheet"],
 "외곽선":["외곽선 (Outline)","픽셀아트","조각의 테두리를 어두운 색 한 픽셀로 둘러 모양을 또렷하게 하는 기법.","sheet"],
 "포즈 맵":["포즈 맵 (Pose map, OpenPose skeleton image)","그림 생성","검은 바탕에 뼈마다 정해진 색으로 관절을 이은 그림. 그림 생성 AI에게 자세를 알려 주는 조건 그림이다.","pose"],
 "포즈 조건":["포즈 조건 생성 (Pose-conditioned generation)","그림 생성","글 프롬프트에 더해 포즈 맵을 함께 받아 그 자세로 그림을 만드는 방법. ControlNet이 대표적이다.","two"],
 "참고 그림":["참고 그림 (Reference image)","그림 생성","캐릭터의 얼굴·옷·화풍을 알려 주려고 함께 넣는 그림.","two"],
 "스프라이트 시트":["스프라이트 시트 (Sprite sheet)","게임","한 동작의 프레임 그림을 한 장에 격자로 모아 놓은 그림. 게임은 이 그림을 잘라 차례로 보여 준다.","cut"],
 "첫 장면":["첫 장면·끝 장면 (First and last frames)","영상 생성","영상 도구에 시작 그림과 끝 그림을 주고 그 사이를 채우게 하는 방식. Google Flow의 Frames to Video.","morph"],
 "회전":["회전 (Rotation)","수학","점을 한 점을 중심으로 돌리는 것. 조각의 모서리는 뼈의 방향과 그 수직 방향으로 표현하면 뼈를 따라 함께 돈다.","cut"]};
(function(){var SEC={two:'2 두 길',sheet:'3 캐릭터 시트',cut:'4 조각 붙이기',pose:'5 포즈 맵',morph:'7 첫·끝 장면'};
  var rows=Object.keys(GL).map(function(k){var g=GL[k],m=g[0].match(/^(.*?)\s*\((.*)\)\s*$/);
    return '<tr><td><b>'+(m?m[1]:g[0])+'</b></td><td>'+(m?m[2]:'')+'</td><td>'+g[2]+'</td><td><a href="#'+g[3]+'">'+SEC[g[3]]+'</a></td></tr>'});
  document.getElementById('termTable').innerHTML='<thead><tr><th>용어</th><th>영어</th><th>뜻</th><th>처음 나온 곳</th></tr></thead><tbody>'+rows.join('')+'</tbody>'})();
(function(){var b=document.getElementById('heroLive'),st=document.getElementById('heroStage');if(!b||!st)return;
  if(!st.querySelector('img.cover')){b.remove();return}
  b.addEventListener('click',function(){var on=st.classList.toggle('live');b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'표지 보기':'움직여 보기'});
  var hb=document.getElementById('heroBones');if(hb)hb.addEventListener('click',function(){if(!st.classList.contains('live')){st.classList.add('live');b.setAttribute('aria-pressed','true');b.textContent='표지 보기'}});})();
APP.init();
Gloss(GL,{scope:'section.level, header.hero',skip:['codepanel','prompts','series','str','reflist','prereq','quiz','common','formula','readout','datarow','cast','tagline','sys','dl','film','eq','pal'],noAuto:[]});

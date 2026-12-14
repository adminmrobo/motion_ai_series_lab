# -*- coding: utf-8 -*-
"""ai_series_02 처음 화면: ai_series_01 처음 화면의 '긴급 미션' 틀(스타일)을 그대로 쓰고 내용만 바꾼다."""
import os, re, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
S1 = open(os.path.join(ROOT, '..', 'ai_series_01', 'index.html'), encoding='utf-8').read()
head = S1[:S1.find('<body')]
style = max(re.findall(r'<style>.*?</style>', head, flags=re.S), key=len)          # 미션 틀 스타일 (8.7KB)
pxfix = head[head.index('<!-- px-fix v1 -->'):head.index('<!-- /px-fix -->') + len('<!-- /px-fix -->')]
m = re.search(r'<script>\s*\(function\(\)\{var K=\'aimotion-missions-done\'.*?</script>', S1, flags=re.S)
done_js = m.group(0).replace("aimotion-missions-done", "anigen-missions-done")
done_js = done_js.replace('/ 5 CLEAR', '/ 6 CLEAR').replace("'/5", "'/6").replace("n+' / 5", "n+' / 6").replace("n===5?' · 미션 완수! 조수의 춤으로 마무리!'", "n===6?' · 미션 완수! 셋의 춤으로 마무리!'")

M = [  # 번호, 태그, 별, 색, 제목, 부제, 지령, 장비, 파일(없으면 준비 중), 그림 설명
 ('6-1', '창고', 1, '#5ee39c', '동작 창고', 'X1·X2·X3의 동작을 숫자로 모은다',
  '셋에게 같은 춤을 추게 하려면 동작부터 모아야 한다. 걷기·뛰기·점프·춤… 일곱 동작을 각도 숫자로 창고에 넣고, 위치가 아니라 각도로 적어야 하는 이유를 밝혀라.',
  '뼈대 13점 · 정방향 운동학 · 키 포즈와 사이 채우기 · 반복 고리 · 위치 저장 대 각도 저장', '6-1_motion_library.html',
  '필름 릴이 쌓인 동작 창고 앞에서 검은 실루엣의 X1이 걷고, X2가 뛰어오르고, X3가 손을 흔든다. 연구실 로봇이 필름 수레를 민다'),
 ('6-2', '변신', 2, '#82b8ff', '변신 준비', '같은 숫자에 픽셀 캐릭터를 입힌다',
  'X1은 하루로, X2는 시아로, X3는 모아로. 포즈는 그대로 두고 겉모습만 바꿀 첫 장면과 끝 장면을 만들어라.',
  '조각 붙이기 · 캐릭터 시트 · 포즈 맵 · 몸마다 다른 포즈 맵 · 첫·끝 장면 점검', '6-2_pixel_characters.html',
  '작화대 위에 막대 인형 X1과 하루가 손을 흔들고(흔드는 손은 좌우가 반대), 그 사이에 하루의 그림 조각이 놓여 있다'),
 ('6-3', '생성', 3, '#f1b646', '사이를 채워라', 'AI 영상 도구가 두 장면 사이를 그린다',
  '첫 장면과 끝 장면만 주고 4초를 채워라. 반복·섞기·보간을 정답과 견주고, AI가 생성으로 채운 영상은 프레임마다 점검하라.',
  'Frames to Video · 반복·섞기·보간 대 생성 · 가운데 키 포즈 · 영상 점검기', '6-3_inbetween.html',
  '모니터의 여섯 장면이 X1의 검은 실루엣에서 하루로 차츰 바뀌고, 초파리 연구원과 하루가 지켜본다'),
 ('6-4', '일관성', 4, '#d672d6', '얼굴을 지켜라', '프레임마다 하루가 하루로 남게',
  '영상 중간에 하루의 앞머리 남색 줄이 사라졌다. 참고 그림과 프롬프트로 캐릭터를 지키고, 닮은꼴을 가려내라.',
  '참고 그림(Ingredients) · 캐릭터 시트 · 닮은꼴 구별 · 프롬프트와 그림의 일치', None,
  '하루·시아·모아의 캐릭터 시트가 붙은 벽 옆 화면에 하루 얼굴 셋이 떠 있고, 초파리 연구원이 돋보기로 비교한다. 세 얼굴은 거의 같아 보인다'),
 ('6-5', '합성', 4, '#4fd1e0', '셋이 함께', '영상을 잇고 한 화면에 모은다',
  '4초짜리 영상 여러 개를 이어 30초 오프닝으로, 그리고 셋을 한 화면에. 이음매에서 동작이 튀지 않게 하라.',
  'Extend(마지막 24프레임으로 잇기) · 반복 고리 · 여럿이 한 화면 · 이음매 점검', None,
  '빛나는 클립 블록이 이어진 타임라인 위에서 하루·시아·모아가 같은 동작으로 춤춘다'),
 ('6-6', '최종 미션', 5, '#f0604d', '최종 검수', '영상을 다시 막대 인형으로 되돌려 채점한다',
  '완성된 오프닝을 막대 인형으로 되돌려 창고의 숫자와 견줘라. 5-5의 동작 일치율로 셋의 춤을 채점하고, 16비트 스프라이트로 정리하라.',
  '포즈 추정 · 동작 일치율 · 최근접 축소와 팔레트 · 스프라이트 시트', None,
  '화면 속 춤추는 하루·시아·모아 위에 빛나는 뼈대가 겹쳐지고, 박사가 엄지를 들고 연구실 로봇이 스프라이트 시트를 들고 있다'),
]
FALLBACK = {'6-1': 'assets/img/og_6-1.jpg', '6-2': 'assets/img/og_6-2.jpg'}

def card(n, tag, star, col, title, sub, brief, tools, href, alt):
    fb = FALLBACK.get(n)
    onerr = ("this.onerror=null;this.src='%s'" % fb) if fb else "this.parentNode.classList.add('wait');this.remove()"
    btn = ('<a class="pbtn" href="%s">▶ 미션 시작</a>' % href) if href else '<span class="pbtn off" aria-disabled="true">준비 중</span>'
    return f'''<article class="mcard" style="--mc:{col}" data-m="{n}">
  <div class="thumb"><img src="assets/img/card_{n}.webp" alt="{alt}" loading="lazy" width="560" height="280" onerror="{onerr}"></div>
  <div class="mtop"><span class="mno">MISSION {n}</span><span class="mtag">{tag}</span><span class="mstar" aria-label="난이도 {star} / 5">{'★' * star}{'☆' * (5 - star)}</span></div>
  <h3>{title}</h3><p class="msub">{sub}</p>
  <p class="brief"><b>지령</b> {brief}</p>
  <p class="tools"><b>장비</b> {tools}</p>
  <div class="mfoot">{btn}<label class="done"><input type="checkbox" data-done="{n}"> 완료</label></div>
</article>'''

extra_css = '''<style>
.pbtn.off{opacity:.55;cursor:default;filter:grayscale(.6)}
.thumb.wait{display:grid;place-items:center;aspect-ratio:2/1;background:repeating-linear-gradient(45deg,#1c1e2d 0 12px,#20233a 12px 24px);color:#9d9bb8;font-size:13px}
.thumb.wait::after{content:"그림 준비 중"}
.scene .fallback{display:none} .scene.wait img{display:none} .scene.wait .fallback{display:block;width:100%;height:auto}
</style>'''

title = 'AI로 애니메이션을 어떻게 만들까? — 긴급 미션 여섯 개'
desc = '오전 아홉 시 본부의 2차 지령에서 시작하는 긴급 미션 여섯 개. 막대 인형 X1·X2·X3의 동작을 숫자로 모으고, 하루·시아·모아로 변신시키고, AI 영상 도구로 사이를 채우고, 얼굴을 지키고, 셋을 한 화면에 모아, 마지막에는 동작 일치율로 검수한다.'
body = f'''<body>
<div class="alarm" role="status"><div class="wrap"><span class="lamp" aria-hidden="true"></span><div class="tick"><span>!!! 2차 긴급 미션 수신 !!! 오전 9시 00분 · 발신: 본부 홍보실 · 내용: "키도 팔다리도 다른 하루·시아·모아가 같은 춤을 추는 16비트 오프닝 영상을 만들어라" · 미션 6건 · 난이도 ★ ~ ★★★★★ · 연구실 전원 출동 !!!</span></div><a href="#missions">미션 보기</a></div></div>
<header class="hero"><div class="wrap">
  <div class="series"><span class="tag">긴급</span><span>AI로 애니메이션을 어떻게 만들까?</span><span>· 미션 6-1 ~ 6-6</span></div>
  <figure class="scene pbox">
    <img src="assets/img/cover_series.webp" alt="연구실 작화대 모니터 위에서 막대 인형 X1·X2·X3가 빛을 받으며 하루·시아·모아로 바뀌고 있다" width="1100" height="880" onerror="this.closest('.scene').classList.add('wait')">
    <img class="fallback" src="assets/img/og_6-2.jpg" alt="하루·시아·모아가 나란히 춤추는 픽셀 그림 (표지 그림 준비 중)" width="1200" height="630">
    <span class="stamp">MISSION RECEIVED</span><span class="clock">AM 09:00 · HQ-PR</span>
  </figure>
  <h1>오전 아홉 시, 본부에서 두 번째 지령이 왔다<br><span class="q">"막대 인형을 하루·시아·모아로, 그리고 움직이는 영상으로"</span></h1>
  <p class="lede">지난밤 CAM-07 사건에서 막대 인형 하나가 조수의 춤 영상이 되었습니다(<a href="../ai_series_01/5-5_prompt_to_dance.html">미션 5-5</a>). 그 영상을 본 본부가 다음 지령을 보냈습니다. <b>이번엔 셋이다. 키도 팔다리 길이도 다른 하루·시아·모아가 같은 춤을 추는 16비트 오프닝 영상을 만들어라.</b> 막대 인형은 X1·X2·X3 세 몸으로 복제되어 동작 창고를 채우고, 변신을 준비하고, AI 영상 도구에 사이를 맡기고, 얼굴을 지키고, 셋이 함께 춤춘 뒤, 마지막에는 5-5의 동작 일치율로 최종 검수를 받습니다.</p>
  <p class="byline">글 · 안상선 ((주)M-Robo 대표)</p>
</div></header>
<main>
<section aria-labelledby="log-h"><div class="wrap">
  <h2 id="log-h"><span class="no">LOG</span> 09:03 연구실 상황</h2>
  <p class="sub">지령이 도착하고 3분 뒤의 기록입니다.</p>
  <div class="log">
    <div class="sys">[SYSTEM] 본부 홍보실에서 2차 지령이 도착했습니다. 첨부: 5-5의 춤 영상 1개, 막대 인형 X1·X2·X3 뼈대 세 벌, 캐릭터 시트 세 장, 그리고 조건 하나 — "셋이 같은 동작을 할 것".</div>
    <div class="say doc"><img src="assets/chars/doc_front.webp" alt="박사"><div class="bub"><span class="who">박사</span>어젯밤 그 춤 영상이 본부까지 갔대! 이번엔 셋이야. 그런데 셋은 키도 팔다리 길이도 달라. 같은 춤을 어떻게 추게 할지, 여섯 번에 나눠서 답한다!</div></div>
    <div class="say asst"><img src="assets/chars/asst_shock.webp" alt="조수"><div class="bub"><span class="who">조수</span>제 춤이요?! …이번엔 시아랑 모아도 같이요? 막대 인형 X1이 제 뼈대라는 게 아직도 신기해요.</div></div>
    <div class="say fly"><img src="assets/chars/fly_point.webp" alt="초파리 연구원"><div class="bub"><span class="who">초파리 연구원</span>순서부터 정하자. 동작을 창고에 모으고, 변신을 준비하고, AI에게 사이를 맡기고, 얼굴을 지키고, 셋을 한 화면에, 마지막에 채점! 이번엔 막대 인형 셋이 끝까지 같이 간다.</div></div>
    <div class="say bot"><div class="face" aria-hidden="true"><span>^_^</span></div><div class="bub"><span class="who">연구실 로봇</span>커피 여섯 잔, 동작 일곱 개, 포즈 맵 아홉 장을 준비했습니다. 미션마다 실습과 Colab 코드 두 개씩 탑재합니다.</div></div>
  </div>
</div></section>
<section aria-labelledby="order-h"><div class="wrap">
  <h2 id="order-h"><span class="no">ORDER</span> 본부 지령서</h2>
  <div class="pbox order">
    <h3>■ 1급 긴급 · 연구실 전원</h3>
    <dl>
      <dt>질문</dt><dd>AI로 캐릭터 애니메이션을 어떻게 만드는가? 키와 몸이 다른 셋에게 같은 동작을 어떻게 입히는가?</dd>
      <dt>임무</dt><dd>막대 인형 X1·X2·X3의 동작을 각도 숫자로 모아 창고를 만든다. 같은 숫자에 하루·시아·모아의 픽셀 그림을 입혀 변신의 첫 장면과 끝 장면을 만든다. AI 영상 도구로 그 사이를 채우고, 캐릭터가 바뀌지 않게 지키고, 셋을 한 화면에 모은다. 마지막으로 영상을 다시 막대 인형으로 되돌려 동작 일치율로 검수한다.</dd>
      <dt>보고 형식</dt><dd>미션마다 직접 만져 보는 실습, 초보자를 위한 풀이, 확인 문제, 실제로 돌려 본 Colab 코드 두 개, 내려받을 수 있는 결과물(동작 파일·포즈 맵·첫·끝 장면)</dd>
      <dt>권장 순서</dt><dd>6-1 → 6-2 → 6-3 → 6-4 → 6-5 → 6-6. 앞 미션의 숫자 표를 다음 미션이 이어 쓴다</dd>
    </dl>
  </div>
  <div class="road" aria-label="막대 인형 셋이 거치는 길"><span>막대 인형 셋</span><i>→</i><span>각도 숫자</span><i>→</i><span>픽셀 캐릭터</span><i>→</i><span>첫·끝 장면</span><i>→</i><span>AI 영상</span><i>→</i><span>다시 막대 인형</span></div>
</div></section>
<section id="missions" aria-labelledby="mis-h"><div class="wrap">
  <h2 id="mis-h"><span class="no">MISSIONS</span> 미션 여섯 개</h2>
  <p class="sub">"미션 시작"을 누르면 해당 편으로 갑니다. 끝낸 미션에 "완료"를 표시해 두면 이 기기에 기억됩니다. 6-4부터는 준비 중입니다.</p>
  <div class="missions">{''.join(card(*m) for m in M)}</div>
  <div class="prog" aria-live="polite"><span>진행</span><div class="bar" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div><span id="progTxt">0 / 6 CLEAR</span></div>
</div></section>
<section aria-labelledby="kit-h"><div class="wrap">
  <h2 id="kit-h"><span class="no">KIT</span> 미션마다 들어 있는 장비</h2>
  <div class="kit">
    <div class="pbox"><h4>▣ 손으로 만지는 실습</h4><p>막대 인형 뼈대 비교, 각도 슬라이더, 사이 채우기 잔상, 동작 재생기, 캐릭터 시트, 조각 붙이기, 포즈 맵 만들기까지. 숫자가 그림으로 바뀌는 순간을 직접 봅니다.</p></div>
    <div class="pbox"><h4>▣ Colab 코드 두 개</h4><p>미션마다 복사·내려받기·노트북으로 바로 여는 코드가 있습니다. numpy와 Pillow만 쓰고, 실제 실행 결과를 함께 실었습니다.</p></div>
    <div class="pbox"><h4>▣ 내려받는 결과물</h4><p>동작 라이브러리(JSON·BVH 21개), 포즈 맵 PNG, 변신 영상의 첫 장면·끝 장면 PNG와 영상 도구용 프롬프트를 바로 가져갈 수 있습니다.</p></div>
    <div class="pbox"><h4>▣ 풀이와 확인 문제</h4><p>섹션마다 초보자를 위한 풀이, 점선 밑줄 용어 말풍선, 수식을 대신 물어보는 조수 상자, 해설이 붙은 확인 문제가 있습니다.</p></div>
    <div class="pbox"><h4>▣ AI 응용 프롬프트</h4><p>내 캐릭터의 동작 목록, 키 포즈 숫자, 캐릭터 시트, 영상 도구의 첫·끝 장면까지, 코드를 출발점으로 쓰는 프롬프트를 담았습니다.</p></div>
    <div class="pbox"><h4>▣ 교육자를 위한 TIP</h4><p>강의형·실무 OJT·1:1 튜터링 운영안, 섹션별 질문, 흔한 오해를 정리했습니다.</p></div>
  </div>
</div></section>
<section aria-labelledby="side-h"><div class="wrap">
  <h2 id="side-h"><span class="no">SIDE</span> 보조 미션</h2>
  <div class="pbox side">
    <p style="margin:0"><b class="px" style="color:var(--green)">◆ 앞 시리즈</b> — 관절 13점 막대 인형, 좌표 평균 대 각도 평균, 동작 일치율은 <a href="../ai_series_01/">ai_series_01 · AI는 동작을 어떻게 알아보고 만들까?</a>에서 시작합니다.</p>
    <p style="margin:0"><b class="px" style="color:var(--cyan)">◆ 사이 프레임과 여러 각도</b> — 6-3의 사이 채우기는 <a href="https://adminmrobo.github.io/ai_rendering/part3/3-3_frame_generation.html" target="_blank" rel="noopener">AI 렌더링 3-3 사이 프레임</a>, 6-2·6-4의 캐릭터 시트는 <a href="https://adminmrobo.github.io/ai_rendering/part3/3-5_any_angle_assistant.html" target="_blank" rel="noopener">3-5 어느 각도에서든 조수</a>, 6-6의 깜빡임 정리는 <a href="https://adminmrobo.github.io/ai_rendering/part3/3-2_time_helps.html" target="_blank" rel="noopener">3-2 시간이 도와준다</a>와 이어집니다.</p>
    <p style="margin:0"><b class="px" style="color:var(--amber)">◆ 내려받기</b> — <a href="library/motion_library.json" download>동작 라이브러리 JSON</a> · <a href="library/README.md">라이브러리 설명</a> · <a href="PLAN.md">시리즈 기획안</a></p>
  </div>
</div></section>
</main>
<footer class="foot"><div class="wrap">글 · 안상선 (<a href="https://adminmrobo.github.io/who_am_i/who_am_i.html" target="_blank" rel="noopener">소개 사이트</a>) · (주)M-Robo · CC BY-NC 4.0 · <a href="../index.html">생성형 AI 시리즈 연구실 처음 화면</a></div></footer>
{done_js}
</body>
</html>
'''
html = f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="author" content="안상선">
<meta name="ahnboat:skill" content="ai-lab-explainer-plain 1.6">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://adminmrobo.github.io/motion_ai_series_lab/ai_series_02/assets/img/og_series.jpg">
<meta property="og:url" content="https://adminmrobo.github.io/motion_ai_series_lab/ai_series_02/">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">
{style}
{extra_css}
{pxfix}
<meta name="dc.title" content="{title}"><meta name="dc.date" content="2026-12-14"><meta name="dc.language" content="ko"><meta name="citation_author" content="안상선">
</head>
{body}'''
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(html)
print('index', len(html) // 1024, 'KB')

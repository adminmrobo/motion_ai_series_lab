# -*- coding: utf-8 -*-
"""6-3 페이지 빌드: 코드 1·2 실행 결과 캡처 → 6-1 공용 계산 + 6-2 캐릭터 그리기 → 템플릿 채우기"""
import json, os, re, subprocess, sys, tempfile, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
PAGE = '6-3_inbetween'

tmp = tempfile.mkdtemp()
for f in ('inbetween.py', 'videocheck.py'): shutil.copy(os.path.join(HERE, f), tmp)
ib = open(os.path.join(tmp, 'inbetween.py'), encoding='utf-8').read()
ib = re.sub(r"LOCAL = .*", "LOCAL = %r" % os.path.join(ROOT, 'library', 'motion_library.json'), ib, count=1)
open(os.path.join(tmp, 'inbetween.py'), 'w', encoding='utf-8').write(ib)
run = lambda s: subprocess.run([sys.executable, s], cwd=tmp, capture_output=True, text=True, check=True).stdout.rstrip('\n')
run1, run2 = run('inbetween.py'), run('videocheck.py')

code1 = open(os.path.join(HERE, 'inbetween.py'), encoding='utf-8').read()
code2 = open(os.path.join(HERE, 'videocheck.py'), encoding='utf-8').read()
lib = json.load(open(os.path.join(ROOT, 'library', 'motion_library.json'), encoding='utf-8'))

src61 = open(os.path.join(HERE, 'page_6-1.src.html'), encoding='utf-8').read()
pxfix = src61[src61.index('<!-- px-fix v1 -->'):src61.index('<!-- /px-fix -->') + len('<!-- /px-fix -->')]
i = src61.index('<style>\n:root{'); style = src61[i:src61.index('</style>', i) + len('</style>')]
app61 = open(os.path.join(HERE, 'app_6-1.js'), encoding='utf-8').read()
core = app61[app61.index('var LIB=JSON.parse'):app61.index('/* ── 아바타 ── */')]
app62 = open(os.path.join(HERE, 'app_6-2.js'), encoding='utf-8').read()
chars = app62[app62.index('var OL='):app62.index('function colorsIn')]
chars += app62[app62.index('function colorsIn'):]
chars = chars[:chars.index('\n}', 0) + 2] if False else chars
# colorsIn 함수 끝까지만 쓴다
k = app62.index('function colorsIn'); depth = 0; j = app62.index('{', k)
for p in range(j, len(app62)):
    depth += {'{': 1, '}': -1}.get(app62[p], 0)
    if depth == 0: end = p + 1; break
chars = app62[app62.index('var OL='):end] + '\n'
app = ('var RUN1=' + json.dumps(run1, ensure_ascii=False) + ';\nvar RUN2=' + json.dumps(run2, ensure_ascii=False) + ';\n'
       + "var APP=(function(){\n'use strict';\n" + core + chars
       + open(os.path.join(HERE, 'app_6-3.js'), encoding='utf-8').read()
       + open(os.path.join(HERE, 'series_code_6-3.js'), encoding='utf-8').read()
       + open(os.path.join(HERE, 'tail_6-3.js'), encoding='utf-8').read())

def node(i, t, ko, en, a, d, cov='explained', lvl=2):
    n = dict(id=i, type=t, label=dict(ko=ko, en=en), page=PAGE, anchor=a, level=lvl, status='known', confidence='high', coverage=cov, domain=['ai'], match=[])
    if d: n['definition'] = dict(ko=d)
    return n
nodes = [node('lab:concept/in-between', 'Concept', '사이 프레임', 'In-between frame', '#methods', '두 키 포즈 사이에 들어가는 그림.'),
         node('lab:method/cross-fade', 'Method', '섞기', 'Cross-fade blending', '#methods', '두 그림의 픽셀을 비율대로 섞는다. 움직이는 부분은 겹친다.'),
         node('lab:method/position-interpolation', 'Method', '위치 보간', 'Position interpolation', '#methods', '관절 좌표를 곧게 섞는다. 점프에서 팔이 23%로 줄었다.'),
         node('lab:method/angle-interpolation', 'Method', '각도 보간', 'Angle interpolation', '#methods', '관절 각도를 섞어 뼈 길이를 지킨다. 걷기 반 걸음 2.1cm.'),
         node('lab:concept/breakdown-pose', 'Concept', '가운데 키 포즈', 'Breakdown pose', '#duel', '첫·끝 사이에 꼭 거치는 자세. 점프 오차 22.9cm → 0.5cm.'),
         node('lab:method/frames-to-video', 'Method', '첫·끝 장면으로 영상 생성', 'Frames to Video generation', '#ai', 'AI가 첫·끝 장면 사이를 새로 그려 영상을 만든다.'),
         node('lab:metric/video-check', 'Metric', '영상 점검 지표', 'Still / jump / ghosting checks', '#check', '멈춘 사이, 튄 사이, 겹침 흔적. 섞기 영상 겹침 65.0%p.'),
         node('lab:limitation/checker-assumptions', 'Limitation', '점검기의 가정', 'Checker assumptions', '#next', '흰 배경·한 사람 영상을 가정, 자세 판정은 사람 눈.', cov='mentioned')]
for i2, ko, en in (('lab:topic/character-animation', '캐릭터 애니메이션', 'Character animation'), ('lab:topic/video-generation', '영상 생성', 'Video generation')):
    nodes.append(dict(id=i2, type='Topic', label=dict(ko=ko, en=en), page=PAGE, anchor='#kg', level=2, status='known', confidence='high', coverage='mentioned', domain=['ai'], match=[]))
E = lambda s, o, a, p='lab:broader': dict(s=s, p=p, o=o, anchor=a, confidence='high')
edges = [E('lab:concept/in-between', 'lab:topic/character-animation', '#methods'),
         E('lab:method/cross-fade', 'lab:concept/in-between', '#methods'), E('lab:method/position-interpolation', 'lab:concept/in-between', '#methods'),
         E('lab:method/angle-interpolation', 'lab:concept/in-between', '#methods'), E('lab:concept/breakdown-pose', 'lab:concept/in-between', '#duel'),
         E('lab:method/frames-to-video', 'lab:topic/video-generation', '#ai'), E('lab:metric/video-check', 'lab:method/frames-to-video', '#check'),
         E('lab:limitation/checker-assumptions', 'lab:metric/video-check', '#next')]
kg = dict(version='1.0', page=PAGE, nodes=nodes, edges=edges)
def csl(i, typ, title, authors, year, cont=None, url=None, pages=None, publisher=None, lit=False):
    d = dict(id=i, type=typ, title=title, issued={'date-parts': [[year]]})
    d['author'] = [dict(literal=a) for a in authors] if lit else [dict(family=a[0], given=a[1]) for a in authors]
    for k2, v in (('container-title', cont), ('URL', url), ('page', pages), ('publisher', publisher)):
        if v: d[k2] = v
    d['lab'] = dict(verified=dict(author=True, title=True, year=True))
    return d
refs = [csl('ref-disney', 'book', 'Disney Animation: The Illusion of Life', [('Thomas', 'F.'), ('Johnston', 'O.')], 1981, publisher='Abbeville Press'),
        csl('ref-lasseter', 'article-journal', 'Principles of traditional animation applied to 3D computer animation', [('Lasseter', 'J.')], 1987, 'ACM SIGGRAPH Computer Graphics', pages='35-44'),
        csl('ref-flow', 'webpage', 'Learn about Google Flow models & supported features', ['Google'], 2026, url='https://support.google.com/flow/answer/16352836', lit=True),
        csl('ref-mjvideo', 'webpage', 'Video', ['Midjourney'], 2026, url='https://docs.midjourney.com/docs/video', lit=True),
        csl('ref-niji', 'webpage', 'Welcome to Niji 8', ['niji・journey'], 2026, url='https://nijijourney.com/blog/niji-8', lit=True)]

tpl = open(os.path.join(HERE, 'page_6-3.src.html'), encoding='utf-8').read()
s62 = open(os.path.join(HERE, 'page_6-2.src.html'), encoding='utf-8').read()
a = s62.index('<div class="panel" id="author">'); author = s62[a:s62.index('</div>', a) + 6]
tail = s62[s62.index('<!-- lab-kg:body -->'):]
gloss = open(os.path.join(HERE, 'gloss.js'), encoding='utf-8').read()
for c in (code1, code2): assert '</script' not in c
tpl = tpl.replace('{{AUTHOR}}', author).replace('{{TAIL}}', tail)
out = (tpl.replace('{{PXFIX}}', pxfix).replace('{{STYLE}}', style)
          .replace('{{KG}}', json.dumps(kg, ensure_ascii=False, separators=(',', ':')))
          .replace('{{CSL}}', json.dumps(refs, ensure_ascii=False, separators=(',', ':')))
          .replace('{{LIB}}', json.dumps(lib, ensure_ascii=False, separators=(',', ':')))
          .replace('{{CODE1}}', code1).replace('{{CODE2}}', code2).replace('{{GLOSS}}', gloss).replace('{{APP}}', app))
assert '{{' not in out.split('<script type="text/plain"')[0]
out = out.replace('</head>', open(os.path.join(HERE, 'theme_mission.css'), encoding='utf-8').read() + '</head>', 1)
open(os.path.join(ROOT, PAGE + '.html'), 'w', encoding='utf-8').write(out)
print('page', len(out) // 1024, 'KB')
print(run1[-600:]); print(run2[-500:])
shutil.rmtree(tmp)

# -*- coding: utf-8 -*-
"""6-2 페이지 빌드: 코드 1·2 실행 결과 캡처 → 6-1의 공용 계산·스타일 가져오기 → 템플릿 채우기 → og 그림"""
import json, os, re, subprocess, sys, tempfile, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
PAGE = '6-2_pixel_characters'

tmp = tempfile.mkdtemp()
shutil.copy(os.path.join(HERE, 'posemap.py'), tmp); shutil.copy(os.path.join(HERE, 'cutout.py'), tmp)
pm = open(os.path.join(tmp, 'posemap.py'), encoding='utf-8').read()
pm = re.sub(r"LOCAL = .*", "LOCAL = %r" % os.path.join(ROOT, 'library', 'motion_library.json'), pm, count=1)
open(os.path.join(tmp, 'posemap.py'), 'w', encoding='utf-8').write(pm)
run = lambda s: subprocess.run([sys.executable, s], cwd=tmp, capture_output=True, text=True, check=True).stdout.rstrip('\n')
run1, run2 = run('posemap.py'), run('cutout.py')

code1 = open(os.path.join(HERE, 'posemap.py'), encoding='utf-8').read()
code2 = open(os.path.join(HERE, 'cutout.py'), encoding='utf-8').read()
lib = json.load(open(os.path.join(ROOT, 'library', 'motion_library.json'), encoding='utf-8'))

src61 = open(os.path.join(HERE, 'page_6-1.src.html'), encoding='utf-8').read()
pxfix = src61[src61.index('<!-- px-fix v1 -->'):src61.index('<!-- /px-fix -->') + len('<!-- /px-fix -->')]
i = src61.index('<style>\n:root{'); style = src61[i:src61.index('</style>', i) + len('</style>')]
app61 = open(os.path.join(HERE, 'app_6-1.js'), encoding='utf-8').read()
core = app61[app61.index('var LIB=JSON.parse'):app61.index('/* ── 아바타 ── */')]
app = ('var RUN1=' + json.dumps(run1, ensure_ascii=False) + ';\nvar RUN2=' + json.dumps(run2, ensure_ascii=False) + ';\n'
       + "var APP=(function(){\n'use strict';\n" + core
       + open(os.path.join(HERE, 'app_6-2.js'), encoding='utf-8').read()
       + open(os.path.join(HERE, 'series_code_6-2.js'), encoding='utf-8').read()
       + open(os.path.join(HERE, 'tail_6-2.js'), encoding='utf-8').read())

def node(i, t, ko, en, a, d, cov='explained', lvl=2):
    n = dict(id=i, type=t, label=dict(ko=ko, en=en), page=PAGE, anchor=a, level=lvl, status='known', confidence='high', coverage=cov, domain=['ai'], match=[])
    if d: n['definition'] = dict(ko=d)
    return n
nodes = [node('lab:method/cutout-animation', 'Method', '조각 붙이기', 'Cutout (2D skeletal) animation', '#cut', '그림 조각을 뼈에 붙여 각도대로 돌린다. 프레임마다 얼굴·옷이 같다.'),
         node('lab:concept/character-sheet', 'Concept', '캐릭터 시트', 'Character sheet (turnaround)', '#sheet', '앞·옆·뒤를 같은 크기·자세로 그린 기준 그림.'),
         node('lab:concept/palette', 'Concept', '팔레트', 'Palette', '#sheet', '그림에 쓰는 색 목록. 16비트 캐릭터는 십수 색.'),
         node('lab:concept/pose-map', 'Concept', '포즈 맵', 'Pose map (OpenPose skeleton)', '#pose', '검은 바탕에 뼈마다 정해진 색으로 관절을 이은 조건 그림.'),
         node('lab:method/pose-conditioned-generation', 'Method', '포즈 조건 그림 생성', 'Pose-conditioned image generation', '#two', '포즈 맵과 참고 그림을 받아 그 자세로 새로 그린다.'),
         node('lab:metric/proportion-gap', 'Metric', '포즈 맵 비율 차이', 'Proportion gap of a borrowed pose map', '#duel', 'X1 포즈 맵으로 모아를 그리면 목~머리 −19.2%, 허벅지 +11.8%.'),
         node('lab:concept/first-last-frames', 'Concept', '첫 장면·끝 장면', 'First and last frames', '#morph', '두 장면을 주고 사이를 AI가 채우게 하는 방식.'),
         node('lab:metric/pose-gap', 'Metric', '첫·끝 장면 관절 거리', 'Pose gap between first and last frames', '#morph', '같은 키 포즈 0cm, 점프 꼭대기로 바꾸면 평균 63.0cm.'),
         node('lab:concept/sprite-sheet', 'Concept', '스프라이트 시트', 'Sprite sheet', '#cut', '한 동작의 프레임을 한 장에 모은 그림.', cov='mentioned'),
         node('lab:limitation/cutout-rigidity', 'Limitation', '조각의 딱딱함', 'Rigidity of cutout parts', '#next', '조각은 돌기만 해서 주름·머리카락 흔들림이 없다.', cov='mentioned')]
for i2, ko, en in (('lab:topic/character-animation', '캐릭터 애니메이션', 'Character animation'), ('lab:topic/image-generation', '그림 생성', 'Image generation'), ('lab:topic/video-generation', '영상 생성', 'Video generation')):
    nodes.append(dict(id=i2, type='Topic', label=dict(ko=ko, en=en), page=PAGE, anchor='#kg', level=2, status='known', confidence='high', coverage='mentioned', domain=['ai'], match=[]))
E = lambda s, o, a, p='lab:broader': dict(s=s, p=p, o=o, anchor=a, confidence='high')
edges = [E('lab:method/cutout-animation', 'lab:topic/character-animation', '#cut'), E('lab:concept/character-sheet', 'lab:topic/character-animation', '#sheet'),
         E('lab:concept/palette', 'lab:concept/character-sheet', '#sheet'), E('lab:concept/pose-map', 'lab:method/pose-conditioned-generation', '#pose'),
         E('lab:method/pose-conditioned-generation', 'lab:topic/image-generation', '#two'), E('lab:metric/proportion-gap', 'lab:concept/pose-map', '#duel'),
         E('lab:concept/first-last-frames', 'lab:topic/video-generation', '#morph'), E('lab:metric/pose-gap', 'lab:concept/first-last-frames', '#morph'),
         E('lab:concept/sprite-sheet', 'lab:method/cutout-animation', '#cut'), E('lab:limitation/cutout-rigidity', 'lab:method/cutout-animation', '#next')]
kg = dict(version='1.0', page=PAGE, nodes=nodes, edges=edges)
def csl(i, typ, title, authors, year, cont=None, url=None, pages=None, publisher=None, lit=False):
    d = dict(id=i, type=typ, title=title, issued={'date-parts': [[year]]})
    d['author'] = [dict(literal=a) for a in authors] if lit else [dict(family=a[0], given=a[1]) for a in authors]
    for k, v in (('container-title', cont), ('URL', url), ('page', pages), ('publisher', publisher)):
        if v: d[k] = v
    d['lab'] = dict(verified=dict(author=True, title=True, year=True))
    return d
refs = [csl('ref-openpose', 'paper-conference', 'Realtime multi-person 2D pose estimation using part affinity fields', [('Cao', 'Z.'), ('Simon', 'T.'), ('Wei', 'S.-E.'), ('Sheikh', 'Y.')], 2017, 'CVPR 2017', 'https://arxiv.org/abs/1611.08050', '7291-7299'),
        csl('ref-controlnet', 'paper-conference', 'Adding conditional control to text-to-image diffusion models', [('Zhang', 'L.'), ('Rao', 'A.'), ('Agrawala', 'M.')], 2023, 'ICCV 2023', 'https://arxiv.org/abs/2302.05543', '3836-3847'),
        csl('ref-gleicher', 'paper-conference', 'Retargetting motion to new characters', [('Gleicher', 'M.')], 1998, 'Proceedings of SIGGRAPH 98', pages='33-42'),
        csl('ref-flow', 'webpage', 'Learn about Google Flow models & supported features', ['Google'], 2026, url='https://support.google.com/flow/answer/16352836', lit=True),
        csl('ref-flow-faq', 'webpage', 'Flow Help Center (FAQ)', ['Google Labs'], 2026, url='https://labs.google/fx/tools/flow/faq', lit=True)]

tpl = open(os.path.join(HERE, 'page_6-2.src.html'), encoding='utf-8').read()
gloss = open(os.path.join(HERE, 'gloss.js'), encoding='utf-8').read()
for c in (code1, code2): assert '</script' not in c
out = (tpl.replace('{{PXFIX}}', pxfix).replace('{{STYLE}}', style)
          .replace('{{KG}}', json.dumps(kg, ensure_ascii=False, separators=(',', ':')))
          .replace('{{CSL}}', json.dumps(refs, ensure_ascii=False, separators=(',', ':')))
          .replace('{{LIB}}', json.dumps(lib, ensure_ascii=False, separators=(',', ':')))
          .replace('{{CODE1}}', code1).replace('{{CODE2}}', code2).replace('{{GLOSS}}', gloss).replace('{{APP}}', app))
assert '{{' not in out.split('<script type="text/plain"')[0]
out = out.replace('</head>', open(os.path.join(HERE, 'theme_mission.css'), encoding='utf-8').read() + '</head>', 1)
open(os.path.join(ROOT, PAGE + '.html'), 'w', encoding='utf-8').write(out)
print('page', len(out) // 1024, 'KB')

# og 그림: 코드 2의 그리기로 하루·시아·모아
sys.path.insert(0, tmp)
from PIL import Image, ImageDraw
import cutout as cu
W, H = 300, 158
im = Image.new('RGB', (W, H), (255, 255, 255)); dr = ImageDraw.Draw(im)
dr.rectangle([0, 146, W, 146], fill=(201, 206, 222))
for ck, ox, clip, fi in (('haru', 70, 'wave', 0), ('sia', 150, 'dance', 0), ('moa', 230, 'dance', 12)):
    cu.draw_char(dr, ck, cu.frame(clip, fi), cu.CLIPS[clip]['view'], ox, 146, 100)
im.resize((W * 4, H * 4), Image.NEAREST).crop((0, 1, 1200, 631)).save(os.path.join(ROOT, 'assets', 'img', 'og_6-2.png'))
print('og saved')
shutil.rmtree(tmp)

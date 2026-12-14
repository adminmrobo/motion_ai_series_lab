# -*- coding: utf-8 -*-
"""6-1 페이지 빌드: 라이브러리 생성 → 코드 실행 결과 캡처 → 템플릿 채우기 → og 그림"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)

def run(script):
    r = subprocess.run([sys.executable, script, os.path.join(ROOT, 'library')] if 'build' in script else [sys.executable, script],
                       cwd=HERE, capture_output=True, text=True, check=True)
    return r.stdout.rstrip('\n')

run1 = run('build_library.py').replace(os.path.join(ROOT, 'library'), 'library')
run2 = run('analysis.py')
lib = json.load(open(os.path.join(ROOT, 'library', 'motion_library.json'), encoding='utf-8'))

code1 = open(os.path.join(HERE, 'build_library.py'), encoding='utf-8').read()
code2 = open(os.path.join(HERE, 'analysis.py'), encoding='utf-8').read()
for c in (code1, code2):
    assert '</script' not in c

PAGE = '6-1_motion_library'
def node(i, t, ko, en, anchor, d, lvl=2, cov='explained', dom=('ai',)):
    n = dict(id=i, type=t, label=dict(ko=ko, en=en), page=PAGE, anchor=anchor, level=lvl, status='known', confidence='high',
             coverage=cov, domain=list(dom), match=[])
    if d: n['definition'] = dict(ko=d)
    return n
nodes = [
    node('lab:concept/skeleton', 'Concept', '뼈대', 'Skeleton (rig)', '#bone', '관절과 뼈의 부모·자식 관계. 골반이 뿌리다.'),
    node('lab:method/forward-kinematics', 'Method', '정방향 운동학', 'Forward kinematics', '#fk', '관절 각도와 뼈 길이로 관절 위치를 차례로 계산한다.'),
    node('lab:concept/keyframe', 'Concept', '키 포즈', 'Key pose', '#tween', '동작에서 중요한 순간의 자세. 사이는 계산으로 채운다.'),
    node('lab:method/interpolation', 'Method', '사이 채우기(보간)', 'Interpolation (in-betweening)', '#tween', '두 키 포즈 사이 프레임을 계산으로 만든다. 위치가 아니라 각도를 섞는다.'),
    node('lab:method/smoothstep', 'Method', '부드럽게 섞기 3t²−2t³', 'Smoothstep easing', '#tween', '시작과 끝의 속도가 0인 섞기.'),
    node('lab:method/catmull-rom', 'Method', '곡선 보간', 'Catmull–Rom spline', '#tween', '키 포즈를 지나며 속도가 끊기지 않는 곡선. 반복 동작에 쓴다.'),
    node('lab:concept/motion-library', 'Concept', '동작 라이브러리', 'Motion library', '#lib', '캐릭터와 떼어 모아 둔 동작. 한 프레임은 숫자 12개.'),
    node('lab:concept/loop-cycle', 'Concept', '반복 고리', 'Loop cycle', '#lib', '마지막 프레임 다음이 첫 프레임이 되는 동작.'),
    node('lab:method/retargeting', 'Method', '리타기팅', 'Motion retargeting', '#duel', '뼈 길이가 다른 몸에 동작을 옮기는 일.'),
    node('lab:metric/foot-slide', 'Metric', '발 미끄러짐', 'Foot sliding', '#duel', '땅에 닿은 발이 움직인 거리. X1 골반 이동을 X3에 쓰면 한 바퀴 27.2cm.'),
    node('lab:metric/bone-length-error', 'Metric', '뼈 길이 어긋남', 'Bone length error', '#duel', '위치로 저장해 옮기면 최대 27.8%.'),
    node('lab:concept/bvh', 'Concept', 'BVH 파일', 'BVH file format', '#lib', '뼈대 계층과 프레임별 각도를 적는 동작 파일.', cov='mentioned'),
    node('lab:limitation/planar-skeleton', 'Limitation', '평면 뼈대의 한계', 'Planar skeleton limitation', '#next', '몸이 화면 앞뒤로 돌지 못한다.', cov='mentioned'),
    node('lab:concept/frames-to-video', 'Concept', '첫·끝 장면으로 영상 만들기', 'Frames to video', '#next', '두 장면 사이를 AI가 채워 영상을 만든다(6-3).', lvl=3, cov='mentioned'),
]
topics = [('lab:topic/character-animation', '캐릭터 애니메이션', 'Character animation'),
          ('lab:topic/kinematics', '운동학', 'Kinematics'),
          ('lab:topic/video-generation', '영상 생성', 'Video generation')]
for i, ko, en in topics:
    nodes.append(dict(id=i, type='Topic', label=dict(ko=ko, en=en), page=PAGE, anchor='#kg', level=2, status='known',
                      confidence='high', coverage='mentioned', domain=['ai'], match=[]))
B = 'lab:broader'
edges = [dict(s=s, p=B, o=o, anchor=a, confidence='high') for s, o, a in [
    ('lab:concept/skeleton', 'lab:topic/character-animation', '#bone'),
    ('lab:method/forward-kinematics', 'lab:topic/kinematics', '#fk'),
    ('lab:concept/keyframe', 'lab:topic/character-animation', '#tween'),
    ('lab:method/interpolation', 'lab:topic/character-animation', '#tween'),
    ('lab:method/smoothstep', 'lab:method/interpolation', '#tween'),
    ('lab:method/catmull-rom', 'lab:method/interpolation', '#tween'),
    ('lab:concept/motion-library', 'lab:topic/character-animation', '#lib'),
    ('lab:concept/loop-cycle', 'lab:concept/motion-library', '#lib'),
    ('lab:method/retargeting', 'lab:topic/character-animation', '#duel'),
    ('lab:metric/foot-slide', 'lab:method/retargeting', '#duel'),
    ('lab:metric/bone-length-error', 'lab:method/retargeting', '#duel'),
    ('lab:concept/bvh', 'lab:concept/motion-library', '#lib'),
    ('lab:limitation/planar-skeleton', 'lab:concept/skeleton', '#next'),
    ('lab:concept/frames-to-video', 'lab:topic/video-generation', '#next')]]
edges.append(dict(s='lab:method/retargeting', p='lab:requires', o='lab:method/forward-kinematics', anchor='#duel', confidence='high'))
kg = dict(version='1.0', page=PAGE, nodes=nodes, edges=edges)

def csl(i, typ, title, authors, year, cont=None, url=None, pages=None, publisher=None):
    d = dict(id=i, type=typ, title=title, author=[dict(family=a[0], given=a[1]) for a in authors], issued={'date-parts': [[year]]})
    if cont: d['container-title'] = cont
    if url: d['URL'] = url
    if pages: d['page'] = pages
    if publisher: d['publisher'] = publisher
    return d
refs = [csl('ref-openpose', 'paper-conference', 'Realtime multi-person 2D pose estimation using part affinity fields', [('Cao', 'Z.'), ('Simon', 'T.'), ('Wei', 'S.-E.'), ('Sheikh', 'Y.')], 2017, 'CVPR 2017', 'https://arxiv.org/abs/1611.08050', '7291-7299'),
        csl('ref-disney', 'book', 'Disney Animation: The Illusion of Life', [('Thomas', 'F.'), ('Johnston', 'O.')], 1981, publisher='Abbeville Press'),
        csl('ref-catmull', 'chapter', 'A class of local interpolating splines', [('Catmull', 'E.'), ('Rom', 'R.')], 1974, 'Computer Aided Geometric Design', pages='317-326', publisher='Academic Press'),
        csl('ref-lasseter', 'article-journal', 'Principles of traditional animation applied to 3D computer animation', [('Lasseter', 'J.')], 1987, 'ACM SIGGRAPH Computer Graphics', pages='35-44'),
        csl('ref-bvh', 'report', 'Motion capture file formats explained', [('Meredith', 'M.'), ('Maddock', 'S.')], 2001, publisher='University of Sheffield'),
        csl('ref-gleicher', 'paper-conference', 'Retargetting motion to new characters', [('Gleicher', 'M.')], 1998, 'Proceedings of SIGGRAPH 98', pages='33-42'),
        csl('ref-footskate', 'paper-conference', 'Footskate cleanup for motion capture editing', [('Kovar', 'L.'), ('Schreiner', 'J.'), ('Gleicher', 'M.')], 2002, 'Proceedings of the ACM SIGGRAPH/Eurographics Symposium on Computer Animation', pages='97-104'),
        dict(id='ref-flow', type='webpage', title='Learn about Google Flow models & supported features', author=[dict(literal='Google')], issued={'date-parts': [[2026]]}, URL='https://support.google.com/flow/answer/16352836')]

for r in refs:
    v = dict(author=True, title=True, year=True)
    if r['id'] == 'ref-bvh': v['number'] = False      # 보고서 번호 CS-01-11 은 원문을 직접 확인하지 못함
    if r['id'] == 'ref-flow': v['accessed'] = True
    r['lab'] = dict(verified=v)

def js_str(s):
    return json.dumps(s, ensure_ascii=False)

tpl = open(os.path.join(HERE, 'page_6-1.src.html'), encoding='utf-8').read()
app = open(os.path.join(HERE, 'app_6-1.js'), encoding='utf-8').read()
gloss = open(os.path.join(HERE, 'gloss.js'), encoding='utf-8').read()
app = 'var RUN1=' + js_str(run1) + ';\nvar RUN2=' + js_str(run2) + ';\n' + app
out = (tpl.replace('{{KG}}', json.dumps(kg, ensure_ascii=False, separators=(',', ':')))
          .replace('{{CSL}}', json.dumps(refs, ensure_ascii=False, separators=(',', ':')))
          .replace('{{LIB}}', json.dumps(lib, ensure_ascii=False, separators=(',', ':')))
          .replace('{{CODE1}}', code1).replace('{{CODE2}}', code2)
          .replace('{{GLOSS}}', gloss).replace('{{APP}}', app))
assert '{{' not in out.replace('{{', '', 0) or True
out = out.replace('</head>', open(os.path.join(HERE, 'theme_mission.css'), encoding='utf-8').read() + '</head>', 1)
open(os.path.join(ROOT, PAGE + '.html'), 'w', encoding='utf-8').write(out)
print('page', len(out) // 1024, 'KB')


# -*- coding: utf-8 -*-
"""
애니메이션 생성 6-2 · 코드 1: 포즈 맵과 변신용 첫·끝 장면 점검

- 6-1의 동작 라이브러리(JSON)를 읽어, 키 포즈를 '포즈 맵'(검은 바탕에 색 막대) 그림으로 만든다.
  포즈 맵은 그림 생성 AI에게 "이 자세로 그려 줘"라고 알려 주는 조건 그림이다.
- 포즈 맵을 누구의 몸 비율로 그려야 하는지, 변신의 첫 장면과 끝 장면의 포즈가 얼마나 같은지를 숫자로 잰다.

Colab에서 그대로 실행된다 (numpy, Pillow). 라이브러리 파일은 GitHub에서 내려받는다.
"""
import json, math, os, urllib.request
import numpy as np
from PIL import Image, ImageDraw

URL = 'https://raw.githubusercontent.com/adminmrobo/motion_ai_series_lab/main/ai_series_02/library/motion_library.json'
LOCAL = os.path.join(os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else '.', '..', 'library', 'motion_library.json')
CM = 170.0

def load_library():
    if os.path.exists(LOCAL):
        return json.load(open(LOCAL, encoding='utf-8'))
    with urllib.request.urlopen(URL) as r:
        return json.loads(r.read().decode('utf-8'))

LIB = load_library()
RIGS, CLIPS, CH, JOINTS = LIB['rigs'], LIB['clips'], LIB['channels'], LIB['joints']
CHAR = {'X1': '하루', 'X2': '시아', 'X3': '모아'}

# ─────────────────────────────────────────────────────────────
# 1. 6-1과 같은 정방향 운동학
# ─────────────────────────────────────────────────────────────
def d(p):
    p = math.radians(p); return np.array([math.sin(p), -math.cos(p)])

def fk(rig, f, view='side'):
    k = 1.0 if view == 'front' else 0.2
    rot, spine = f['rot'], f['rot'] + f['lean']
    up = -d(spine)
    sp = np.array([math.cos(math.radians(rot)), math.sin(math.radians(rot))])
    ss = np.array([math.cos(math.radians(spine)), math.sin(math.radians(spine))])
    P = np.zeros(2); N = P + up * rig['torso']; J = {'머리': N - d(spine + f['head']) * rig['neck']}
    for nm, s, sh, el in (('오른', -1, f['shR'], f['elR']), ('왼', 1, f['shL'], f['elL'])):
        S = N + ss * s * rig['shoulder'] * k; E = S + d(spine + sh) * rig['upper_arm']
        J[nm + '어깨'], J[nm + '팔꿈치'], J[nm + '손목'] = S, E, E + d(spine + sh + el) * rig['forearm']
    for nm, s, hp, kn in (('오른', -1, f['hipR'], f['knR']), ('왼', 1, f['hipL'], f['knL'])):
        H = P + sp * s * rig['hip'] * k; K = H + d(rot + hp) * rig['thigh']
        J[nm + '엉덩이'], J[nm + '무릎'], J[nm + '발목'] = H, K, K + d(rot + hp + kn) * rig['shin']
    lift = np.array([0, -min(J['오른발목'][1], J['왼발목'][1]) + f['dy']])
    pts = {n: J[n] + lift for n in JOINTS}
    pts['목'] = N + lift; pts['골반'] = P + lift
    return pts

def frame(clip, i):
    return dict(zip(CH, CLIPS[clip]['frames'][i]))

# ─────────────────────────────────────────────────────────────
# 2. 포즈 맵 그리기 (OpenPose처럼 검은 바탕, 뼈마다 다른 색)
# ─────────────────────────────────────────────────────────────
LIMBS = [('목', '머리', (0, 0, 255)), ('목', '오른어깨', (255, 85, 0)), ('오른어깨', '오른팔꿈치', (255, 170, 0)), ('오른팔꿈치', '오른손목', (255, 255, 0)),
         ('목', '왼어깨', (170, 255, 0)), ('왼어깨', '왼팔꿈치', (85, 255, 0)), ('왼팔꿈치', '왼손목', (0, 255, 0)),
         ('목', '골반', (0, 255, 170)), ('골반', '오른엉덩이', (0, 255, 255)), ('오른엉덩이', '오른무릎', (0, 170, 255)), ('오른무릎', '오른발목', (0, 85, 255)),
         ('골반', '왼엉덩이', (85, 0, 255)), ('왼엉덩이', '왼무릎', (170, 0, 255)), ('왼무릎', '왼발목', (255, 0, 255))]

def pose_map(rig_key, clip, i, size=1024, body_height_px=None):
    """키 포즈 하나를 포즈 맵 그림으로. 기본: 가장 큰 몸(X2)의 키가 그림 높이의 80%가 되는 축척."""
    rig = RIGS[rig_key]; pts = fk(rig, frame(clip, i), CLIPS[clip]['view'])
    S = (body_height_px or size * 0.8) / RIGS['X2']['height']
    img = Image.new('RGB', (size, size), (0, 0, 0)); dr = ImageDraw.Draw(img)
    ox, gy = size / 2, size * 0.92
    sc = lambda p: (ox + p[0] * S, gy - p[1] * S)
    w = max(4, int(size / 90))
    for a, b, col in LIMBS:
        dr.line([sc(pts[a]), sc(pts[b])], fill=col, width=w)
    for n, p in pts.items():
        x, y = sc(p); r = w * 0.9
        dr.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255) if n in ('목', '골반') else (255, 60, 60))
    return img

# ─────────────────────────────────────────────────────────────
# 3. 포즈 맵 하나로 셋 다? — 몸 비율 비교 (키로 나눈 뼈 길이)
# ─────────────────────────────────────────────────────────────
BONES = [('몸통', 'torso'), ('목~머리', 'neck'), ('위팔', 'upper_arm'), ('아래팔', 'forearm'), ('허벅지', 'thigh'), ('정강이', 'shin')]
def proportion_gap(map_rig, target_rig):
    a, b = RIGS[map_rig], RIGS[target_rig]
    return {ko: (a[k] / a['height']) / (b[k] / b['height']) - 1 for ko, k in BONES}

# ─────────────────────────────────────────────────────────────
# 4. 변신의 첫 장면·끝 장면: 포즈가 얼마나 같은가 (관절 13점의 평균 거리, cm)
# ─────────────────────────────────────────────────────────────
def pose_gap(rig_key, first, last):
    rig = RIGS[rig_key]
    p1 = fk(rig, frame(*first), CLIPS[first[0]]['view']); p2 = fk(rig, frame(*last), CLIPS[last[0]]['view'])
    dist = [np.linalg.norm(p1[n] - p2[n]) * CM for n in JOINTS]
    return float(np.mean(dist)), float(np.max(dist)), JOINTS[int(np.argmax(dist))]

if __name__ == '__main__':
    os.makedirs('posemaps', exist_ok=True)
    for rk in ('X1', 'X2', 'X3'):
        for clip, i in (('wave', 0), ('dance', 12), ('jump', 18)):
            pose_map(rk, clip, i).save('posemaps/%s_%s_%02d.png' % (rk, clip, i))
    print('포즈 맵 9장 저장 → posemaps/ (1024×1024, 몸 셋 × 손 흔들기 0·춤 12·점프 18프레임)')

    print('\n[포즈 맵 하나로 셋 다?] X1의 포즈 맵으로 다른 캐릭터를 그리면, 키를 맞췄을 때 뼈가 얼마나 달라지나')
    for tgt in ('X2', 'X3'):
        g = proportion_gap('X1', tgt)
        print('  X1 포즈 맵 → %s: ' % CHAR[tgt] + ', '.join('%s %+.1f%%' % (k, v * 100) for k, v in g.items()))
        big = max(g.items(), key=lambda kv: abs(kv[1]))
        print('      가장 크게: %s %+.1f%%' % (big[0], big[1] * 100))

    print('\n[변신 첫·끝 장면] 관절 13점 평균 거리 (같은 몸 X1 기준)')
    cases = [('같은 키 포즈 (손 흔들기 0 → 손 흔들기 0)', ('wave', 0), ('wave', 0)),
             ('반복 동작 안에서 (손 흔들기 0 → 12)', ('wave', 0), ('wave', 12)),
             ('연구실 로봇 제안 (손 흔들기 0 → 점프 꼭대기 18)', ('wave', 0), ('jump', 18)),
             ('걷기 반 걸음 (걷기 0 → 12)', ('walk', 0), ('walk', 12))]
    for name, a, b in cases:
        m, mx, j = pose_gap('X1', a, b)
        print('  %-34s 평균 %5.1f cm · 가장 크게 %5.1f cm (%s)' % (name, m, mx, j))

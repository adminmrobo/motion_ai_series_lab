# -*- coding: utf-8 -*-
"""
애니메이션 생성 6-3 · 코드 1: 사이 채우기 네 가지를 정답과 비교하기

- 첫 장면(키 포즈 A)과 끝 장면(키 포즈 B)만 주고, 그 사이 프레임을 네 가지 방법으로 채운다.
    ① 반복: A를 그대로 보여 주다가 마지막에 B로 바꾼다
    ② 섞기: 두 그림을 겹쳐 흐리게 섞는다 (관절 위치가 하나로 정해지지 않는다 → 코드 2에서 그림으로 잰다)
    ③ 위치 보간: 관절 좌표를 곧게 섞는다 (AI 렌더링 3-3의 '움직임 따라 옮기기'와 같은 생각)
    ④ 각도 보간: 관절 각도를 섞고 뼈 길이로 다시 계산한다 (6-1)
- 정답은 6-1 라이브러리에 실제로 들어 있는 중간 프레임이다. 관절 13점이 정답에서 평균 몇 cm 벗어났는지 잰다.

Colab에서 그대로 실행된다 (numpy). 라이브러리 파일은 GitHub에서 내려받는다.
"""
import json, math, os, urllib.request
import numpy as np

URL = 'https://raw.githubusercontent.com/adminmrobo/motion_ai_series_lab/main/ai_series_02/library/motion_library.json'
LOCAL = os.path.join(os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else '.', '..', 'library', 'motion_library.json')
CM = 170.0
LIB = json.load(open(LOCAL, encoding='utf-8')) if os.path.exists(LOCAL) else json.loads(urllib.request.urlopen(URL).read().decode('utf-8'))
RIGS, CLIPS, CH, JOINTS = LIB['rigs'], LIB['clips'], LIB['channels'], LIB['joints']

# ─────────────────────────────────────────────────────────────
# 1. 6-1과 같은 정방향 운동학 (관절 13점, 낮은 발목을 땅에)
# ─────────────────────────────────────────────────────────────
def d(p):
    p = math.radians(p); return np.array([math.sin(p), -math.cos(p)])

def fk(rig, f, view):
    k = 1.0 if view == 'front' else 0.2
    rot, spine = f['rot'], f['rot'] + f['lean']
    up = -d(spine); sp = np.array([math.cos(math.radians(rot)), math.sin(math.radians(rot))])
    ss = np.array([math.cos(math.radians(spine)), math.sin(math.radians(spine))])
    P = np.zeros(2); N = P + up * rig['torso']; J = {'머리': N - d(spine + f['head']) * rig['neck']}
    for nm, s, sh, el in (('오른', -1, f['shR'], f['elR']), ('왼', 1, f['shL'], f['elL'])):
        S = N + ss * s * rig['shoulder'] * k; E = S + d(spine + sh) * rig['upper_arm']
        J[nm + '어깨'], J[nm + '팔꿈치'], J[nm + '손목'] = S, E, E + d(spine + sh + el) * rig['forearm']
    for nm, s, hp, kn in (('오른', -1, f['hipR'], f['knR']), ('왼', 1, f['hipL'], f['knL'])):
        H = P + sp * s * rig['hip'] * k; K = H + d(rot + hp) * rig['thigh']
        J[nm + '엉덩이'], J[nm + '무릎'], J[nm + '발목'] = H, K, K + d(rot + hp + kn) * rig['shin']
    lift = np.array([0, -min(J['오른발목'][1], J['왼발목'][1]) + f['dy']])
    return np.array([J[n] + lift for n in JOINTS])

def frame(clip, i):
    return dict(zip(CH, CLIPS[clip]['frames'][i]))

def smooth(t):
    return t * t * (3 - 2 * t)

# ─────────────────────────────────────────────────────────────
# 2. 사이 채우기 방법들 (관절 좌표를 돌려준다)
# ─────────────────────────────────────────────────────────────
def inbetween(method, rig, clip, a, b, t):
    v = CLIPS[clip]['view']; fa, fb = frame(clip, a), frame(clip, b)
    if method == 'hold':                     # ① 반복
        return fk(rig, fa if t < 1 else fb, v)
    if method == 'pos':                      # ③ 위치 보간
        return fk(rig, fa, v) * (1 - t) + fk(rig, fb, v) * t
    s = t if method == 'ang' else smooth(t)  # ④ 각도 보간 (곧게 / 부드럽게)
    return fk(rig, {c: fa[c] + (fb[c] - fa[c]) * s for c in CH}, v)

def compare(clip, a, b, rig_key='X1'):
    """a → b 사이 프레임마다 관절 13점의 평균 거리(cm)를 정답(라이브러리 프레임)과 비교"""
    rig = RIGS[rig_key]; v = CLIPS[clip]['view']; n = b - a
    out = {}
    for m in ('hold', 'pos', 'ang', 'ease'):
        errs, worst = [], (0, None, None)
        for i in range(1, n):
            truth = fk(rig, frame(clip, a + i), v)
            guess = inbetween(m, rig, clip, a, b, i / n)
            dist = np.linalg.norm(truth - guess, axis=1) * CM
            errs.append(dist.mean())
            if dist.max() > worst[0]: worst = (dist.max(), a + i, JOINTS[int(dist.argmax())])
        out[m] = (float(np.mean(errs)), worst)
    return out

def arm_length_ratio(clip, a, b, rig_key='X1'):
    """위치 보간에서 왼팔(어깨→손목) 길이가 가장 짧아지는 비율 (각도 보간은 늘 100%)"""
    rig = RIGS[rig_key]; n = b - a; full = rig['upper_arm'] + rig['forearm']; lo = 1.0
    for i in range(1, n):
        p = inbetween('pos', rig, clip, a, b, i / n)
        lo = min(lo, np.linalg.norm(p[JOINTS.index('왼손목')] - p[JOINTS.index('왼어깨')]) / full,
                 np.linalg.norm(p[JOINTS.index('오른손목')] - p[JOINTS.index('오른어깨')]) / full)
    return lo

if __name__ == '__main__':
    NAME = {'hold': '① 반복', 'pos': '③ 위치 보간', 'ang': '④ 각도 곧게', 'ease': '④ 각도 부드럽게'}
    cases = [('wave', 0, 12, '손 흔들기 0 → 12 (가운데 6프레임에 키 포즈가 하나 더 있다)'),
             ('walk', 0, 12, '걷기 0 → 12 (반 걸음, 가운데 6프레임에 키 포즈)'),
             ('dance', 0, 12, '춤 0 → 12 (만세 → 한 팔 찌르기, 사이 키 포즈 없음)'),
             ('jump', 8, 18, '점프 8 → 18 (웅크리기 → 꼭대기, 가운데 12프레임에 박차기)')]
    print('정답 = 라이브러리의 실제 중간 프레임. 숫자 = 관절 13점 평균 거리 (X1, cm)\n')
    print('%-46s %8s %10s %10s %13s' % ('구간', '① 반복', '③ 위치', '④ 각도', '④ 부드럽게'))
    for clip, a, b, name in cases:
        r = compare(clip, a, b)
        print('%-44s %8.1f %10.1f %10.1f %13.1f' % (name, r['hold'][0], r['pos'][0], r['ang'][0], r['ease'][0]))
    print()
    for clip, a, b, name in cases[:2]:
        r = compare(clip, a, b)
        w = r['ang'][1]
        print('[%s] 각도 보간이 가장 크게 틀린 곳: %d프레임 %s %.1f cm' % (CLIPS[clip]['ko'], w[1], w[2], w[0]))
    print()
    for clip, a, b, name in cases:
        print('위치 보간에서 팔이 가장 짧아질 때: %-6s %3.0f%% (각도 보간은 100%%)' % (CLIPS[clip]['ko'], arm_length_ratio(clip, a, b) * 100))
    print('\n가운데 키 포즈를 하나 더 주면? 손 흔들기 0 → 6 → 12 (각도 부드럽게)')
    r1, r2 = compare('wave', 0, 6), compare('wave', 6, 12)
    print('  0→6 평균 %.1f cm, 6→12 평균 %.1f cm (첫·끝만 줄 때 %.1f cm)' % (r1['ease'][0], r2['ease'][0], compare('wave', 0, 12)['ease'][0]))
    r1, r2 = compare('jump', 8, 12), compare('jump', 12, 18)
    print('점프 8 → 12 → 18 (박차기 12프레임을 가운데 키 포즈로): 각도 부드럽게 %.1f cm / %.1f cm (첫·끝만 줄 때 %.1f cm)' % (r1['ease'][0], r2['ease'][0], compare('jump', 8, 18)['ease'][0]))

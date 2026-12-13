# -*- coding: utf-8 -*-
"""
애니메이션 생성 6-1 · X1·X2·X3 동작 라이브러리 만들기 (코드 1)

- 뼈대: 관절 13점 (동작 AI 5-1과 같은 체계) + 몸마다 다른 뼈 길이(X1·X2·X3)
- 동작: 관절 각도의 키 포즈 몇 장 → 사이를 채워 24프레임/초로 굽기
- 각도 규칙: 모든 각도는 '아래 방향'에서 잰다. 양수는 시계 반대 방향(화면 오른쪽으로 돌아감)
- 내보내기: motion_library.json (페이지·다음 편이 읽음), BVH (Blender 등 애니메이션 도구용)

numpy만 쓴다. Colab에서 그대로 실행된다. 난수를 쓰지 않아 언제 실행해도 같은 값이 나온다.
"""
import json, math, os, sys
import numpy as np

FPS = 24
CM_PER_UNIT = 170.0          # 키 1 단위 = 170 cm 로 환산 (BVH·발 미끄러짐 표기용)

# ─────────────────────────────────────────────────────────────
# 1. 뼈대: 관절 13점과 세 개의 몸
# ─────────────────────────────────────────────────────────────
JOINTS = ['머리', '오른어깨', '왼어깨', '오른팔꿈치', '왼팔꿈치', '오른손목', '왼손목',
          '오른엉덩이', '왼엉덩이', '오른무릎', '왼무릎', '오른발목', '왼발목']
JOINTS_EN = ['head', 'r_shoulder', 'l_shoulder', 'r_elbow', 'l_elbow', 'r_wrist', 'l_wrist',
             'r_hip', 'l_hip', 'r_knee', 'l_knee', 'r_ankle', 'l_ankle']

# 뼈 길이 (키 1 단위). X1은 하루, X2는 시아, X3는 모아의 뼈대다.
RIGS = {
    'X1': dict(name='X1', becomes='하루', torso=0.30, neck=0.12, head_r=0.055, shoulder=0.085, hip=0.055,
               upper_arm=0.16, forearm=0.15, thigh=0.23, shin=0.23),
    'X2': dict(name='X2', becomes='시아', torso=0.32, neck=0.12, head_r=0.052, shoulder=0.080, hip=0.050,
               upper_arm=0.18, forearm=0.16, thigh=0.27, shin=0.27),
    'X3': dict(name='X3', becomes='모아', torso=0.26, neck=0.13, head_r=0.068, shoulder=0.080, hip=0.055,
               upper_arm=0.13, forearm=0.12, thigh=0.18, shin=0.18),
}
BONES = ['torso', 'neck', 'upper_arm', 'forearm', 'thigh', 'shin']

def height(r):
    return r['shin'] + r['thigh'] + r['torso'] + r['neck'] + r['head_r']

# 한 프레임의 숫자(채널) 12개 + 골반의 가로 위치 1개
CHANNELS = ['rot', 'lean', 'head', 'shR', 'elR', 'shL', 'elL', 'hipR', 'knR', 'hipL', 'knL', 'dy']
CH_KO = ['몸 전체 기울기', '허리 숙이기', '고개', '오른어깨', '오른팔꿈치', '왼어깨', '왼팔꿈치',
         '오른엉덩이', '오른무릎', '왼엉덩이', '왼무릎', '띄우기']

# ─────────────────────────────────────────────────────────────
# 2. 정방향 운동학(FK): 각도 → 관절 좌표
# ─────────────────────────────────────────────────────────────
def d(psi_deg):
    """아래에서 psi도 돌린 방향의 단위 벡터. psi=0 아래, 90 오른쪽, 180 위."""
    p = math.radians(psi_deg)
    return np.array([math.sin(p), -math.cos(p)])

def fk(rig, f, view='side', x=0.0):
    """f: 채널 dict. 반환: 관절 13점 좌표(13x2)와 목·골반. 발목 중 낮은 쪽이 땅(y=0)에 닿는다."""
    k = 1.0 if view == 'front' else 0.2          # 옆모습이면 어깨·엉덩이 폭을 줄인다
    rot, lean = f['rot'], f['lean']
    spine = rot + lean                           # 몸통의 절대 각도 (부모 각도 + 내 각도)
    up = -d(spine)                               # 몸통이 올라가는 방향
    side_p = np.array([math.cos(math.radians(rot)), math.sin(math.radians(rot))])
    side_s = np.array([math.cos(math.radians(spine)), math.sin(math.radians(spine))])
    P = np.array([0.0, 0.0])                     # 골반 (나중에 땅에 맞춰 올린다)
    N = P + up * rig['torso']                    # 목
    H = N - d(spine + f['head']) * rig['neck']   # 머리 (고개는 몸통의 자식)
    J = {'머리': H}
    for nm, s, sh, el in (('오른', -1, f['shR'], f['elR']), ('왼', 1, f['shL'], f['elL'])):
        S = N + side_s * s * rig['shoulder'] * k
        E = S + d(spine + sh) * rig['upper_arm']           # 팔은 몸통의 자식
        W = E + d(spine + sh + el) * rig['forearm']        # 아래팔은 위팔의 자식
        J[nm + '어깨'], J[nm + '팔꿈치'], J[nm + '손목'] = S, E, W
    for nm, s, hp, kn in (('오른', -1, f['hipR'], f['knR']), ('왼', 1, f['hipL'], f['knL'])):
        Hp = P + side_p * s * rig['hip'] * k
        K = Hp + d(rot + hp) * rig['thigh']                # 다리는 골반의 자식
        A = K + d(rot + hp + kn) * rig['shin']
        J[nm + '엉덩이'], J[nm + '무릎'], J[nm + '발목'] = Hp, K, A
    pts = np.array([J[n] for n in JOINTS])
    lift = -min(J['오른발목'][1], J['왼발목'][1]) + f['dy']   # 낮은 발목을 땅에 붙이고 dy만큼 띄운다
    off = np.array([x, lift])
    return pts + off, N + off, P + off

# ─────────────────────────────────────────────────────────────
# 3. 동작 7개: 키 포즈(각도, 도)
# ─────────────────────────────────────────────────────────────
Z = dict(rot=0, lean=0, head=0, shR=0, elR=0, shL=0, elL=0, hipR=0, knR=0, hipL=0, knL=0, dy=0)
def K(**kw):
    q = dict(Z); q.update(kw); return q

def mirror_side(p):
    """옆모습 동작의 좌우 다리·팔 바꾸기 (걷기·뛰기의 두 번째 걸음)"""
    q = dict(p)
    q['shR'], q['shL'] = p['shL'], p['shR']; q['elR'], q['elL'] = p['elL'], p['elR']
    q['hipR'], q['hipL'] = p['hipL'], p['hipR']; q['knR'], q['knL'] = p['knL'], p['knR']
    return q

walk0 = K(lean=-4, shR=-22, elR=15, shL=22, elL=25, hipR=25, knR=-5, hipL=-20, knL=-12)
walk6 = K(lean=-3, head=2, shR=-3, elR=15, shL=3, elL=20, hipR=3, knR=-6, hipL=8, knL=-48, dy=0.004)
run0 = K(lean=-12, shR=-45, elR=80, shL=40, elL=90, hipR=40, knR=-20, hipL=-35, knL=-35, dy=0.03)
run4 = K(lean=-10, shR=-5, elR=90, shL=5, elL=90, hipR=5, knR=-18, hipL=25, knL=-105)
dance0 = K(shR=-150, elR=-10, shL=150, elL=10, hipR=-10, hipL=10)
dance12 = K(lean=8, head=6, shR=-90, elR=-60, shL=20, elL=30, hipR=-25, knR=25, hipL=10, knL=-5)
dance24 = K(head=-8, shR=20, elR=40, shL=-20, elL=-40, hipR=-4, hipL=4)
dance36 = K(lean=-8, head=-6, shR=-20, elR=-30, shL=90, elL=60, hipR=-10, knR=5, hipL=25, knL=-25)

CLIPS = {
    'idle':  dict(ko='서 있기', view='front', loop=True, interp='spline', frames=48, move=False,
                  keys=[(0, K(shR=-8, elR=-5, shL=8, elL=5, hipR=-4, hipL=4)),
                        (24, K(head=3, shR=-10, elR=-10, shL=10, elL=10, hipR=-4, hipL=4, dy=-0.004))]),
    'walk':  dict(ko='걷기', view='side', loop=True, interp='spline', frames=24, move=True,
                  keys=[(0, walk0), (6, walk6), (12, mirror_side(walk0)), (18, mirror_side(walk6))]),
    'run':   dict(ko='뛰기', view='side', loop=True, interp='spline', frames=16, move=True,
                  keys=[(0, run0), (4, run4), (8, mirror_side(run0)), (12, mirror_side(run4))]),
    'jump':  dict(ko='제자리 점프', view='side', loop=False, interp='smooth', frames=33, move=False,
                  keys=[(0, K()),
                        (8, K(lean=-25, shR=-40, elR=10, shL=-40, elL=10, hipR=60, knR=-110, hipL=60, knL=-110)),
                        (12, K(lean=-5, shR=160, shL=160, hipR=-5, knR=-5, hipL=-5, knL=-5)),
                        (18, K(lean=-8, shR=150, elR=10, shL=150, elL=10, hipR=40, knR=-80, hipL=40, knL=-80, dy=0.35)),
                        (24, K(lean=-20, shR=60, elR=20, shL=60, elL=20, hipR=50, knR=-90, hipL=50, knL=-90)),
                        (32, K())]),
    'wave':  dict(ko='손 흔들기', view='front', loop=True, interp='spline', frames=24, move=False,
                  keys=[(0, K(head=5, shR=-140, elR=-40, shL=5, elL=5, hipR=-4, hipL=4)),
                        (6, K(head=2, shR=-145, elR=0, shL=5, elL=5, hipR=-4, hipL=4)),
                        (12, K(head=-5, shR=-140, elR=35, shL=5, elL=5, hipR=-4, hipL=4)),
                        (18, K(head=-2, shR=-145, elR=0, shL=5, elL=5, hipR=-4, hipL=4))]),
    'bow':   dict(ko='인사', view='side', loop=False, interp='smooth', frames=37, move=False,
                  keys=[(0, K()), (12, K(lean=-50, head=-15, shR=10, elR=5, shL=10, elL=5)),
                        (24, K(lean=-50, head=-15, shR=10, elR=5, shL=10, elL=5)), (36, K())]),
    'dance': dict(ko='춤', view='front', loop=True, interp='spline', frames=48, move=False,
                  keys=[(0, dance0), (12, dance12), (24, dance24), (36, dance36)]),
}

# ─────────────────────────────────────────────────────────────
# 4. 사이 채우기(보간)와 굽기
# ─────────────────────────────────────────────────────────────
def smooth(t):            # 부드럽게: 3t² − 2t³ (시작·끝 속도 0)
    return t * t * (3 - 2 * t)

def catmull(p0, p1, p2, p3, t):   # 이어지는 동작용 곡선 보간 (키 포즈를 지나며 속도가 끊기지 않음)
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)

def bake(clip):
    keys, n, loop = clip['keys'], clip['frames'], clip['loop']
    times = [k[0] for k in keys]
    vals = np.array([[k[1][c] for c in CHANNELS] for k in keys], dtype=float)
    out = np.zeros((n, len(CHANNELS)))
    m = len(keys)
    for fi in range(n):
        if loop:
            span = n
            j = max(i for i in range(m) if times[i] <= fi)
            t0 = times[j]; t1 = times[(j + 1) % m] if j + 1 < m else span
            t = (fi - t0) / (t1 - t0)
            p = [vals[(j + o) % m] for o in (-1, 0, 1, 2)]
            out[fi] = catmull(p[0], p[1], p[2], p[3], t)
        else:
            j = max(i for i in range(m) if times[i] <= fi)
            if j == m - 1:
                out[fi] = vals[j]; continue
            t = (fi - times[j]) / (times[j + 1] - times[j])
            out[fi] = vals[j] + (vals[j + 1] - vals[j]) * smooth(t)
    return out

def frame_dict(row):
    return {c: float(row[i]) for i, c in enumerate(CHANNELS)}

def foot_plant_x(rig, frames, view):
    """이동 동작: 땅에 닿은 발이 미끄러지지 않도록 골반의 가로 위치를 정한다."""
    n = len(frames)
    def step(i, j):                          # i → j 프레임 사이에 골반이 가야 할 거리
        a, _, _ = fk(rig, frame_dict(frames[i]), view)
        b, _, _ = fk(rig, frame_dict(frames[j]), view)
        # 땅에 닿은 발 = 몸 뒤쪽으로 움직이는 발 가운데 더 낮은 발 (앞으로 내딛는 발은 아직 공중)
        cand = [jn for jn in (11, 12) if b[jn][0] < a[jn][0]]
        if not cand:
            return 0.0
        stance = min(cand, key=lambda jn: a[jn][1])
        return -(b[stance][0] - a[stance][0])
    xs = np.zeros(n)
    for i in range(1, n):
        xs[i] = xs[i - 1] + step(i - 1, i)
    stride = xs[-1] + step(n - 1, 0)          # 한 바퀴 돌아 처음 프레임으로 갈 때까지의 이동
    return xs, stride

# ─────────────────────────────────────────────────────────────
# 5. 내보내기: JSON과 BVH
# ─────────────────────────────────────────────────────────────
def build():
    lib = dict(format='ahnboat-motion-library', version='1.0', fps=FPS,
               angle_rule='아래 방향에서 잰 각도(도). 양수 = 시계 반대 방향. 팔은 몸통, 아래팔은 위팔, 다리는 골반, 정강이는 허벅지에 대한 상대 각도',
               channels=CHANNELS, channels_ko=CH_KO, joints=JOINTS, joints_en=JOINTS_EN,
               rigs={k: dict(v, height=round(height(v), 3)) for k, v in RIGS.items()}, clips={})
    for name, c in CLIPS.items():
        fr = bake(c)
        entry = dict(ko=c['ko'], view=c['view'], loop=c['loop'], interp=c['interp'], frame_count=c['frames'],
                     key_frames=[k[0] for k in c['keys']],
                     frames=[[round(v, 2) for v in row] for row in fr], root_x={}, stride={})
        for rk, rig in RIGS.items():
            if c['move']:
                xs, stride = foot_plant_x(rig, fr, c['view'])
            else:
                xs, stride = np.zeros(len(fr)), 0.0
            entry['root_x'][rk] = [round(float(v), 4) for v in xs]
            entry['stride'][rk] = round(float(stride), 4)
        lib['clips'][name] = entry
    return lib

def bvh_text(lib, rig_key, clip_name):
    r, c = lib['rigs'][rig_key], lib['clips'][clip_name]
    s = CM_PER_UNIT; k = 1.0 if c['view'] == 'front' else 0.2
    def f(v): return '%.4f' % v
    rotc = 'Zrotation Xrotation Yrotation'
    L = ['HIERARCHY', 'ROOT Hips', '{', '  OFFSET 0 0 0', '  CHANNELS 6 Xposition Yposition Zposition ' + rotc]
    def limb(ind, nm, off, a, b, ea, eb):
        return [ind + 'JOINT ' + nm[0], ind + '{', ind + '  OFFSET %s %s 0' % (f(off[0]), f(off[1])), ind + '  CHANNELS 3 ' + rotc,
                ind + '  JOINT ' + nm[1], ind + '  {', ind + '    OFFSET 0 %s 0' % f(-a), ind + '    CHANNELS 3 ' + rotc,
                ind + '    End Site', ind + '    {', ind + '      OFFSET 0 %s 0' % f(-b), ind + '    }', ind + '  }', ind + '}']
    L += limb('  ', ('RightUpLeg', 'RightLeg'), (-r['hip'] * k * s, 0), r['thigh'] * s, r['shin'] * s, 0, 0)
    L += limb('  ', ('LeftUpLeg', 'LeftLeg'), (r['hip'] * k * s, 0), r['thigh'] * s, r['shin'] * s, 0, 0)
    L += ['  JOINT Spine', '  {', '    OFFSET 0 0 0', '    CHANNELS 3 ' + rotc,
          '    JOINT Neck', '    {', '      OFFSET 0 %s 0' % f(r['torso'] * s), '      CHANNELS 3 ' + rotc,
          '      End Site', '      {', '        OFFSET 0 %s 0' % f(r['neck'] * s), '      }', '    }']
    L += limb('    ', ('RightArm', 'RightForeArm'), (-r['shoulder'] * k * s, r['torso'] * s), r['upper_arm'] * s, r['forearm'] * s, 0, 0)
    L += limb('    ', ('LeftArm', 'LeftForeArm'), (r['shoulder'] * k * s, r['torso'] * s), r['upper_arm'] * s, r['forearm'] * s, 0, 0)
    L += ['  }', '}']
    n = c['frame_count']
    L += ['MOTION', 'Frames: %d' % n, 'Frame Time: %.6f' % (1.0 / lib['fps'])]
    rig = RIGS[rig_key]
    for i in range(n):
        fd = dict(zip(CHANNELS, c['frames'][i]))
        pts, N, P = fk(rig, fd, c['view'], c['root_x'][rig_key][i])
        z3 = lambda a: [f(a), '0', '0']
        row = [f(P[0] * s), f(P[1] * s), '0'] + z3(fd['rot'])
        row += z3(fd['hipR']) + z3(fd['knR']) + z3(fd['hipL']) + z3(fd['knL'])
        row += z3(fd['lean']) + z3(fd['head']) + z3(fd['shR']) + z3(fd['elR']) + z3(fd['shL']) + z3(fd['elL'])
        L.append(' '.join(row))
    return '\n'.join(L) + '\n'

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'library'
    os.makedirs(os.path.join(out, 'bvh'), exist_ok=True)
    lib = build()
    with open(os.path.join(out, 'motion_library.json'), 'w', encoding='utf-8') as fp:
        json.dump(lib, fp, ensure_ascii=False, separators=(',', ':'))
    for rk in RIGS:
        for cn in CLIPS:
            with open(os.path.join(out, 'bvh', '%s_%s.bvh' % (rk, cn)), 'w') as fp:
                fp.write(bvh_text(lib, rk, cn))
    print('몸         키(단위)  키(cm)  위팔+아래팔  허벅지+정강이')
    for rk, r in RIGS.items():
        print('%-3s → %s   %.3f    %5.1f      %.2f        %.2f' % (rk, r['becomes'], height(r), height(r) * CM_PER_UNIT,
              r['upper_arm'] + r['forearm'], r['thigh'] + r['shin']))
    print()
    print('동작         모습   프레임  길이(초)  키포즈  반복  한 바퀴 이동(X1, cm)')
    for cn, c in lib['clips'].items():
        print('%-6s %-6s %-5s %4d    %5.2f    %d개   %s   %6.1f' % (cn, c['ko'], c['view'], c['frame_count'],
              c['frame_count'] / FPS, len(c['key_frames']), 'O' if c['loop'] else 'X', c['stride']['X1'] * CM_PER_UNIT))
    total = sum(c['frame_count'] for c in lib['clips'].values())
    print('\n전체 %d프레임 × 숫자 %d개 = %d개 (몸 셋이 같은 숫자를 함께 쓴다)' % (total, len(CHANNELS), total * len(CHANNELS)))
    print('BVH 파일 %d개 저장 →' % (len(RIGS) * len(CLIPS)), os.path.join(out, 'bvh'))

# -*- coding: utf-8 -*-
"""
애니메이션 생성 6-1 · 코드 2: 라이브러리 점검 — 사이 채우기와 '위치 저장 대 각도 저장'

코드 1(build_library.py)을 먼저 실행해 같은 노트북에 함수들이 있어야 한다.
(Colab: 코드 1 상자를 실행한 뒤 이 상자를 실행. 파일로 쓸 때는 from build_library import * 를 쓴다.)
"""
import math
import numpy as np
try:
    from build_library import *          # 파일로 실행할 때
except ImportError:
    pass                                  # Colab에서 코드 1 상자를 이미 실행한 경우

def bone_lengths(pts, N, P):
    """관절 좌표에서 뼈 길이를 다시 잰다 (오른쪽 팔·다리 + 몸통)."""
    g = lambda n: pts[JOINTS.index(n)]
    return dict(torso=np.linalg.norm(N - P),
                upper_arm=np.linalg.norm(g('오른팔꿈치') - g('오른어깨')),
                forearm=np.linalg.norm(g('오른손목') - g('오른팔꿈치')),
                thigh=np.linalg.norm(g('오른무릎') - g('오른엉덩이')),
                shin=np.linalg.norm(g('오른발목') - g('오른무릎')))

def foot_slide(rig, frames, xs, view):
    """땅에 닿은 발(몸 뒤로 움직이고 더 낮은 발)이 프레임 사이에 실제로 움직인 거리의 합 (cm)."""
    tot = 0.0; n = len(frames)
    for i in range(1, n):
        a, _, _ = fk(rig, frame_dict(frames[i - 1]), view, xs[i - 1])
        b, _, _ = fk(rig, frame_dict(frames[i]), view, xs[i])
        ar, _, _ = fk(rig, frame_dict(frames[i - 1]), view)       # 골반 기준 좌표로 땅에 닿은 발 고르기
        br, _, _ = fk(rig, frame_dict(frames[i]), view)
        cand = [j for j in (11, 12) if br[j][0] < ar[j][0]]
        if not cand:
            continue
        st = min(cand, key=lambda j: ar[j][1])
        tot += abs(b[st][0] - a[st][0])
    return tot * CM_PER_UNIT

lib = build()

# ── 1. 사이 채우기: 팔을 120° 휘두를 때 한가운데 프레임 ───────────────
print('[1] 사이 채우기 — 오른팔(위팔 0.16 + 아래팔 0.15)을 -60°에서 +60°로, 한가운데(t = 0.5)')
L = RIGS['X1']['upper_arm'] + RIGS['X1']['forearm']
a0, a1 = -60.0, 60.0
pA, pB = d(a0) * L, d(a1) * L
mid_pos = (pA + pB) / 2                       # 위치를 섞으면
mid_ang = d((a0 + a1) / 2) * L                # 각도를 섞으면
print('  위치 섞기: 손끝까지 거리 %.3f → 팔 길이의 %.0f%%' % (np.linalg.norm(mid_pos), 100 * np.linalg.norm(mid_pos) / L))
print('  각도 섞기: 손끝까지 거리 %.3f → 팔 길이의 %.0f%%' % (np.linalg.norm(mid_ang), 100 * np.linalg.norm(mid_ang) / L))
for t in (0.1, 0.25, 0.5):
    print('  t=%.2f  직선 %.3f  부드럽게 3t²-2t³ = %.3f' % (t, t, smooth(t)))
print('  첫 프레임 속도(12프레임에 걸쳐): 직선 %.1f°/프레임, 부드럽게 %.1f°/프레임' %
      ((a1 - a0) / 12, (a1 - a0) * smooth(1 / 12)))

# ── 2. 반복 고리의 이음매 ─────────────────────────────────────────────
print('\n[2] 반복 고리 — 마지막 프레임에서 첫 프레임으로 넘어갈 때의 각도 변화')
for cn, c in lib['clips'].items():
    if not c['loop']:
        continue
    fr = np.array(c['frames'])
    steps = np.abs(np.diff(np.vstack([fr, fr[:1]]), axis=0))[:, :11]
    print('  %-6s 이음매 최대 %.1f° · 보통 프레임 사이 최대 %.1f°' % (c['ko'], steps[-1].max(), np.median(steps.max(axis=1))))

# ── 3. 대결: X1의 걷기를 X3(모아의 뼈대)에게 옮기기 ───────────────────
print('\n[3] X1의 걷기 → X3에게 옮기기')
walk = lib['clips']['walk']; fr = np.array(walk['frames']); xs1 = np.array(walk['root_x']['X1'])
r1, r3 = RIGS['X1'], RIGS['X3']
# (가) 위치를 저장했다가 그대로 쓰기: X3가 X1의 좌표를 그대로 받는다 → 뼈 길이가 X1의 것이 된다
errs = {}
for i in range(len(fr)):
    pts, N, P = fk(r1, frame_dict(fr[i]), 'side', xs1[i])
    for bn, v in bone_lengths(pts, N, P).items():
        errs[bn] = max(errs.get(bn, 0), abs(v - r3[bn]) / r3[bn])
print('  (가) 위치 저장: 뼈 길이가 X3와 다른 정도 (최대)')
for bn in ('torso', 'upper_arm', 'forearm', 'thigh', 'shin'):
    print('      %-9s %+5.1f%%' % (bn, 100 * errs[bn]))
print('      → 가장 크게 %.1f%% 어긋남' % (100 * max(errs.values())))
# (나) 각도를 저장했다가 X3의 뼈 길이로 다시 계산: 뼈 길이는 그대로
e3 = 0
for i in range(len(fr)):
    pts, N, P = fk(r3, frame_dict(fr[i]), 'side', xs1[i])
    for bn, v in bone_lengths(pts, N, P).items():
        e3 = max(e3, abs(v - r3[bn]) / r3[bn])
print('  (나) 각도 저장: 뼈 길이 오차 최대 %.1f%%' % (100 * e3))
s_copy = foot_slide(r3, fr, xs1, 'side')
ratio = (r3['thigh'] + r3['shin']) / (r1['thigh'] + r1['shin'])
s_scaled = foot_slide(r3, fr, xs1 * ratio, 'side')
xs3 = np.array(walk['root_x']['X3'])
s_own = foot_slide(r3, fr, xs3, 'side')
s_x1 = foot_slide(r1, fr, xs1, 'side')
print('      그러나 골반 이동은 X1의 것(한 바퀴 %.1f cm) → X3의 발이 한 바퀴에 %.1f cm 미끄러짐' % (walk['stride']['X1'] * CM_PER_UNIT, s_copy))
print('      다리 길이 비율 %.3f로 골반 이동을 줄이면 → %.1f cm' % (ratio, s_scaled))
print('      X3의 발에 맞춰 골반 이동을 다시 계산하면(한 바퀴 %.1f cm) → %.1f cm' % (walk['stride']['X3'] * CM_PER_UNIT, s_own))
print('      (참고) X1 자신의 걷기 → %.1f cm' % s_x1)

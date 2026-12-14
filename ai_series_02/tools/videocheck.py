# -*- coding: utf-8 -*-
"""
애니메이션 생성 6-3 · 코드 2: AI 영상(또는 어떤 영상이든) 프레임 점검기

AI 영상 도구가 첫 장면과 끝 장면 사이를 채운 영상을 프레임으로 나눠 본다.
  ① 프레임 사이 변화량: 멈춘 구간(변화 거의 0)과 튄 구간(평소의 3배 넘는 변화)을 찾는다
  ② 겹침 지수: 각 프레임이 '첫 장면과 끝 장면을 흐리게 섞은 그림'에 얼마나 가까운지 잰다
     (섞기만 한 영상은 이 값이 높다. 실제로 몸을 움직여 그린 영상은 가운데에서 낮아진다)
  ③ 한 장 모아 보기: 프레임 12장을 한 장에 모아 사람이 직접 보며 판정한다

코드 1(inbetween.py)을 먼저 실행한 노트북에서 실행한다. Colab에는 imageio가 들어 있다.
내 영상을 점검하려면 맨 아래 check_video('내영상.mp4')의 파일 이름만 바꾼다.
여기서는 예시로, 코드 1의 방법들로 막대 인형 영상을 직접 만들어 점검한다.
"""
import numpy as np
from PIL import Image, ImageDraw
import imageio.v2 as imageio
try:
    from inbetween import RIGS, CLIPS, JOINTS, fk, frame, inbetween      # 파일로 실행할 때
except ImportError:
    pass                                                                  # Colab: 코드 1 상자를 이미 실행한 경우

W, H = 320, 180
BONES = [('왼어깨', '왼팔꿈치'), ('왼팔꿈치', '왼손목'), ('오른어깨', '오른팔꿈치'), ('오른팔꿈치', '오른손목'), ('오른어깨', '왼어깨'),
         ('왼엉덩이', '왼무릎'), ('왼무릎', '왼발목'), ('오른엉덩이', '오른무릎'), ('오른무릎', '오른발목'), ('오른엉덩이', '왼엉덩이')]

def draw_pose(pts, S=130):
    """관절 13점을 흰 바탕의 막대 인형 그림으로 (몸통은 어깨 가운데와 엉덩이 가운데를 잇는다)"""
    img = Image.new('L', (W, H), 255); dr = ImageDraw.Draw(img)
    sc = lambda p: (W / 2 + p[0] * S, H - 12 - p[1] * S)
    J = {n: sc(pts[i]) for i, n in enumerate(JOINTS)}
    for a, b in BONES: dr.line([J[a], J[b]], fill=0, width=4)
    ms = ((J['오른어깨'][0] + J['왼어깨'][0]) / 2, (J['오른어깨'][1] + J['왼어깨'][1]) / 2)
    mh = ((J['오른엉덩이'][0] + J['왼엉덩이'][0]) / 2, (J['오른엉덩이'][1] + J['왼엉덩이'][1]) / 2)
    dr.line([ms, mh], fill=0, width=4); dr.line([ms, J['머리']], fill=0, width=4)
    hx, hy = J['머리']; dr.ellipse([hx - 8, hy - 8, hx + 8, hy + 8], fill=0)
    return np.array(img)

def make_demo(method, clip='walk', a=0, b=12, rig_key='X1', reps=3, path=None):
    """코드 1의 방법으로 a→b 사이를 채운 막대 인형 영상 (반복해서 2~3초). method='truth'는 라이브러리 그대로"""
    rig = RIGS[rig_key]; v = CLIPS[clip]['view']; n = b - a; frames = []
    A = draw_pose(fk(rig, frame(clip, a), v)); B = draw_pose(fk(rig, frame(clip, b), v))
    for _ in range(reps):
        for i in range(n + 1):
            t = i / n
            if method == 'truth': img = draw_pose(fk(rig, frame(clip, a + i), v))
            elif method == 'blend': img = (A * (1 - t) + B * t).astype(np.uint8)          # ② 섞기
            else: img = draw_pose(inbetween(method, rig, clip, a, b, t))
            frames.append(img)
    path = path or 'demo_%s.mp4' % method
    imageio.mimsave(path, [np.stack([f] * 3, -1) for f in frames], fps=24, macro_block_size=1)
    return path

def check_video(path, sheet='sheet.png', n_show=12):
    vid = [np.asarray(Image.fromarray(f).convert('L').resize((W, H))) .astype(float) for f in imageio.mimread(path, memtest=False)]
    F = np.stack(vid); n = len(F)
    change = np.array([np.mean(np.abs(F[i] - F[i - 1])) / 2.55 for i in range(1, n)])          # 프레임 사이 평균 밝기 변화 %
    still = int(np.sum(change < 0.02))                                                           # 거의 그대로인 사이
    ref = np.median(change) if np.median(change) > 0.02 else change.mean()
    jumps = int(np.sum(change > 3 * ref))                                                        # 평소의 3배 넘게 바뀐 사이
    def gray_ratio(img):                                                                         # 그림이 있는 픽셀 가운데 흐린 회색 비율
        ink = img < 230
        return float(np.mean((img[ink] > 70) & (img[ink] < 190)) * 100) if ink.any() else 0.0
    grays = [gray_ratio(F[i]) for i in range(n)]
    base = min(grays[0], grays[-1])                                                              # 첫·끝 장면(또렷한 그림)의 값
    ghost = max(grays) - base                                                                    # 가운데에서 늘어난 흐린 회색 (겹침의 흔적)
    idx = np.linspace(0, n - 1, n_show).round().astype(int)
    tiles = [Image.fromarray(F[i].astype(np.uint8)).resize((160, 90)) for i in idx]
    s = Image.new('L', (160 * 6, 90 * ((n_show + 5) // 6)), 255)
    for k, t in enumerate(tiles): s.paste(t, ((k % 6) * 160, (k // 6) * 90))
    s.save(sheet)
    return dict(frames=n, still=still, jumps=jumps, change_mean=float(change.mean()), ghost=float(ghost))

if __name__ == '__main__':
    print('예시: 걷기 0 → 12 사이를 채운 막대 인형 영상 (13프레임, 24fps)\n')
    print('%-14s %6s %10s %10s %16s' % ('영상', '프레임', '멈춘 사이', '튄 사이', '겹침 흔적(회색↑)'))
    for m, name in (('truth', '정답(라이브러리)'), ('hold', '① 반복'), ('blend', '② 섞기'), ('pos', '③ 위치 보간'), ('ease', '④ 각도 부드럽게')):
        r = check_video(make_demo(m, reps=1), sheet='sheet_%s.png' % m)
        print('%-14s %6d %10d %10d %14.1f%%p' % (name, r['frames'], r['still'], r['jumps'], r['ghost']))
    print('\n① 반복은 멈춘 사이가 많고 마지막에 한 번 크게 튄다. ② 섞기는 가운데 프레임에서 흐린 회색이 늘어난다(두 자세가 겹쳐 보인다).')
    print('내 영상을 점검하려면: r = check_video("내영상.mp4", sheet="내영상_모아보기.png"); print(r)')

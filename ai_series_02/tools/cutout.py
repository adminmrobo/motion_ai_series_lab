# -*- coding: utf-8 -*-
"""
애니메이션 생성 6-2 · 코드 2: 조각 붙이기(컷아웃)로 스프라이트 시트 만들기

코드 1(posemap.py)을 먼저 실행한 노트북에서 실행한다 (LIB, RIGS, CLIPS, fk, frame 을 그대로 쓴다).
캐릭터를 머리·몸통·팔다리 마디·손·신발·머리카락 조각으로 나누고, 6-1의 각도 표대로 뼈에 붙여 돌린다.
페이지의 그림을 단순하게 옮긴 판이다 (앞모습·옆모습, 외곽선 1픽셀).
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw
try:
    from posemap import LIB, RIGS, CLIPS, fk, frame          # 파일로 실행할 때
except ImportError:
    pass                                                       # Colab: 코드 1 상자를 이미 실행한 경우

OL = (42, 34, 51)
CHAR = {
    'haru': dict(rig='X1', skin=(255, 225, 208), hair=(242, 155, 191), eye=(59, 130, 196), top=(201, 182, 234), sleeve=(246, 246, 250),
                 coat=(246, 246, 250), leg=(77, 110, 168), shoe=(185, 166, 220), hair_len=2.3, buns=True),
    'sia':  dict(rig='X2', skin=(253, 227, 211), hair=(31, 31, 43), eye=(91, 96, 112), top=(38, 38, 47), sleeve=(38, 38, 47),
                 apron=(243, 243, 246), leg=(43, 43, 53), shoe=(18, 18, 22), hair_len=2.6, skirt=(38, 38, 47), skirt_len=0.62),
    'moa':  dict(rig='X3', skin=(255, 228, 210), hair=(202, 162, 122), eye=(201, 138, 30), top=(185, 131, 79), sleeve=(185, 131, 79),
                 apron=(255, 255, 255), blouse=(255, 255, 255), leg=(244, 241, 234), shoe=(122, 75, 42), hair_len=2.2, skirt=(38, 38, 47), skirt_len=0.7),
}

def draw_char(dr, ck, f, view, ox, gy, S, x=0.0):
    """조각을 뒤에서 앞 순서로 그린다. 반환: 그린 조각 수"""
    st = CHAR[ck]; rig = RIGS[st['rig']]
    p = fk(rig, f, view)
    sc = lambda q: (ox + (q[0] + x) * S, gy - q[1] * S)
    J = {n: sc(v) for n, v in p.items()}
    tl, ts = max(5, round(S * 0.085)), max(4, round(S * 0.066))      # 허벅지·정강이 두께
    ta, tf = max(4, round(S * 0.058)), max(3, round(S * 0.048))      # 위팔·아래팔 두께
    hr = rig['head_r'] * S * 1.9                                       # 스프라이트 머리 크기
    side = view == 'side'
    parts = 0
    nonlocal_parts = [0]                      # 신발 조각 수 (안쪽 함수에서 센다)
    def seg(a, b, t, col):
        nonlocal parts
        dr.line([a, b], fill=OL, width=t + 2); dr.line([a, b], fill=col, width=t); parts += 1
    def disc(c, r, col):
        nonlocal parts
        dr.ellipse([c[0] - r - 1, c[1] - r - 1, c[0] + r + 1, c[1] + r + 1], fill=OL)
        dr.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=col); parts += 1
    def limb(nm, kind, far=False):
        a = ('어깨', '팔꿈치', '손목') if kind == 'arm' else ('엉덩이', '무릎', '발목')
        col = st['sleeve'] if kind == 'arm' else st['leg']
        if far: col = tuple(int(c * 0.78) for c in col)
        w1, w2 = (ta, tf) if kind == 'arm' else (tl, ts)
        seg(J[nm + a[0]], J[nm + a[1]], w1, col)
        seg(J[nm + a[1]], J[nm + a[2]], w2, col)
        m = J[nm + a[1]]; r = w2 / 2                                    # 관절 덮개 (이음매를 둥글게)
        dr.ellipse([m[0] - r, m[1] - r, m[0] + r, m[1] + r], fill=col)
        e = J[nm + a[2]]
        if kind == 'arm': disc(e, max(2, tf * 0.62), st['skin'])
        else:
            w = max(5, S * 0.1) if side else ts + 3; h = max(3, round(S * 0.035))
            dr.rectangle([e[0] - (2 if side else w / 2), e[1] - h + 2, e[0] + (w - 2 if side else w / 2), e[1] + 2], fill=st['shoe'], outline=OL)
            nonlocal_parts[0] += 1
    H, N, P = J['머리'], J['목'], J['골반']
    # 뒷머리
    L = hr * st['hair_len'] * 1.55; cx = H[0] - (hr * 0.45 if side else 0)
    dr.polygon([(cx - hr, H[1]), (cx + hr * (0.6 if side else 1), H[1]), (cx + hr * (0.2 if side else 1.08), H[1] + L), (cx - hr * 1.08, H[1] + L)],
               fill=tuple(int(c * 0.85) for c in st['hair']), outline=OL); parts += 1
    if side: limb('왼', 'arm', True); limb('왼', 'leg', True); limb('오른', 'leg')
    else: limb('오른', 'leg'); limb('왼', 'leg')
    k = 1 if view == 'front' else 0.2
    if 'skirt' in st:
        w0 = max(rig['hip'] * k * S + tl * 0.8, S * 0.09); w1 = w0 * 1.7; Ls = rig['thigh'] * S * st['skirt_len']
        dr.polygon([(P[0] - w0, P[1]), (P[0] + w0, P[1]), (P[0] + w1, P[1] + Ls), (P[0] - w1, P[1] + Ls)], fill=st['skirt'], outline=OL); parts += 1
        dr.polygon([(P[0] - w0 * .55, P[1] + 1), (P[0] + w0 * .55, P[1] + 1), (P[0] + w1 * .55, P[1] + Ls - 1), (P[0] - w1 * .55, P[1] + Ls - 1)], fill=st['apron'], outline=OL); parts += 1
    wt = max(rig['shoulder'] * k * S * 1.15, S * 0.075); wb = max(rig['hip'] * k * S * 1.35, S * 0.07)
    if 'coat' in st:
        cl = rig['thigh'] * S * 0.45
        dr.polygon([(N[0] - wt - 1, N[1]), (N[0] + wt + 1, N[1]), (P[0] + wb + 3, P[1] + cl), (P[0] - wb - 3, P[1] + cl)], fill=st['coat'], outline=OL); parts += 1
        dr.polygon([(N[0] - wt * .5, N[1]), (N[0] + wt * .5, N[1]), (P[0] + wb * .5, P[1]), (P[0] - wb * .5, P[1])], fill=st['top']); parts += 1
    else:
        dr.polygon([(N[0] - wt, N[1]), (N[0] + wt, N[1]), (P[0] + wb, P[1]), (P[0] - wb, P[1])], fill=st['top'], outline=OL); parts += 1
        if 'blouse' in st:
            dr.polygon([(N[0] - wt * .35, N[1]), (N[0] + wt * .35, N[1]), (P[0] + wb * .3, P[1]), (P[0] - wb * .3, P[1])], fill=st['blouse']); parts += 1
        elif 'apron' in st:
            M = ((N[0] + P[0]) / 2, (N[1] + P[1]) / 2)
            dr.polygon([(M[0] - wt * .45, M[1]), (M[0] + wt * .45, M[1]), (P[0] + wb * .55, P[1]), (P[0] - wb * .55, P[1])], fill=st['apron']); parts += 1
    if side: limb('오른', 'arm')
    else: limb('오른', 'arm'); limb('왼', 'arm')
    seg(N, (N[0] + (H[0] - N[0]) * .35, N[1] + (H[1] - N[1]) * .35), ta, st['skin'])
    disc(H, hr, st['skin'])
    box = [H[0] - hr - 1, H[1] - hr * 1.12 - 1, H[0] + hr + 1, H[1] + hr * .88 + 1]
    dr.pieslice(box, 180, 360, fill=st['hair']); dr.arc(box, 180, 360, fill=OL); parts += 1   # 앞머리 (외곽선은 둥근 쪽만)
    for ex in ([H[0] + hr * .5] if side else [H[0] - hr * .42, H[0] + hr * .42]):
        dr.rectangle([ex - 1, H[1] + hr * .12 - 1, ex, H[1] + hr * .12 + 1], fill=st['eye'])
    if st.get('buns'):
        for b in ([(H[0] - hr * .7, H[1] - hr * .85)] if side else [(H[0] - hr * .78, H[1] - hr * .82), (H[0] + hr * .78, H[1] - hr * .82)]):
            disc(b, hr * .42, st['hair'])
    return parts + nonlocal_parts[0]

def sprite_sheet(ck, clip, cols=8, cell=(96, 120), S=88):
    c = CLIPS[clip]; n = c['frame_count']; rows = math.ceil(n / cols)
    img = Image.new('RGBA', (cols * cell[0], rows * cell[1]), (0, 0, 0, 0)); dr = ImageDraw.Draw(img)
    parts = 0
    for i in range(n):
        ox = (i % cols) * cell[0] + cell[0] / 2; gy = (i // cols) * cell[1] + cell[1] - 6
        parts = draw_char(dr, ck, frame(clip, i), c['view'], ox, gy, S)
    return img, parts

if __name__ == '__main__':
    os.makedirs('sprites', exist_ok=True)
    print('캐릭터  동작    프레임  시트 크기(px)   조각 수  쓴 색 수')
    for ck, clip in (('haru', 'walk'), ('sia', 'dance'), ('moa', 'wave')):
        img, parts = sprite_sheet(ck, clip)
        img.save('sprites/%s_%s.png' % (ck, clip))
        a = np.array(img); colors = len(np.unique(a[a[..., 3] > 0][:, :3], axis=0))   # 투명 배경은 세지 않는다
        print('%-6s %-6s  %4d    %4d × %-4d     %3d      %3d' % (ck, clip, CLIPS[clip]['frame_count'], img.width, img.height, parts, colors))
    print('\n저장 → sprites/ (투명 배경 PNG). 게임 엔진에서 96×120픽셀씩 잘라 1초 24프레임으로 재생한다.')
    print('조각은 프레임마다 같은 색·같은 모양으로 그려진다. 바뀌는 것은 6-1의 각도 숫자 12개뿐이다.')

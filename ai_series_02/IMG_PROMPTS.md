# 6-1 그림 지시문 (16비트 픽셀아트)

페이지의 막대 인형 그림은 코드로 그리므로 따로 받을 필요가 없다. 아래는 표지와 공유 미리보기를 고해상도 픽셀아트로 바꿀 때 쓰는 지시문이다. GPT 지침서·로컬 지침서 꾸러미로 보낼 수 있다.

공통: 가로 1600 이상에서 직접 그린, 픽셀이 작고 촘촘한 16비트 RPG 픽셀아트 (얼굴·손·소품이 세밀하게). **흰 배경**. 글자 없음. 참고 그림으로 캐릭터 팩(doc_front, asst_smile, fly_point, robo_smile, x1_hint, x2_hint, x3_hint)을 함께 올린다.

## 1. 시리즈 표지 · 6-1 표지 (1600×900 → WebP 220KB 이하)

> Detailed 16-bit RPG pixel art drawn natively at 1600px wide, small dense pixels, white background, no text. A bright animation lab. Three black stick-figure characters stand on a long horizontal film strip that runs across the floor: X1 with a high ponytail and a pink bow, X2 with a dark navy beret and round green glasses, X3 with a black cat-ear hood and two small yellow toggles. Each stick figure has colored joint dots — orange on the right side of the body, sky blue on the left. On the film strip behind them, small frames show the same stick figure walking in 4 key poses. To the right, a lab coat professor with black-and-white hair and teal glasses points at the film strip, a pink-haired girl assistant with twin buns holds a clipboard of numbers, a fly researcher in a lab coat squints through a magnifier, and a boxy beige robot with an abacus looks proud. Clean, cheerful, white negative space.

## 2. 변신 예고 장면 (1200×800 → WebP 180KB 이하) — 섹션 7

> Detailed 16-bit RPG pixel art drawn natively at 1600px wide, small dense pixels, white background, no text. Three pairs side by side. Left pair: black stick figure X1 (high ponytail, pink bow) waving its right hand, and the same waving pose as a pink-haired girl with twin buns and navy streaks in a lavender hoodie and white lab coat. Middle pair: tall stick figure X2 (navy beret, round green glasses) and the same pose as a tall girl with long straight black hair in a black-and-white maid-style dress. Right pair: short stick figure X3 (cat-ear hood, yellow toggles) and the same pose as a shorter girl with long light-brown hair, white frilled headband and red plaid bow. Between each pair, a soft sparkle arrow. The pose, camera angle and size are identical inside each pair; only the appearance changes.

## 3. 아웃트로 장면 (1200×800) — 선택

> Detailed 16-bit RPG pixel art drawn natively at 1600px wide, small dense pixels, white background, no text. Stick figures X1, X2, X3 bow together in side view on a lab floor, while the professor gives a thumbs-up, the pink-haired assistant cheers, the fly researcher crosses its arms with a satisfied look, and the abacus robot sighs with a sweat drop. A small sticky note on the wall shows a joint-angle table.

## 넣는 법

- 받은 표지는 LANCZOS 1600×900 WebP(220KB 이하)로 `assets/img/cover_6-1.webp`, 장면은 1200×800 WebP(180KB 이하)
- 공유 미리보기는 표지에서 1200×630으로 잘라 `assets/img/og_6-1.png`를 바꾼다 (지금은 코드로 그린 임시 그림)
- `image-rendering:pixelated`를 직접 쓰지 않는다. 페이지에 픽셀 깨짐 보정 코드(px-fix v1)가 이미 들어 있다

---

# 6-2 그림 지시문

## 6-2 표지 (1600×900)

> Detailed 16-bit RPG pixel art drawn natively at 1600px wide, small dense pixels, white background, no text. A drawing desk in a bright animation lab. On the left, a black stick figure X1 (high ponytail, pink bow) stands in a waving pose on a sheet of paper; on the right, a pink-haired girl with twin buns, navy streaks, lavender hoodie and white lab coat stands in exactly the same waving pose. Between them, paper cut-out body parts (head, torso, arm and leg segments) are pinned with brass fasteners, and a black card with a colorful pose-map skeleton (OpenPose colors) leans against a lamp. The professor with teal glasses points at the matching poses; the fly researcher measures the arm with a ruler; the abacus robot holds a jump-pose card with a sweat drop.

## 캐릭터 시트 고해상도판 (각 1200×800, 캐릭터마다 1장)

> Detailed 16-bit RPG pixel art character turnaround sheet drawn natively at 1600px wide, small dense pixels, plain white background, no text. Front view, side view (facing right) and back view of 〔Haru: pink twin buns with navy streaks, blue eyes, lavender hoodie under a white lab coat, dark leggings, pink shoes / Sia: tall girl, long straight black hair to the waist, black dress with white apron and collar, black stockings / Moa: short girl with a large head, long wavy light-brown hair, white frilled headband, brown cardigan, white blouse, red bow, brown skirt with white apron, white socks〕, all three views the same height and the same relaxed standing pose with arms slightly away from the body.

이 시트는 6-4에서 그림 생성 AI의 참고 그림으로 쓴다. 단색 배경, 같은 크기, 같은 자세를 지킨다.

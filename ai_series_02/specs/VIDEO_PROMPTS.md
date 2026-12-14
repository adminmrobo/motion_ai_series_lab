# 6-3 「사이를 채워라」 영상 촬영 계획과 프롬프트 (Google Flow · 니지저니)

> 2026-12-14 · 글 안상선 · ai_series_02
> 목적: 첫 장면·끝 장면만 주고 AI가 사이를 채운 영상을 만들어, 6-1 라이브러리의 정답 프레임·계산 보간과 비교한다.
> 확인한 기능: Google Flow — Frames to Video(첫 장면, 첫·끝 장면) 4·6·8초 · 니지저니 — Niji 8(2026-11), 영상의 끝 장면 지정(`--end`)·반복(`--loop`)·움직임 세기(`--motion low|high`)·`--raw`

## 0. 전체 흐름

1. **키 장면 그림 준비** (둘 중 하나)
   - 쉬운 길: 6-2 페이지 섹션 7에서 첫·끝 장면 PNG를 내려받는다 (코드로 그린 스프라이트, 1280×720)
   - 고급 길: 니지저니 Niji 8로 같은 포즈의 고화질 그림을 만든다 (아래 2장)
2. **영상 만들기**: Flow의 Frames to Video(첫·끝 장면)에 두 그림을 넣고 아래 프롬프트로 4초 영상 → 같은 그림으로 니지저니 영상도 하나
3. **파일 이름**대로 저장해 올려 주시면, 6-3 페이지의 "내 영상 점검기"와 코드 2로 프레임마다 채점해 넣는다

## 0-1. 기본 이미지 없이 프롬프트만 써도 되나?

**도구로는 된다. 이 촬영에서는 안 된다.** Flow와 니지저니 모두 글만 넣고 영상을 만드는 방식(Text to Video)이 있다. 그러나 6-3 촬영은 첫·끝 장면 그림을 반드시 넣고 시작한다.

### 글만으로 만들면 생기는 문제

| 문제 | 무슨 일이 생기나 | 6-3에 미치는 영향 |
|---|---|---|
| 하루가 하루가 아니게 된다 | "분홍 머리, 번 2개, 앞머리 남색 줄"을 글로 적어도 AI는 비슷한 다른 사람을 그린다. 다시 만들 때마다 얼굴·옷이 달라지고 16비트 화풍도 흔들린다 | 영상끼리 비교할 수 없다 |
| 채점할 정답이 없다 | 첫·끝 자세가 정해지지 않고, 인물의 크기·위치·카메라 각도도 영상마다 제각각이다 | 점검기·코드 2의 뼈대 겹쳐 보기가 맞지 않는다 |
| 실험 조건이 사라진다 | "첫·끝만 준다"(V3)와 "가운데 키 포즈를 더 준다"(V4)는 장면 그림으로만 만들 수 있는 조건이다 | V3·V4 비교의 뜻이 없어진다 |

### 프롬프트는 두 종류다

| 단계 | 넣는 것 | 프롬프트가 맡는 일 | 위치 |
|---|---|---|---|
| ① 키 장면 그림 만들기 | 글 + 하루 캐릭터 시트(참고 그림) + 같은 포즈의 6-2 PNG | 하루의 생김새와 자세 | 2장 (니지저니, 고급 길에서만) |
| ② 영상 만들기 | 첫·끝 장면 그림 두 장 + 글 | **움직임만** (생김새는 그림에 맡긴다) | 3장 (Flow), 4장 (니지저니 영상) |

- 3장의 영상 프롬프트는 그림이 들어간다는 전제로 쓴 글이다. 그래서 하루의 생김새를 길게 적지 않고 몸이 어떻게 움직이는지만 적는다. 그림 없이 이 프롬프트만 넣으면 하루가 아닌 사람이 나온다.
- 기본 이미지는 새로 그리지 않아도 된다. **쉬운 길**은 6-2 페이지 섹션 7에서 내려받는 것이다(그림 생성 없음). 니지저니로 그리는 것은 고화질을 원할 때의 **고급 길**이다.
- 프롬프트는 영어로 쓴다. 영상·그림 도구는 영어 문장, 특히 몸의 세밀한 동작("knees tuck up", "toes just leave the floor")을 가장 정확하게 따른다.

### 글만으로 만들어도 되는 경우

- 도구를 처음 써 보며 감을 잡을 때
- 오프닝의 분위기 컷처럼 정확한 자세가 필요 없는 장면

이렇게 만든 영상은 6-3 채점용이 아니라 시험 삼아 만든 것으로 둔다. 파일 이름 앞에 `test_`를 붙인다.

### 그 중간 방식은 6-4에서

Flow에는 캐릭터 그림을 **참고로만** 넣고(Ingredients to Video), 자세와 움직임은 글로 지시하는 방식도 있다. 첫·끝 장면을 고정하지 않으니 자세 채점에는 맞지 않지만, 캐릭터를 지키는 데는 쓸모가 있다. 6-4 「얼굴을 지켜라」에서 다룬다.

## 1. 촬영 목록 (영상 5종)

| 번호 | 파일 이름 | 첫 장면 | 끝 장면 | 길이 | 무엇을 보나 |
|---|---|---|---|---|---|
| V1 | `v1_morph_x1_haru` | X1 손 흔들기 0프레임 | 하루 손 흔들기 0프레임 | 4초 | 변신: 포즈는 그대로, 겉모습만 바뀌나 |
| V2 | `v2_walk_half` | 하루 걷기 0프레임 | 하루 걷기 12프레임 | 4초 | 가운데의 "지나가기" 자세를 AI가 스스로 채우나 |
| V3 | `v3_jump_two_keys` | 하루 점프 8프레임(웅크리기) | 하루 점프 18프레임(꼭대기) | 4초 | 가운데 키 포즈(박차기)를 모를 때 무엇을 그리나 |
| V4 | `v4a_jump_takeoff`, `v4b_jump_apex` | 웅크리기(8) → 박차기(12) / 박차기(12) → 꼭대기(18) | | 4초 × 2 | 가운데 키 포즈를 주면 나아지나 (V3과 비교) |
| V5 | `v5_wave_loop` | 하루 손 흔들기 0프레임 | 같은 그림(반복) | 4초 | 반복 고리: 처음과 끝이 이어지나 |

- 6-2 페이지에서 내려받을 때: 섹션 7에서 동작·키 포즈를 고르면 첫 장면(막대 인형)과 끝 장면(캐릭터)이 나온다. V2~V5처럼 **둘 다 하루**가 필요하면 끝 장면 PNG를 두 번(동작·키 포즈만 바꿔) 내려받는다
- 걷기 12프레임과 점프 12·18프레임은 키 포즈 목록에 있다

## 2. 니지저니 Niji 8 — 키 장면 그림 (고급 길)

**공통 순서**: 웹에서 Version → Niji 8 → 프롬프트 입력 → 마음에 드는 하루를 고른 뒤 **편집(Quick Edit)**에서 하루 캐릭터 시트(`haru_sheet.png`)를 참고 그림으로 넣고 포즈만 바꾼다. 포즈를 맞추려면 6-2에서 내려받은 같은 포즈의 PNG도 참고 그림으로 함께 넣는다.

**공통 꼬리** (모든 그림 프롬프트 끝에): `full body, centered, same size and position in frame, plain white background, side view` (앞모습 동작은 `front view`) ` --niji 8 --ar 16:9 --no text, letters, logo`

| 키 | 프롬프트 (앞부분) |
|---|---|
| X1 손 흔들기 0 | `16-bit pixel art, a thin black stick figure with round joint dots, round black head with two white dot eyes and a high ponytail tied with a pink bow, raising its right hand high and waving, standing straight,` front view |
| 하루 손 흔들기 0 | `16-bit pixel art, adult woman in her twenties, long pink hair to the waist with two round buns and a navy streak in the center of the bangs, blue eyes, lavender hoodie under a white lab coat, blue jeans, lavender sneakers, raising her right hand high and waving, standing straight,` front view |
| 하루 걷기 0 | (하루 설명 그대로) `, walking to the right, right leg stepping forward with heel touching the ground, left leg behind, arms swinging opposite to the legs,` side view |
| 하루 걷기 12 | (하루 설명) `, walking to the right, left leg stepping forward with heel touching the ground, right leg behind, arms swinging opposite,` side view |
| 하루 점프 8 | (하루 설명) `, crouching deeply before a jump, knees bent strongly, torso leaning forward, both arms swung back,` side view |
| 하루 점프 12 | (하루 설명) `, pushing off the ground to jump, legs almost straight, toes leaving the floor, both arms swung up overhead,` side view |
| 하루 점프 18 | (하루 설명) `, at the top of a jump in mid-air, knees tucked up, arms raised overhead, feet well above the floor,` side view |

편집 지시문 (참고 그림을 넣은 뒤): `Same character as the reference sheet. Keep her face, hair, buns, navy streak and outfit exactly. Change only the pose to match the pose reference. Plain white background, full body.`

## 3. Google Flow — Frames to Video 프롬프트

**설정**: Frames to Video → 첫 장면·끝 장면에 그림 두 장 → 가로 화면 → 4초 (모델은 Veo 3.1 Fast 또는 Lite). 첫·끝 그림은 같은 크기, 같은 배경, 같은 위치여야 한다.

**공통 꼬리** (모든 영상 프롬프트 끝에): `Plain white background. Locked-off camera: no zoom, no pan, no camera movement. Crisp 16-bit pixel art look, consistent character design in every frame. No text, no music.`

### V1 변신 (X1 → 하루)
```
A magical transformation. The black stick figure with a pink-bow ponytail stays in exactly the same waving pose while a band of soft light rises from its feet to its head; behind the light it becomes Haru, a pink-haired woman with two buns, a navy streak in her bangs, a lavender hoodie, white lab coat and blue jeans. The pose, size and position never change; only the appearance changes, from the feet up.
```

### V2 걷기 반 걸음
```
Haru walks to the right for half a stride, seen from the side, in place on the spot (she stays at the center of the frame, like a game sprite on a treadmill). Her back leg swings forward past the standing leg and lands in front, heel first, while her arms swing opposite to her legs. Natural, even walking speed; her head bobs slightly.
```

### V3 점프 (첫·끝만)
```
Haru, seen from the side, springs up from a deep crouch into a jump and reaches the top of the jump with her knees tucked and arms raised. One continuous, natural jumping motion.
```
(가운데 "박차기" 자세를 일부러 적지 않는다. AI가 무엇을 채우는지 보는 영상이다.)

### V4a 점프 1/2 (웅크리기 → 박차기)
```
Haru, seen from the side, pushes off from a deep crouch: her legs straighten fully, her arms swing from behind her up overhead, and her toes just leave the floor at the end.
```

### V4b 점프 2/2 (박차기 → 꼭대기)
```
Haru, seen from the side, rises from the push-off into the air: her knees tuck up toward her chest, arms stay raised overhead, and she reaches the top of the jump at the end.
```

### V5 손 흔들기 반복
```
Haru, seen from the front, waves her raised right hand side to side twice, bending only at the elbow, with a small friendly head tilt. She ends in exactly the starting pose so the clip loops seamlessly.
```

## 4. 니지저니 영상 (같은 그림으로 비교용)

- **웹**: 첫 장면 그림 → Animate(수동) → "Ending Frame"에 끝 장면 그림(V5는 Loop 체크) → 아래 프롬프트 → Low motion
- **Discord**: `<첫 장면 그림 주소> <프롬프트> --video --end <끝 장면 그림 주소> --motion low --raw` (V5는 `--end` 대신 `--loop`)
- 프롬프트는 3장의 각 영상 문장을 그대로 쓰되, 공통 꼬리를 `plain white background, fixed camera, consistent character, crisp pixel art`로 줄인다
- `--raw`는 화풍 덧칠을 줄여 움직임을 더 정확히 따르게 할 때 쓴다. 결과가 너무 밋밋하면 빼고 한 번 더 만든다
- 파일 이름 끝에 `_niji`를 붙인다 (예: `v3_jump_two_keys_niji.mp4`)

## 5. 찍고 나서 볼 것 (6-3 점검표)

| 점검 | 보는 법 | 통과 기준 |
|---|---|---|
| 멈춘 사이 | 점검기의 "멈춘 사이" | 첫·끝 근처 몇 프레임 말고는 0에 가깝다 |
| 튄 사이 | "튄 사이" | 0 (몸이 갑자기 다른 자리로 가지 않는다) |
| 겹침 흔적 | "겹침 흔적" | 섞기(65%p)보다 훨씬 작다 |
| 가운데 자세 | 뼈대 겹쳐 보기 | V2의 지나가기, V3·V4의 박차기가 라이브러리와 비슷하다 |
| 손발·얼굴 | 모아 보기 12장 | 손가락 수, 왼발·오른발 바뀜, 앞머리 남색 줄 (6-4에서 자세히) |

AI 결과는 같은 프롬프트로도 매번 다르다. 영상마다 2개씩 만들어 둘 다 올려 주시면 "결과가 얼마나 흔들리는가"도 함께 볼 수 있다.

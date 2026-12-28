# 값의 출처

2026-12-27에 애플 휴먼 인터페이스 가이드라인(HIG) 원문을 읽고 적었다. 주소는 `https://developer.apple.com/design/human-interface-guidelines/<쪽>`이다.

## 애플 공식

| 쓴 것 | 원문 | 쪽 |
|---|---|---|
| `#e5e5ea` `#d1d1d6` `#c7c7cc` `#8e8e93` | iOS 시스템 회색, 밝은 화면의 5, 4, 3, 1단계 | color |
| `#1c1c1e` `#3a3a3c` `#48484a` `#636366` | 같은 표, 어두운 화면의 6, 4, 3, 2단계 | color |
| `#6c6c70` `#aeaeb2` `#242426` | 같은 표, 대비를 높인 값 | color |
| `#e9152d` `#ff6165` | 시스템 빨강, 대비를 높인 값 | color |
| 색에만 기대지 않는다 | "Avoid relying solely on color" | color |
| 어두운 화면은 뒤집은 것이 아니고 앞이 더 밝다 | base와 elevated | dark-mode |
| 글자 크기 28, 22, 17, 15, 13 | iOS 기본 크기의 Title 1, Title 2, Headline, Subhead, Footnote | typography |
| 큰 제목은 Bold, 묶음 제목은 Semibold 이상 | Title의 emphasized weight가 Bold, Headline이 Semibold | typography |
| 줄 높이가 둘 | "If you need to display three or more lines of text, avoid tight leading" | typography |
| 가는 글자를 피한다 | Regular, Medium, Semibold, Bold를 권함 | typography |
| 대비 4.5:1 | 17pt까지. 18pt 이상이나 굵은 글자는 3:1 | accessibility |
| 최소 28 × 28, 12 간격 | iOS 최소 28(기본 44), macOS 기본 28(최소 20). 테두리 있는 것 둘레 약 12 | accessibility |
| 지우기에 주된 단추를 쓰지 않는다 | "Don't assign the primary role to a button that performs a destructive action" | buttons |
| 가장 할 법한 단추는 맨 오른쪽 | "on the trailing side in a row of buttons" | alerts |

애플은 이 값들이 바뀔 수 있으니 애플 앱에서는 숫자를 적지 말고 시스템 색을 부르라고 한다. 여기는 애플 앱이 아니라서 숫자를 적었다.

## 한글 제품의 글자 규격

2026-12-27에 npm 패키지를 내려받아 값을 꺼냈다. 크기/줄 높이.

| | 당근 `@seed-design/css` 3.7.1 | 구름 `@vapor-ui/core` 1.7.1 | 채널톡 `@channel.io/bezier-tokens` 0.6.0 | 정부 `krds-uiux` 1.1.0 | 우리 |
|---|---|---|---|---|---|
| 굵기 | 400 500 700 | 400 500 700 800 | 400 600 700 | 400 700 | 400 500 700 |
| 13 | 13/18 | 12/18, 14/22 | 13/18 | 줄 높이 1.5배 | 13/18 |
| 15 | 14/19, 16/22 | 14/22, 16/24 | 15/22 | 1.5배(22.5) | 15/22 |
| 읽는 글 | 16/24 (따로 둠) | 16/24 | 15.5/23 | 1.5배 | 15/24 |
| 17 | 18/24 | 18/26 | 18/24 | 1.5배(25.5) | 17/24 |
| 22 | 22/30 | 24/36 | 22/28 | 1.5배(33) | 22/30 |
| 28 | 28/38 | 32/48 | 30/36 | 1.5배(42) | 28/38 |
| 자간 | 0 | 0 ~ -0.4px | 0 ~ 0.3px | 0 | 0 |

읽는 글의 줄 높이를 따로 두는 것은 당근의 방식이다(articleBody). 자간은 넓히는 곳과 좁히는 곳이 갈려서 0으로 두었다. 구름과 채널톡의 글꼴이 Pretendard다. 맑은 고딕의 굵기가 Semilight, Regular, Bold 셋뿐인 것은 Microsoft의 글꼴 목록(`learn.microsoft.com/typography/font-list/malgun-gothic`)에 있다고 검색으로 확인했다.

## 애플 웹사이트에서 쓴다고 알려진 값

바탕 `#f5f5f7`. 여러 곳에서 apple.com의 바탕색으로 정리해 두었지만 apple.com을 직접 열어 확인하지는 못했다. 공식 6단계인 `#f2f2f7`(iOS의 묶음 목록 바탕)을 먼저 써 봤더니 넓게 깔았을 때 연보라 기운이 보여서 이것으로 바꿨다.

## 스킬을 만든 사람의 기준

- 채도 있는 색은 경고색과 정해 준 색만. 애플의 원칙이 아니다. 애플은 강조색과 빨강, 초록을 쓴다.
- 테두리 7규칙(`borders.md`). 어두운 화면의 `#09090b`, `#18181b`와 8% 선은 여기서 왔다. 애플의 어두운 값은 `#000000`, `#1c1c1e`다.

## 우리가 정한 것 (근거가 약하다. 써 보고 바꾼다)

- 기본 빨강(`#ff383c`) 대신 대비를 높인 값을 쓴다. 기본값은 흰 카드 위에서 3.57이라 작은 글자의 기준 4.5에 모자란다. 고른 값은 4.56이다.
- 본문 15px. 애플은 iOS 17, macOS 13이다. Windows의 한글을 생각해 그 사이로 정했다.
- 굵기의 뜻(700 제목, 500 누르는 것, 400 나머지). 네 가지 조합을 같은 화면에 그려 보고 골랐다. 묶음 제목을 애플의 600이 아니라 700으로 한 것은 굵기를 셋으로 끝내려는 것이다.
- 단추 36, 줄 48, 간격 단계, 둥글기, 그림자, 움직임 시간, 화면 폭.
- 채도 기준 0.015(OKLCH). 재 보니 애플 회색은 0.008 아래, 가장 진한 zinc가 0.014, 아이폰 파랑이 0.2였다.

## 쓰지 않는 것

SF 글꼴의 사용권은 애플 플랫폼용 화면 시안을 만드는 데로 한정된다고 알려져 있다. 사용권 원문은 아직 직접 읽지 않았다. 원문을 읽기 전에는 넣지 않는다. `-apple-system`은 애플 기기가 이미 가진 글꼴을 부르는 것이라 파일을 넣는 것과 다르다.

# daepilot 스킬

[daepilot](https://github.com/daepilot/daepilot)은 앱이 사용자 PC에 이미 깔린 코딩 AI(Claude Code 등)를 허락받고 쓰게 해 주는 프로그램이다. 앱이 AI API를 부를 자리를 대신하므로 API 키가 필요 없다. 이 저장소에는 그 위에서 돌아가는 앱을 만들 때 쓰는 Claude Code 스킬 둘이 있다.

| 스킬 | 하는 일 |
|---|---|
| [daepilot-product](skills/daepilot-product/) | AI가 할 일과 앱 형태부터 정하고, 연결 화면, 화면 배치, 검증, 설치 파일까지 |
| [daepilot-design](skills/daepilot-design/) | 회색 팔레트, 글자와 간격 규격, 부품, 검사기. daepilot 없이도 쓸 수 있다 |

## 설치

```sh
claude plugin marketplace add daepilot/daepilot_skill
claude plugin install daepilot@daepilot
```

Claude Code에서 "거래처 영수증을 엑셀로 옮기는 앱을 daepilot으로 만들고 싶어"처럼 말하면 시작한다.

고친 것을 받을 때: `claude plugin marketplace update daepilot && claude plugin update daepilot@daepilot`

## 알아 둘 것

- daepilot도 이 스킬도 아직 개발 중이다. 앱 코드를 돌리려면 daepilot을 직접 빌드해야 한다(Rust, Node 22.18 이상).
- 스킬과 연결 화면의 글은 한국어다.
- Windows 설치 파일은 만들어지지만 실제 Windows에서 설치해 본 적은 아직 없다. 서명과 자동 업데이트는 없다.
- **만든 앱을 남에게 나눠 줘도 되는지는 아직 확인된 답이 없다.** Claude Code의 공식 문서는 사용자를 대신해 구독 요금제로 요청을 보내는 것을 금지하고, 예고 없이 막을 수 있다고 한다. 자세한 것은 [7-ship.md](skills/daepilot-product/steps/7-ship.md)에 있다.
- 앱이 AI를 쓰면 쓰는 사람의 AI 사용량이 줄고(API 키면 요금이 든다), 읽은 내용은 AI 회사로 간다.
- 폴더를 읽기만 하는 일은 Claude Code로 된다. Codex는 그 일을 못 한다. 글을 넣고 답을 받는 일에는 이 제한이 없다.

## 시험

```sh
node --test skills/daepilot-design/scripts/check.test.mjs
```

뼈대 코드의 시험은 [starter/README.md](skills/daepilot-product/assets/starter/README.md)에 있다.

## 사용권

[MIT](LICENSE)다. 스킬과 그 안의 뼈대 코드, 부품에 해당한다. 자기 앱에 넣어 팔아도 된다. 앱에 `LICENSE`의 글을 함께 넣으면 된다. daepilot 프로그램 자체에는 아직 사용권이 정해지지 않았다.

아래는 남이 만든 것이라 따로다. `skills/daepilot-design/assets/fonts`의 글꼴은 [Pretendard](https://github.com/orioncactus/pretendard)이고 OFL-1.1이다(같은 폴더의 `LICENSE.txt`).

## 문제를 알릴 곳

[이슈](https://github.com/daepilot/daepilot_skill/issues)에 적는다.

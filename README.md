# daepilot 스킬

[daepilot](https://github.com/daepilot/daepilot)은 앱이 사용자 PC에 이미 깔린 코딩 AI(Claude Code 등)를 허락받고 쓰게 해 주는 프로그램이다. 이 저장소에는 그 위에서 돌아가는 앱을 만들 때 쓰는 Claude Code 스킬 둘이 있다.

| 스킬 | 하는 일 |
|---|---|
| [daepilot-product](skills/daepilot-product/) | 만들 만한 일인지와 앱 형태부터 정하고, 연결 화면, 화면 배치, 검증, 설치 파일까지 |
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
- 만든 앱을 남에게 나눠 주기 전에, 앱이 쓰는 AI 요금제의 약관을 확인해야 한다. 아직 답이 없는 부분은 [7-ship.md](skills/daepilot-product/steps/7-ship.md)에 적었다.

## 시험

```sh
node --test skills/daepilot-design/scripts/check.test.mjs
```

뼈대 코드의 시험은 [starter/README.md](skills/daepilot-product/assets/starter/README.md)에 있다.

## 사용권

[MIT](LICENSE)다. 뼈대 코드와 부품을 자기 앱에 넣어 팔아도 된다. 앱에 `LICENSE`의 글을 함께 넣으면 된다.

아래는 남이 만든 것이라 따로다. `skills/daepilot-design/assets/fonts`의 글꼴은 [Pretendard](https://github.com/orioncactus/pretendard)이고 OFL-1.1이다(같은 폴더의 `LICENSE.txt`).

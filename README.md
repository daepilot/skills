# daepilot_skill

daepilot으로 제품을 만드는 Claude Code 스킬 둘. 아직 초안이다.

| 스킬 | 하는 일 |
|---|---|
| [daepilot-product](skills/daepilot-product/) | 만들지 말지와 앱 형태 정하기부터 연결, 화면, 검증, 설치 파일까지 |
| [daepilot-design](skills/daepilot-design/) | 회색 팔레트, 글자와 간격 규격, 부품, 검사기 |

## 설치
이 저장소를 볼 수 있는 GitHub 계정으로 Claude Code에서:
```sh
claude plugin marketplace add daepilot/daepilot_skill
claude plugin install daepilot@daepilot
```
고친 것을 받을 때: `claude plugin marketplace update daepilot && claude plugin update daepilot@daepilot`

`skills/daepilot-design/assets/fonts`의 Pretendard는 OFL-1.1이다(같은 폴더의 `LICENSE.txt`).

## 시험
```sh
node --test skills/daepilot-design/scripts/check.test.mjs
```
뼈대 코드의 시험은 `skills/daepilot-product/assets/starter/README.md`를 본다.

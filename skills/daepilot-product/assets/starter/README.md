연결부터 첫 결과까지 되는 뼈대. 예로 든 일은 "폴더에서 아직 안 끝난 일 찾기"이고, 폴더를 읽기만 하는 모양이다.

Node 22.18 이상이 필요하다. daepilot은 아직 npm에 없다(2026-12-28 확인). [daepilot 저장소](https://github.com/daepilot/daepilot)를 내려받아 빌드해 쓴다. Rust가 필요하다. 뼈대가 쓰는 기능과 설명서(`docs/guide.md`)는 아직 `dev/next` 가지에만 있다.

    git clone -b dev/next https://github.com/daepilot/daepilot && cd daepilot
    cargo build && npm --prefix sdk install && npm --prefix sdk run build

그다음 이 폴더에서:

    npm install <daepilot 폴더>/sdk
    export DAEPILOT_BIN=<daepilot 폴더의 전체 경로>/target/debug/daepilot
    npm test                    # 각본대로 답하는 AI. 한도를 쓰지 않는다
    npm run probe -- <폴더>      # 이 PC의 진짜 AI. 사용자의 한도를 쓰고, 읽은 내용이 AI 회사로 간다
    npm start -- <폴더>          # 같은 것을 브라우저에서. 연결 화면부터 첫 결과까지

`cargo build --release`로 빌드했으면 `debug` 대신 `release`다. PowerShell에서는 `$env:DAEPILOT_BIN = "...\daepilot.exe"`.

- `app.ts`: 앱의 이름과, 밖으로 나가는 것 한 줄. 연결 화면이 이것을 보인다.
- `onboard.ts`, `steps.ts`, `connect-screen.ts`: 연결의 자리, 말, 화면. 모든 daepilot 앱이 같은 화면을 쓴다(까닭은 `steps/3-connect.md`).
- `session.ts`: 연결부터 첫 결과까지 잇는다. 어느 껍데기로 켜든 같다.
- `page.ts`, `index.html`: 창 안쪽. `serve.ts`가 브라우저로, `desktop/`이 데스크톱 창으로 연다.
- `job.ts`: 프롬프트와 답의 모양을 바꾼다. `check`(근거가 원문에 있는가)와 `unread`(안 읽은 파일)는 남긴다.
- 재료를 앱이 모아 '답만 하기'로 맡기는 일이면 `folder`, `readOnly`, `grants`를 빼고, `check`는 보낸 글과 대조하게 바꾼다.

## 데스크톱 앱

브라우저로만 쓸 것이면 `desktop/`과 `package.json`의 세 줄을 지운다.

    npm install -D electron electron-builder esbuild playwright-core
    npm run desktop             # 창으로 켠다
    npm run desktop:check       # 진짜 창에서 연결의 자리를 눌러 본다. 각본 AI라 한도를 쓰지 않는다
    npm run installer           # release/<id>-setup-<판>.exe

- `installer`는 `DAEPILOT_BIN`이 윈도우용 `daepilot.exe`이고 `makensis`가 있어야 한다(우분투 `apt-get install nsis`, 윈도우 nsis.sourceforge.io). 리눅스에서도 만들어진다. 압축에 몇 분 걸리니 뒤에서 돌린다. 모양만 볼 때는 `node desktop/build.mjs win --fast`.
- 리눅스에서 윈도우용 daepilot은 `cargo build --release --target x86_64-pc-windows-gnu`로 만든다(mingw-w64 필요).
- 아이콘은 256×256 `icon.png`다. 없으면 Electron의 기본 아이콘으로 나간다.
- `app.ts`의 `id`와 `name`이 설치 폴더와 자료 폴더의 이름이 된다. 남에게 준 다음에는 바꾸지 않는다.
- 폴더의 `.css`와 `fonts/`는 함께 묶인다. `daepilot-design`의 것을 여기에 복사한다.

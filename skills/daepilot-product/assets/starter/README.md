연결부터 첫 결과까지 되는 뼈대. 예로 든 일은 "폴더에서 아직 안 끝난 일 찾기"이고, 폴더를 읽기만 하는 모양이다.

Node 22.18 이상이 필요하다. daepilot은 아직 npm에 없어서 저장소 사본에서 빌드해 쓴다(그쪽 `docs/guide.md`의 "From an empty folder").

    npm install <daepilot 사본>/sdk
    export DAEPILOT_BIN=<daepilot 사본의 전체 경로>/target/debug/daepilot
    npm test                    # 각본대로 답하는 AI. 한도를 쓰지 않는다
    npm run probe -- <폴더>      # 이 PC의 진짜 AI. 사용자의 한도를 쓰고, 읽은 내용이 AI 회사로 간다
    npm start -- <폴더>          # 같은 것을 브라우저에서. 연결 화면부터 첫 결과까지

`cargo build --release`로 빌드했으면 `debug` 대신 `release`다. PowerShell에서는 `$env:DAEPILOT_BIN = "...\daepilot.exe"`.

- `app.ts`: 앱의 이름과, 밖으로 나가는 것 한 줄. 연결 화면이 이것을 보인다.
- `onboard.ts`, `steps.ts`, `connect-screen.ts`: 연결의 자리, 말, 화면. 모든 daepilot 앱이 같으므로 고치지 않는다.
- `serve.ts`, `page.ts`, `index.html`: 브라우저로 여는 껍데기. Electron이면 `serve.ts`의 일을 메인 프로세스가 하고, 자리(`step`)를 ipc로 창에 보낸다. 자리는 그냥 JSON이다.
- `job.ts`: 프롬프트와 답의 모양을 바꾼다. `check`(근거가 원문에 있는가)와 `unread`(안 읽은 파일)는 남긴다.
- 재료를 앱이 모아 '답만 하기'로 맡기는 일이면 `folder`, `readOnly`, `grants`를 빼고, `check`는 보낸 글과 대조하게 바꾼다.

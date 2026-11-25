# 포트폴리오 배포 안내

이 파일은 2026년 11월 19일 배포한 포트폴리오 버전을 기준으로 준비했습니다. 기존 디자인, 프로젝트 이미지, 이미지 확대 기능, Three.js 인터랙션을 포함합니다. 메뉴 이름은 서비스 업데이트에 따라 조금 달라질 수 있습니다.

## 1. GitHub에 코드 올리기

1. 받은 ZIP의 압축을 풉니다.
2. 본인 GitHub 계정에서 새 저장소를 만듭니다. 이름은 `jaylene-portfolio`를 권장합니다. 공개 범위는 `Private`으로 설정해도 됩니다. README, 라이선스, .gitignore 자동 생성 옵션은 선택하지 않아도 됩니다.
3. 저장소의 `uploading an existing file` 또는 `Add file → Upload files`를 선택합니다.
4. 압축을 푼 `jaylene-portfolio` 폴더 **안의 내용물**을 업로드합니다. ZIP 자체를 업로드하지 않습니다. `dist`, `vendor`, `scripts` 폴더와 `scene-source.js`, `README.md`, `DEPLOY_KO.md`를 선택하면 됩니다. .gitignore는 숨김 파일이므로 Mac에서는 Command + Shift + .으로 표시할 수 있습니다.
5. 변경 설명을 입력하고 `Commit changes`로 저장합니다. 화면이 PR 생성 흐름이면 PR을 병합해 `main`에 반영합니다.
6. 저장소 첫 화면에 `dist`가 보이고, 그 안에 `index.html`이 있는지 확인합니다. `jaylene-portfolio/dist`처럼 폴더를 한 번 더 감싸지 않아야 합니다.

GitHub 웹 업로드는 한 번에 최대 100개, 파일 하나당 최대 25 MiB를 지원합니다. 이 패키지는 해당 범위에 맞춰 확인했습니다.

## 2. Cloudflare Pages에 연결하기

1. 본인 Cloudflare 계정으로 로그인합니다. 새 계정이면 무료 계정으로 시작합니다.
2. `Workers & Pages → Create application → Pages → Connect to Git`를 선택합니다. Workers 생성과 Pages 생성을 구분합니다.
3. GitHub 계정을 연결하고 포트폴리오 저장소를 선택합니다. 저장소 접근 범위를 선택할 수 있으면 해당 저장소만 선택합니다.
4. 아래 값으로 설정합니다.

| 설정 | 입력값 |
| --- | --- |
| Project name | jaylene-portfolio 또는 사용 가능한 이름 |
| Production branch | main |
| Framework preset | None |
| Build command | 비워두기 |
| Build output directory | dist |
| Root directory | 비워두기: 저장소 루트 |
| Environment variables | 추가하지 않음 |

5. `Save and Deploy`를 누릅니다.
6. 배포 성공 후 Cloudflare가 발급한 실제 `pages.dev` 주소를 엽니다. 프로젝트 이름 중복에 따라 주소가 달라질 수 있으니 발급된 주소를 그대로 사용합니다.

현재 파일은 이미 완성된 정적 사이트입니다. 별도 데이터베이스, API 키, npm 빌드 명령이 필요하지 않습니다. 나중에 scene-source.js를 수정하면 README의 명령으로 3D 번들을 다시 만든 후 함께 올립니다.

## 3. 채용 담당자에게 보내기 전 확인

- 시크릿 창에서 로그인 없이 홈페이지와 프로젝트 상세 페이지가 열리는지 확인합니다.
- 이미지 확대와 이전/다음 버튼을 확인합니다.
- 첫 화면의 Field/Grid, 드래그 회전, 일시정지를 확인합니다.
- 휴대폰에서 가로 넘침과 이미지 로딩을 확인합니다.
- 이메일, GitHub, LinkedIn 링크를 확인합니다.

새로 발급된 공개 주소를 이력서와 LinkedIn에 넣습니다. 기존 ChatGPT 사이트 주소는 소유자만 접근하는 설정이므로 공개 주소와 구분합니다.

## 이후 수정

`dist` 안의 파일을 수정해 GitHub의 `main`에 반영하면 Cloudflare가 자동으로 새 버전을 배포합니다. 이 대화에서 기존 ChatGPT 사이트를 수정한 내용은 새 GitHub 저장소로 자동 동기화되지 않습니다. 이전을 마친 뒤에는 GitHub 저장소를 기준으로 수정합니다.

## 개인 도메인 — 나중에 연결 가능

무료 주소로 먼저 배포한 뒤 원하는 도메인을 구매해 연결해도 됩니다. Pages 프로젝트의 `Custom domains → Set up a domain`에서 등록합니다. 도메인 등록·갱신 비용은 호스팅과 별도입니다. 최상위 도메인 연결에는 Cloudflare 네임서버 설정이 필요합니다.

## 자주 발생하는 문제

| 현상 | 확인할 부분 |
| --- | --- |
| 사이트가 안 열림 | 저장소 루트의 dist/index.html 존재 여부와 출력 디렉터리 dist |
| 첫 화면 대신 다른 내용이 나옴 | ZIP 파일만 올렸거나 폴더가 한 겹 더 중첩됐는지 |
| 이미지가 안 보임 | dist/assets 전체 업로드 여부와 파일명 대소문자 |
| 수정이 반영되지 않음 | main 브랜치와 Cloudflare 배포 성공 상태 |
| 공개 사이트에서 로그인 요구 | production 주소인지, Cloudflare Access가 설정됐는지 |

## 공식 안내

- Cloudflare Git 연결: https://developers.cloudflare.com/pages/get-started/git-integration/
- 개인 도메인: https://developers.cloudflare.com/pages/configuration/custom-domains/
- GitHub 파일 업로드: https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository

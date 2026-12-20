<div align="center">

# Study Web

**대학 전공·교양 20개 과목을 한 곳에서 복습하는 정적 학습 사이트**

<p>
  <img src="https://img.shields.io/badge/Astro-7-BC52EE?style=for-the-badge&logo=astro&logoColor=white" alt="Astro">
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Deploy-GitHub_Pages-222?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Pages">
  <img src="https://img.shields.io/badge/Tests-Node_test_·_Playwright-45ba4b?style=for-the-badge&logo=playwright&logoColor=white" alt="Tests">
</p>

[**사이트 열기 →**](https://subniin.github.io/study-web/)

</div>

## 1. 핵심 아이디어

과목마다 흩어진 강의 자료를 시험 전에 다시 훑기 어렵다. Study Web은 과목을 탭으로, 단원을 페이지로 나눠 한곳에 모았다.

- **20개 과목, 204개 단원.** 단원마다 학습 목표, 개념 설명, 예제, 요약, 퀴즈가 있다.
- **서버·DB가 없다.** Astro로 정적 HTML을 만들고, 진도와 퀴즈 기록은 브라우저 `localStorage`에만 저장한다.
- **수식과 코드를 그대로 쓴다.** KaTeX로 수식을, Shiki로 코드를 렌더링한다. 라이트·다크 테마를 모두 지원한다.
- **한국어 검색.** 빌드 때 만든 색인을 MiniSearch로 브라우저에서 검색한다.
- **출처를 구분한다.** 각 과목에 자료를 얼마나 바탕으로 썼는지 A·B·C 등급으로 표시한다.
- 원본 PDF, 슬라이드 이미지, 기출 사진, 개인정보는 저장소에 넣지 않았다. 모든 본문과 문항은 새로 쓴 문장과 예제다.

## 2. 과목

| 분류 | 과목 |
|---|---|
| 시스템과 네트워크 | 데이터통신입문, 컴퓨터네트워크, 운영체제, 컴퓨터구성, 시스템소프트웨어 |
| 프로그래밍과 이론 | 알고리즘, 데이터베이스, 자료구조, 심화프로그래밍, 프로그래밍언어론 |
| AI와 데이터 | 딥러닝입문, 머신러닝, 컴퓨터그래픽스 |
| 수학 | 이산수학, 공학선형대수학, 확률및통계학입문 |
| 교양 | 사람의 마음 알기, 불교와인간 |
| 설계와 기타 | 자율사물입문, 기타(코딩 테스트와 토익) |

## 3. 실행

Node 22.23 이상이 필요하다.

```bash
npm ci
npm run dev        # http://localhost:4321
```

| 명령 | 내용 |
|---|---|
| `npm run build` | `dist/`에 정적 사이트 생성 |
| `npm run check` | Astro·TypeScript 타입 검사 |
| `npm run lint` | oxlint |
| `npm run check:content` | 과목·단원·퀴즈 구조 검사 |
| `npm test` | 단위 테스트 (`node --test`) |
| `npm run test:e2e` | Playwright E2E, axe 접근성 검사 포함 |

## 4. 구조

```
src/
├─ content/
│  ├─ chapters/<과목>/*.md     # 단원 본문 (204개)
│  └─ quiz/                    # 과목별 퀴즈
├─ data/subjects.json          # 과목·분류·단원 순서
├─ lib/                        # 콘텐츠 로더, 진도, 퀴즈, 검색, URL 헬퍼
├─ components/ · layouts/      # Astro 컴포넌트
└─ pages/                      # 홈, 과목, 단원, 검색 색인, 404
scripts/check-content.mjs      # 콘텐츠 검사
tests/                         # unit · e2e
```

링크와 정적 자산 경로는 `import.meta.env.BASE_URL` 기반 헬퍼(`src/lib/url.ts`)로 만든다. 루트와 하위 경로 어디에 배포해도 깨지지 않는다.

## 5. 배포

`main`에 푸시하면 GitHub Actions(`.github/workflows/deploy.yml`)가 빌드해 GitHub Pages에 올린다.

빌드는 환경변수 두 개로 주소를 정한다.

| 변수 | 값 |
|---|---|
| `ASTRO_SITE` | `https://<사용자>.github.io` |
| `ASTRO_BASE` | `/<레포 이름>` |

다른 정적 호스팅(Cloudflare Pages, Vercel)에 올릴 때는 `ASTRO_BASE`를 비우고 `npm run build`를 돌린 뒤 `dist/`를 배포하면 된다.

## 6. AI 도우미 (선택 기능)

헤더의 **AI 도우미** 버튼으로 여는 옆 패널이다. 방문자가 지금 보는 단원의 글(최대 12,000자)과 선택한 글을 바탕으로 답한다.

- 방문자가 **OpenRouter 계정으로 로그인**(OAuth PKCE)하고 본인 크레딧을 쓴다. 사이트에는 서버도, 소유자의 API 키도 없다.
- 키는 방문자 브라우저 `localStorage`에만 저장한다. 패널의 "로그아웃·키 삭제"로 지운다. 로그인 전에는 OpenRouter로 아무 요청도 보내지 않는다. 로그인 뒤 패널을 열면 모델 목록과 남은 한도(키만 전송)를 조회하고, 페이지 글은 질문을 보낼 때만 보낸다. `localStorage`의 키는 같은 `github.io` 주소를 쓰는 다른 프로젝트 사이트의 스크립트도 읽을 수 있다는 점을 알고 쓴다.
- 로그인 콜백 주소는 사이트 첫 화면(`<사이트 주소><base>/`)이다. 로컬 개발은 `http://localhost:4321/`로 열어야 한다(OpenRouter 문서는 `localhost`만 보증한다).
- 코드는 `src/lib/ai/`와 `src/components/AiPanel.astro`에 있고, 패널을 처음 열 때 지연 로딩한다.

## 7. 설계 문서

설계 결정과 검증 기준은 [`DESIGN_SPEC.md`](DESIGN_SPEC.md)에 있다.

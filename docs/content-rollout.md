# 단원 개편 롤아웃 계획

## 진행 상황

24개 배치(R01~R24) 168개 단원을 모두 적용했다. 배치마다 커밋 하나이고 `git log --oneline`의 `feat(content): R<번호>` 커밋이 그것이다. 각 단원에서 한 일:

- 옛 SVG 도해를 새 시각 자료로 바꾸고 `.svg`를 지웠다. 예외: `src/assets/chapters/deep-learning/04-perceptron-shallow-nn.svg`는 홈 화면(`StudyStage.astro`)이 쓰므로 남겼다.
- 300자 넘는 문단을 문장 경계에서 나눴다. 느낌표와 글 안의 `->`를 정리했다(코드와 수식 안은 그대로).
- 정의 문단을 `callout--def`로, `자주 틀리는 부분`을 `callout--warn`으로 감쌌다.

3D: 제안했던 선형대수 3, 4, 5, 7장, 머신러닝 12장, 컴퓨터그래픽스 4장은 2D 그래프, 단계, 표로 만들었다. 현재 3D 컴포넌트(`data-viz="volume"`)는 CNN 볼륨뿐이고, 벡터 공간 장면은 새 장면 종류가 필요해 이번 범위에서 뺐다. 실제 3D 사용은 컴퓨터그래픽스 3장과 딥러닝 11장이다.

적용하지 않은 것(후속 작업): (이 항목은 아래 "읽기 규칙 후속 작업 결과"에서 처리했다.)


`docs/content-standard.md` 기준을 나머지 단원에 적용하는 계획이다. 파일럿 3개(데이터베이스 9장, 컴퓨터네트워크 10장, 컴퓨터그래픽스 3장)를 뺀 **168개 단원**을 **24개 배치**로 나눴다.


## 읽기 규칙 후속 작업 결과 (리뷰 S3 반영)

측정은 `node scripts/audit-content.mjs`다. 글자 수는 두 가지로 적는다: `chars`는 마크다운과 HTML 표지를 포함한 원문 길이(개편 전 기준 8,066과 같은 방식), `textChars`는 태그와 도해 SVG를 뺀 읽는 글자다.

- **굵은 글씨**: 시험 용어 표지를 `<dfn>`(핵심 개념 절의 용어)과 `<mark>`로 옮겼다. `exam.ts`가 굵게, `<mark>`, `<dfn>`을 모두 읽으므로 시험 용어 목록은 그대로다. 일반 강조용 굵은 글씨는 모든 단원이 20곳 이하다(평균 약 12곳).
- **문단**: 220자 넘는 문단을 문장 경계에서 나눴다. 남은 18개 단원의 문단은 수식을 포함한 한 문장이거나 링크가 긴 보충 설명이라 나누면 문장이 끊긴다. 내용은 그대로 두었다: operating-systems/11-virtual-memory (1), machine-learning/03-gradient-descent (2), machine-learning/04-logistic-regression (1), machine-learning/05-dt-knn-svm (2), machine-learning/07-evaluation-ensemble (1), machine-learning/10-mlp (1), machine-learning/11-tensorflow (1), machine-learning/12-cnn-rnn (1), machine-learning/14-reinforcement-learning (3), computer-graphics/02-linear-classifiers (1), computer-graphics/03-cnn-basics (1), linear-algebra/02-determinants (1), linear-algebra/03-vector-spaces (2), linear-algebra/04-linear-transformations (2), linear-algebra/05-eigenvalues-eigenvectors (1), linear-algebra/06-complex-vector-spaces (2), statistics/05-probability (1), statistics/09-estimation (3).
- **상자**: 모든 단원에 `callout--key`(공식, 절차, 핵심 표 1~3개)와, 풀이 예제마다 `callout--ex`(라벨 "풀이")를 넣었다. 기존 문단을 상자 안으로 옮겼고 복사하지 않았다.
- **길이**: 같은 문장이 되풀이되는 곳(단원 안 중복 문장, 그림 설명과 본문의 중복)을 검사했으나 거의 없었다(그림 설명 1문장). 따라서 길이를 줄이려고 사실, 식, 시험 용어를 지우지 않았다. 읽는 글자(`textChars`)가 8,000자를 넘는 60개 단원은 그대로 두었다. 사유: 교안 범위의 정의, 유도, 풀이 예제가 모두 들어 있어 더 줄이면 내용이 빠진다. 목록: data-comm/10-error-control (9817), data-comm/16-wlan (9004), operating-systems/01-os-background (9012), operating-systems/02-process-creation (8232), operating-systems/03-process-api-ipc (8294), operating-systems/05-trap-context-switch (8127), operating-systems/07-cpu-scheduling (8760), operating-systems/08-synchronization (9579), operating-systems/09-concurrency-patterns-bugs (9492), operating-systems/10-main-memory (9433), operating-systems/11-virtual-memory (9301), operating-systems/12-pintos (8055), computer-organization/02-kmap-combinational (8932), computer-organization/04-digital-components (8611), computer-organization/05-data-representation (8843), computer-organization/08-cpu (8353), computer-organization/09-io (8441), algorithms/01-complexity (9094), algorithms/02-sorting-1 (8201), algorithms/03-sorting-2 (8609), algorithms/04-selection-dp-greedy (8830), algorithms/08-geometry (8223), algorithms/09-graphs (8695), deep-learning/03-ml-review (8097), deep-learning/14-bptt-lstm (8133), deep-learning/16-transformer (8263), deep-learning/17-vae (8714), deep-learning/18-gan-diffusion (9397), machine-learning/01-python-libraries (8518), machine-learning/03-gradient-descent (8637), machine-learning/04-logistic-regression (8786), machine-learning/05-dt-knn-svm (9116), machine-learning/06-preprocessing (8560), machine-learning/07-evaluation-ensemble (8623), machine-learning/09-text (8870), machine-learning/10-mlp (8400), machine-learning/12-cnn-rnn (9270), machine-learning/13-gan-transformer (9124), machine-learning/14-reinforcement-learning (9040), computer-graphics/01-knn-cross-validation (8554), computer-graphics/02-linear-classifiers (9462), computer-graphics/03-cnn-basics (9348), computer-graphics/04-output-size-params (8731), discrete-math/01-number-systems (8709), discrete-math/02-propositional-logic (8927), discrete-math/04-sets (8249), discrete-math/05-matrices (9588), discrete-math/06-relations (8472), discrete-math/07-functions (8412), discrete-math/08-graphs (8706), linear-algebra/01-matrices-linear-systems (9331), linear-algebra/02-determinants (9203), linear-algebra/03-vector-spaces (12682), linear-algebra/04-linear-transformations (9324), linear-algebra/05-eigenvalues-eigenvectors (9009), linear-algebra/06-complex-vector-spaces (10001), linear-algebra/07-quadratic-forms (8387), statistics/11-two-parameter-inference (8005), statistics/13-regression (8962), statistics/14-anova (8809).
- **시험 용어 비교**: `node scripts/exam-terms-diff.mjs b008861`는 개편 전과 지금의 단원별 시험 용어 집합을 비교한다. `->`와 `→`는 같은 것으로 본다. 결과: 2,986개 중 4개 단원에서 차이가 있다. 데이터베이스 7장은 옛 정규식이 `**`COUNT(*)`**`의 별표 때문에 굵은 글씨 짝을 잘못 맞춘 오류가 고쳐진 것이다. 나머지 3개(컴퓨터그래픽스 3장, 컴퓨터네트워크 10장, 데이터베이스 9장)는 1단계 파일럿에서 문장을 다시 써서 용어의 표현이 바뀐 것이다(24개 사라지고 9개 생김, 해당 사실은 본문에 남아 있다).

## 배치 규칙

- 배치는 서로 파일을 공유하지 않는다. 한 배치는 자기 과목의 `src/content/chapters/<과목>/`와 `src/assets/chapters/<과목>/`만 수정한다. 같은 과목을 둘로 나눈 배치도 서로 다른 단원 파일만 맡는다.
- 공유 파일은 롤아웃 배치가 고치지 않는다: `src/styles/learn.css`, `src/lib/viz.ts`, `src/lib/chapter-label.ts`, `astro.config.mjs`, `scripts/`, `tests/`, `src/data/subjects.json`, `src/content/quiz/`. 새 컴포넌트가 필요하면 멈추고 코디네이터에게 알린다.
- URL(슬러그), `order`, 제목은 바꾸지 않는다. 구조와 문장, 도해만 바꾼다.
- 단원마다 끝내기 전에 확인한다: `node scripts/audit-content.mjs <과목>`, `npm run check:content -- --strict`, `npm run lint`, `npm test`. 배치가 끝나면 `npm run build`와 해당 단원 페이지를 375px, 800px, 1440px로 확인한다.
- 기존 SVG 도해는 새 시각 자료로 대체한 뒤 그 단원의 `.svg` 파일을 지운다. 시험에 나올 내용은 본문 표나 목록으로 옮겨서 남긴다.
- 시각 자료 종류 약어: 흐름 / 구조 / 그래프 / 단계(단계별 보기) / 단면 / 3D / 표(시각 자료 없이 비교 표로 충분).
- 3D는 공간 구조 자체가 배우는 대상일 때만 쓴다. 현재 컴포넌트는 판을 겹친 볼륨(`data-viz="volume"`)이며, 새 장면 종류가 필요하면 공유 파일 변경이므로 별도 작업으로 먼저 처리한다.

## 배치 목록

| 배치 | 과목 | 단원 | 개수 |
|---|---|---|---|
| R01 | 데이터통신입문 (`data-comm`) | 1~8장 | 8 |
| R02 | 데이터통신입문 (`data-comm`) | 9~16장 | 8 |
| R03 | 컴퓨터네트워크 (`computer-networks`) | 1~8장 | 8 |
| R04 | 컴퓨터네트워크 (`computer-networks`) | 9~17장 | 8 |
| R05 | 운영체제 (`operating-systems`) | 1~6장 | 6 |
| R06 | 운영체제 (`operating-systems`) | 7~12장 | 6 |
| R07 | 컴퓨터구성 (`computer-organization`) | 1~9장 | 9 |
| R08 | 시스템소프트웨어 (`system-software`) | 1~6장 | 6 |
| R09 | 알고리즘 (`algorithms`) | 1~5장 | 5 |
| R10 | 알고리즘 (`algorithms`) | 6~10장 | 5 |
| R11 | 데이터베이스 (`databases`) | 1~6장 | 6 |
| R12 | 데이터베이스 (`databases`) | 7~12장 | 5 |
| R13 | 자료구조 (`data-structures`) | 1~8장 | 8 |
| R14 | 심화프로그래밍 (`advanced-programming`) | 1~8장 | 8 |
| R15 | 프로그래밍언어론 (`programming-languages`) | 1~6장 | 6 |
| R16 | 딥러닝입문 (`deep-learning`) | 1~9장 | 9 |
| R17 | 딥러닝입문 (`deep-learning`) | 10~18장 | 9 |
| R18 | 머신러닝 (`machine-learning`) | 1~7장 | 7 |
| R19 | 머신러닝 (`machine-learning`) | 8~14장 | 7 |
| R20 | 컴퓨터그래픽스 (`computer-graphics`) | 1~5장 | 4 |
| R21 | 이산수학 (`discrete-math`) | 1~9장 | 9 |
| R22 | 공학선형대수학 (`linear-algebra`) | 1~7장 | 7 |
| R23 | 확률및통계학입문 (`statistics`) | 1~7장 | 7 |
| R24 | 확률및통계학입문 (`statistics`) | 8~14장 | 7 |

합계 168개 단원.

## 단원별 시각 자료 제안

### R01 데이터통신입문 1~8장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-network-overview` | 네트워크 개요 | 흐름: 계층별 데이터 흐름(송신→망→수신) |
| 2장 | `02-protocols` | 프로토콜 | 단계: 요청, 응답 메시지 교환 |
| 3장 | `03-fourier` | Fourier 분석 | 그래프: 사인파 합성으로 구형파 만들기(고조파 1, 3, 5) |
| 4장 | `04-max-data-rate` | 최대 전송률 | 그래프: 대역폭과 SNR에 따른 최대 전송률 곡선 |
| 5장 | `05-digital-transmission` | 디지털 전송 | 그래프: NRZ, Manchester 등 선 부호 파형 비교 |
| 6장 | `06-analog-transmission` | 아날로그 전송 | 그래프: ASK, FSK, PSK 파형 |
| 7장 | `07-multiplexing` | 다중화 | 구조: FDM 주파수 띠와 TDM 시간 슬롯 |
| 8장 | `08-transmission-media` | 전송 매체 | 단면: 광섬유와 UTP 케이블 단면 |

### R02 데이터통신입문 9~16장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 9장 | `09-framing` | Framing | 단계: 바이트 스터핑 변환 과정 |
| 10장 | `10-error-control` | 오류 제어 | 단계: CRC 나눗셈 한 줄씩 |
| 11장 | `11-basic-datalink-protocols` | 기본 데이터링크 프로토콜 | 흐름: stop-and-wait 메시지 교환 |
| 12장 | `12-gbn-sr` | GBN과 SR | 단계: GBN과 SR 슬라이딩 윈도 이동 |
| 13장 | `13-aloha` | ALOHA | 그래프: ALOHA 처리율 곡선 |
| 14장 | `14-csma` | CSMA | 흐름: CSMA/CD 충돌 감지 시간선 |
| 15장 | `15-ethernet` | Ethernet | 구조: Ethernet 프레임 필드 구조 |
| 16장 | `16-wlan` | WLAN | 흐름: CSMA/CA와 RTS/CTS 교환 |

### R03 컴퓨터네트워크 1~8장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-edge-core` | Edge와 Core | 구조: 엣지, 액세스, 코어 계층 지도 |
| 2장 | `02-performance-layers` | 성능과 계층 | 그래프: 지연 4요소와 큐잉 지연 곡선 |
| 3장 | `03-web-email` | Web과 Email | 흐름: HTTP 요청 응답과 SMTP 전달 경로 |
| 4장 | `04-dns` | DNS | 흐름: DNS 재귀, 반복 질의 경로 |
| 5장 | `05-streaming-socket` | Streaming과 Socket | 흐름: 소켓 통신 순서(UDP와 TCP) |
| 6장 | `06-multiplexing` | 다중화와 역다중화 | 구조: 포트 기반 다중화와 역다중화 |
| 7장 | `07-udp-rdt` | UDP와 rdt | 단계: rdt 상태 기계 전이 |
| 8장 | `08-tcp-connection` | TCP 연결 | 단계: 3-way handshake와 종료 교환 |

### R04 컴퓨터네트워크 9~17장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 9장 | `09-congestion-principles` | 혼잡 제어 원리 | 그래프: AIMD와 혼잡 붕괴 곡선 |
| 10장 | `10-tcp-congestion-control` | TCP 혼잡 제어 | 파일럿 완료 |
| 11장 | `11-router` | Router | 단면: 라우터 내부: 입력 포트, 스위치 패브릭, 출력 포트 |
| 12장 | `12-ip-addressing` | IP 주소 | 단계: CIDR 서브넷 분할 비트 경계 |
| 13장 | `13-nat-ipv6` | NAT와 IPv6 | 흐름: NAT 변환 표와 패킷 헤더 변경 |
| 14장 | `14-generalized-forwarding` | Generalized Forwarding | 구조: match, action 표와 흐름 표 |
| 15장 | `15-ls-dv` | LS와 DV | 단계: Dijkstra와 Bellman-Ford 표 갱신 |
| 16장 | `16-ospf-bgp` | OSPF와 BGP | 구조: AS 경계와 OSPF, BGP 영역 |
| 17장 | `17-sdn-icmp` | SDN과 ICMP | 흐름: SDN 제어 평면과 데이터 평면 |

### R05 운영체제 1~6장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-os-background` | OS 배경 | 구조: 사용자 모드, 커널 모드와 시스템 콜 경계 |
| 2장 | `02-process-creation` | 프로세스 생성 | 단면: 프로세스 주소 공간 층(코드, 힙, 스택) |
| 3장 | `03-process-api-ipc` | Process API와 IPC | 흐름: fork, exec, wait 프로세스 트리 |
| 4장 | `04-process-api-lde` | Process API 심화와 LDE | 흐름: limited direct execution 시간선 |
| 5장 | `05-trap-context-switch` | Trap과 Context Switch | 흐름: trap과 문맥 교환 시간선 |
| 6장 | `06-thread` | Thread | 구조: 스레드가 공유하는 것과 따로 가진 것 |

### R06 운영체제 7~12장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 7장 | `07-cpu-scheduling` | CPU 스케줄링 | 그래프: 스케줄링 간트 차트(FIFO, SJF, RR) |
| 8장 | `08-synchronization` | 동기화 | 단계: 락과 세마포어 경쟁 상황 시간선 |
| 9장 | `09-concurrency-patterns-bugs` | 동기화 패턴과 버그 (Deadlock 포함) | 단계: 데드락 자원 할당 그래프 |
| 10장 | `10-main-memory` | Main Memory | 단면: 주소 공간의 분할, 페이징 배치 |
| 11장 | `11-virtual-memory` | Virtual Memory | 단계: 가상 주소에서 물리 주소로 변환(TLB, 페이지 테이블) |
| 12장 | `12-pintos` | PintOS | 표: Pintos 구성 요소 표 |

### R07 컴퓨터구성 1~9장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-logic-gates-boolean` | 논리 게이트와 Boolean Algebra | 구조: 게이트 기호와 진리표 짝 |
| 2장 | `02-kmap-combinational` | Karnaugh Map과 조합회로 | 단계: K-map 묶음 만들기 |
| 3장 | `03-flipflop-sequential` | Flip-Flop과 순차회로 | 단계: 플립플롭 상태 전이 |
| 4장 | `04-digital-components` | 디지털 부품 | 구조: 멀티플렉서, 디코더, 가산기 블록 |
| 5장 | `05-data-representation` | 데이터 표현 | 구조: 부동소수점 비트 필드 분할 |
| 6장 | `06-register-transfer` | 레지스터 전송과 마이크로연산 | 흐름: 레지스터 전송 마이크로연산 순서 |
| 7장 | `07-basic-computer` | 기본 컴퓨터 구조 | 단면: 기본 컴퓨터 버스와 레지스터 배치 |
| 8장 | `08-cpu` | CPU | 단면: CPU 데이터 경로 |
| 9장 | `09-io` | 입출력 | 흐름: 인터럽트 처리 시간선 |

### R08 시스템소프트웨어 1~6장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-sic-architecture` | SIC 구조와 실행 환경 | 구조: SIC 레지스터와 메모리 구성 |
| 2장 | `02-sic-instructions` | SIC 명령어 | 표: 명령어 형식 비트 필드 |
| 3장 | `03-addressing-sic-xe` | 주소 지정과 SIC/XE | 단계: 주소 지정 방식 계산 |
| 4장 | `04-two-pass-assembler` | Two-Pass Assembler | 단계: 1패스, 2패스 심볼 테이블 채우기 |
| 5장 | `05-loader-linker` | Loader와 Linker | 흐름: 링커와 로더 단계 |
| 6장 | `06-cpu-simulator` | CPU Simulator | 흐름: 시뮬레이터 명령 사이클 |

### R09 알고리즘 1~5장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-complexity` | 복잡도 | 그래프: 증가율 곡선과 재귀 트리 |
| 2장 | `02-sorting-1` | 정렬 1 | 단계: 정렬 한 단계씩(퀵 파티션) |
| 3장 | `03-sorting-2` | 정렬 2 | 단계: 합병과 힙 구성 |
| 4장 | `04-selection-dp-greedy` | 선택, 외부 정렬, DP, Greedy | 단계: DP 표 채우기 |
| 5장 | `05-search-1` | 탐색 1 | 단계: BST 삽입, 삭제 |

### R10 알고리즘 6~10장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 6장 | `06-red-black-tree` | Red-Black Tree | 단계: 회전과 재색칠 |
| 7장 | `07-strings` | 문자열 | 단계: KMP 실패 함수 이동 |
| 8장 | `08-geometry` | 기하 | 단계: 외적 방향과 볼록 껍질 |
| 9장 | `09-graphs` | 그래프 | 단계: BFS 큐와 DFS 스택 진행 |
| 10장 | `10-fast-matching-bwt` | 초고속 매칭과 BWT | 단계: BWT 회전 행렬 정렬 |

### R11 데이터베이스 1~6장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-basics` | 기본 개념 | 구조: 파일 시스템 대 DBMS 비교 |
| 2장 | `02-dbms` | DBMS | 구조: DBMS 3단계 구조 |
| 3장 | `03-db-systems` | DB 시스템 | 구조: 클라이언트 서버와 DB 시스템 구성 |
| 4장 | `04-data-modeling` | 데이터 모델링 | 구조: E-R 도형 표기 |
| 5장 | `05-relational-model` | 관계 모델 | 구조: 릴레이션 용어 대응(표, 행, 열) |
| 6장 | `06-relational-operations` | 관계 연산 | 단계: 관계 연산 결과 표 |

### R12 데이터베이스 7~12장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 7장 | `07-sql` | SQL | 단계: 조인 결과 만들기 |
| 8장 | `08-db-design` | 데이터베이스 설계 | 구조: E-R에서 릴레이션으로 변환 규칙 |
| 9장 | `09-normalization` | 정규화와 함수 종속 | 파일럿 완료 |
| 10장 | `10-recovery-concurrency` | 회복과 병행 제어 | 흐름: 트랜잭션 로그와 복구 시간선 |
| 11장 | `11-security` | 데이터베이스 보안 | 구조: 접근 권한 부여 흐름 |
| 12장 | `12-applications` | 응용 기술 | 흐름: 응용에서 DB 접근 경로 |

### R13 자료구조 1~8장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-recursion-pointers` | 재귀와 포인터 | 단면: 재귀 호출 스택 쌓임 |
| 2장 | `02-arrays-polynomials` | 배열과 다항식 | 구조: 배열 메모리 배치와 희소 다항식 |
| 3장 | `03-linked-list` | Linked List | 단계: 연결 리스트 삽입, 삭제 포인터 |
| 4장 | `04-stack-queue` | Stack과 Queue | 단계: 스택, 큐 연산 상태 |
| 5장 | `05-tree` | Tree | 구조: 트리 용어와 순회 순서 |
| 6장 | `06-heap` | Heap | 단계: 힙 삽입, 삭제 위로, 아래로 이동 |
| 7장 | `07-graph` | Graph | 구조: 인접 행렬과 리스트 비교 |
| 8장 | `08-hashing` | Hashing | 단계: 충돌 처리: 체이닝과 개방 주소 |

### R14 심화프로그래밍 1~8장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-cpp-io-control` | C++ 입출력과 제어문 | 흐름: cin, cout 스트림 |
| 2장 | `02-strings` | 문자열 | 구조: 문자열 연산 비교 |
| 3장 | `03-function-overloading` | 함수 중복 | 표: 오버로딩 매칭 우선순위 |
| 4장 | `04-class-constructor` | Class와 생성자 | 구조: 객체 생성과 소멸 순서 |
| 5장 | `05-dynamic-memory` | 동적 메모리 | 단면: 얕은 복사와 깊은 복사 메모리 |
| 6장 | `06-inheritance-polymorphism` | 상속과 다형성 | 구조: 가상 함수 표(vtable) |
| 7장 | `07-template-stl` | Template과 STL | 구조: STL 컨테이너, 반복자, 알고리즘 |
| 8장 | `08-file-io` | 파일 입출력 | 흐름: 파일 스트림 열기에서 닫기 |

### R15 프로그래밍언어론 1~6장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-grammar-parser` | 문법과 Parser | 단계: 파스 트리 만들기 |
| 2장 | `02-ast-language-s` | AST와 Language S | 구조: AST 노드 종류 |
| 3장 | `03-syntactic-sugar-interpreter` | 설탕 구문과 Interpreter | 흐름: desugaring 변환 |
| 4장 | `04-type-checking-arrays` | Type Checking과 배열 | 단계: 타입 검사 규칙 적용 |
| 5장 | `05-functions-call-stack` | 함수와 호출 Stack | 단면: 호출 스택 프레임 |
| 6장 | `06-scope-semantics` | Scope와 의미론 | 단계: 정적 스코프와 동적 스코프 비교 |

### R16 딥러닝입문 1~9장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-intro` | 소개 | 구조: 표현 학습 층 구조 |
| 2장 | `02-math` | 수학 기초 | 그래프: 기울기와 등고선 |
| 3장 | `03-ml-review` | ML 복습 | 그래프: 과적합 곡선 |
| 4장 | `04-perceptron-shallow-nn` | Perceptron과 Shallow NN | 구조: 퍼셉트론과 얕은 신경망 |
| 5장 | `05-deep-nn` | Deep NN | 구조: 깊은 신경망과 활성화 |
| 6장 | `06-loss-mle` | 손실 함수와 MLE | 그래프: 손실 함수 곡선 |
| 7장 | `07-backprop` | Backpropagation | 단계: 계산 그래프 역전파 |
| 8장 | `08-regularization` | Regularization | 그래프: 규제 효과 곡선 |
| 9장 | `09-optimizer` | Optimizer | 그래프: 옵티마이저 경로 비교 |

### R17 딥러닝입문 10~18장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 10장 | `10-bn-image-networks` | Batch Normalization과 이미지 네트워크 | 구조: BN 정규화 위치 |
| 11장 | `11-cnn` | CNN | 3D: CNN 볼륨, 필터(computer-graphics 파일럿 컴포넌트 재사용) |
| 12장 | `12-cnn-applications` | CNN 응용 | 구조: 대표 CNN 블록 비교 |
| 13장 | `13-rnn` | RNN | 단계: RNN 시간 펼치기 |
| 14장 | `14-bptt-lstm` | BPTT와 LSTM | 단계: LSTM 게이트 흐름 |
| 15장 | `15-seq2seq` | Seq2Seq | 흐름: seq2seq 인코더, 디코더 |
| 16장 | `16-transformer` | Transformer | 흐름: 어텐션 계산 |
| 17장 | `17-vae` | VAE | 구조: VAE 인코더, 잠재 공간, 디코더 |
| 18장 | `18-gan-diffusion` | GAN과 Diffusion | 흐름: GAN 대립과 확산 노이즈 제거 |

### R18 머신러닝 1~7장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-python-libraries` | Python과 라이브러리 | 표: 라이브러리 역할 비교 |
| 2장 | `02-ml-concepts` | ML 개념 | 그래프: 과소적합, 과적합 |
| 3장 | `03-gradient-descent` | 경사하강법 | 그래프: 손실 면과 학습률 |
| 4장 | `04-logistic-regression` | 로지스틱 회귀 | 그래프: 시그모이드와 결정 경계 |
| 5장 | `05-dt-knn-svm` | 의사결정나무, kNN, SVM | 그래프: 결정 경계 비교(트리, kNN, SVM) |
| 6장 | `06-preprocessing` | 전처리 | 단계: 스케일링 전후 |
| 7장 | `07-evaluation-ensemble` | 평가와 앙상블 | 그래프: ROC 곡선과 앙상블 |

### R19 머신러닝 8~14장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 8장 | `08-unsupervised` | 비지도 학습 | 그래프: 군집 결과 단계(k-means) |
| 9장 | `09-text` | 텍스트 분석 | 단계: TF-IDF 계산 |
| 10장 | `10-mlp` | MLP | 구조: MLP 층 구조 |
| 11장 | `11-tensorflow` | TensorFlow | 흐름: 텐서 그래프와 학습 루프 |
| 12장 | `12-cnn-rnn` | CNN과 RNN | 2D로 대체 (3D 장면 컴포넌트 없음): CNN 볼륨(재사용) |
| 13장 | `13-gan-transformer` | GAN과 Transformer | 흐름: GAN, 트랜스포머 개요 |
| 14장 | `14-reinforcement-learning` | 강화학습 | 흐름: 에이전트와 환경 루프 |

### R20 컴퓨터그래픽스 1~5장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-knn-cross-validation` | kNN과 교차 검증 | 그래프: kNN 이웃과 교차 검증 분할 |
| 2장 | `02-linear-classifiers` | 선형 분류기 (SVM, Softmax) | 그래프: 선형 분류 결정 경계와 점수 |
| 3장 | `03-cnn-basics` | CNN 기초 | 파일럿 완료 |
| 4장 | `04-output-size-params` | 출력 크기와 파라미터 수 | 2D로 대체 (3D 장면 컴포넌트 없음): 출력 크기와 파라미터 계산 볼륨(컴포넌트 재사용) |
| 5장 | `05-pytorch-data-model` | PyTorch 데이터와 모델 | 흐름: 데이터셋, 모델, 학습 루프 |

### R21 이산수학 1~9장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-number-systems` | 수의 표현과 연산 | 표: 진법 변환 단계 |
| 2장 | `02-propositional-logic` | 명제와 논리 | 표: 진리표와 논리 동치 |
| 3장 | `03-proofs` | 증명 | 흐름: 증명 방법 선택 흐름 |
| 4장 | `04-sets` | 집합 | 구조: 벤 다이어그램 |
| 5장 | `05-matrices` | 행렬 | 단계: 행렬 곱과 부울곱 |
| 6장 | `06-relations` | 관계 | 구조: 관계 그래프와 동치류 |
| 7장 | `07-functions` | 함수 | 구조: 함수 화살표 그림(단사, 전사) |
| 8장 | `08-graphs` | 그래프 | 구조: 그래프 표현과 경로 |
| 9장 | `09-trees` | 트리 | 구조: 트리 순회와 구성 |

### R22 공학선형대수학 1~7장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-matrices-linear-systems` | 행렬과 연립방정식 | 단계: 가우스 소거 단계 |
| 2장 | `02-determinants` | 행렬식 | 구조: 행렬식 기하 의미(넓이) |
| 3장 | `03-vector-spaces` | 벡터공간 | 2D로 대체 (3D 장면 컴포넌트 없음): 벡터 공간과 부분공간(평면, 직선) |
| 4장 | `04-linear-transformations` | 선형변환 | 2D로 대체 (3D 장면 컴포넌트 없음): 선형 변환 격자 변형 |
| 5장 | `05-eigenvalues-eigenvectors` | 고윳값과 고유벡터 | 2D로 대체 (3D 장면 컴포넌트 없음): 고유벡터 방향 보존 |
| 6장 | `06-complex-vector-spaces` | 복소벡터공간 | 구조: 복소수 평면 |
| 7장 | `07-quadratic-forms` | 이차형식 | 2D로 대체 (3D 장면 컴포넌트 없음): 이차 형식 곡면과 등고선 |

### R23 확률및통계학입문 1~7장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 1장 | `01-intro-statistics` | 통계학이란 | 표: 통계 용어 지도 |
| 2장 | `02-data-summary` | 자료 요약 | 그래프: 히스토그램과 상자 그림 |
| 3장 | `03-univariate-data` | 일변량 자료 | 그래프: 도수 분포 |
| 4장 | `04-bivariate-data` | 이변량 자료 | 그래프: 산점도와 회귀선 |
| 5장 | `05-probability` | 확률 | 구조: 표본 공간과 확률 나무 |
| 6장 | `06-discrete-distributions` | 이산 확률분포 | 그래프: 이항 분포 막대 |
| 7장 | `07-continuous-distributions` | 연속 확률분포 | 그래프: 정규 곡선과 넓이 |

### R24 확률및통계학입문 8~14장

| 장 | 슬러그 | 제목 | 시각 자료 |
|---|---|---|---|
| 8장 | `08-sampling-distributions` | 표본 분포 | 그래프: 표본 평균 분포 모양 |
| 9장 | `09-estimation` | 추정 | 그래프: 신뢰 구간 반복 표집 |
| 10장 | `10-hypothesis-testing` | 가설검정 | 그래프: 기각역과 유의수준 |
| 11장 | `11-two-parameter-inference` | 두 모수 추론 | 그래프: 두 모집단 비교 |
| 12장 | `12-categorical-data` | 범주형 자료 | 그래프: 카이제곱 분포 |
| 13장 | `13-regression` | 회귀 분석 | 그래프: 회귀 잔차 |
| 14장 | `14-anova` | 분산분석 | 그래프: F 분포와 분산 분해 |


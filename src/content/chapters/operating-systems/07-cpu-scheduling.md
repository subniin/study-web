---
title: CPU 스케줄링
subject: operating-systems
order: 7
summary: FIFO, SJF, STCF, Round Robin의 지표 트레이드오프와 MLFQ 규칙 및 추적, 비례 배분(Lottery, Stride)과 멀티코어 스케줄링을 이해한다.
coverage: mixed
sources:
  - { id: os-06, pages: "1-48" }
---

## 이 단원에서 배울 것

- <mark>반환 시간</mark>(Turnaround Time)과 응답 시간(Response Time)의 정의를 계산하고 두 지표의 트레이드오프를 설명할 수 있다.
- FIFO, SJF, STCF, Round Robin과 지수 평균 CPU burst 예측의 원리를 적용해 <mark>간트 차트</mark>를 그릴 수 있다.
- MLFQ의 5가지 <mark>규칙</mark>(강등, 우선순위 부스트, 누적 시간 회계)을 따라 작업의 큐 이동을 단계별로 추적할 수 있다.
- 비례 배분(Lottery, Stride)과 멀티코어 스케줄링(캐시 친화성, SQMS vs MQMS, Work Stealing)의 <mark>원리</mark>를 구분할 수 있다.

## 핵심 개념

### 스케줄링 평가지표와 기초 정책의 진화

앞 단원들에서 OS가 타이머 인터럽트와 문맥 교환이라는 <mark>메커니즘(어떻게 바꿀 것인가)</mark>을 확보하는 과정을 보았다. 이제 남은 핵심 질문은 **정책(Policy: 준비 큐에 줄 선 여러 프로세스 중 누구를 먼저 실행할 것인가)**이다.

<div class="callout callout--key" data-label="공식">

스케줄링 정책을 평가할 때는 서로 긴장 관계에 놓인 두 가지 핵심 지표를 함께 본다.

$$
\begin{aligned}
T_{\text{turnaround}} &= T_{\text{completion}} - T_{\text{arrival}} \\
T_{\text{response}} &= T_{\text{firstrun}} - T_{\text{arrival}}
\end{aligned}
$$

</div>

- <mark>반환 시간(Turnaround Time)</mark>: 작업이 시스템에 도착한 시점부터 완전히 끝날 때까지 걸린 총 시간. 대량 계산·배치 시스템에서 중시하는 <mark>성능(효율)</mark> 지표다.
- <mark>응답 시간(Response Time)</mark>: 작업이 도착한 시점부터 <dfn>처음으로 CPU를 받아 실행되기까지</dfn> 기다린 시간. 키보드 입력이나 웹 요청을 다루는 대화형 시분할 시스템에서 사용자가 체감하는 <dfn>반응성(공정성)</dfn> 지표다.

기초 정책 네 가지는 OSTEP의 단순 워크로드 가정("모두 같은 길이, 동시 도착, I/O 없음, 실행 시간 사전 앎")을 하나씩 현실에 맞게 깨뜨려 가며 진화한다.

1. <dfn>FIFO (FCFS, First-In First-Out)</dfn>: 도착한 순서대로 끝까지 비선점으로 실행한다. 구현이 단순하지만, 만약 실행 시간 100초짜리 긴 작업 A가 먼저 들어오고 바로 뒤에 1초짜리 짧은 작업 B, C가 도착하면 B와 C가 A가 끝날 때까지 마냥 기다려 평균 반환 시간이 폭증하는 <dfn>호위 효과(Convoy Effect)</dfn>가 발생한다. (마트 계산대에서 카트 가득 찬 손님 뒤에 생수 한 병 든 손님들이 줄 서는 상황과 같다.)
2. <dfn>SJF (Shortest Job First, 비선점)</dfn>: 준비 큐에서 실행 시간이 <dfn>가장 짧은 작업</dfn>을 먼저 실행한다. 모든 작업이 동시에 도착한다는 가정 아래 평균 반환 시간을 수학적으로 최소화한다. 그러나 긴 작업 A가 1초 먼저 도착해 실행을 시작한 뒤 짧은 작업 B, C가 도착하면, 비선점이라 A를 멈출 수 없어 여전히 호위 효과가 생긴다.
3. **STCF (Shortest Time-to-Completion First / SRTF, 선점형 SJF)**: 새 작업이 도착할 때마다 현재 실행 중인 작업의 <dfn>남은 시간</dfn>과 새 작업의 실행 시간을 비교해, 새 작업이 더 짧으면 즉시 선점한다. 실행 시간을 미리 안다면 도착 시간이 달라도 평균 반환 시간의 이론적 최적해를 달성한다. 단, 응답 시간은 여전히 길 수 있고 긴 작업이 계속 밀리는 기아 위험이 있다.
4. <dfn>Round Robin (RR)</dfn>: 응답 시간을 획기적으로 줄이기 위해 <dfn>타임 슬라이스(Time Quantum, $q$)</dfn>마다 작업을 둥글게 순환 실행한다. 모든 작업이 도착 직후 빠르게 첫 실행을 시작하므로 <dfn>응답 시간이 매우 우수</dfn>하다. 대신 작업들이 조금씩 나눠 진행되어 다 같이 늦게 끝나므로 <dfn>평균 반환 시간은 오히려 FIFO보다 나빠지는</dfn> 정반대 트레이드오프가 생긴다.
   - 타임 슬라이스 $q$ 선택의 딜레마: $q$가 너무 작으면 응답은 빠르지만 문맥 교환 오버헤드가 CPU를 다 잡아먹고(<dfn>상각(Amortization)</dfn> 실패), $q$가 너무 크면 응답성이 떨어져 FIFO와 다름없어진다.

| 정책 | 선점 여부 | 평균 반환 시간 | 평균 응답 시간 | 핵심 약점 |
|---|---|---|---|---|
| <dfn>FIFO (FCFS)</dfn> | 비선점 | 나쁨 (호위 효과) | 나쁨 | 긴 작업 뒤 짧은 작업 지연 |
| <dfn>SJF</dfn> | 비선점 | 동시 도착 시 최적 | 보통~나쁨 | 늦게 도착한 짧은 작업이 선점 불가, 미래 실행 시간 필요 |
| <dfn>STCF (SRTF)</dfn> | 선점 | <dfn>항상 최적</dfn> | 나쁨 (긴 작업) | 미래 실행 시간(Oracle) 필요, 기아 가능 |
| <dfn>Round Robin</dfn> | 선점 | <dfn>나쁨</dfn> | <dfn>매우 우수</dfn> | 작은 $q$에서 문맥 교환 오버헤드 증가 |

<div class="callout callout--key" data-label="공식">

현실의 OS는 작업이 앞으로 얼마나 CPU를 쓸지 미리 알 수 없다(Oracle 가정의 한계). Silberschatz 교재는 과거 CPU burst 실측값 $t_n$과 직전 예측치 $\tau_n$의 가중 평균으로 다음 CPU burst를 예측하는 <dfn>지수 평균(Exponential Averaging)</dfn>을 제시한다.

$$
\tau_{n+1} = \alpha\, t_n + (1 - \alpha)\, \tau_n \qquad (0 \le \alpha \le 1)
$$

</div>

이 식을 펼치면 $\tau_{n+1} = \alpha t_n + (1-\alpha)\alpha t_{n-1} + (1-\alpha)^2\alpha t_{n-2} + \dots$가 되어 최근 기록일수록 큰 가중치를, 오래된 기록일수록 지수적으로 줄어드는 가중치를 준다.

<p class="source">근거: os-06, 4-23쪽</p>

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. 같은 작업 셋을 세 정책으로 실행</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 148" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">FIFO, SJF, RR 실행 구간</title>
<desc id="v1-d">P1은 6, P2는 3, P3은 1만큼 일하고 모두 시간 0에 도착한다. FIFO는 P1, P2, P3 순으로 0~6, 6~9, 9~10. SJF는 P3, P2, P1 순으로 0~1, 1~4, 4~10. 시간 조각 3의 RR은 P1 0~3, P2 3~6, P3 6~7, P1 7~10이다.</desc>
<text class="g-label" x="0" y="23">FIFO</text>
<rect class="g-ring g-ring0" x="40" y="6" width="208.8" height="26"/>
<text class="g-label" x="144.4" y="23" text-anchor="middle">P1</text>
<rect class="g-ring g-ring1" x="248.8" y="6" width="104.4" height="26"/>
<text class="g-label" x="301" y="23" text-anchor="middle">P2</text>
<rect class="g-ring g-ring2" x="353.2" y="6" width="34.8" height="26"/>
<text class="g-label" x="370.6" y="23" text-anchor="middle">P3</text>
<text class="g-label" x="0" y="63">SJF</text>
<rect class="g-ring g-ring2" x="40" y="46" width="34.8" height="26"/>
<text class="g-label" x="57.4" y="63" text-anchor="middle">P3</text>
<rect class="g-ring g-ring1" x="74.8" y="46" width="104.4" height="26"/>
<text class="g-label" x="127" y="63" text-anchor="middle">P2</text>
<rect class="g-ring g-ring0" x="179.2" y="46" width="208.8" height="26"/>
<text class="g-label" x="283.6" y="63" text-anchor="middle">P1</text>
<text class="g-label" x="0" y="103">RR</text>
<rect class="g-ring g-ring0" x="40" y="86" width="104.4" height="26"/>
<text class="g-label" x="92.2" y="103" text-anchor="middle">P1</text>
<rect class="g-ring g-ring1" x="144.4" y="86" width="104.4" height="26"/>
<text class="g-label" x="196.6" y="103" text-anchor="middle">P2</text>
<rect class="g-ring g-ring2" x="248.8" y="86" width="34.8" height="26"/>
<text class="g-label" x="266.2" y="103" text-anchor="middle">P3</text>
<rect class="g-ring g-ring0" x="283.6" y="86" width="104.4" height="26"/>
<text class="g-label" x="335.8" y="103" text-anchor="middle">P1</text>
<polyline class="g-axis" points="40,116 388,116"/>
<text class="g-tick" x="40" y="132" text-anchor="middle">0</text>
<text class="g-tick" x="214" y="132" text-anchor="middle">5</text>
<text class="g-tick" x="388" y="132" text-anchor="middle">10</text>
</svg>
</div>
<details>
<summary>실행 구간을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>정책</th><th>평균 반환 시간</th></tr></thead><tbody><tr><th>FIFO</th><td>(6+9+10)/3 ≈ 8.3</td></tr><tr><th>SJF</th><td>(1+4+10)/3 = 5</td></tr><tr><th>RR (q=3)</th><td>(10+6+7)/3 ≈ 7.7</td></tr></tbody></table></div>
</details>
<figcaption>P1(6), P2(3), P3(1)이 모두 시간 0에 도착한 경우다. SJF가 평균 반환 시간이 가장 짧고, RR은 응답 시간이 좋다. MLFQ는 이 정책들을 우선순위 큐로 묶는다.</figcaption>
</figure>

### MLFQ (Multi-Level Feedback Queue): 미래를 모르고도 둘 다 잡기

"작업의 실행 시간을 미리 전혀 알지 못하면서도, 짧은 대화형 작업에는 RR 같은 빠른 응답을 주고, 긴 계산 작업에는 STCF에 가까운 효율을 낼 수 없을까?" 이 난제를 <dfn>과거 행동 관찰(피드백)</dfn>로 풀어낸 현대 범용 스케줄러의 원형이 <dfn>MLFQ(다단계 피드백 큐)</dfn>다.

MLFQ는 우선순위가 다른 여러 개의 큐를 층층이 쌓아 두고, 다음 <dfn>5가지 규칙</dfn>으로 작업의 성향을 실시간으로 학습한다.

- <dfn>규칙 1</dfn>: $\text{Priority}(A) > \text{Priority}(B)$이면 A를 실행한다(B는 실행 불가).
- <dfn>규칙 2</dfn>: $\text{Priority}(A) = \text{Priority}(B)$이면 같은 큐 안에서 <dfn>Round Robin</dfn>으로 번갈아 실행한다.
- <dfn>규칙 3</dfn>: 새 작업이 시스템에 진입하면 <dfn>무조건 최고 우선순위 큐</dfn>에 넣는다. (새 작업이 짧을지 길지 모르므로 일단 짧고 대화형일 것이라 낙관적으로 가정해 빠른 응답을 보장한다!)
- <dfn>규칙 4 (개선된 누적 시간 회계 규칙)</dfn>: 어떤 작업이 한 우선순위 레벨에서 자신에게 배정된 <dfn>총 누적 시간 할당량(Time Allotment)</dfn>을 모두 쓰면, 중간에 I/O로 CPU를 몇 번 양보했는지와 관계없이 우선순위를 한 단계 낮춘다.
- <dfn>규칙 5 (Priority Boost)</dfn>: 일정 주기 $S$가 지날 때마다 <dfn>시스템의 모든 작업을 최고 우선순위 큐로 일괄 승격</dfn>시킨다.

<dfn>왜 초기 규칙 4에서 규칙 5와 개선된 규칙 4로 진화했을까?</dfn>
초기 버전은 "타임 슬라이스를 다 쓰면 강등(4a), 다 쓰기 전에 I/O로 CPU를 양보하면 같은 레벨 유지(4b)"였다. 여기에는 세 가지 치명적 취약점이 드러났다.

1. <dfn>기아(Starvation)</dfn>: 짧은 대화형 작업이 계속 들어와 상위 큐를 점유하면, 바닥 큐로 내려간 긴 CPU 작업은 평생 CPU를 받지 못해 굶어 죽는다.
2. <dfn>작업 성향 변화(Phase Change)</dfn>: 처음에는 긴 CPU 계산을 해서 바닥 큐로 내려간 작업이 나중에 대화형 입력 단계로 바뀌어도 영원히 바닥 큐에 갇혀 반응이 굼뜨다.
   - $\implies$ <dfn>규칙 5 (Priority Boost)</dfn>가 주기 $S$마다 모든 작업을 최상위 큐로 리셋해 기아와 성향 변화 두 문제를 한 번에 해결한다.
3. <dfn>스케줄러 악용(Gaming the Scheduler)</dfn>: 영악한 프로그램이 타임 슬라이스의 99%를 CPU 계산으로 써먹은 직후 1%를 남기고 엉뚱한 파일에 1바이트 I/O를 호출해 양보하면, 규칙 4b 때문에 강등되지 않고 최고 우선순위 큐를 영원히 독점할 수 있었다.
   - $\implies$ <dfn>개선된 규칙 4 (누적 시간 회계, Accounting)</dfn>로 매 레벨에서의 누적 CPU 사용 시간을 합산해 할당량을 넘으면 무조건 강등시킴으로써 악용을 원천 차단했다.

<p class="source">근거: os-06, 25-32쪽</p>

### 비례 배분(Proportional Share)과 멀티코어 스케줄링

반환 시간·응답 시간 최적화 대신, 클라우드 서버나 가상 머신처럼 <dfn>"작업 A에게 CPU의 75%, 작업 B에게 25%를 정확히 배분하라"</dfn>는 목표를 다루는 패러다임이 <dfn>비례 배분 스케줄링</dfn>이다.

| 방식 | 핵심 메커니즘 | 장점 | 단점 |
|---|---|---|---|
| <dfn>Lottery 스케줄링</dfn> (확률적) | 각 작업에 티켓(예: A 75장, B 25장) 부여 후 매 타임 슬라이스마다 무작위 추첨 | 구현 극히 단순, 새 작업 합류·이탈이 쉬움, 티켓 양도·화폐·인플레이션 확장 유연 | 짧은 시간 구간에서는 확률 편차 때문에 목표 비율이 크게 흔들릴 수 있음 |
| <dfn>Stride 스케줄링</dfn> (결정적) | 큰 상수 $M$을 티켓 수로 나눈 <dfn>보폭($\text{Stride} = M / \text{Tickets}$)</dfn> 계산 $\to$ 매번 <dfn>$\text{Pass}$가 가장 작은 작업</dfn> 선택 후 $\text{Pass} \mathrel{+}= \text{Stride}$ | <dfn>짧은 구간에서도 오차 없이 정확한 CPU 비율 보장</dfn> | 실행 중 새 작업이 진입할 때 초기 Pass 값을 어떻게 맞출지 전역 상태 관리 필요 |

<dfn>멀티코어 스케줄링의 두 과제: 캐시 친화성과 부하 균형</dfn>
코어가 여러 개로 늘어나면 각 코어가 자기만의 L1/L2 캐시를 갖는다. 직전에 코어 0에서 돌던 프로세스 A를 코어 0에 다시 배치하면 캐시에 데이터가 따뜻하게 남아 있어 훨씬 빠르다. 이를 <dfn>캐시 친화성(Cache Affinity)</dfn>이라 한다.

- **SQMS (Single-Queue Multiprocessor Scheduling)**: 공용 준비 큐 하나를 모든 코어가 락을 걸고 공유한다. 부하 균형은 자연스럽지만 코어가 16개, 64개로 늘어나면 <dfn>단일 큐의 락 경합</dfn>이 병목이 되고, 프로세스가 매번 다른 코어로 튀어 다니며 <dfn>캐시 친화성이 깨진다</dfn>.
- **MQMS (Multi-Queue Multiprocessor Scheduling)**: 현대 Linux(CFS/EEVDF) 등 멀티코어 OS의 표준으로, <dfn>코어마다 독립된 준비 큐</dfn>를 둔다. 락 경합이 거의 없고 프로세스가 같은 코어에 머물러 캐시 친화성이 뛰어나다. 대신 한 코어의 작업이 빨리 끝나고 다른 코어에만 작업이 쌓이는 <dfn>부하 불균형(Load Imbalance)</dfn>이 생길 수 있다. 이를 해결하기 위해 유휴 코어가 주기적으로 바쁜 코어의 큐를 들여다보고 작업을 훔쳐 오는 <dfn>작업 훔치기(Work Stealing / Migration)</dfn>를 사용한다.

<p class="source">근거: os-06, 33-47쪽</p>

<aside class="supplement">

**보충 설명.** MLFQ의 규칙 4와 규칙 5는 서로 다른 문제를 푼다. 기아(Starvation)와 성향이 바뀐 작업(CPU 집중 → 대화형)의 구제는 규칙 5(Priority Boost)가 맡고, 타임 슬라이스 직전 I/O 양보로 최고 우선순위를 독점하는 악용(Gaming) 방지는 누적 시간 회계(Accounting, 개선된 규칙 4)가 맡는다.

</aside>

## 풀이 예제

### 예제 1: <mark>도착</mark> 시간이 다른 작업의 FIFO, STCF, RR <mark>정량</mark> 비교

<div class="callout callout--ex" data-label="풀이">

세 작업: A(도착 `0`, 실행 `8`), B(도착 `1`, 실행 `4`), C(도착 `2`, 실행 `2`). RR은 $q = 2$, 같은 시각에 새 도착 작업과 타임 슬라이스 만료 복귀 작업이 겹치면 새로 도착한 작업을 먼저 큐에 넣는다.

1. FIFO: `A(0~8) -> B(8~12) -> C(12~14)`.
   - 반환 시간: A `8-0=8`, B `12-1=11`, C `14-2=12` $\implies$ 평균 `31/3 = 10.33`.
   - 응답 시간: A `0-0=0`, B `8-1=7`, C `12-2=10` $\implies$ 평균 `17/3 = 5.67`.
2. STCF (선점형 SJF):
   - `t=0~1`: A 실행 (남은 7). `t=1`: B 도착(`4 < 7`) $\to$ B 선점.
   - `t=1~2`: B 실행 (남은 3). `t=2`: C 도착(`2 < 3`) $\to$ C 선점.
   - `t=2~4`: C 완료. `t=4~7`: B 완료(남은 3). `t=7~14`: A 완료(남은 7).
   - 반환 시간: A `14-0=14`, B `7-1=6`, C `4-2=2` $\implies$ 평균 `22/3 = 7.33` (최적!).
   - 응답 시간: A `0`, B `1-1=0`, C `2-2=0` $\implies$ 평균 `0.00`.
3. Round Robin ($q = 2$):
   - `0~2`: A 실행(남은 6). `t=1` B 도착, `t=2` C 도착 후 A 복귀 $\to$ 큐 `[B, C, A]`.
   - `2~4`: B 실행(남은 2) $\to$ 큐 `[C, A, B]`.
   - `4~6`: C 실행(완료!) $\to$ 큐 `[A, B]`.
   - `6~8`: A 실행(남은 4) $\to$ 큐 `[B, A]`.
   - `8~10`: B 실행(완료!) $\to$ 큐 `[A]`.
   - `10~14`: A 실행(완료!).
   - 반환 시간: A `14-0=14`, B `10-1=9`, C `6-2=4` $\implies$ 평균 `27/3 = 9.00`.
   - 응답 시간: A `0-0=0`, B `2-1=1`, C `4-2=2` $\implies$ 평균 `3/3 = 1.00`.

| 정책 | 평균 반환 시간 | 평균 응답 시간 | 특징 확인 |
|---|---|---|---|
| FIFO | `10.33` | `5.67` | A의 호위 효과로 B, C 지연 |
| STCF | `7.33` (최적) | `0.00` | 짧은 작업 선점으로 반환 시간 최소화 |
| RR ($q=2$) | `9.00` | `1.00` | 사전 실행 시간 정보 없이도 우수한 응답성 |

</div>

### 예제 2: MLFQ 큐 이동과 Priority Boost <mark>단계별</mark> 추적

<div class="callout callout--ex" data-label="풀이">

3단계 큐 `Q2`(최고, 할당량 `4ms`), `Q1`(중간, 할당량 `8ms`), `Q0`(최저, RR `8ms`), Priority Boost 주기 $S = 20\text{ms}$.

- J1 (CPU 집중): `t=0` 도착, 총 CPU `20ms`, I/O 없음.
- J2 (대화형): `t=6` 도착, CPU `2ms` 후 `4ms` I/O를 2회 반복(총 CPU `4ms`).

| 구간(ms) | 실행 작업 | 소속 큐 | 발생 사건 및 누적 할당량 변화 |
|---|---|---|---|
| `0 ~ 4` | J1 | `Q2` | `Q2` 할당량 `4ms` 소진 $\to$ `Q1` 강등 (J1 총 CPU `4ms`) |
| `4 ~ 6` | J1 | `Q1` | `Q1`에서 `2ms` 실행 (`Q1` 잔여 할당량 `6ms`) |
| `6 ~ 8` | J2 | `Q2` | `t=6` J2 최고 큐 진입해 J1 선점. `2ms` 후 I/O 블록 (`Q2` 누적 `2ms < 4ms`, 레벨 유지) |
| `8 ~ 12` | J1 | `Q1` | J2 I/O 중 J1 재개, `4ms` 실행 (`Q1` 누적 `6ms`, 잔여 `2ms`) |
| `12 ~ 14` | J2 | `Q2` | `t=12` J2 I/O 완료 후 `Q2` 복귀, J1 선점. `2ms` 실행 후 완료 |
| `14 ~ 16` | J1 | `Q1` | J1 재개해 `2ms` 실행 $\to$ `Q1` 누적 `8ms` 소진 $\to$ `Q0` 강등 (J1 총 CPU `12ms`) |
| `16 ~ 20` | J1 | `Q0` | `Q0`에서 `4ms` 실행 (J1 총 CPU `16ms`) |
| `20` | (Boost) | `Q2` | 주기 $S=20$ 도달 $\to$ 규칙 5로 J1 `Q2` 승격 및 할당량 초기화 |
| `20 ~ 24` | J1 | `Q2` | J1 남은 `4ms` 실행 후 `t=24` 완료 |

</div>

### 예제 3: Stride <mark>스케줄링 실행</mark> 순서 추적

<div class="callout callout--ex" data-label="풀이">

큰 상수 $M = 10{,}000$, 작업 A(티켓 100), B(티켓 50), C(티켓 250), 초기 Pass `(0, 0, 0)`, 동률 시 `A -> B -> C` 우선.

- 보폭(Stride): $\text{Stride}_A = 10000/100 = 100$, $\text{Stride}_B = 10000/50 = 200$, $\text{Stride}_C = 10000/250 = 40$.
1. `(0, 0, 0)` $\to$ A 선택 $\to$ `(100, 0, 0)`
2. `(100, 0, 0)` $\to$ B 선택 $\to$ `(100, 200, 0)`
3. `(100, 200, 0)` $\to$ C 선택 $\to$ `(100, 200, 40)`
4. `(100, 200, 40)` $\to$ C 선택 $\to$ `(100, 200, 80)`
5. `(100, 200, 80)` $\to$ C 선택 $\to$ `(100, 200, 120)`
6. `(100, 200, 120)` $\to$ A 선택 $\to$ `(200, 200, 120)`

티켓이 가장 많은 C는 보폭이 `40`으로 가장 작아 Pass가 천천히 커지므로, 8회 실행 구간(`A 2, B 1, C 5`)에서 $250/400 = 62.5\%$ 비율을 오차 없이 달성한다.

</div>

<p class="source">근거: os-06, 12-17쪽, 26-32쪽, 37-38쪽. 모든 작업 시간과 시나리오는 새로 구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: MLFQ 추적 문제에서는 각 작업의 "현재 소속 큐"와 "해당 큐에서의 누적 사용 시간"을 표로 함께 기록해야 I/O 양보 후 복귀했을 때 강등 시점을 정확히 계산할 수 있다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>반환</mark> 시간과 응답 시간에서 도착 시각($T_{\text{arrival}}$) 빼기를 누락**: `t=0`에 모두 도착할 때만 완료 시각 = 반환 시간이 된다. 도착 시각이 `1, 2`처럼 다를 때 완료 시각 그대로를 반환 시간으로 쓰면 오답이다.
- **<mark>RR이 평균 반환 시간도 좋다고 착각</mark>**: RR은 **<mark>응답 시간</mark>**을 최소화하는 대신 모든 작업을 골고루 늘여 놓아 **<mark>평균 반환 시간은 FIFO보다도 악화</mark>**되는 경우가 많다.
- **MLFQ에서 I/O를 하면 우선순위가 올라간다고 오해**: I/O로 CPU를 양보한 작업은 누적 할당량을 다 쓰지 않았을 때 **현재 레벨을 유지**할 뿐, 스스로 한 단계 위로 올라가지 않는다. 우선순위가 올라가는 유일한 규칙은 **규칙 5(Priority Boost)**다.
- **Stride가 클수록 자주 실행된다고 착각**: $\text{Stride} = M / \text{Tickets}$이므로 티켓이 많을수록 Stride가 **작다**. 보폭이 작아야 Pass가 천천히 늘어 "최소 Pass 작업 선택" 규칙에서 더 자주 뽑힌다.

</div>

<aside class="supplement">

**보충 설명.** 지수 평균 공식 $\tau_{n+1} = \alpha t_n + (1-\alpha)\tau_n$에서 $\alpha = 0$이면 과거 기록을 무시하고 초기 예측만 유지하며, $\alpha = 1$이면 직전 실측값 $t_n$만 그대로 다음 예측으로 사용한다. 보통 $\alpha = 0.5$로 최근 값에 더 큰 비중을 둔다.

</aside>

## 핵심 요약

- CPU 스케줄링은 평균 반환 시간(SJF/STCF 최적)과 평균 응답 시간(RR 우수) 사이의 <mark>근본적 트레이드오프</mark>를 다룬다.
- MLFQ는 최고 큐 진입(규칙 3), 누적 시간 회계 기반 강등(규칙 4, 악용 차단), 주기적 Priority Boost(규칙 5, 기아·성향 변화 해결)로 사전 실행 시간 정보 없이도 <mark>뛰어난 성능</mark>을 낸다.
- 비례 배분에서 Lottery는 확률적 티켓 추첨으로 유연하고 단순하며, Stride는 티켓에 반비례하는 보폭과 Pass 값으로 짧은 구간에서도 <mark>결정적 비율</mark>을 보장한다.
- 멀티코어에서는 <mark>단일</mark> 큐(SQMS)의 락 경합과 캐시 친화성 저하를 피하기 위해 코어별 큐(MQMS)와 Work Stealing 부하 분산을 사용한다.

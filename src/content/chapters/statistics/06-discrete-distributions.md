---
title: 이산 확률분포
subject: statistics
order: 6
summary: 베르누이 시행과 이항분포 B(n, p), 비복원 추출의 초기하분포, 단위 시간/공간 사건 횟수의 포아송분포와 근사 조건을 정리한다.
coverage: supplement
sources:
  - { id: stat-01, pages: "109-132" }
---

## 이 단원에서 배울 것

- 이항분포, 초기하분포, 포아송분포가 각각 어떤 확률실험(복원/비복원, 고정 시행 횟수/단위 구간)에 적합한지 판별할 수 있다.
- 세 이산 확률분포의 확률질량함수(PMF), 기댓값, 분산을 계산할 수 있다.
- $N$이 매우 클 때 초기하분포 $\to$ 이항분포, $n$이 크고 $p$가 매우 작을 때 이항분포 $\to$ 포아송분포 근사를 적용할 수 있다.

## 핵심 개념: 이항, 초기하, 포아송 분포

<aside class="supplement">

**범위 안내.** 강의에서 어디까지 다뤘는지는 확인되지 않았다. 교재 6장 차례(`stat-01`, 6.1~6.3절: <mark>이항분포</mark>, <mark>초기하분포</mark>, <mark>포아송분포</mark>)에 맞춰 썼다.

</aside>

### 이항분포 (Binomial Distribution)

성공 확률이 $p$인 동일한 <dfn>독립 베르누이 시행</dfn>을 $n$번 반복(또는 무한/복원 추출)했을 때 성공 횟수 $X$는 이항분포 $X \sim B(n, p)$를 따른다.

**왜 분포를 이름으로 외우는가.** 현실의 많은 문제가 몇 가지 반복되는 구조로 환원된다. 구조가 같으면 확률 계산과 평균, 분산을 매번 처음부터 유도하지 않고 공식을 쓸 수 있다.

이항분포의 확률질량함수는 "성공 $x$번과 실패 $n - x$번이 특정한 한 순서로 나올 확률 $p^x(1-p)^{n-x}$에 그런 순서의 수 $\binom{n}{x}$를 곱한 것"이다. 이항분포가 적용되는 조건은 네 가지이다.

(1) 결과가 성공/실패 둘뿐이고, (2) 시행이 서로 독립이며, (3) 시행 횟수 $n$이 정해져 있고, (4) 성공 확률 $p$가 매번 같다. 평균과 분산은 성공 여부를 나타내는 베르누이 변수 $n$개(각각 평균 $p$, 분산 $p(1-p)$)의 합으로 보면 독립이므로 $np$, $np(1-p)$가 곧바로 나온다.

$n = 4$, $p = 0.5$의 분포를 쓰면 $P(X = 0, 1, 2, 3, 4) = \tfrac{1}{16}, \tfrac{4}{16}, \tfrac{6}{16}, \tfrac{4}{16}, \tfrac{1}{16}$이고 합이 $1$이다. $p = 0.5$이면 좌우 대칭, $p < 0.5$이면 오른쪽 꼬리가 긴 모양, $p > 0.5$이면 왼쪽 꼬리가 긴 모양이다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. 이항분포 B(10, 0.3)의 확률질량</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">k가 3일 때 가장 높은 막대를 가진 이항분포</title>
<desc id="v1-d">10번 시행에서 성공 확률이 0.3일 때 성공 횟수 k의 확률이다. k=3에서 약 0.267로 가장 높고 양쪽으로 줄어 k=10에서 거의 0이다. 평균은 np=3이다.</desc>
<line class="g-grid" x1="40" y1="216" x2="388" y2="216"/>
<line class="g-grid" x1="40" y1="149.3" x2="388" y2="149.3"/>
<line class="g-grid" x1="40" y1="82.7" x2="388" y2="82.7"/>
<line class="g-grid" x1="40" y1="16" x2="388" y2="16"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<rect class="g-b1" x="44.7" y="197.3" width="22.1" height="18.7"/>
<rect class="g-b1" x="76.4" y="135.3" width="22.1" height="80.7"/>
<rect class="g-b1" x="108" y="60.7" width="22.1" height="155.3"/>
<rect class="g-b1" x="139.7" y="38" width="22.1" height="178"/>
<rect class="g-b1" x="171.3" y="82.7" width="22.1" height="133.3"/>
<rect class="g-b1" x="202.9" y="147.3" width="22.1" height="68.7"/>
<rect class="g-b1" x="234.6" y="191.3" width="22.1" height="24.7"/>
<rect class="g-b1" x="266.2" y="210" width="22.1" height="6"/>
<rect class="g-b1" x="297.8" y="215.3" width="22.1" height="0.7"/>
<rect class="g-b1" x="329.5" y="216" width="22.1" height="0"/>
<rect class="g-b1" x="361.1" y="216" width="22.1" height="0"/>
<text class="g-tick" x="34" y="220" text-anchor="end">0</text>
<text class="g-tick" x="34" y="86.7" text-anchor="end">0.2</text>
<text class="g-tick" x="34" y="20" text-anchor="end">0.3</text>
<text class="g-tick" x="55.8" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="87.5" y="236" text-anchor="middle">1</text>
<text class="g-tick" x="119.1" y="236" text-anchor="middle">2</text>
<text class="g-tick" x="150.7" y="236" text-anchor="middle">3</text>
<text class="g-tick" x="182.4" y="236" text-anchor="middle">4</text>
<text class="g-tick" x="214" y="236" text-anchor="middle">5</text>
<text class="g-tick" x="245.6" y="236" text-anchor="middle">6</text>
<text class="g-tick" x="277.3" y="236" text-anchor="middle">7</text>
<text class="g-tick" x="308.9" y="236" text-anchor="middle">8</text>
<text class="g-tick" x="340.5" y="236" text-anchor="middle">9</text>
<text class="g-tick" x="372.2" y="236" text-anchor="middle">10</text>
<text class="g-label" x="46" y="10">P(X = k)</text>
<text class="g-label" x="388" y="254" text-anchor="end">성공 횟수 k</text>
</svg>
<ul class="viz-legend">
<li><i class=""></i>B(10, 0.3)</li>
</ul>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>성공 횟수 k</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th><th>10</th></tr></thead><tbody>
<tr><th>B(10, 0.3)</th><td>0.028</td><td>0.121</td><td>0.233</td><td>0.267</td><td>0.2</td><td>0.103</td><td>0.037</td><td>0.009</td><td>0.001</td><td>0</td><td>0</td></tr>
</tbody></table></div>
</details>
<figcaption>E(X) = np = 3, Var(X) = np(1−p) = 2.1이다. 초기하분포는 비복원 추출, 포아송분포는 단위 시간의 드문 사건 수에 쓴다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
P(X = x) = \binom{n}{x} p^x (1 - p)^{n - x} \qquad (x = 0, 1, \dots, n)
$$

</div>

$$
E(X) = np, \qquad \operatorname{Var}(X) = np(1 - p)
$$

### 초기하분포 (Hypergeometric Distribution)

<div class="callout callout--key" data-label="공식">

크기가 $N$인 유한 모집단 안에 성공(특성 보유) 원소가 $K$개, 실패 원소가 $N - K$개 있을 때, <dfn>비복원 추출</dfn>로 $n$개를 뽑았을 때 포함되는 성공 원소 수 $X$가 따르는 분포다. 각 추출이 독립이 아니다.

$$
P(X = x) = \frac{\binom{K}{x}\binom{N - K}{n - x}}{\binom{N}{n}}
$$

</div>

$p = K/N$이라 두면 기댓값은 이항분포와 같지만, 분산에는 <dfn>유한모집단 수정계수</dfn> $\frac{N - n}{N - 1} < 1$이 곱해져 분산이 더 작아진다.

초기하분포를 예로 확인하자.

학생 $20$명 중 여학생이 $8$명이고 위원 $5$명을 뽑을 때 여학생이 정확히 $2$명일 확률은 $P(X = 2) = \dfrac{\binom{8}{2}\binom{12}{3}}{\binom{20}{5}} = \dfrac{28 \cdot 220}{15504} = \dfrac{6160}{15504} \approx 0.397$이다.

평균은 $5 \cdot \tfrac{8}{20} = 2$이고 분산은 $5(0.4)(0.6)\dfrac{15}{19} \approx 0.947$이다. 같은 조건에서 복원추출(이항)이라면 분산이 $5(0.4)(0.6) = 1.2$이므로 비복원일 때 더 작다. 이미 뽑힌 대상이 다시 뽑히지 않아 결과가 평균 근처에 더 모이기 때문이다.

수정계수 $\dfrac{N - n}{N - 1}$는 $n = 1$이면 $1$이고 $n = N$이면 $0$(전수 추출이므로 변동 없음)이다.

$$
E(X) = np, \qquad \operatorname{Var}(X) = np(1 - p)\cdot\frac{N - n}{N - 1}
$$

모집단 $N$이 표본 크기 $n$보다 충분히 크면(경험 기준 $n / N \le 0.05$) 비복원 추출의 확률 변화가 미미하므로 이항분포 $B(n, K/N)$으로 근사한다.

### 포아송분포 (Poisson Distribution)

<div class="callout callout--key" data-label="공식">

단위 시간이나 단위 공간(1분당 콜센터 전화 수, 1페이지당 오타 수)에서 사건이 평균 $\lambda$회 독립적이고 균일한 비율로 발생할 때 발생 횟수 $X \sim \operatorname{Pois}(\lambda)$의 분포다.

$$
P(X = x) = \frac{e^{-\lambda}\lambda^x}{x!} \qquad (x = 0, 1, 2, \dots)
$$

</div>

$$
E(X) = \lambda, \qquad \operatorname{Var}(X) = \lambda
$$

포아송분포는 <dfn>평균과 분산이 모두 $\lambda$로 같다</dfn>는 특징이 있다. 또한 이항분포 $B(n, p)$에서 $n$이 크고 $p$가 매우 작으면(보통 $n \ge 20, p \le 0.05$ 또는 $n \ge 100, np \le 10$) $\lambda = np$인 포아송분포로 매우 정확하게 근사된다.

포아송분포가 이항분포의 극한인 이유는 다음과 같다. 구간을 $n$개의 아주 작은 조각으로 쪼개 각 조각에 사건이 일어날 확률을 $p = \lambda/n$이라 하면 $n \to \infty$에서 $B(n, \lambda/n)$의 확률이 $e^{-\lambda}\lambda^x/x!$로 수렴한다.

수치로 확인하면 $n = 1000$, $p = 0.003$($\lambda = 3$)일 때 $P(X = 2)$는 이항으로 약 $0.2242$이고 포아송으로 $e^{-3} \cdot 9/2 \approx 0.2240$으로 거의 같다.

$\lambda = 2$의 확률을 표로 정리하면 분포 모양을 알 수 있다.

| $x$ | 0 | 1 | 2 | 3 | 4 | $\ge 5$ |
|-----|---|---|---|---|---|---------|
| $P(X = x)$ | 0.1353 | 0.2707 | 0.2707 | 0.1804 | 0.0902 | 0.0527 |

$\lambda$가 작으면 오른쪽으로 치우친 모양이고 $\lambda$가 커지면 점점 대칭 종 모양에 가까워진다.

문제에서 분포를 고르는 기준을 표로 정리하자.

| 질문 | 분포 | 핵심 단서 |
|------|------|-----------|
| $n$번 중 성공 몇 번 | 이항 | 독립, $p$ 일정, $n$ 고정 |
| 비복원 추출에서 성공 몇 개 | 초기하 | 유한 모집단, 표본 비율 큼 |
| 단위 시간 사건 횟수 | 포아송 | 평균 발생률 $\lambda$ |
| 처음 성공까지 시행 횟수 | 기하 | 성공할 때까지 반복(이 단원 밖) |

| 분포 | 핵심 상황 | 기댓값 | 분산 |
|---|---|---|---|
| 이항 $B(n, p)$ | 독립 시행 $n$회 / 복원 추출 | $np$ | $np(1-p)$ |
| 초기하 $(N, K, n)$ | 유한 모집단 비복원 추출 | $n\frac{K}{N}$ | $n\frac{K}{N}\left(1-\frac{K}{N}\right)\frac{N-n}{N-1}$ |
| 포아송 $\operatorname{Pois}(\lambda)$ | 단위 시간/공간의 희귀 사건 횟수 | $\lambda$ | $\lambda$ |

<p class="source">근거: stat-01, 차례 6.1~6.3절(이항분포, 초기하분포, 포아송분포)</p>

## 풀이 예제

### 예제 1: <mark>이항분포</mark>와 초기하분포 비교

<div class="callout callout--ex" data-label="풀이">

상자 안에 불량품 3개, 정상품 7개(총 $N = 10$개)가 들어 있다. 3개를 꺼낼 때 불량품이 정확히 1개일 확률을 두 가지 추출 방식으로 계산하자.

1. 복원 추출 (이항분포 $B(3, 0.3)$):
   $$
   P(X = 1) = \binom{3}{1}(0.3)^1(0.7)^2 = 3 \times 0.3 \times 0.49 = 0.441
   $$
2. 비복원 추출 (초기하분포 $N=10, K=3, n=3$):
   $$
   P(X = 1) = \frac{\binom{3}{1}\binom{7}{2}}{\binom{10}{3}} = \frac{3 \times 21}{120} = \frac{63}{120} = 0.525
   $$
   $n/N = 3/10 = 0.30$으로 모집단 대비 표본 비율이 크므로 두 확률이 $0.441$ 대 $0.525$로 크게 차이 난다.

</div>

### 예제 2: <mark>포아송분포</mark>와 시간 구간 확장

<div class="callout callout--ex" data-label="풀이">

어느 서버에 에러 로그가 1시간당 평균 2회($\lambda = 2$) 포아송분포를 따르며 발생한다.

1. 1시간 동안 에러가 1회 이하 발생할 확률:
   $$
   \begin{aligned}
   P(X \le 1) &= P(X=0) + P(X=1) \\
   &= \frac{e^{-2} 2^0}{0!} + \frac{e^{-2} 2^1}{1!} = 3 e^{-2} \approx 0.406
   \end{aligned}
   $$
2. 3시간 동안 에러가 정확히 4회 발생할 확률:
   - 구간이 3배이므로 새 모수는 $\lambda' = 2 \times 3 = 6$이다.
   - $P(Y = 4) = \dfrac{e^{-6} 6^4}{4!} = \dfrac{e^{-6} \cdot 1296}{24} = 54 e^{-6} \approx 54(0.002479) \approx 0.134$.

</div>

### 예제 3: 객관식 찍기의 이항확률

<div class="callout callout--ex" data-label="풀이">

보기가 $4$개인 문제 $10$개를 모두 찍을 때 $6$문제 이상 맞힐 확률을 구하자. $X \sim B(10, 0.25)$이다.

1. $P(X = 6) = \binom{10}{6}(0.25)^6(0.75)^4 = 210 \times 0.000244 \times 0.3164 \approx 0.01622$.
2. $P(X = 7) = 120 \times (0.25)^7(0.75)^3 \approx 0.00309$, $P(X = 8) = 45 \times (0.25)^8(0.75)^2 \approx 0.000386$.
3. $P(X = 9) \approx 0.0000286$, $P(X = 10) \approx 0.00000095$.
4. 합하면 $P(X \ge 6) \approx 0.0197$로 약 $2\%$이다. 기댓값 $np = 2.5$, 표준편차 $\sqrt{10 \cdot 0.25 \cdot 0.75} \approx 1.37$에서 $6$문제는 평균보다 약 $2.6$ 표준편차 위여서 드문 일이다.

</div>

### 예제 4: 포아송 근사의 사용

<div class="callout callout--ex" data-label="풀이">

어떤 부품의 불량률이 $0.3\%$이고 $1000$개를 검사한다. 불량이 $2$개 이하일 확률을 구하자.

1. $X \sim B(1000, 0.003)$이고 $n$이 크고 $p$가 작으므로 $\lambda = np = 3$인 포아송으로 근사한다.
2. $P(X = 0) = e^{-3} \approx 0.0498$, $P(X = 1) = 3e^{-3} \approx 0.1494$, $P(X = 2) = \tfrac{9}{2}e^{-3} \approx 0.2240$.
3. $P(X \le 2) \approx 0.0498 + 0.1494 + 0.2240 = 0.4232$.
4. 정확한 이항 계산과 소수점 아래 셋째 자리에서 거의 일치한다. 조합 계산이 번거로운 큰 $n$에서 포아송 근사가 편리하다.

</div>

<aside class="supplement">

보충 설명. 포아송분포의 독립성 덕분에, 서로 독립인 $X \sim \operatorname{Pois}(\lambda_1)$과 $Y \sim \operatorname{Pois}(\lambda_2)$의 합 $X + Y$는 다시 $\operatorname{Pois}(\lambda_1 + \lambda_2)$를 따른다. 시간이나 면적이 $t$배가 되면 모수도 정확히 $t\lambda$가 된다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>비복원</mark> 추출에 무조건 이항분포 적용**: $N=10$개 중 $3$개를 비복원으로 뽑을 때는 시행 간 독립이 깨지므로 반드시 초기하분포를 써야 한다.
- **포아송분포에서 시간 단위 변환 누락**: "분당 평균 0.5건"인데 "10분간 발생 횟수"를 물으면 $\lambda = 0.5 \times 10 = 5$로 환산한 뒤 공식에 넣어야 한다.
- **<mark>여사건</mark> 활용 누락**: "$X \ge 1$(적어도 1회)" 확률을 구할 때 $x=1,2,\dots$를 일일이 더하지 말고 반드시 $1 - P(X = 0)$을 사용한다.
- **이항분포 분산에서 $(1-p)$ 누락**: $E(X) = np$이고 $\operatorname{Var}(X) = np(1-p)$다. 표준편차는 $\sqrt{np(1-p)}$다.
- **표본 비율이 크면 이항으로 근사**: $n/N$이 $0.05$를 넘으면 비복원 효과가 크므로 초기하를 쓴다. 예제 1에서 $n/N = 0.3$일 때 두 확률이 크게 달랐다.
- **포아송의 독립성 가정 점검 생략**: 사건이 몰려서 발생하는 경우(전염병 군집)는 평균과 분산이 다르게 되어 포아송이 맞지 않는다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 문제 문장을 읽고 (1) 시행 횟수 $n$ 고정 + 독립(복원) $\to$ 이항, (2) 유한 모집단 비복원 $\to$ 초기하, (3) 단위 시간/공간의 평균 발생 횟수 $\lambda$ $\to$ 포아송으로 즉시 분포를 매핑하는 훈련을 한다.

</aside>

## 핵심 요약

- <mark>이항분포</mark> $B(n,p)$는 독립 시행 $n$회의 성공 횟수이며 $E(X)=np$, $\operatorname{Var}(X)=np(1-p)$다.
- <mark>초기하분포</mark>는 유한 모집단 비복원 추출의 분포이며 분산에 유한모집단 수정계수 $(N-n)/(N-1)$이 붙는다.
- <mark>포아송분포</mark> $\operatorname{Pois}(\lambda)$는 단위 구간의 사건 발생 횟수를 모형화하며 평균과 분산이 모두 $\lambda$로 같다.

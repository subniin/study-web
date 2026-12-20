---
title: 확률
subject: statistics
order: 5
summary: 표본공간과 확률 공리, 덧셈과 곱셈법칙, 조건부 확률과 사건의 독립성, 전확률 정리와 베이즈 정리, 그리고 확률변수의 기댓값과 분산 성질을 정리한다.
coverage: supplement
sources:
  - { id: stat-01, pages: "79-108" }
---

## 이 단원에서 배울 것

- 확률의 기본 공리와 덧셈법칙, 여사건 확률, 그리고 순열과 조합을 이용한 고전적 확률을 계산할 수 있다.
- 조건부 확률 $P(A \mid B)$와 사건의 독립($P(A \cap B) = P(A)P(B)$)을 배반 사건($A \cap B = \emptyset$)과 명확히 구분할 수 있다.
- 전확률 정리와 베이즈 정리를 적용해 사후 확률을 구하고, 확률변수의 기댓값 $E(X)$와 분산 $\operatorname{Var}(X)$의 선형성 규칙을 활용할 수 있다.

## 핵심 개념: 확률 법칙, 베이즈 정리, 확률변수

<aside class="supplement">

**범위 안내.** 강의에서 어디까지 다뤘는지는 확인되지 않았다. 교재 5장 차례(`stat-01`, 5.1~5.4절: 서론, 확률함수, 조건부확률, 확률변수)에 맞춰 썼다.

</aside>

### 확률 공리, <mark>조건부 확률</mark>, <mark>독립성</mark>

확률실험의 모든 가능한 결과 집합이 <dfn>표본공간 $S$</dfn>, 그 부분집합이 <dfn>사건(event)</dfn>이다. 확률함수 $P$는 $0 \le P(A) \le 1$, $P(S) = 1$, 서로 배반($A \cap B = \emptyset$)일 때 $P(A \cup B) = P(A) + P(B)$를 만족한다.

일반 두 사건의 덧셈법칙은 $P(A \cup B) = P(A) + P(B) - P(A \cap B)$다.

**왜 확률이 통계의 바탕인가.** 표본은 우연에 따라 뽑히므로 통계량의 값도 우연에 따라 변한다. 그 변동의 크기를 말하려면 "어떤 결과가 얼마나 자주 일어나는가"를 수로 나타내는 확률이 필요하다. 확률은 세 가지로 해석된다.

<dfn>고전적</dfn> 해석은 결과가 모두 같은 가능성이면 $P(A) = |A|/|S|$이고, <dfn>빈도</dfn> 해석은 반복 실험에서 상대도수의 극한이며, <dfn>주관적</dfn> 해석은 믿음의 정도이다. 통계학의 많은 부분은 빈도 해석 위에 있고 <mark>베이즈 정리</mark>는 주관적 해석과 이어진다.

경우의 수를 세는 도구를 먼저 정리한다.

| 상황 | 공식 | 예 |
|------|------|----|
| 순서 있는 나열 | $n!$ | 5명 줄 세우기 $5! = 120$ |
| 순열 (순서 있게 $r$개) | $P(n, r) = \dfrac{n!}{(n-r)!}$ | 10명 중 회장, 부회장 $10 \cdot 9 = 90$ |
| 조합 (순서 없이 $r$개) | $\binom{n}{r} = \dfrac{n!}{r!(n-r)!}$ | 10명 중 위원 3명 $\binom{10}{3} = 120$ |
| 곱의 법칙 | 각 단계의 경우의 수를 곱함 | 셔츠 4벌, 바지 3벌 $= 12$ |

여사건은 "적어도 하나" 문제에서 특히 강력하다. 생일 문제로 보자. 사람 $5$명의 생일이 모두 다를 확률은 $\dfrac{365 \cdot 364 \cdot 363 \cdot 362 \cdot 361}{365^5} \approx 0.973$이므로 적어도 두 명의 생일이 같을 확률은 $1 - 0.973 \approx 0.027$이다. 사람이 $23$명이면 이 확률이 $50\%$를 넘는다.

<figure class="viz" data-viz="net">
<p class="viz-title">그림. 확률 나무 (유병률 1%, 검사 민감도 95%, 위양성 5%)</p>
<div class="viz-stage viz-net">
<svg viewBox="0 0 400 200" role="img" aria-label="병이 있는지와 검사 결과로 나뉘는 네 가지 경우의 확률" focusable="false">
<line class="g-edge" x1="40" y1="100" x2="170" y2="50"/>
<line class="g-edge" x1="40" y1="100" x2="170" y2="150"/>
<line class="g-edge" x1="170" y1="50" x2="340" y2="25"/>
<line class="g-edge" x1="170" y1="50" x2="340" y2="75"/>
<line class="g-edge" x1="170" y1="150" x2="340" y2="125"/>
<line class="g-edge" x1="170" y1="150" x2="340" y2="175"/>
<rect class="g-node" x="6" y="84" width="68" height="32" rx="4"/>
<text class="g-nt" x="40" y="100">시작</text>
<rect class="g-node" x="135" y="34" width="70" height="32" rx="4"/>
<text class="g-nt" x="170" y="50">병 0.01</text>
<rect class="g-node" x="130.5" y="134" width="79" height="32" rx="4"/>
<text class="g-nt" x="170" y="150">정상 0.99</text>
<rect class="g-node" x="278" y="9" width="124" height="32" rx="4"/>
<text class="g-nt" x="340" y="25">병, 양성 0.0095</text>
<rect class="g-node" x="278" y="59" width="124" height="32" rx="4"/>
<text class="g-nt" x="340" y="75">병, 음성 0.0005</text>
<rect class="g-node" x="273.5" y="109" width="133" height="32" rx="4"/>
<text class="g-nt" x="340" y="125">정상, 양성 0.0495</text>
<rect class="g-node" x="273.5" y="159" width="133" height="32" rx="4"/>
<text class="g-nt" x="340" y="175">정상, 음성 0.9405</text>
</svg>
</div>
<figcaption>가지를 따라 곱한다. 양성 중 병인 비율(베이즈)은 P(병 | 양성) = 0.0095 / (0.0095 + 0.0495) ≈ 0.161이다. 양성이어도 병일 확률은 16% 안팎으로 낮다. 기댓값은 E(X) = Σ x·P(x), 분산은 E(X²) − E(X)²다.</figcaption>
</figure>

- <dfn>조건부 확률</dfn>: $P(B) > 0$일 때 $B$가 일어난 조건 하에서 $A$가 일어날 확률은

조건부 확률은 표본공간을 $B$로 줄여서 다시 센다는 뜻이다. 독립 여부는 정의대로 곱을 비교해 확인한다. 공정한 주사위 두 개를 던질 때 $A$: 합이 $7$, $B$: 첫째가 $3$이면 $P(A) = 6/36 = 1/6$, $P(B) = 1/6$, $P(A \cap B) = P(\{(3, 4)\}) = 1/36 = P(A)P(B)$이므로 독립이다.

반면 $A'$: 합이 $8$이면 $P(A') = 5/36$이고 $P(A' \cap B) = 1/36$인데 $P(A')P(B) = 5/216 \ne 1/36$이므로 독립이 아니다. 독립이면 "적어도 한 번 성공"을 쉽게 구할 수 있다.

성공 확률 $0.6$인 독립 시행 $3$번에서 적어도 한 번 성공할 확률은 $1 - 0.4^3 = 1 - 0.064 = 0.936$이다. 비복원 추출은 독립이 아니라 곱셈법칙을 쓴다.

빨간 공 $5$개, 파란 공 $3$개에서 두 개를 연속해 뽑을 때 모두 빨간 공일 확률은 $\dfrac{5}{8} \cdot \dfrac{4}{7} = \dfrac{5}{14}$이다.
  $$
  P(A \mid B) = \frac{P(A \cap B)}{P(B)} \implies P(A \cap B) = P(B)P(A \mid B)
  $$

- <dfn>독립 사건(Independent Events)</dfn>: $P(A \mid B) = P(A)$, 즉 <dfn>$P(A \cap B) = P(A)P(B)$</dfn>일 때 독립이다.
- <dfn>전확률 정리와 베이즈 정리</dfn>: $B_1, \dots, B_k$가 표본공간 $S$의 분할일 때:

<div class="callout callout--key" data-label="공식">

베이즈 정리의 가장 흔한 응용은 검사 결과 해석이다. 어떤 병의 유병률이 $1\%$, 검사의 민감도(환자를 양성으로 판정)가 $95\%$, 위양성률(건강한 사람을 양성으로 판정)이 $5\%$일 때 양성이면 실제 환자일 확률은 다음과 같다.

$$
\begin{aligned}
P(D \mid +) &= \frac{(0.01)(0.95)}{(0.01)(0.95) + (0.99)(0.05)} \\
&= \frac{0.0095}{0.0095 + 0.0495} = \frac{0.0095}{0.059} \approx 0.161
\end{aligned}
$$

</div>

양성이어도 환자일 확률이 약 $16\%$에 불과하다. 이유는 건강한 사람이 압도적으로 많아서 위양성의 절대 수가 진짜 양성보다 많기 때문이다. 자연 빈도로 $10{,}000$명에서 세면 환자 $100$명 중 $95$명이 양성이고, 건강한 $9{,}900$명 중 $495$명이 양성이다.

양성 $590$명 중 환자는 $95$명으로 $95/590 \approx 16.1\%$이다. 사전확률(유병률)을 무시하면 이런 오류가 생긴다.
  $$
  P(A) = \sum_{j=1}^{k} P(B_j)P(A \mid B_j), \qquad

  P(B_i \mid A) = \frac{P(B_i)P(A \mid B_i)}{\sum_{j=1}^{k} P(B_j)P(A \mid B_j)}
  $$

### 확률변수, 기댓값, 분산

<div class="callout callout--key" data-label="공식">

<dfn>확률변수 $X$</dfn>는 표본공간의 각 결과를 실수로 대응시키는 함수다. 이산 확률변수 $X$의 확률질량함수(PMF)가 $p(x) = P(X = x)$일 때 기댓값과 분산은 다음과 같다.

$$
\begin{aligned}
E(X) &= \mu = \sum_x x\, p(x) \\
\operatorname{Var}(X) &= \sigma^2 = E[(X - \mu)^2] = E(X^2) - [E(X)]^2
\end{aligned}
$$

</div>

선형변환과 두 확률변수의 합에 대한 핵심 규칙:

기댓값은 "장기적 평균"이다. 도박 게임으로 의미를 확인하자. 주사위를 던져 $6$이 나오면 $5$점을 받고 나머지는 $1$점을 잃는다면 $E(X) = 5 \cdot \tfrac{1}{6} + (-1) \cdot \tfrac{5}{6} = 0$이다. 기댓값이 $0$이므로 공정한 게임이다.

분산과 표준편차는 한 번의 결과가 평균에서 얼마나 벗어나는지를 말한다. 이 게임의 분산은 $E(X^2) - 0 = 25 \cdot \tfrac{1}{6} + 1 \cdot \tfrac{5}{6} = 5$로 표준편차 약 $2.24$이다. 기댓값이 같아도 위험(분산)이 다른 두 선택을 비교하는 것이 의사결정의 기본이다.

- $E(aX + b) = a E(X) + b$, $\operatorname{Var}(aX + b) = a^2 \operatorname{Var}(X)$.
- 항상 $E(X + Y) = E(X) + E(Y)$가 성립한다(독립 불필요).
- <dfn>$X, Y$가 독립</dfn>이면 $\operatorname{Var}(X \pm Y) = \operatorname{Var}(X) + \operatorname{Var}(Y)$다(빼기에서도 분산은 <dfn>더해진다</dfn>!).

<p class="source">근거: stat-01, 차례 5.1~5.4절(확률함수, 조건부확률, 베이즈 정리, 확률변수)</p>

## 풀이 예제

### 예제 1: 공장 불량품과 <mark>베이즈 정리</mark>

<div class="callout callout--ex" data-label="풀이">

한 공장에서 A 기계가 전체 생산량의 $60\%$, B 기계가 $40\%$를 생산한다. 불량률은 A 기계가 $2\%$, B 기계가 $5\%$다.

1. 임의로 고른 제품 1개가 불량($D$)일 확률(전확률 정리):
   $$
   P(D) = P(A)P(D \mid A) + P(B)P(D \mid B) = (0.6)(0.02) + (0.4)(0.05) = 0.012 + 0.020 = 0.032
   $$
2. 고른 제품이 불량으로 판명되었을 때 B 기계에서 생산되었을 사후 확률(베이즈 정리):
   $$
   P(B \mid D) = \frac{P(B)P(D \mid B)}{P(D)} = \frac{0.020}{0.032} = 0.625 \ (62.5\%)
   $$
   B 기계의 생산 비중(40%)은 A보다 작지만 불량률이 높아, 불량품이 발견되면 B 기계 출신일 가능성이 더 크다.

</div>

### 예제 2: 이산 확률변수의 <mark>기댓값</mark>, 분산, 선형변환

<div class="callout callout--ex" data-label="풀이">

확률변수 $X$가 값 `0, 1, 2`를 각각 확률 `0.2, 0.5, 0.3`으로 가진다. $Y = 3X - 4$의 기댓값과 분산을 구하자.

1. $E(X) = 0(0.2) + 1(0.5) + 2(0.3) = 1.1$.
2. $E(X^2) = 0^2(0.2) + 1^2(0.5) + 2^2(0.3) = 0 + 0.5 + 1.2 = 1.7$.
3. $\operatorname{Var}(X) = E(X^2) - [E(X)]^2 = 1.7 - (1.1)^2 = 1.7 - 1.21 = 0.49$ (표준편차 $\sigma_X = 0.7$).
4. $E(Y) = 3 E(X) - 4 = 3(1.1) - 4 = -0.7$.
5. $\operatorname{Var}(Y) = 3^2 \operatorname{Var}(X) = 9 \times 0.49 = 4.41$ ($\sigma_Y = 2.1$).

</div>

### 예제 3: 베이즈 정리와 나무 그림

<div class="callout callout--ex" data-label="풀이">

상자 1에는 흰 공 $3$개, 검은 공 $2$개, 상자 2에는 흰 공 $1$개, 검은 공 $4$개가 있다. 상자를 같은 확률로 고르고 공 하나를 꺼냈더니 흰 공이었다. 상자 1에서 꺼냈을 확률을 구하자.

1. 전확률: $P(\text{흰}) = \tfrac{1}{2} \cdot \tfrac{3}{5} + \tfrac{1}{2} \cdot \tfrac{1}{5} = \tfrac{3}{10} + \tfrac{1}{10} = \tfrac{4}{10} = 0.4$.
2. 베이즈: $P(\text{상자 1} \mid \text{흰}) = \dfrac{\tfrac{1}{2} \cdot \tfrac{3}{5}}{0.4} = \dfrac{0.3}{0.4} = 0.75$.
3. 사전확률이 $0.5$였는데 흰 공이 나온 정보로 $0.75$로 올랐다. 흰 공이 상자 1에서 훨씬 잘 나오기 때문이다.

</div>

### 예제 4: 독립 합의 분산과 합의 기댓값

<div class="callout callout--ex" data-label="풀이">

주사위 한 개의 눈 $X$는 $E(X) = 3.5$이고 $E(X^2) = (1 + 4 + 9 + 16 + 25 + 36)/6 = 91/6$이므로 $\operatorname{Var}(X) = 91/6 - 12.25 = 35/12 \approx 2.917$이다. 서로 독립인 주사위 두 개의 합 $S = X_1 + X_2$는 다음과 같다.

1. $E(S) = 3.5 + 3.5 = 7$.
2. 독립이므로 $\operatorname{Var}(S) = 2 \cdot \tfrac{35}{12} = \tfrac{35}{6} \approx 5.833$, 표준편차 약 $2.415$.
3. 차이 $D = X_1 - X_2$는 $E(D) = 0$이지만 $\operatorname{Var}(D) = \tfrac{35}{12} + \tfrac{35}{12} = \tfrac{35}{6}$으로 합과 같다. 빼도 분산은 더해진다.

</div>

<aside class="supplement">

보충 설명.

독립인 두 확률변수 $X, Y$의 차이 $X - Y$의 분산이 $\operatorname{Var}(X) - \operatorname{Var}(Y)$가 아니라 $\operatorname{Var}(X) + \operatorname{Var}(Y)$가 되는 이유는 $\operatorname{Var}(X + (-1)Y) = \operatorname{Var}(X) + (-1)^2\operatorname{Var}(Y)$이기 때문이다.

직관적으로도 두 독립적인 불확실성을 빼면 오차가 상쇄되는 것이 아니라 오히려 합쳐진다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>배반</mark>(Mutually Exclusive)과 독립(Independent) 혼동**: 확률이 모두 양수인 두 사건 $A, B$가 배반이면 $P(A \cap B) = 0 \neq P(A)P(B)$이므로 **절대 독립이 아니다**(하나가 일어나면 다른 하나가 절대 못 일어나므로 강한 종속 관계!).
- **$P(A \mid B)$와 $P(B \mid A)$ 혼동**: "불량일 때 B 기계일 확률"과 "B 기계일 때 불량일 확률"은 분모가 완전히 다르다.
- **$\operatorname{Var}(X - Y)$에서 빼기 실수**: 독립일 때 $\operatorname{Var}(X - Y) = \operatorname{Var}(X) + \operatorname{Var}(Y)$다. 분산은 절대 음수가 될 수 없다.
- **$E(X^2)$과 $[E(X)]^2$ 혼동**: $E(X^2) - [E(X)]^2 = \operatorname{Var}(X) \ge 0$이므로 확률변수가 상수가 아닌 한 $E(X^2) > [E(X)]^2$이다.
- **양성 판정 확률을 질병 확률로 착각**: $P(+ \mid D)$(<mark>민감도</mark>)와 $P(D \mid +)$(양성예측도)는 다르다. 후자는 유병률에 크게 의존한다.
- **복원과 비복원 구분 없이 곱셈**: 비복원 추출에서는 두 번째 확률의 분모와 분자가 바뀐다. 독립이라고 가정하고 같은 확률을 곱하지 않는다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 배반/독립 판별 문제, (2) 2~3개 원인으로 분할된 베이즈 정리 나무 그림(tree diagram) 풀이, (3) 확률분포표에서 $E(X)$, $\operatorname{Var}(X)$, $\operatorname{Var}(aX - bY)$ 계산을 연습한다.

</aside>

## 핵심 요약

- 독립은 $P(A \cap B) = P(A)P(B)$, <mark>배반</mark>은 $A \cap B = \emptyset$이며, 양의 확률을 가진 두 사건은 동시에 배반이면서 독립일 수 없다.
- <mark>베이즈 정리</mark>는 전확률 정리를 분모로 삼아 새 관측($A$) 후 원인($B_i$)의 사후 확률을 갱신한다.
- $\operatorname{Var}(X) = E(X^2) - [E(X)]^2$이며, 독립인 $X, Y$에 대해 $\operatorname{Var}(aX \pm bY) = a^2\operatorname{Var}(X) + b^2\operatorname{Var}(Y)$다.

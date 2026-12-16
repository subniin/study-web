---
title: 5 확률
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

**범위 안내.** 본 단원은 강의 범위 미확인 상태에서 교재 5장 차례(`stat-01`, 5.1~5.4절: 서론, 확률함수, 조건부확률, 확률변수)를 기준으로 작성했다.

</aside>

### 확률 공리, 조건부 확률, 독립성

확률실험의 모든 가능한 결과 집합이 **표본공간 $S$**, 그 부분집합이 **사건(event)**이다. 확률함수 $P$는 $0 \le P(A) \le 1$, $P(S) = 1$, 서로 배반($A \cap B = \emptyset$)일 때 $P(A \cup B) = P(A) + P(B)$를 만족한다. 일반 두 사건의 덧셈법칙은 $P(A \cup B) = P(A) + P(B) - P(A \cap B)$다.

![조건부 확률, 전확률 법칙, 베이즈 정리(사전확률 -> 사후확률 갱신) 및 기댓값·분산 선형변환](../../../assets/chapters/statistics/05-probability.svg)

- **조건부 확률**: $P(B) > 0$일 때 $B$가 일어난 조건 하에서 $A$가 일어날 확률은
  $$
  P(A \mid B) = \frac{P(A \cap B)}{P(B)} \implies P(A \cap B) = P(B)P(A \mid B)
  $$
- **독립 사건(Independent Events)**: $P(A \mid B) = P(A)$, 즉 **$P(A \cap B) = P(A)P(B)$**일 때 독립이다.
- **전확률 정리와 베이즈 정리**: $B_1, \dots, B_k$가 표본공간 $S$의 분할일 때:
  $$
  P(A) = \sum_{j=1}^{k} P(B_j)P(A \mid B_j), \qquad
  P(B_i \mid A) = \frac{P(B_i)P(A \mid B_i)}{\sum_{j=1}^{k} P(B_j)P(A \mid B_j)}
  $$

### 확률변수, 기댓값, 분산

**확률변수 $X$**는 표본공간의 각 결과를 실수로 대응시키는 함수다. 이산 확률변수 $X$의 확률질량함수(PMF)가 $p(x) = P(X = x)$일 때 기댓값과 분산은 다음과 같다.

$$
\begin{aligned}
E(X) &= \mu = \sum_x x\, p(x) \\
\operatorname{Var}(X) &= \sigma^2 = E[(X - \mu)^2] = E(X^2) - [E(X)]^2
\end{aligned}
$$

선형변환과 두 확률변수의 합에 대한 핵심 규칙:
- $E(aX + b) = a E(X) + b$, $\operatorname{Var}(aX + b) = a^2 \operatorname{Var}(X)$.
- 항상 $E(X + Y) = E(X) + E(Y)$가 성립한다(독립 불필요).
- **$X, Y$가 독립**이면 $\operatorname{Var}(X \pm Y) = \operatorname{Var}(X) + \operatorname{Var}(Y)$다(빼기에서도 분산은 **더해진다**!).

<p class="source">근거: stat-01, 차례 5.1~5.4절(확률함수, 조건부확률, 베이즈 정리, 확률변수)</p>

## 풀이 예제

### 예제 1: 공장 불량품과 베이즈 정리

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

### 예제 2: 이산 확률변수의 기댓값, 분산, 선형변환

확률변수 $X$가 값 `0, 1, 2`를 각각 확률 `0.2, 0.5, 0.3`으로 가진다. $Y = 3X - 4$의 기댓값과 분산을 구하자.

1. $E(X) = 0(0.2) + 1(0.5) + 2(0.3) = 1.1$.
2. $E(X^2) = 0^2(0.2) + 1^2(0.5) + 2^2(0.3) = 0 + 0.5 + 1.2 = 1.7$.
3. $\operatorname{Var}(X) = E(X^2) - [E(X)]^2 = 1.7 - (1.1)^2 = 1.7 - 1.21 = 0.49$ (표준편차 $\sigma_X = 0.7$).
4. $E(Y) = 3 E(X) - 4 = 3(1.1) - 4 = -0.7$.
5. $\operatorname{Var}(Y) = 3^2 \operatorname{Var}(X) = 9 \times 0.49 = 4.41$ ($\sigma_Y = 2.1$).

<aside class="supplement">

**보충 설명.** 독립인 두 확률변수 $X, Y$의 차이 $X - Y$의 분산이 $\operatorname{Var}(X) - \operatorname{Var}(Y)$가 아니라 $\operatorname{Var}(X) + \operatorname{Var}(Y)$가 되는 이유는 $\operatorname{Var}(X + (-1)Y) = \operatorname{Var}(X) + (-1)^2\operatorname{Var}(Y)$이기 때문이다. 직관적으로도 두 독립적인 불확실성을 빼면 오차가 상쇄되는 것이 아니라 오히려 합쳐진다.

</aside>

## 자주 틀리는 부분

- **배반(Mutually Exclusive)과 독립(Independent) 혼동**: 확률이 모두 양수인 두 사건 $A, B$가 배반이면 $P(A \cap B) = 0 \neq P(A)P(B)$이므로 **절대 독립이 아니다**(하나가 일어나면 다른 하나가 절대 못 일어나므로 강한 종속 관계!).
- **$P(A \mid B)$와 $P(B \mid A)$ 혼동**: "불량일 때 B 기계일 확률"과 "B 기계일 때 불량일 확률"은 분모가 완전히 다르다.
- **$\operatorname{Var}(X - Y)$에서 빼기 실수**: 독립일 때 $\operatorname{Var}(X - Y) = \operatorname{Var}(X) + \operatorname{Var}(Y)$다. 분산은 절대 음수가 될 수 없다.
- **$E(X^2)$과 $[E(X)]^2$ 혼동**: $E(X^2) - [E(X)]^2 = \operatorname{Var}(X) \ge 0$이므로 확률변수가 상수가 아닌 한 $E(X^2) > [E(X)]^2$이다.

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 배반/독립 판별 문제, (2) 2~3개 원인으로 분할된 베이즈 정리 나무 그림(tree diagram) 풀이, (3) 확률분포표에서 $E(X)$, $\operatorname{Var}(X)$, $\operatorname{Var}(aX - bY)$ 계산을 연습한다.

</aside>

## 핵심 요약

- 독립은 $P(A \cap B) = P(A)P(B)$, 배반은 $A \cap B = \emptyset$이며, 양의 확률을 가진 두 사건은 동시에 배반이면서 독립일 수 없다.
- 베이즈 정리는 전확률 정리를 분모로 삼아 새 관측($A$) 후 원인($B_i$)의 사후 확률을 갱신한다.
- $\operatorname{Var}(X) = E(X^2) - [E(X)]^2$이며, 독립인 $X, Y$에 대해 $\operatorname{Var}(aX \pm bY) = a^2\operatorname{Var}(X) + b^2\operatorname{Var}(Y)$다.


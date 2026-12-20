---
title: Perceptron과 Shallow NN
subject: deep-learning
order: 4
summary: 퍼셉트론의 학습 규칙과 한계, 은닉층 하나짜리 신경망이 구간별 선형 함수를 만드는 방식을 이해한다.
coverage: mixed
sources:
  - { id: dl-04, pages: "1-32" }
  - { id: dl-25 }
  - { id: dl-20, pages: "1-6" }
---

## 이 단원에서 배울 것

- 퍼셉트론의 예측식과 오분류일 <mark>때만 가중치</mark>를 바꾸는 학습 규칙을 손으로 추적할 수 있다.
- <mark>단일</mark> 퍼셉트론이 XOR를 풀지 못하는 이유와 은닉층이 이를 해결하는 방식을 설명할 수 있다.
- <mark>은닉 유닛</mark> $D$개짜리 얕은 신경망의 식, 파라미터 수, 선형 구간 수를 계산할 수 있다.

## 핵심 개념: 직선 하나에서 접힌 직선들로

### 퍼셉트론

가중치 벡터 $\boldsymbol{\omega}$의 기하학적 의미를 알면 학습 규칙이 자연스럽다. <mark>결정 경계</mark>는 $\boldsymbol{\omega}^\top\mathbf{x} = 0$을 만족하는 점들의 집합(2차원이면 직선)이고, $\boldsymbol{\omega}$는 이 경계에 수직이며 "+1 쪽"을 가리킨다.

$y = +1$인 점이 오분류되어 경계 반대편에 있으면 $\boldsymbol{\omega}$에 $\mathbf{x}$를 더해 $\boldsymbol{\omega}$가 그 점 쪽으로 돌아가고, 다음번에는 점수가 커진다. $y = -1$인 점이면 $\mathbf{x}$를 빼서 그 점에서 멀어지게 한다. 맞게 분류된 점은 건드리지 않아 이미 맞힌 것을 망가뜨리지 않는다.

<div class="callout callout--def" data-label="정의">

<mark>**퍼셉트론**</mark>은 입력의 가중합이 임계값 이상이면 $+1$, 아니면 $-1$을 내는 인공 뉴런이다. 편향을 $x_0 = 1$, $\omega_0 = -\delta$로 흡수하면 다음과 같다.

</div>

<div class="callout callout--key" data-label="공식">

$$
\hat{y} = \operatorname{sign}(\boldsymbol{\omega}^\top \mathbf{x})
$$

</div>

가중치와 임계값을 고르면 AND, OR, NOT 같은 논리 게이트를 흉내 낼 수 있다. 생물 뉴런에서 수상돌기가 신호를 받고 세포체가 합치고 축삭이 내보낸다는 비유에서 출발했고, 헵의 학습(함께 발화하는 뉴런은 연결이 강해진다)과 로젠블랫의 학습 가능한 가중치로 이어졌다.

<div class="callout callout--key" data-label="공식">

학습 규칙은 간단하다. 표본 $(\mathbf{x}_i, y_i)$를 보고 $y_i\,\boldsymbol{\omega}^\top\mathbf{x}_i \le 0$, 즉 오분류일 때만

$$
\boldsymbol{\omega} \leftarrow \boldsymbol{\omega} + \eta\, y_i\,\mathbf{x}_i
$$

</div>

로 갱신한다. 결정 경계를 틀린 표본 쪽으로 돌려 놓는 효과가 있고, 데이터가 선형 분리 가능하면 유한 번의 갱신 안에 해를 찾는다는 수렴 보장이 있다. 점수가 정확히 0이면 $\operatorname{sign}$을 $+1$로 보는 약속이 흔하므로, 초기 가중치가 0이면 $y = -1$인 표본은 처음에 반드시 오분류된다.

논리 게이트를 퍼셉트론으로 만든 예를 보자. <mark>입력</mark>은 $x_1, x_2 \in \{0,1\}$이고 출력은 가중합이 0 이상이면 1이다.

| 게이트 | $\boldsymbol{\omega} = (\omega_0, \omega_1, \omega_2)$ | 검산 |
|---|---|---|
| AND | $(-1.5, 1, 1)$ | $(1,1)$만 $-1.5 + 2 = 0.5 \ge 0$ |
| OR | $(-0.5, 1, 1)$ | $(0,0)$만 $-0.5 < 0$ |
| NAND | $(1.5, -1, -1)$ | $(1,1)$만 $1.5 - 2 = -0.5 < 0$ |

AND, OR, NAND는 모두 직선 하나로 가를 수 있다. XOR는 NAND, OR, AND를 합성해야 하므로 층이 둘 필요하다.

<p class="source">근거: dl-04, 퍼셉트론과 학습 규칙 구간. dl-25, 퍼셉트론 구현 실습</p>

### XOR와 한계

직선 하나로 나눌 수 있는 문제만 풀 수 있다는 것이 한계다. XOR는 $(0,1), (1,0)$이 한 쪽, $(0,0), (1,1)$이 다른 쪽이라 직선 하나로 나눌 수 없다. 직선이 두 개 필요하므로 퍼셉트론을 층으로 쌓은 다층 퍼셉트론(MLP)이 필요하다.

<figure class="viz" data-viz="net">
<p class="viz-title">그림. 얕은 신경망의 층 구조</p>
<div class="viz-stage">
<div class="viz-net"><svg viewBox="0 0 400 190" role="img" aria-label="입력 2개, 은닉 3개, 출력 1개로 이어진 얕은 신경망" focusable="false">
<line class="g-edge" x1="40" y1="67" x2="200" y2="50"/>
<line class="g-edge" x1="40" y1="67" x2="200" y2="84"/>
<line class="g-edge" x1="40" y1="67" x2="200" y2="118"/>
<line class="g-edge" x1="40" y1="101" x2="200" y2="50"/>
<line class="g-edge" x1="40" y1="101" x2="200" y2="84"/>
<line class="g-edge" x1="40" y1="101" x2="200" y2="118"/>
<line class="g-edge" x1="200" y1="50" x2="360" y2="84"/>
<line class="g-edge" x1="200" y1="84" x2="360" y2="84"/>
<line class="g-edge" x1="200" y1="118" x2="360" y2="84"/>
<circle class="g-node g-node-hi" cx="40" cy="67" r="17"/>
<circle class="g-node g-node-hi" cx="40" cy="101" r="17"/>
<circle class="g-node" cx="200" cy="50" r="17"/>
<circle class="g-node" cx="200" cy="84" r="17"/>
<circle class="g-node" cx="200" cy="118" r="17"/>
<circle class="g-node" cx="360" cy="84" r="17"/>
<text class="g-tick" x="40" y="176" text-anchor="middle">입력</text><text class="g-tick" x="200" y="176" text-anchor="middle">은닉</text><text class="g-tick" x="360" y="176" text-anchor="middle">출력</text></svg></div>
</div>
<figcaption>은닉층이 입력을 비선형으로 바꿔 주면 직선 하나로 못 가르던 문제도 나눌 수 있다.</figcaption>
</figure>

<figure class="viz" data-viz="table">
<p class="viz-title">그림. XOR 진리표</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>x1</th><th>x2</th><th>y</th></tr></thead><tbody><tr><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td>1</td></tr><tr><td>1</td><td>0</td><td>1</td></tr><tr><td>1</td><td>1</td><td>0</td></tr></tbody></table></div>
</div>
<figcaption>(0,1), (1,0)을 1로, (0,0), (1,1)을 0으로 가르려면 직선 하나로는 안 된다. 단층 퍼셉트론은 선형 결정 경계 하나만 표현하므로 XOR를 풀지 못한다.</figcaption>
</figure>

### 얕은 신경망

얕은 신경망을 "접힌 직선"으로 이해하자. ReLU 유닛 하나 $\max(0, \theta_{d0} + \theta_{d1}x)$는 한쪽은 평평하고 다른 쪽은 직선인 꺾인 함수다. $\phi_d$를 곱하면 꺾인 선의 기울기와 방향이 바뀐다. 이런 꺾인 선 $D$개를 더하면 꺾이는 점이 $D$개인 구간별 직선이 된다.

유닛 수가 늘수록 더 잘게 꺾여 곡선에 가까운 모양을 흉내 낼 수 있다. 이것이 보편 근사 정리의 직관이다.

은닉층 하나, 활성화 함수 $a(\cdot)$(예: ReLU $=\max(0,z)$)를 쓰는 네트워크는 네 단계로 계산한다.

1. 입력의 선형 함수 $\theta_{d0} + \theta_{d1}x$를 은닉 유닛마다 만든다.
2. 활성화 함수에 통과시켜 $h_d = a(\theta_{d0} + \theta_{d1}x)$를 얻는다.
3. 각 $h_d$에 가중치 $\phi_d$를 곱한다.
4. 모두 더하고 $\phi_0$를 더해 출력을 만든다.

<div class="callout callout--key" data-label="공식">

$$
y = \phi_0 + \sum_{d=1}^{D} \phi_d\, a(\theta_{d0} + \theta_{d1}x)
$$

</div>

ReLU를 쓰면 출력은 꺾이는 점(joint)이 최대 $D$개인 구간별 선형 함수가 되고, 선형 구간은 최대 $D+1$개다. 어떤 유닛이 켜졌는지의 조합을 활성화 패턴이라 한다. 입력이 $D_i$개, 은닉이 $D$개, 출력이 $D_o$개인 완전 연결 층의 파라미터 수는 $(D_i + 1)D + (D+1)D_o$이다.

은닉 유닛을 충분히 늘리면 닫힌 구간 위의 어떤 연속 함수도 원하는 정확도로 근사할 수 있다는 것이 보편 근사 정리다. 그러나 이는 그런 네트워크가 존재한다는 보장일 뿐, 학습이 그 파라미터를 찾아 준다거나 필요한 폭을 알려 주지는 않는다.

<p class="source">근거: dl-04, 얕은 신경망과 활성화 패턴 구간</p>

<aside class="supplement">

**보충 설명.** 시그모이드, tanh, ReLU, GeLU 중 ReLU 계열이 많이 쓰이는 이유는 계산이 싸고 양의 구간에서 기울기가 1로 유지되기 때문이다. 활성화 함수를 쓰는 근본 이유는 정규화나 편향 제거가 아니라 비선형성의 도입이다.

</aside>

## 풀이 예제

### 예제 1: <mark>퍼셉트론</mark> 학습 추적

<div class="callout callout--ex" data-label="풀이">

증강 입력 $\mathbf{x} = (1, x_1, x_2)$를 쓰고 $\eta = 1$, 초기 $\boldsymbol{\omega} = (0,0,0)$, 점수 $\ge 0$이면 $+1$로 예측한다. 데이터는 A: $(1,2,1),\ y=+1$, B: $(1,-1,2),\ y=-1$, C: $(1,0,-1),\ y=+1$이다.

1. 에폭 1, A: 점수 $0 \to +1$, 정답이므로 변화 없음.
2. B: 점수 $0 \to +1$이지만 $y=-1$이므로 오분류. $\boldsymbol{\omega} \leftarrow (0,0,0) + (-1)(1,-1,2) = (-1, 1, -2)$.
3. C: 점수 $-1 + 0 + 2 = 1 \to +1$, 정답. 에폭 1의 오분류는 1회.
4. 에폭 2, A: 점수 $-1 + 2 - 2 = -1 \to -1$, $y=+1$이므로 오분류. $\boldsymbol{\omega} \leftarrow (-1,1,-2) + (1,2,1) = (0, 3, -1)$.
5. B: $0 - 3 - 2 = -5 \to -1$, 정답. C: $0 + 0 + 1 = 1 \to +1$, 정답. 에폭 2의 오분류는 1회.
6. 에폭 3에서 A는 $0 + 6 - 1 = 5$로 정답이고 B, C도 정답이므로 오분류가 0회가 되어 수렴한다. 최종 $\boldsymbol{\omega} = (0, 3, -1)$.

</div>

### 예제 2: 얕은 <mark>신경망</mark> 계산과 XOR

<div class="callout callout--ex" data-label="풀이">

은닉 유닛 3개, ReLU, $h_1 = a(x-1)$, $h_2 = a(2-x)$, $h_3 = a(2x+1)$, $\phi = (0.5, 1, -2, 1)$이다.

1. $x=0$: $h = (0, 2, 1)$, $y = 0.5 + 0 - 4 + 1 = -2.5$.
2. $x=1.5$: $h = (0.5, 0.5, 4)$, $y = 0.5 + 0.5 - 1 + 4 = 4$.
3. $x=3$: $h = (2, 0, 7)$, $y = 0.5 + 2 + 0 + 7 = 9.5$.
4. 각 유닛의 꺾이는 점은 $x=1$, $x=2$, $x=-0.5$로 세 개이므로 선형 구간은 4개다.
5. 파라미터 수는 $(1+1)\cdot 3 + (3+1)\cdot 1 = 10$이다. 입력 3, 은닉 3, 출력 2이면 $(3+1)\cdot 3 + (3+1)\cdot 2 = 20$이다.
6. XOR: $h_1 = [x_1 + x_2 \ge 0.5]$(OR), $h_2 = [x_1 + x_2 \ge 1.5]$(AND), $y = h_1 - h_2$로 두면 $(0,0)\to 0$, $(1,0)\to 1$, $(0,1)\to 1$, $(1,1)\to 0$으로 XOR가 된다.

</div>

### 예제 3: <mark>활성화 패턴</mark>과 <mark>구간별</mark> 식

<div class="callout callout--ex" data-label="풀이">

예제 2의 네트워크($h_1 = a(x-1)$, $h_2 = a(2-x)$, $h_3 = a(2x+1)$, $\phi = (0.5, 1, -2, 1)$)를 구간별로 정리한다.

| 구간 | 켜진 유닛 | 식 | 기울기 |
|---|---|---|---|
| $x < -0.5$ | $h_2$ | $y = 0.5 - 2(2-x) = 2x - 3.5$ | 2 |
| $-0.5 < x < 1$ | $h_2, h_3$ | $y = 2x - 3.5 + (2x+1) = 4x - 2.5$ | 4 |
| $1 < x < 2$ | $h_1, h_2, h_3$ | $y = 4x - 2.5 + (x-1) = 5x - 3.5$ | 5 |
| $x > 2$ | $h_1, h_3$ | $y = 0.5 + (x-1) + (2x+1) = 3x + 0.5$ | 3 |

1. 구간 경계에서 값이 이어지는지 확인한다. $x = 2$에서 셋째 구간은 $5\cdot2 - 3.5 = 6.5$, 넷째 구간은 $3\cdot2 + 0.5 = 6.5$로 같다.
2. 예제 2의 값과 대조한다. $x = 0$은 둘째 구간에서 $-2.5$, $x = 1.5$는 셋째 구간에서 $4$, $x = 3$은 넷째 구간에서 $9.5$로 일치한다.
3. 함수가 연속이고 구간마다 기울기가 달라지는 것이 ReLU 네트워크의 특징이다.

</div>

### 예제 4: 파라미터 수 세기

<div class="callout callout--ex" data-label="풀이">

입력 4개, 은닉 층 하나에 유닛 6개, 출력 3개인 완전 연결 신경망이다.

1. 입력에서 은닉으로: 가중치 $4\times6 = 24$, 편향 6, 합 30.
2. 은닉에서 출력으로: 가중치 $6\times3 = 18$, 편향 3, 합 21.
3. 총 $30 + 21 = 51$개. 식 $(D_i+1)D + (D+1)D_o = 5\cdot6 + 7\cdot3 = 30 + 21 = 51$과 같다.
4. 은닉 유닛을 두 배(12개)로 늘리면 $5\cdot12 + 13\cdot3 = 60 + 39 = 99$개로, 파라미터가 거의 두 배가 된다.

</div>

<p class="source">근거: dl-04, 퍼셉트론 학습 규칙과 XOR 한계, 얕은 신경망 계산 구간. dl-20, 기출 복원 문제의 코드 추적 유형을 참고해 새 데이터로 재구성</p>

<aside class="supplement">

보충 설명. 예제의 데이터와 가중치는 새로 만든 값이다. 2025-2학기 중간고사에는 학습 규칙 코드를 읽고 오분류 횟수를 고르는 문항이 있었다(dl-21 분석). 연습 포인트: 에폭마다 표를 그려 점수, 예측, 갱신을 추적한다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>정답 표본에서도 갱신</mark>**: 퍼셉트론은 오분류일 때만 갱신한다. 맞은 표본에서는 가중치가 변하지 않는다.
- **<mark>초기 점수 0 처리</mark>**: $\ge 0 \to +1$ 규칙이면 $y=-1$인 표본이 첫 점수에서 오분류된다. 규칙을 먼저 확인한다.
- **<mark>XOR 가능 여부</mark>**: 단일 퍼셉트론은 XOR를 표현하지 못하지만 은닉층 하나면 가능하다.
- **<mark>구간 수 착각</mark>**: joint가 3개이면 선형 구간은 4개다. ReLU를 Leaky ReLU로 바꿔도 joint 위치와 구간 수는 같고, 평평하던 구간이 작은 기울기를 갖게 될 뿐이다.
- **퍼셉트론 수렴 보장의 조건**: 데이터가 선형 분리 가능할 때만 유한 번 안에 수렴한다. XOR처럼 분리 불가능한 데이터에서는 갱신이 영원히 계속된다.
- **은닉층이 있으면 무조건 비선형**: 활성화 함수가 선형이면 은닉층이 있어도 하나의 선형 함수가 된다.

</div>

<aside class="supplement">

**보충 설명.** 편향 파라미터를 세는 것을 잊는 실수가 흔하다. 층의 파라미터 수는 가중치 수에 출력 유닛 수만큼의 편향을 더한 값이다.

</aside>

## 핵심 요약

- <mark>퍼셉트론</mark>은 $\operatorname{sign}(\boldsymbol{\omega}^\top\mathbf{x})$로 예측하고 오분류일 때만 $\boldsymbol{\omega} \leftarrow \boldsymbol{\omega} + y\mathbf{x}$로 갱신한다.
- <mark>단일</mark> 퍼셉트론은 선형 분리 가능한 문제만 푼다. 은닉층과 비선형 활성화가 있어야 XOR 같은 문제를 풀 수 있다.
- 은닉 유닛 $D$개의 ReLU 얕은 신경망은 최대 $D+1$개의 <mark>선형 구간</mark>을 만들고, 충분히 넓으면 연속 함수를 근사할 수 있다.

---
title: Deep NN
subject: deep-learning
order: 5
summary: 신경망을 합성해 깊은 망을 만드는 과정, 행렬 표기, 파라미터 수 세기, 깊이와 너비의 차이를 정리한다.
coverage: mixed
sources:
  - { id: dl-05, pages: "1-28" }
  - { id: dl-19, pages: "1-7" }
---

## 이 단원에서 배울 것

- 은닉층이 둘 이상인 깊은 신경망을 행렬과 <mark>벡터</mark> 표기로 쓰고 순전파를 계산할 수 있다.
- 층 구조가 <mark>주어지면</mark> 파라미터 수를 정확히 셀 수 있다.
- 같은 <mark>파라미터</mark> 수에서 깊은 망이 얕은 망보다 유리한 이유를 선형 구간 관점에서 설명할 수 있다.

## 핵심 개념: 합성으로 만드는 표현력

### 얕은 망에서 깊은 망으로

종이접기가 좋은 비유다. 종이를 한 번 접으면 겹이 2장, 두 번 접으면 4장, 열 번 접으면 1,024장이다. 접는 횟수는 선형으로 늘었는데 겹의 수는 지수로 늘었다. 이 종이를 펴서 한 번 칼로 자르면 접은 횟수에 따라 지수적으로 많은 자국이 생긴다. 깊은 ReLU 망의 층 하나는 이 "접기"에 해당한다.

앞 층이 만든 접힘 위에 다음 층이 또 접으므로, 층을 더하는 대가는 더하기인데 효과는 곱하기로 나타난다. 같은 수의 접힘 장치(유닛)를 한 층에 늘어놓으면 접힘은 한 번에 그친다.

첫 번째 망의 출력을 두 번째 망의 입력으로 넣으면 망 두 개가 합성된다. 첫 망이 입력 공간을 접거나 늘려 놓으면 둘째 망은 그 변형된 공간 위에서 다시 접는다. ReLU를 접힘 장치로 보면 층을 거칠 때마다 이미 만들어진 선형 구간이 다시 쪼개지고 겹쳐지므로, 같은 유닛 수에서 구간 수가 곱셈적으로 늘어난다.

### 일반 식

<div class="callout callout--key" data-label="공식">

층 $k$의 편향 벡터 $\boldsymbol{\beta}_k \in \mathbb{R}^{D_{k+1}}$, 가중치 행렬 $\boldsymbol{\Omega}_k \in \mathbb{R}^{D_{k+1} \times D_k}$이면 $K$개 은닉층 망은 다음과 같다.

$$
\mathbf{h}_1 = a[\boldsymbol{\beta}_0 + \boldsymbol{\Omega}_0 \mathbf{x}], \quad \mathbf{h}_{k+1} = a[\boldsymbol{\beta}_k + \boldsymbol{\Omega}_k \mathbf{h}_k], \quad \mathbf{y} = \boldsymbol{\beta}_K + \boldsymbol{\Omega}_K \mathbf{h}_K
$$

</div>

<div class="callout callout--def" data-label="정의">

<mark>**깊이**</mark>는 은닉층 수 $K$, 너비는 층마다의 은닉 유닛 수 $D_k$이며, 둘 다 학습 전에 정하는 하이퍼파라미터다. 학습되는 값은 모든 $\boldsymbol{\beta}_k, \boldsymbol{\Omega}_k$이다. 층 $k$의 파라미터 수는 $D_{k+1}(D_k + 1)$이므로 전체는 이를 모두 더한 값이다.

</div>

활성화 함수 없이 선형 층만 쌓으면 $\boldsymbol{\Omega}_1(\boldsymbol{\Omega}_0\mathbf{x})$는 하나의 행렬 $(\boldsymbol{\Omega}_1\boldsymbol{\Omega}_0)\mathbf{x}$와 같아져 깊이가 의미를 잃는다.

$K$개의 은닉층에서 일어나는 계산을 순서대로 적으면 다음과 같다.

| 단계 | 입력 | 계산 | 출력 모양 |
|---|---|---|---|
| 1 | $\mathbf{x} \in \mathbb{R}^{D_0}$ | $\mathbf{h}_1 = a[\boldsymbol{\beta}_0 + \boldsymbol{\Omega}_0\mathbf{x}]$ | $D_1$ |
| 2 | $\mathbf{h}_1$ | $\mathbf{h}_2 = a[\boldsymbol{\beta}_1 + \boldsymbol{\Omega}_1\mathbf{h}_1]$ | $D_2$ |
| $\vdots$ | | | |
| $K$ | $\mathbf{h}_{K-1}$ | $\mathbf{h}_K = a[\boldsymbol{\beta}_{K-1} + \boldsymbol{\Omega}_{K-1}\mathbf{h}_{K-1}]$ | $D_K$ |
| 출력 | $\mathbf{h}_K$ | $\mathbf{y} = \boldsymbol{\beta}_K + \boldsymbol{\Omega}_K\mathbf{h}_K$ | $D_{K+1}$ |

층마다 행렬 곱의 안쪽 차원이 맞는지 확인하는 것이 첫 번째 검산이다.

<p class="source">근거: dl-05, 깊은 신경망의 합성과 일반 식 구간</p>

### 얕은 망과 깊은 망의 비교

구체적인 구조를 비교하면 다음과 같다.

| 항목 | 얕은 망(은닉 1층) | 깊은 망(은닉 $K$층) |
|---|---|---|
| 이론적 표현 범위 | 보편 근사 가능 | 보편 근사 가능 |
| 선형 구간 수 | 유닛 수에 비례($D+1$) | 층에 따라 지수적으로 증가 가능 |
| 같은 함수를 만드는 데 필요한 유닛 | 많음 | 적음 |
| 학습 | 상대적으로 단순 | 기울기 소실, 초기화에 민감(후속 단원) |
| 이미지 같은 큰 입력 | 파라미터 폭증 | 구조적 층(합성곱)과 결합 |

두 구조 모두 보편 근사 정리를 만족하므로 이론상 표현할 수 있는 함수의 범위는 같다. <mark>차이</mark>는 효율이다. 어떤 함수는 깊은 망이 훨씬 적은 유닛으로 표현한다. ReLU 얕은 망(너비 $D$)의 선형 구간 수는 $O(D)$로 선형 증가하지만, 깊은 망은 층별로 접히며 지수적으로 늘 수 있다.

또한 이미지처럼 입력이 큰 경우에는 완전 연결 층만으로는 감당이 안 되어 구조를 가진 합성곱 망이 필요하다.

<figure class="viz" data-viz="net">
<p class="viz-title">그림. 깊은 신경망</p>
<div class="viz-stage">
<div class="viz-net"><svg viewBox="0 0 400 190" role="img" aria-label="입력 3, 은닉 4, 은닉 4, 은닉 3, 출력 2 노드의 깊은 신경망" focusable="false">
<line class="g-edge" x1="40" y1="50" x2="120" y2="33"/>
<line class="g-edge" x1="40" y1="50" x2="120" y2="67"/>
<line class="g-edge" x1="40" y1="50" x2="120" y2="101"/>
<line class="g-edge" x1="40" y1="50" x2="120" y2="135"/>
<line class="g-edge" x1="40" y1="84" x2="120" y2="33"/>
<line class="g-edge" x1="40" y1="84" x2="120" y2="67"/>
<line class="g-edge" x1="40" y1="84" x2="120" y2="101"/>
<line class="g-edge" x1="40" y1="84" x2="120" y2="135"/>
<line class="g-edge" x1="40" y1="118" x2="120" y2="33"/>
<line class="g-edge" x1="40" y1="118" x2="120" y2="67"/>
<line class="g-edge" x1="40" y1="118" x2="120" y2="101"/>
<line class="g-edge" x1="40" y1="118" x2="120" y2="135"/>
<line class="g-edge" x1="120" y1="33" x2="200" y2="33"/>
<line class="g-edge" x1="120" y1="33" x2="200" y2="67"/>
<line class="g-edge" x1="120" y1="33" x2="200" y2="101"/>
<line class="g-edge" x1="120" y1="33" x2="200" y2="135"/>
<line class="g-edge" x1="120" y1="67" x2="200" y2="33"/>
<line class="g-edge" x1="120" y1="67" x2="200" y2="67"/>
<line class="g-edge" x1="120" y1="67" x2="200" y2="101"/>
<line class="g-edge" x1="120" y1="67" x2="200" y2="135"/>
<line class="g-edge" x1="120" y1="101" x2="200" y2="33"/>
<line class="g-edge" x1="120" y1="101" x2="200" y2="67"/>
<line class="g-edge" x1="120" y1="101" x2="200" y2="101"/>
<line class="g-edge" x1="120" y1="101" x2="200" y2="135"/>
<line class="g-edge" x1="120" y1="135" x2="200" y2="33"/>
<line class="g-edge" x1="120" y1="135" x2="200" y2="67"/>
<line class="g-edge" x1="120" y1="135" x2="200" y2="101"/>
<line class="g-edge" x1="120" y1="135" x2="200" y2="135"/>
<line class="g-edge" x1="200" y1="33" x2="280" y2="50"/>
<line class="g-edge" x1="200" y1="33" x2="280" y2="84"/>
<line class="g-edge" x1="200" y1="33" x2="280" y2="118"/>
<line class="g-edge" x1="200" y1="67" x2="280" y2="50"/>
<line class="g-edge" x1="200" y1="67" x2="280" y2="84"/>
<line class="g-edge" x1="200" y1="67" x2="280" y2="118"/>
<line class="g-edge" x1="200" y1="101" x2="280" y2="50"/>
<line class="g-edge" x1="200" y1="101" x2="280" y2="84"/>
<line class="g-edge" x1="200" y1="101" x2="280" y2="118"/>
<line class="g-edge" x1="200" y1="135" x2="280" y2="50"/>
<line class="g-edge" x1="200" y1="135" x2="280" y2="84"/>
<line class="g-edge" x1="200" y1="135" x2="280" y2="118"/>
<line class="g-edge" x1="280" y1="50" x2="360" y2="67"/>
<line class="g-edge" x1="280" y1="50" x2="360" y2="101"/>
<line class="g-edge" x1="280" y1="84" x2="360" y2="67"/>
<line class="g-edge" x1="280" y1="84" x2="360" y2="101"/>
<line class="g-edge" x1="280" y1="118" x2="360" y2="67"/>
<line class="g-edge" x1="280" y1="118" x2="360" y2="101"/>
<circle class="g-node g-node-hi" cx="40" cy="50" r="17"/>
<circle class="g-node g-node-hi" cx="40" cy="84" r="17"/>
<circle class="g-node g-node-hi" cx="40" cy="118" r="17"/>
<circle class="g-node" cx="120" cy="33" r="17"/>
<circle class="g-node" cx="120" cy="67" r="17"/>
<circle class="g-node" cx="120" cy="101" r="17"/>
<circle class="g-node" cx="120" cy="135" r="17"/>
<circle class="g-node" cx="200" cy="33" r="17"/>
<circle class="g-node" cx="200" cy="67" r="17"/>
<circle class="g-node" cx="200" cy="101" r="17"/>
<circle class="g-node" cx="200" cy="135" r="17"/>
<circle class="g-node" cx="280" cy="50" r="17"/>
<circle class="g-node" cx="280" cy="84" r="17"/>
<circle class="g-node" cx="280" cy="118" r="17"/>
<circle class="g-node" cx="360" cy="67" r="17"/>
<circle class="g-node" cx="360" cy="101" r="17"/>
<text class="g-tick" x="40" y="176" text-anchor="middle">입력</text><text class="g-tick" x="120" y="176" text-anchor="middle">은닉1</text><text class="g-tick" x="200" y="176" text-anchor="middle">은닉2</text><text class="g-tick" x="280" y="176" text-anchor="middle">은닉3</text><text class="g-tick" x="360" y="176" text-anchor="middle">출력</text></svg></div>
</div>
<figcaption>층마다 h⁽ˡ⁾ = a(W⁽ˡ⁾h⁽ˡ⁻¹⁾ + b⁽ˡ⁾)를 되풀이한다. 같은 노드 수라도 층을 깊게 쌓으면 표현할 수 있는 함수의 복잡도가 지수적으로 늘어난다.</figcaption>
</figure>

과매개변수화된 깊은 망은 오히려 최적화하기 쉬운 경우가 많고, 현대의 좋은 결과는 대부분 깊은 망에서 나온다.

<p class="source">근거: dl-05, 얕은 망과 깊은 망의 선형 구간 수 비교 구간</p>

<aside class="supplement">

**보충 설명.** 선형 구간 수가 지수적으로 늘어난다는 말은 상한이 그렇다는 뜻이다. 실제 학습된 망이 상한만큼의 구간을 쓰는 것은 아니므로, 깊이가 항상 지수적 이득을 준다고 말하면 과장이다.

</aside>

## 풀이 예제

### 예제 1: <mark>파라미터</mark> 수와 <mark>순전파</mark>

<div class="callout callout--ex" data-label="풀이">

구조가 입력 4, 은닉 8, 은닉 8, 출력 3인 완전 연결 망이다.

1. 층 1: $(4+1)\cdot 8 = 40$.
2. 층 2: $(8+1)\cdot 8 = 72$.
3. 층 3: $(8+1)\cdot 3 = 27$.
4. 합계는 $40 + 72 + 27 = 139$개다.

이제 구조가 입력 2, 은닉 2, 출력 1인 작은 망으로 순전파를 따라간다.

$\mathbf{x} = (1, 2)^\top$, $\boldsymbol{\Omega}_0 = \begin{pmatrix} 1 & -1 \\ 0.5 & 1 \end{pmatrix}$, $\boldsymbol{\beta}_0 = (0, -1)^\top$, $\boldsymbol{\Omega}_1 = (2,\ 1)$, $\beta_1 = 0.5$, 활성화는 ReLU이다.

1. 선형 결합: $\boldsymbol{\Omega}_0\mathbf{x} + \boldsymbol{\beta}_0 = (1-2,\ 0.5+2) + (0,-1) = (-1,\ 1.5)$.
2. ReLU: $\mathbf{h}_1 = (0,\ 1.5)$.
3. 출력: $y = 2\cdot 0 + 1\cdot 1.5 + 0.5 = 2.0$.

</div>

### 예제 2: 같은 예산의 <mark>깊이</mark>와 <mark>너비</mark>

<div class="callout callout--ex" data-label="풀이">

입력 1개, 출력 1개인 문제에서 파라미터 수를 맞춰 비교한다.

1. 은닉 3층, 너비 20: $(1+1)\cdot 20 + (20+1)\cdot 20 + (20+1)\cdot 20 + (20+1)\cdot 1 = 40 + 420 + 420 + 21 = 901$.
2. 은닉 1층, 너비 $D$: $(1+1)D + (D+1)\cdot 1 = 3D + 1$. $3D + 1 = 901$이면 $D = 300$.
3. 같은 약 900개 파라미터라도 얕은 망은 선형 구간이 최대 301개, 깊은 망은 구간 수 상한이 그보다 훨씬 클 수 있다. 깊이는 같은 비용으로 더 복잡한 모양을 만들 여지를 준다.

</div>

### 예제 3: 접기로 구간 수 늘리기

<div class="callout callout--ex" data-label="풀이">

$[0,1]$ 위의 입력 $x$를 받아 텐트 함수 $T(x) = 2x$ ($x \le 0.5$), $2 - 2x$ ($x > 0.5$)를 만드는 은닉 유닛 두 개짜리 층을 쓴다. ReLU로 쓰면 $T(x) = 2\,\mathrm{ReLU}(x) - 4\,\mathrm{ReLU}(x - 0.5)$이다.

1. 확인: $x = 0.25$이면 $2(0.25) - 0 = 0.5 = 2x$. $x = 0.75$이면 $2(0.75) - 4(0.25) = 1.5 - 1 = 0.5 = 2 - 1.5$이다.
2. 한 층 통과: 입력 구간 $[0,1]$이 두 직선 조각(상승, 하강)이 된다.
3. 두 층 통과 $T(T(x))$: 각 조각이 다시 접혀 직선 조각이 4개가 된다. 예를 들어 $x = 0.125$이면 $T = 0.25$, $T(0.25) = 0.5$.
4. $k$층이면 직선 조각이 $2^k$개다. 이때 유닛은 $2k$개다.
5. 유닛 $2k$개를 한 층에 둔 얕은 망은 조각이 최대 $2k+1$개다.

| 층 수 $k$ | 유닛 수 $2k$ | 깊은 망 조각 수 $2^k$ | 얕은 망 최대 조각 수 $2k+1$ |
|---|---|---|---|
| 1 | 2 | 2 | 3 |
| 2 | 4 | 4 | 5 |
| 3 | 6 | 8 | 7 |
| 5 | 10 | 32 | 11 |
| 10 | 20 | 1024 | 21 |

</div>

### 예제 4: 구조별 파라미터 수 비교

<div class="callout callout--ex" data-label="풀이">

입력 1개, 출력 1개인 회귀 문제에서 세 구조를 비교한다.

1. 구조 A(은닉 1층, 너비 30): $(1+1)\cdot30 + (30+1)\cdot1 = 60 + 31 = 91$.
2. 구조 B(은닉 2층, 너비 10, 10): $(1+1)\cdot10 + (10+1)\cdot10 + (10+1)\cdot1 = 20 + 110 + 11 = 141$.
3. 구조 C(은닉 3층, 너비 6): $(1+1)\cdot6 + (6+1)\cdot6 + (6+1)\cdot6 + (6+1)\cdot1 = 12 + 42 + 42 + 7 = 103$.
4. A보다 C가 파라미터가 약간 많지만 유닛 수는 같다(30개 vs 18개). 같은 유닛 수에서 파라미터는 깊이가 늘수록 층 사이 연결 때문에 증가한다. 비교는 "유닛 수"가 아니라 "파라미터 수"를 기준으로 맞춰야 공정하다.

</div>

<p class="source">근거: dl-05, 파라미터 수 세기 예제 구간. dl-19, 2025-2학기 중간고사 구조 파라미터 계산 유형을 새 구조와 새 숫자로 변형</p>

<aside class="supplement">

보충 설명. 2025-2학기 중간고사에는 층 구조가 주어진 파라미터 수 계산 문항이 있었다(dl-21 분석). 연습 포인트: $(\text{입력} + 1) \times \text{출력}$을 층마다 적고 더하는 틀을 습관으로 만든다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>편향 누락</mark>**: 층마다 출력 유닛 수만큼의 편향이 더해진다. 가중치만 세면 항상 틀린다.
- **<mark>행렬 방향</mark>**: $\boldsymbol{\Omega}_k$의 크기는 $D_{k+1}\times D_k$이다. 입력 차원이 열이다.
- **<mark>마지막 층의 활성화</mark>**: 회귀 출력층에는 보통 활성화를 두지 않는다. 분류에서는 손실 단원에서 다루는 시그모이드나 소프트맥스가 마지막에 온다.
- **<mark>깊이가 항상 좋다는 오해</mark>**: 데이터가 작거나 학습이 불안정하면 깊을수록 나빠질 수 있다. 이후 단원의 정규화와 잔차 연결이 이 문제를 다룬다.
- **너비와 깊이의 혼동**: 너비는 한 층의 유닛 수, 깊이는 은닉층의 개수다. 문제에서 "층"이 입력과 출력을 포함하는지 확인한다.
- **유닛 수와 파라미터 수의 혼동**: 같은 유닛 수라도 층 구조에 따라 파라미터 수가 다르다. 층 사이 연결(행렬) 크기가 파라미터를 결정한다.

</div>

<aside class="supplement">

**보충 설명.** "깊은 망이 더 많은 함수를 표현한다"는 말은 틀리기 쉬운 문장이다. 보편 근사 정리 때문에 표현 가능한 함수 집합은 같고, 필요한 크기가 다르다.

</aside>

## 핵심 요약

- 깊은 망은 <mark>선형</mark> 변환과 활성화를 층마다 반복한 합성이며 $\boldsymbol{\Omega}_k \in \mathbb{R}^{D_{k+1}\times D_k}$이다.
- 층 $k$의 <mark>파라미터</mark> 수는 $D_{k+1}(D_k + 1)$이고 전체는 층별 합이다.
- 얕은 망과 깊은 망은 근사 능력의 범위는 같지만, 깊은 망은 같은 비용에서 <mark>선형 구간</mark>을 훨씬 효율적으로 늘린다.

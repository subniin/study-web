---
title: MLP
subject: machine-learning
order: 10
summary: 단층 퍼셉트론의 한계와 다층 퍼셉트론(MLP) 순전파, 소프트맥스와 교차 엔트로피 및 KL 발산, 역전파 벡터 미분, 미니배치 SGD와 Scikit-learn MLPClassifier를 이해한다.
coverage: mixed
sources:
  - { id: ml-10, pages: "1-41" }
  - { id: ml-33 }
  - { id: ml-34 }
---

## 이 단원에서 배울 것

- <mark>단층</mark> 퍼셉트론의 선형 분리 한계와 은닉층을 쌓은 다층 퍼셉트론(MLP)의 순전파 행렬 식을 작성할 수 있다.
- <mark>다중 분류</mark> 출력층의 소프트맥스, KL 발산과 범주형 교차 엔트로피의 관계를 설명할 수 있다.
- <mark>연쇄 법칙</mark>을 이용한 역전파(Backpropagation)의 기울기 계산을 작은 신경망에서 손으로 추적할 수 있다.
- 미니배치 SGD의 필요성과 `MLPClassifier`를 이용한 MNIST 숫자 <mark>분류 흐름</mark>을 이해한다.

## 핵심 개념

### 왜 단층 퍼셉트론에서 다층 퍼셉트론(MLP)으로 넘어왔는가

1958년 등장한 <dfn>단층 퍼셉트론(Single-Layer Perceptron)</dfn>은 입력 벡터 $\mathbf{x}$의 가중합 $\mathbf{w}^\top \mathbf{x} + b$가 0 이상이면 `1`, 미만이면 `0`을 출력하는 선형 분류기다.

`AND`나 `OR` 게이트처럼 직선 하나로 나뉘는 문제는 쉽게 풀었지만, `(0,0)->0, (1,1)->0, (0,1)->1, (1,0)->1`인 <mark>XOR 문제</mark>는 2차원 평면에 어떤 직선 하나를 그어도 절대 분리할 수 없다는 한계에 부딪혀 1차 AI 겨울을 맞았다.

해법은 놀랍도록 자연스러웠다: 직선 하나로는 못 나누지만, **중간에 은닉층(Hidden Layer)을 두어 직선 두 개(예: `OR`과 `NAND`)로 공간을 먼저 비선형 변환한 뒤, 출력층에서 다시 `AND`로 결합**하면 XOR이 완벽히 풀린다.

이처럼 입력층과 출력층 사이에 <mark>비선형 활성화 함수</mark>(시그모이드, $\tanh$, ReLU)를 갖춘 은닉층을 하나 이상 쌓은 신경망이 <dfn>다층 퍼셉트론(MLP, Multilayer Perceptron)</dfn>이다.

<dfn>왜 은닉층에 '비선형 활성화 함수'가 절대적으로 필수일까?</dfn>

만약 활성화 함수 없이 선형 층만 두 번 쌓으면 $\mathbf{y} = \mathbf{W}^{(2)}(\mathbf{W}^{(1)}\mathbf{x} + \mathbf{b}^{(1)}) + \mathbf{b}^{(2)} = (\mathbf{W}^{(2)}\mathbf{W}^{(1)})\mathbf{x} + \mathbf{b}'$가 되어, 100층을 쌓아도 결국 행렬 하나를 곱한 <mark>단층 선형 모델과 표현력이 완전히 동일</mark>해지기 때문이다.

비선형 활성화 함수가 공간을 구부려 주어야만 깊은 층이 복잡한 비선형 결정 경계를 학습할 수 있다.

<div class="callout callout--key" data-label="공식">

은닉층 1개짜리 다중 분류 MLP의 <mark>순전파(Forward Propagation)</mark> 행렬 식은 다음과 같다.

$$
\begin{aligned}
\mathbf{z}^{(1)} &= \mathbf{W}^{(1)}\mathbf{x} + \mathbf{b}^{(1)}, \qquad \mathbf{a}^{(1)} = \sigma\bigl(\mathbf{z}^{(1)}\bigr) \\
\mathbf{z}^{(2)} &= \mathbf{W}^{(2)}\mathbf{a}^{(1)} + \mathbf{b}^{(2)}, \qquad \hat{\mathbf{y}} = \operatorname{softmax}\bigl(\mathbf{z}^{(2)}\bigr)
\end{aligned}
$$

</div>

<div class="callout callout--key" data-label="공식">

<dfn>KL 발산과 범주형 교차 엔트로피의 관계</dfn>:
다중 분류에서 정답 원-핫 분포 $P = \mathbf{y}$와 모델의 예측 확률 분포 $Q = \hat{\mathbf{y}}$가 얼마나 다른지 재는 정보이론의 척도가 <dfn>KL 발산(Kullback-Leibler Divergence)</dfn>이다.

$$
D_{\text{KL}}(P \,\|\, Q) = \sum_{k=1}^{K} P_k \ln\frac{P_k}{Q_k} = \underbrace{\sum_{k=1}^{K} P_k \ln P_k}_{-H(P)\text{ (상수)}} \underbrace{- \sum_{k=1}^{K} P_k \ln Q_k}_{H(P, Q)\text{ (교차 엔트로피)}}
$$

</div>

정답 분포 $P$의 엔트로피 $H(P)$는 모델 가중치와 무관한 상수이므로(원-핫이면 $H(P) = 0$), KL 발산을 최소화하는 것은 곧 <dfn>범주형 교차 엔트로피(Categorical Cross Entropy)</dfn> $L = -\sum_{k=1}^K y_k \ln \hat{y}_k$를 최소화하는 것과 수학적으로 100% 동치다.

<p class="source">근거: ml-10, 2-13쪽</p>

### 역전파(Backpropagation)의 원리와 미니배치 SGD

은닉층이 추가되면서 가중치가 수만~수백만 개로 늘어나면, 각 가중치를 하나씩 미세하게 흔들어 보는 수치 미분으로는 학습이 불가능하다.

<dfn>역전파(Backpropagation)</dfn>는 미적분학의 <dfn>연쇄 법칙(Chain Rule)</dfn>을 동적 계획법처럼 적용해, **출력층에서 계산한 오차 신호 $\boldsymbol{\delta}$를 뒤에서 앞으로 한 번만 거슬러 전달하면서 모든 층의 가중치 기울기를 단 한 번의 역방향 패스로 계산**하는 핵심 알고리즘이다.

<figure class="viz" data-viz="net">
<p class="viz-title">그림. MLP의 층 구조</p>
<div class="viz-stage">
<div class="viz-net"><svg viewBox="0 0 400 190" role="img" aria-label="입력 3, 은닉 4, 출력 2 노드의 다층 퍼셉트론" focusable="false">
<line class="g-edge" x1="40" y1="50" x2="200" y2="33"/>
<line class="g-edge" x1="40" y1="50" x2="200" y2="67"/>
<line class="g-edge" x1="40" y1="50" x2="200" y2="101"/>
<line class="g-edge" x1="40" y1="50" x2="200" y2="135"/>
<line class="g-edge" x1="40" y1="84" x2="200" y2="33"/>
<line class="g-edge" x1="40" y1="84" x2="200" y2="67"/>
<line class="g-edge" x1="40" y1="84" x2="200" y2="101"/>
<line class="g-edge" x1="40" y1="84" x2="200" y2="135"/>
<line class="g-edge" x1="40" y1="118" x2="200" y2="33"/>
<line class="g-edge" x1="40" y1="118" x2="200" y2="67"/>
<line class="g-edge" x1="40" y1="118" x2="200" y2="101"/>
<line class="g-edge" x1="40" y1="118" x2="200" y2="135"/>
<line class="g-edge" x1="200" y1="33" x2="360" y2="67"/>
<line class="g-edge" x1="200" y1="33" x2="360" y2="101"/>
<line class="g-edge" x1="200" y1="67" x2="360" y2="67"/>
<line class="g-edge" x1="200" y1="67" x2="360" y2="101"/>
<line class="g-edge" x1="200" y1="101" x2="360" y2="67"/>
<line class="g-edge" x1="200" y1="101" x2="360" y2="101"/>
<line class="g-edge" x1="200" y1="135" x2="360" y2="67"/>
<line class="g-edge" x1="200" y1="135" x2="360" y2="101"/>
<circle class="g-node g-node-hi" cx="40" cy="50" r="17"/>
<circle class="g-node g-node-hi" cx="40" cy="84" r="17"/>
<circle class="g-node g-node-hi" cx="40" cy="118" r="17"/>
<circle class="g-node" cx="200" cy="33" r="17"/>
<circle class="g-node" cx="200" cy="67" r="17"/>
<circle class="g-node" cx="200" cy="101" r="17"/>
<circle class="g-node" cx="200" cy="135" r="17"/>
<circle class="g-node" cx="360" cy="67" r="17"/>
<circle class="g-node" cx="360" cy="101" r="17"/>
<text class="g-tick" x="40" y="176" text-anchor="middle">입력층</text><text class="g-tick" x="200" y="176" text-anchor="middle">은닉층</text><text class="g-tick" x="360" y="176" text-anchor="middle">출력층</text></svg></div>
</div>
<figcaption>순전파는 z⁽ˡ⁾ = W⁽ˡ⁾a⁽ˡ⁻¹⁾ + b⁽ˡ⁾, a⁽ˡ⁾ = f(z⁽ˡ⁾)다. 층 l의 파라미터 수는 n_l × n_(l−1) + n_l (가중치 + 편향)이다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

출력층이 <dfn>소프트맥스 + 범주형 교차 엔트로피</dfn>일 때 각 층의 역전파 공식은 다음 5줄로 완벽히 정리된다.

$$
\begin{aligned}
\boldsymbol{\delta}^{(2)} &= \frac{\partial L}{\partial \mathbf{z}^{(2)}} = \hat{\mathbf{y}} - \mathbf{y} \\
\frac{\partial L}{\partial \mathbf{W}^{(2)}} &= \boldsymbol{\delta}^{(2)} \bigl(\mathbf{a}^{(1)}\bigr)^\top, \qquad
\frac{\partial L}{\partial \mathbf{b}^{(2)}} = \boldsymbol{\delta}^{(2)} \\
\boldsymbol{\delta}^{(1)} &= \Bigl(\bigl(\mathbf{W}^{(2)}\bigr)^\top \boldsymbol{\delta}^{(2)}\Bigr) \odot \sigma'\bigl(\mathbf{z}^{(1)}\bigr) \\
\frac{\partial L}{\partial \mathbf{W}^{(1)}} &= \boldsymbol{\delta}^{(1)} \mathbf{x}^\top, \qquad
\frac{\partial L}{\partial \mathbf{b}^{(1)}} = \boldsymbol{\delta}^{(1)}
\end{aligned}
$$

</div>

각 항의 물리적 의미를 읽으면 암기할 필요가 없다:

- $\boldsymbol{\delta}^{(2)} = \hat{\mathbf{y}} - \mathbf{y}$: 출력층의 "예측과 정답의 차이(책임 신호)".
- $\frac{\partial L}{\partial \mathbf{W}^{(l)}} = \boldsymbol{\delta}^{(l)} (\mathbf{a}^{(l-1)})^\top$: **(뒤쪽 층에서 내려온 오차 책임) $\times$ (앞쪽 층에서 들어온 입력 활성값)**.
- $\boldsymbol{\delta}^{(1)} = ((\mathbf{W}^{(2)})^\top \boldsymbol{\delta}^{(2)}) \odot \sigma'(\mathbf{z}^{(1)})$: 출력층의 오차 책임을 연결 가중치 $\mathbf{W}^{(2)}$의 크기 비율대로 은닉 뉴런에 거꾸로 분배한 뒤, 그 뉴런의 <dfn>활성화 함수 기울기 $\sigma'(\mathbf{z}^{(1)})$</dfn>를 원소곱($\odot$)한 값. (만약 ReLU 뉴런이 $z < 0$으로 꺼져 있었다면 $\sigma'(z) = 0$이므로 그 뉴런으로는 오차가 전혀 흐르지 않는다.)

MNIST($60{,}000$장, $28 \times 28 = 784$픽셀)처럼 대규모 데이터셋을 학습할 때는 매 <dfn>에폭(Epoch, 전체 데이터 1회 순회)</dfn>마다 샘플을 무작위로 섞은 뒤 작은 묶음(<dfn>미니배치</dfn>, 예: 64~128장)씩 순전파-역전파-가중치 갱신을 반복하는 <dfn>미니배치 SGD</dfn>를 사용한다.

Scikit-learn에서는 `sklearn.neural_network.MLPClassifier(hidden_layer_sizes=(100,), activation="relu", max_iter=...)`로 빠르게 MLP 분류기를 학습할 수 있다.

<p class="source">근거: ml-10, 14-41쪽. ml-33, ml-34, 11주차 MLP 실습 노트북</p>

<aside class="supplement">

**보충 설명 (딥러닝입문 연계).** 이 단원의 퍼셉트론, 얕은 신경망, 손실 함수와 역전파는 `딥러닝입문` 탭에서 더 깊은 수학적 유도와 함께 다룬다.

심화 내용은 [딥러닝입문 4장 Perceptron과 Shallow NN](../../deep-learning/04-perceptron-shallow-nn/)과 [딥러닝입문 7장 Backpropagation](../../deep-learning/07-backprop/)에서 이어서 복습할 수 있다.

</aside>

## 풀이 예제

### 예제 1: 2-2-2 MLP의 순전파와 역전파 1단계 완전 손계산

<div class="callout callout--ex" data-label="풀이">

입력 $\mathbf{x} = (1, 0)^\top$, 정답 원-핫 $\mathbf{y} = (1, 0)^\top$, 은닉층 ReLU, 출력층 소프트맥스 + 교차 엔트로피, 편향 $\mathbf{b}^{(1)} = \mathbf{b}^{(2)} = \mathbf{0}$.

$$
\mathbf{W}^{(1)} = \begin{pmatrix} 2 & -1 \\ -1 & 3 \end{pmatrix}, \qquad
\mathbf{W}^{(2)} = \begin{pmatrix} 1 & 2 \\ -1 & 1 \end{pmatrix}
$$

<mark>1) 순전파 (Forward Pass)</mark>:

- 은닉 선형: $\mathbf{z}^{(1)} = \mathbf{W}^{(1)}\mathbf{x} = \begin{pmatrix}2\cdot 1 + (-1)\cdot 0 \\ (-1)\cdot 1 + 3\cdot 0\end{pmatrix} = \begin{pmatrix}2 \\ -1\end{pmatrix}$.
- 은닉 ReLU 활성화: $\mathbf{a}^{(1)} = \bigl(\max(0, 2),\ \max(0, -1)\bigr)^\top = \begin{pmatrix}2 \\ 0\end{pmatrix}$ (2번 뉴런 꺼짐!).
- 출력 로짓: $\mathbf{z}^{(2)} = \mathbf{W}^{(2)}\mathbf{a}^{(1)} = \begin{pmatrix}1\cdot 2 + 2\cdot 0 \\ (-1)\cdot 2 + 1\cdot 0\end{pmatrix} = \begin{pmatrix}2 \\ -2\end{pmatrix}$.
- 소프트맥스: $e^2 \approx 7.389$, $e^{-2} \approx 0.135$, 합 $= 7.524$ $\implies \hat{\mathbf{y}} \approx \begin{pmatrix}0.982 \\ 0.018\end{pmatrix}$.
- 교차 엔트로피 손실: $L = -\ln(0.982) \approx \mathbf{0.018}$.

<mark>2) 역전파 (Backward Pass)</mark>:

- 출력 오차 신호: $\boldsymbol{\delta}^{(2)} = \hat{\mathbf{y}} - \mathbf{y} \approx \begin{pmatrix}0.982 - 1 \\ 0.018 - 0\end{pmatrix} = \begin{pmatrix}-0.018 \\ +0.018\end{pmatrix}$.
- 출력층 가중치 기울기 ($2\times 1$ 외적 $1\times 2 \to 2\times 2$):
  $$\frac{\partial L}{\partial \mathbf{W}^{(2)}} = \boldsymbol{\delta}^{(2)} (\mathbf{a}^{(1)})^\top = \begin{pmatrix}-0.018 \\ 0.018\end{pmatrix}\begin{pmatrix}2 & 0\end{pmatrix} = \begin{pmatrix}-0.036 & 0 \\ 0.036 & 0\end{pmatrix}$$
- 은닉층 오차 역전파:
  $$(\mathbf{W}^{(2)})^\top \boldsymbol{\delta}^{(2)} = \begin{pmatrix}1 & -1 \\ 2 & 1\end{pmatrix}\begin{pmatrix}-0.018 \\ 0.018\end{pmatrix} = \begin{pmatrix}-0.036 \\ -0.018\end{pmatrix}$$
- ReLU 도함수 마스크 적용 ($z^{(1)}_1 = 2 > 0 \to 1$, $z^{(1)}_2 = -1 < 0 \to 0$):
  $$\boldsymbol{\delta}^{(1)} = \begin{pmatrix}-0.036 \\ -0.018\end{pmatrix} \odot \begin{pmatrix}1 \\ 0\end{pmatrix} = \begin{pmatrix}-0.036 \\ 0\end{pmatrix}$$
- 은닉층 가중치 기울기:
  $$\frac{\partial L}{\partial \mathbf{W}^{(1)}} = \boldsymbol{\delta}^{(1)} \mathbf{x}^\top = \begin{pmatrix}-0.036 \\ 0\end{pmatrix}\begin{pmatrix}1 & 0\end{pmatrix} = \begin{pmatrix}-0.036 & 0 \\ 0 & 0\end{pmatrix}$$
  (2번 은닉 뉴런이 ReLU에서 꺼졌으므로 2행 기울기가 모두 `0`이고, 입력 $x_2 = 0$이므로 2열 기울기도 모두 `0`임을 직관적으로 검산할 수 있다!)

</div>

### 예제 2: MNIST MLP의 총 파라미터 수와 미니배치 스텝 수 계산

<div class="callout callout--ex" data-label="풀이">

입력 $784$차원($28\times 28$), 은닉층 1개(`128`유닛), 출력층 `10`클래스. 훈련 샘플 $M = 60{,}000$, 배치 크기 $B = 120$, 총 `5`에폭 학습.

1. <mark>총 학습 파라미터 수 (가중치 + 편향)</mark>:
   - 입력 $\to$ 은닉: 가중치 $784 \times 128 +$ 편향 $128 = (784 + 1) \times 128 = 785 \times 128 = \mathbf{100{,}480\text{개}}$.
   - 은닉 $\to$ 출력: 가중치 $128 \times 10 +$ 편향 $10 = (128 + 1) \times 10 = \mathbf{1{,}290\text{개}}$.
   - 합계: $100{,}480 + 1{,}290 = \mathbf{101{,}770\text{개}}$.
2. 가중치 갱신 스텝(Iteration) 수:
   - 1에폭당 미니배치 수: $60{,}000 / 120 = 500\text{ 스텝}$.
   - 5에폭 총 가중치 갱신 횟수: $500 \times 5 = \mathbf{2{,}500\text{회}}$.

</div>

<p class="source">근거: ml-10, 15-27쪽 및 28-37쪽. 행렬 수치와 네트워크 크기는 기말 연습용으로 새로 구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: 역전파 행렬 차원이 헷갈릴 때는 "가중치 기울기 $\frac{\partial L}{\partial \mathbf{W}}$의 shape은 반드시 원래 가중치 $\mathbf{W}$의 shape과 같아야 한다"는 불변 규칙으로 전치 위치를 즉시 검산한다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>은닉층에 활성화 함수를 생략함</mark>**: 비선형 활성화 함수가 없는 다층 선형 신경망은 행렬 곱의 결합법칙 때문에 단층 선형 모델과 수학적으로 완전히 같다.
- **모든 가중치를 `0`(또는 같은 <mark>상수</mark>)으로 초기화**: 모든 은닉 뉴런이 똑같은 입력 합과 똑같은 역전파 기울기를 받아 영원히 똑같이 움직이는 **<mark>대칭</mark> 문제(Symmetry Problem)**가 발생한다. 반드시 작은 무작위 난수(예: He/Xavier 초기화)로 대칭을 깨야 한다.
- **<mark>에폭</mark>(Epoch)과 스텝(Iteration) 혼동**: 1 에폭은 전체 훈련 데이터 $M$개를 1번 훑는 단위이고, 배치 크기 $B$인 미니배치 SGD에서는 1에폭 안에 $\lceil M / B \rceil$번의 가중치 갱신 스텝이 수행된다.
- **파라미터 수 계산에서 편향(Bias) 누락**: 완전 연결(`Dense`) 층은 입력$\times$출력 가중치 외에도 **출력 뉴런 수만큼의 편향**이 반드시 추가된다: `(in_dim + 1) * out_dim`.

</div>

<aside class="supplement">

**보충 설명.** 시그모이드 은닉층을 깊게 쌓으면 $\sigma'(z) \le 0.25$가 층마다 계속 곱해져 앞쪽 층의 기울기가 0에 수렴하는 **기울기 소실(Vanishing Gradient)**이 심해진다. 현대 MLP와 딥러닝이 은닉층에 주로 ReLU를 쓰는 핵심 이유다.

</aside>

## 핵심 요약

- MLP는 비선형 활성화 함수(ReLU 등)를 <mark>가진 은닉층</mark>을 추가해 단층 퍼셉트론의 선형 분리 한계(XOR 등)를 극복한다.
- <mark>다중 분류</mark> 출력층의 소프트맥스 + 범주형 교차 엔트로피는 KL 발산 최소화와 동치이며, 출력층 오차 신호가 $\boldsymbol{\delta}^{(2)} = \hat{\mathbf{y}} - \mathbf{y}$로 깔끔히 정리된다.
- 역전파는 연쇄 법칙으로 <mark>출력 오차</mark>를 앞쪽 층으로 전파해 모든 가중치 기울기를 한 번의 역방향 패스로 계산한다.
- <mark>대규모</mark> 데이터 학습에는 미니배치 SGD를 쓰며, 심화 이론은 `딥러닝입문` 탭 4~7장과 연계해 학습할 수 있다.

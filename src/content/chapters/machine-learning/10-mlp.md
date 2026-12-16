---
title: 11 MLP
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

- 단층 퍼셉트론의 선형 분리 한계와 은닉층을 쌓은 다층 퍼셉트론(MLP)의 순전파 행렬 식을 작성할 수 있다.
- 다중 분류 출력층의 소프트맥스, KL 발산과 범주형 교차 엔트로피의 관계를 설명할 수 있다.
- 연쇄 법칙을 이용한 역전파(Backpropagation)의 기울기 계산을 작은 신경망에서 손으로 추적할 수 있다.
- 미니배치 SGD의 필요성과 `MLPClassifier`를 이용한 MNIST 숫자 분류 흐름을 이해한다.

## 핵심 개념

### 퍼셉트론에서 다층 퍼셉트론(MLP)으로

단일 퍼셉트론은 입력 $\mathbf{x}$의 가중합 $\mathbf{w}^\top \mathbf{x} + b$에 계단 함수를 적용하는 선형 분류기이므로 **XOR 같은 비선형 분리 문제를 풀지 못한다**. 입력층과 출력층 사이에 비선형 활성화 함수(시그모이드, ReLU 등)를 가진 **은닉층(Hidden Layer)**을 하나 이상 추가한 구조가 **다층 퍼셉트론(MLP, Multilayer Perceptron)**이다.

은닉층 1개짜리 MLP의 순전파(Forward Computation)는 행렬 형태로 다음과 같다.

$$
\begin{aligned}
\mathbf{z}^{(1)} &= \mathbf{W}^{(1)}\mathbf{x} + \mathbf{b}^{(1)}, \qquad \mathbf{a}^{(1)} = \sigma\bigl(\mathbf{z}^{(1)}\bigr) \\
\mathbf{z}^{(2)} &= \mathbf{W}^{(2)}\mathbf{a}^{(1)} + \mathbf{b}^{(2)}, \qquad \hat{\mathbf{y}} = \operatorname{softmax}\bigl(\mathbf{z}^{(2)}\bigr)
\end{aligned}
$$

다중 분류의 비용 함수는 참 분포 $P$(원-핫 레이블 $\mathbf{y}$)와 예측 분포 $Q$($\hat{\mathbf{y}}$) 사이의 차이를 재는 **KL 발산** $D_{\text{KL}}(P \| Q) = \sum_k P_k \ln\frac{P_k}{Q_k} = -H(P) + H(P, Q)$에서 상수인 $H(P)$를 뺀 **범주형 교차 엔트로피(Categorical Cross Entropy)** $L = -\sum_k y_k \ln \hat{y}_k$를 사용한다.

<p class="source">근거: ml-10, 2-13쪽</p>

### 역전파(Backpropagation)와 미니배치 SGD

파라미터가 수많은 층에 흩어져 있을 때, 출력층 오차를 연쇄 법칙(Chain Rule)으로 거꾸로 전파해 각 층 가중치의 기울기를 한 번에 효율적으로 계산하는 알고리즘이 **역전파(Backpropagation)**다.

![2-2-2 다층 퍼셉트론(MLP) 순전파·역전파 계산 구조와 파라미터 수 계산 공식](../../../assets/chapters/machine-learning/10-mlp.svg)

특히 출력층이 **소프트맥스 + 교차 엔트로피** 조합이면 출력층 로짓에 대한 오차 신호 $\boldsymbol{\delta}^{(2)}$가 놀랍도록 단순해진다.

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

MNIST(60,000장, $28 \times 28 = 784$ 픽셀)처럼 데이터가 크면 전체 샘플로 기울기를 한 번 계산하는 Batch GD는 너무 느리므로, 매 에폭마다 데이터를 무작위로 섞어 작은 묶음(**미니배치**, 예: 64~128개) 단위로 파라미터를 갱신하는 **미니배치 SGD**를 사용한다. Scikit-learn에서는 `sklearn.neural_network.MLPClassifier(hidden_layer_sizes=(100,), max_iter=...)`로 빠르게 실험할 수 있다.

<p class="source">근거: ml-10, 14-41쪽. ml-33, ml-34, 11주차 MLP 실습 노트북</p>

<aside class="supplement">

**보충 설명 (딥러닝입문 연계).** 이 단원의 퍼셉트론, 얕은 신경망, 손실 함수와 역전파는 `딥러닝입문` 탭에서 더 깊은 수학적 유도와 함께 다룬다. 심화 내용은 [딥러닝입문 L04 Perceptron과 Shallow NN](../../deep-learning/04-perceptron-shallow-nn/)과 [딥러닝입문 L07 Backpropagation](../../deep-learning/07-backprop/)에서 이어서 복습할 수 있다.

</aside>

## 풀이 예제

### 예제 1: 2-2-2 MLP의 순전파와 역전파 1단계 손계산

입력 $\mathbf{x} = (1, 0)^\top$, 정답 원-핫 $\mathbf{y} = (1, 0)^\top$, 은닉층 활성화는 ReLU, 출력층은 소프트맥스 + 교차 엔트로피다. 가중치와 편향(모두 0 가정)은 다음과 같다.

$$
\mathbf{W}^{(1)} = \begin{pmatrix} 2 & -1 \\ -1 & 3 \end{pmatrix}, \qquad
\mathbf{W}^{(2)} = \begin{pmatrix} 1 & 2 \\ -1 & 1 \end{pmatrix}
$$

1. **순전파**:
   - 은닉 선형: $\mathbf{z}^{(1)} = \mathbf{W}^{(1)}\mathbf{x} = (2, -1)^\top$.
   - ReLU 적용: $\mathbf{a}^{(1)} = (\max(0, 2), \max(0, -1))^\top = (2, 0)^\top$.
   - 출력 로짓: $\mathbf{z}^{(2)} = \mathbf{W}^{(2)}\mathbf{a}^{(1)} = (2, -2)^\top$.
   - 소프트맥스: $e^2 \approx 7.389$, $e^{-2} \approx 0.135$, 합 $7.524$ -> $\hat{\mathbf{y}} \approx (0.982, 0.018)^\top$.
   - 손실: $L = -\ln(0.982) \approx 0.018$.
2. **역전파**:
   - 출력 오차: $\boldsymbol{\delta}^{(2)} = \hat{\mathbf{y}} - \mathbf{y} \approx (-0.018,\ +0.018)^\top$.
   - $\frac{\partial L}{\partial \mathbf{W}^{(2)}} = \boldsymbol{\delta}^{(2)} (\mathbf{a}^{(1)})^\top = \begin{pmatrix}-0.018\\ 0.018\end{pmatrix}\begin{pmatrix}2 & 0\end{pmatrix} = \begin{pmatrix}-0.036 & 0\\ 0.036 & 0\end{pmatrix}$.
   - 은닉 오차 전파: $(\mathbf{W}^{(2)})^\top \boldsymbol{\delta}^{(2)} = \begin{pmatrix}1 & -1\\ 2 & 1\end{pmatrix}\begin{pmatrix}-0.018\\ 0.018\end{pmatrix} = \begin{pmatrix}-0.036\\ -0.018\end{pmatrix}$.
   - ReLU 미분 마스크($z^{(1)}_1 = 2 > 0 \to 1$, $z^{(1)}_2 = -1 < 0 \to 0$)를 원소곱하면 $\boldsymbol{\delta}^{(1)} = (-0.036,\ 0)^\top$.
   - $\frac{\partial L}{\partial \mathbf{W}^{(1)}} = \boldsymbol{\delta}^{(1)}\mathbf{x}^\top = \begin{pmatrix}-0.036 & 0\\ 0 & 0\end{pmatrix}$.

### 예제 2: MNIST MLP의 파라미터 수와 미니배치 반복 횟수 계산

입력 784차원($28\times 28$), 은닉층 1개(유닛 128개), 출력층 10클래스인 완전 연결 MLP를 훈련 샘플 60,000개, 배치 크기 120으로 5에폭 학습한다.

1. **총 파라미터 수(편향 포함)**:
   - 입력 -> 은닉: $(784 + 1) \times 128 = 785 \times 128 = 100{,}480$개.
   - 은닉 -> 출력: $(128 + 1) \times 10 = 1{,}290$개.
   - 합계: $101{,}770$개.
2. **가중치 갱신(step) 횟수**:
   - 1에폭당 배치 수: $60{,}000 / 120 = 500$회.
   - 5에폭 총 갱신 횟수: $500 \times 5 = 2{,}500$회.

<p class="source">근거: ml-10, 15-27쪽 및 28-37쪽. 행렬 수치와 네트워크 크기는 기말 연습용으로 새로 구성</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: 역전파 행렬 차원이 헷갈릴 때는 **"가중치 기울기 $\frac{\partial L}{\partial \mathbf{W}}$의 shape은 반드시 원래 가중치 $\mathbf{W}$의 shape과 같아야 한다"**는 불변 규칙으로 전치 위치를 즉시 검산한다.

</aside>

## 자주 틀리는 부분

- **은닉층에 비선형 활성화 함수를 빼고 선형 층만 쌓는 실수**: 활성화 함수가 없으면 $\mathbf{W}^{(2)}(\mathbf{W}^{(1)}\mathbf{x}) = (\mathbf{W}^{(2)}\mathbf{W}^{(1)})\mathbf{x}$가 되어 아무리 깊게 쌓아도 단층 선형 모델과 표현력이 완전히 같다.
- **모든 가중치를 `0`으로 초기화**: 모든 은닉 뉴런이 똑같은 출력과 똑같은 기울기를 받아 대칭이 깨지지 않는다(Symmetry Problem). 작은 무작위 값으로 초기화해야 한다.
- **에폭(Epoch)과 반복(Iteration/Step) 혼동**: 에폭은 전체 훈련 데이터를 1회 모두 통과하는 단위이고, 미니배치 SGD에서 1에폭 안에는 $\lceil M / B \rceil$번의 가중치 갱신 스텝이 들어간다.
- **파라미터 수 계산 시 편향(Bias) 누락**: 완전 연결 층은 출력 뉴런 수만큼의 편향 파라미터가 추가된다.

<aside class="supplement">

**보충 설명.** 시그모이드 은닉층을 깊게 쌓으면 $\sigma'(z) \le 0.25$가 층마다 계속 곱해져 앞쪽 층의 기울기가 0에 수렴하는 **기울기 소실(Vanishing Gradient)**이 심해진다. 현대 MLP와 딥러닝이 은닉층에 주로 ReLU를 쓰는 핵심 이유다.

</aside>

## 핵심 요약

- MLP는 비선형 활성화 함수가 붙은 은닉층을 도입해 단일 퍼셉트론의 선형 분리 한계(XOR 등)를 극복한다.
- 다중 분류 출력층의 소프트맥스 + 범주형 교차 엔트로피는 KL 발산 최소화와 동치이며 출력 오차가 $\hat{\mathbf{y}} - \mathbf{y}$로 단순화된다.
- 역전파는 연쇄 법칙으로 출력 오차를 앞쪽 층으로 전파해 모든 가중치 기울기를 효율적으로 계산한다.
- 대용량 데이터 학습에는 미니배치 SGD를 사용하며, 더 깊은 이론은 `딥러닝입문` 탭의 L04~L07 단원과 연계해 학습할 수 있다.


---
title: 선형 분류기 (SVM, Softmax)
subject: computer-graphics
order: 2
summary: 모수 모델인 선형 분류기의 점수 함수, 기하학적 및 시각적 해석, 다중 클래스 SVM 힌지 손실과 Softmax 교차 엔트로피 손실을 정리한다.
coverage: source
sources:
  - { id: cg-01, pages: "1-29" }
  - { id: cg-08, pages: "1-4" }
  - { id: cg-12 }
---

## 이 단원에서 배울 것

- 선형 분류기 $f(\mathbf{x}, \mathbf{W}) = \mathbf{W}\mathbf{x} + \mathbf{b}$의 행렬 차원과 모수(parametric) 접근의 의미를 설명할 수 있다.
- 선형 분류기를 시각적 관점(클래스별 템플릿)과 기하학적 관점(초평면 결정 경계)으로 해석하고 한계를 말할 수 있다.
- 다중 클래스 SVM(Hinge) 손실과 Softmax(교차 엔트로피) 손실을 손으로 계산하고 두 손실 함수의 차이를 비교할 수 있다.

## 핵심 개념: 가중치 행렬과 손실 함수

### 모수 접근과 점수 함수

kNN과 달리 **선형 분류기(linear classifier)**는 훈련 데이터의 정보를 가중치 행렬 $\mathbf{W}$와 편향 벡터 $\mathbf{b}$에 압축하는 **모수(parametric) 모델**이다. 입력 이미지가 $D$차원 벡터 $\mathbf{x} \in \mathbb{R}^D$(예: $32 \times 32 \times 3 = 3072$)이고 클래스가 $C$개(예: CIFAR-10에서 $C=10$)일 때 점수 함수는 다음과 같다.

$$
f(\mathbf{x}, \mathbf{W}, \mathbf{b}) = \mathbf{W}\mathbf{x} + \mathbf{b}
$$

여기서 $\mathbf{W} \in \mathbb{R}^{C \times D}$, $\mathbf{b} \in \mathbb{R}^C$이며, 출력 $\mathbf{s} = f(\mathbf{x}, \mathbf{W}, \mathbf{b}) \in \mathbb{R}^C$의 $j$번째 성분 $s_j$가 클래스 $j$에 대한 점수다. 추론 시에는 훈련 데이터를 버리고 $\mathbf{W}, \mathbf{b}$만 있으면 행렬 곱 한 번으로 빠르게 예측한다.

<p class="source">근거: cg-01, 2-14쪽(Linear Classification 및 Parametric Approach)</p>

### 두 가지 해석과 선형 분류기의 한계

1. **시각적 관점(템플릿 매칭)**: $\mathbf{W}$의 각 행은 입력 이미지와 같은 크기($32 \times 32 \times 3$)로 되돌려 볼 수 있으며, 각 클래스의 평균적인 시각 템플릿 역할을 한다. 하지만 클래스당 템플릿을 하나만 학습하므로, 왼쪽을 보는 말과 오른쪽을 보는 말을 동시에 표현하려다 머리가 둘 달린 듯한 흐릿한 템플릿이 만들어진다.
2. **기하학적 관점(초평면)**: 각 클래스의 점수 식 $s_j = \mathbf{w}_j^\top \mathbf{x} + b_j$는 고차원 공간에서 하나의 선형 초평면(2차원에서는 직선)을 정의한다. 따라서 선형 분류기는 공간을 직선(초평면)으로만 나눌 수 있어, 동심원 형태나 XOR처럼 선형 분리 불가능한 분포는 분류하지 못한다.

<p class="source">근거: cg-01, 15-18쪽(Visual/Geometric Viewpoint 및 Hard Cases)</p>

### 다중 클래스 SVM 힌지 손실 (Multiclass SVM Loss)

좋은 $\mathbf{W}$를 고르려면 현재 가중치가 얼마나 나쁜지 수치로 재는 **손실 함수(loss function)**가 필요하다. 한 표본 $(\mathbf{x}_i, y_i)$의 점수 벡터를 $\mathbf{s}$라 할 때, 다중 클래스 SVM 힌지 손실은 정답 클래스 점수 $s_{y_i}$가 오답 클래스 점수 $s_j$보다 안전 마진 $\Delta = 1$ 이상 크기를 요구한다.

![선형 분류기 f(x)=Wx+b의 점수 계산과 Multiclass SVM 힌지 손실 vs Softmax 교차 엔트로피 비교](../../../assets/chapters/computer-graphics/02-linear-classifiers.svg)

$$
L_i = \sum_{j \neq y_i} \max\left(0,\ s_j - s_{y_i} + 1\right)
$$

정답 점수가 모든 오답 점수보다 1 이상 크면 $L_i = 0$이 되어 더 이상 페널티를 주지 않는다. 전체 데이터셋 손실은 모든 표본 손실의 평균에 과적합 방지를 위한 정규화 항 $\lambda R(\mathbf{W})$를 더해 정의한다.

<p class="source">근거: cg-01, 19-26쪽(SVM Hinge Loss 계산). cg-08, 1쪽. cg-12, compute_svm_loss 구현</p>

### Softmax 분류기와 교차 엔트로피 손실

Softmax 분류기는 점수 벡터 $\mathbf{s}$를 지수 함수로 양수로 바꾼 뒤 합이 1인 확률 분포로 정규화하고, 정답 클래스 확률의 음의 로그를 손실로 사용한다.

$$
\begin{aligned}
P(Y = k \mid X = \mathbf{x}_i) &= \frac{e^{s_k}}{\sum_j e^{s_j}} \\
L_i &= -\log P(Y = y_i \mid X = \mathbf{x}_i)
\end{aligned}
$$

실제 구현에서는 $e^{s_k}$의 수치 오버플로를 막기 위해 모든 점수에서 최댓값 $\max_j s_j$를 빼고 계산한다(`cg-12`의 `scores - np.max(scores, axis=1, keepdims=True)`).

| 구분 | 다중 클래스 SVM (Hinge) | Softmax (Cross-Entropy) |
|---|---|---|
| 점수 해석 | 상대적 순위와 마진 비교 | 정규화된 클래스 확률 |
| 최솟값 도달 | 마진 1만 넘기면 손실이 정확히 0 | 정답 확률이 1에 가까워져도 계속 개선 추구 |
| 이상치 민감도 | 마진 만족 시 점수를 더 밀지 않음 | 모든 오답 확률을 0으로 줄이려 계속 기울기 발생 |

<p class="source">근거: cg-01, 27-29쪽(Softmax Classifier). cg-12, softmax_probs와 compute_softmax_loss 구현</p>

<aside class="supplement">

**보충 설명.** Softmax 손실의 점수 벡터에 대한 기울기는 매우 간결하다. $\frac{\partial L_i}{\partial s_k} = p_k - \mathbb{1}(k = y_i)$이므로, 오답 클래스는 예측 확률 $p_k$만큼 점수를 낮추고 정답 클래스는 $1 - p_{y_i}$만큼 점수를 높이는 방향으로 가중치가 갱신된다.

</aside>

## 풀이 예제

### 예제 1: 다중 클래스 SVM 손실 계산

클래스가 3개(고양이, 자동차, 개구리)이고 어떤 입력 이미지 2장의 점수가 다음과 같다고 하자.

- 이미지 1 (정답: 고양이): $\mathbf{s}^{(1)} = [3.5,\ 2.0,\ -1.0]$
- 이미지 2 (정답: 자동차): $\mathbf{s}^{(2)} = [2.4,\ 1.5,\ 0.8]$

마진 $\Delta = 1$일 때 각 이미지의 SVM 손실과 평균 데이터 손실을 구한다.

1. 이미지 1 (정답 점수 $s_0 = 3.5$):
   - 자동차 항: $\max(0,\ 2.0 - 3.5 + 1) = \max(0,\ -0.5) = 0$
   - 개구리 항: $\max(0,\ -1.0 - 3.5 + 1) = \max(0,\ -3.5) = 0$
   - 따라서 $L_1 = 0 + 0 = 0$.
2. 이미지 2 (정답 점수 $s_1 = 1.5$):
   - 고양이 항: $\max(0,\ 2.4 - 1.5 + 1) = \max(0,\ 1.9) = 1.9$
   - 개구리 항: $\max(0,\ 0.8 - 1.5 + 1) = \max(0,\ 0.3) = 0.3$
   - 따라서 $L_2 = 1.9 + 0.3 = 2.2$.
3. 평균 데이터 손실: $L = (0 + 2.2) / 2 = 1.1$.

### 예제 2: Softmax 확률과 손실 계산

한 이미지의 3개 클래스 점수가 $\mathbf{s} = [2.0,\ 1.0,\ 0.0]$이고 정답 클래스가 인덱스 0(점수 2.0)이다.

1. 수치 안정화를 위해 최댓값 $2.0$을 빼면 $\tilde{\mathbf{s}} = [0.0,\ -1.0,\ -2.0]$이다.
2. 지수 값: $e^{0} = 1.000$, $e^{-1} \approx 0.368$, $e^{-2} \approx 0.135$. 합은 $1.503$.
3. 확률: $p_0 \approx 1.000 / 1.503 \approx 0.665$, $p_1 \approx 0.245$, $p_2 \approx 0.090$.
4. 교차 엔트로피 손실(자연로그): $L = -\ln(0.665) \approx 0.408$.

<p class="source">근거: cg-01, 22-29쪽의 SVM/Softmax 계산 절차를 따르되 점수와 수치는 새로 구성</p>

## 자주 틀리는 부분

- **SVM 손실에서 자기 자신 포함**: 합 $\sum_{j \neq y_i}$에서 $j = y_i$를 빼지 않으면 항상 마진 값 $1$이 불필요하게 더해진다.
- **Softmax 지수 오버플로**: 점수가 1000처럼 크면 `np.exp(scores)`가 `inf`가 되어 `NaN`이 발생한다. 반드시 각 행의 최댓값을 뺀 뒤 지수 함수를 적용한다.
- **초기 가중치 손실 검산 누락**: 가중치가 0 근처로 작아 모든 클래스 점수가 거의 같을 때, $C$개 클래스의 초기 Softmax 손실은 약 $\ln C$(예: CIFAR-10은 $\ln 10 \approx 2.30$), SVM 손실은 약 $C - 1$(예: 9)이어야 한다. 구현 디버깅 시 유용한 기준이다.
- **시각 템플릿의 한계 오해**: 선형 분류기에 데이터를 아무리 많이 넣어도 클래스당 템플릿은 1개이므로 비선형 경계는 학습할 수 없다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 임의의 3클래스 점수 벡터가 주어졌을 때 SVM 힌지 손실과 Softmax 손실을 직접 계산하고, 모든 점수에 같은 상수 $c$를 더했을 때 두 손실 값이 모두 변하지 않는 이유를 수식으로 확인해 둔다.

</aside>

## 핵심 요약

- 선형 분류기는 $f(\mathbf{x}, \mathbf{W}, \mathbf{b}) = \mathbf{W}\mathbf{x} + \mathbf{b}$로 클래스별 점수를 계산하는 모수 모델이며, 딥러닝 신경망의 기본 블록이다.
- 클래스당 하나의 템플릿(초평면)만 학습하므로 선형 분리 불가능한 데이터에는 한계가 있다.
- 다중 클래스 SVM은 마진 $1$을 넘기면 손실이 0이 되고, Softmax는 점수를 확률 분포로 바꾼 뒤 정답 확률의 음의 로그를 최소화한다.


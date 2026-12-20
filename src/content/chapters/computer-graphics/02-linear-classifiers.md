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

<div class="callout callout--def" data-label="정의">

kNN과 달리 <mark>**선형 분류기(linear classifier)**</mark>는 훈련 데이터의 정보를 가중치 행렬 $\mathbf{W}$와 편향 벡터 $\mathbf{b}$에 압축하는 <dfn>모수(parametric) 모델</dfn>이다.

</div>

입력 이미지가 $D$차원 벡터 $\mathbf{x} \in \mathbb{R}^D$(예: $32 \times 32 \times 3 = 3072$)이고 클래스가 $C$개(예: CIFAR-10에서 $C=10$)일 때 점수 함수는 다음과 같다.

**왜 선형 분류기인가.** kNN은 예측할 때마다 모든 훈련 데이터를 훑어야 해서 느리고, 훈련 데이터를 버릴 수 없다. 선형 분류기는 훈련 데이터의 정보를 몇 개의 숫자($\mathbf{W}$, $\mathbf{b}$)에 눌러 담고, 예측은 행렬 곱 한 번으로 끝낸다. 학습 단계에 시간을 쓰고 추론 단계를 빠르게 만드는 방향의 전환이다.

<div class="callout callout--key" data-label="공식">

또한 점수를 만드는 함수와 그 점수의 나쁨을 재는 손실 함수와 손실을 줄이도록 $\mathbf{W}$를 바꾸는 최적화로 문제가 쪼개져서, 이 구조가 뒤의 신경망과 CNN에 그대로 이어진다.

$$
f(\mathbf{x}, \mathbf{W}, \mathbf{b}) = \mathbf{W}\mathbf{x} + \mathbf{b}
$$

</div>

여기서 $\mathbf{W} \in \mathbb{R}^{C \times D}$, $\mathbf{b} \in \mathbb{R}^C$이며, 출력 $\mathbf{s} = f(\mathbf{x}, \mathbf{W}, \mathbf{b}) \in \mathbb{R}^C$의 $j$번째 성분 $s_j$가 클래스 $j$에 대한 점수다.

추론 시에는 훈련 데이터를 버리고 $\mathbf{W}, \mathbf{b}$만 있으면 행렬 곱 한 번으로 빠르게 예측한다.

편향을 $\mathbf{W}$ 안으로 합치는 <mark>**편향 트릭**</mark>을 알아 두자.

입력 벡터 끝에 상수 $1$을 하나 더 붙여 $\mathbf{x}' = [\mathbf{x};\, 1] \in \mathbb{R}^{D+1}$로 만들고 $\mathbf{W}' = [\mathbf{W}\ |\ \mathbf{b}] \in \mathbb{R}^{C \times (D+1)}$로 하면 $\mathbf{W}'\mathbf{x}' = \mathbf{W}\mathbf{x} + \mathbf{b}$이다.

CIFAR-10에서 파라미터 수는 $10 \times 3072 + 10 = 30{,}730$개이다. 편향 $b_j$는 입력과 무관하게 클래스 $j$의 점수를 올리거나 내려 클래스별 기본 성향(빈도 차이 등)을 조절한다.

<p class="source">근거: cg-01, 2-14쪽(Linear Classification 및 Parametric Approach)</p>

<div class="callout callout--key" data-label="공식">

작은 숫자로 점수 계산을 직접 해 보자. $4$픽셀짜리 이미지 $\mathbf{x} = [1, 2, 0, 3]$을 클래스 $3$개(고양이, 강아지, 배)로 분류하고, 가중치 행렬과 편향이 다음과 같다고 하자.

$$
\begin{aligned}
\mathbf{W} = \begin{pmatrix} 0.5 & 0.1 & -0.2 & 0.3 \\ -0.1 & 0.4 & 0.2 & 0.1 \\ 0.3 & -0.2 & 0.5 & 0.4 \end{pmatrix}, \qquad
\mathbf{b} = \begin{pmatrix} 0.1 \\ 0.0 \\ -0.3 \end{pmatrix}
\end{aligned}
$$

</div>

점수는 행마다 입력과 내적한 뒤 편향을 더해 얻는다.

- 고양이: $0.5 \cdot 1 + 0.1 \cdot 2 + (-0.2) \cdot 0 + 0.3 \cdot 3 + 0.1 = 0.5 + 0.2 + 0 + 0.9 + 0.1 = 1.7$
- 강아지: $-0.1 + 0.8 + 0 + 0.3 + 0.0 = 1.0$
- 배: $0.3 - 0.4 + 0 + 1.2 - 0.3 = 0.8$

따라서 $\mathbf{s} = [1.7, 1.0, 0.8]$이고 가장 점수가 높은 고양이로 예측한다. 이 점수의 의미는 손실 함수를 정의해야 비로소 "얼마나 좋은가"로 해석된다.

### 두 가지 해석과 선형 분류기의 한계

1. <mark>**시각적 관점(템플릿 매칭)**</mark>: $\mathbf{W}$의 각 행은 입력 이미지와 같은 크기($32 \times 32 \times 3$)로 되돌려 볼 수 있으며, 각 클래스의 평균적인 시각 템플릿 역할을 한다. 하지만 클래스당 템플릿을 하나만 학습하므로, 왼쪽을 보는 말과 오른쪽을 보는 말을 동시에 표현하려다 머리가 둘 달린 듯한 흐릿한 템플릿이 만들어진다.
2. <mark>**기하학적 관점(초평면)**</mark>: 각 클래스의 점수 식 $s_j = \mathbf{w}_j^\top \mathbf{x} + b_j$는 고차원 공간에서 하나의 선형 초평면(2차원에서는 직선)을 정의한다. 따라서 선형 분류기는 공간을 직선(초평면)으로만 나눌 수 있어, 동심원 형태나 XOR처럼 선형 분리 불가능한 분포는 분류하지 못한다.

기하학적 관점을 구체적으로 보자. 2차원 입력에서 클래스 $j$의 점수 $s_j = w_{j1}x_1 + w_{j2}x_2 + b_j$이 $0$이 되는 점들은 직선이고, 점수가 큰 쪽이 그 클래스 영역이다. 두 클래스의 점수가 같은 점들($s_i = s_j$)이 결정 경계이므로 경계는 항상 직선(고차원에서는 초평면)이다.

$\mathbf{W}$와 $\mathbf{b}$를 같은 배수로 키우면 경계의 위치는 같고 점수의 차이만 커진다. 한 클래스가 공간의 두 군데(예: 원 안의 모든 점)에 흩어져 있으면 직선 하나로 둘러쌀 수 없다. XOR 문제($(0,0)$과 $(1,1)$은 한 클래스, $(0,1)$과 $(1,0)$은 다른 클래스)가 대표적인 한계 사례이다.

이를 풀려면 입력의 비선형 변환(특징 변환)이나 비선형 활성화를 가진 여러 층(신경망)이 필요하다.

<p class="source">근거: cg-01, 15-18쪽(Visual/Geometric Viewpoint 및 Hard Cases)</p>

### 다중 클래스 SVM 힌지 손실 (Multiclass SVM Loss)

좋은 $\mathbf{W}$를 고르려면 현재 가중치가 얼마나 나쁜지 수치로 재는 <mark>**손실 함수(loss function)**</mark>가 필요하다.

한 표본 $(\mathbf{x}_i, y_i)$의 점수 벡터를 $\mathbf{s}$라 할 때, 다중 클래스 SVM 힌지 손실은 정답 클래스 점수 $s_{y_i}$가 오답 클래스 점수 $s_j$보다 안전 마진 $\Delta = 1$ 이상 크기를 요구한다.

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. Multiclass SVM과 Softmax</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">Multiclass SVM (힌지 손실)</th><th scope="col">Softmax (교차 엔트로피)</th></tr></thead><tbody><tr><td>정답 점수가 오답보다 마진 Δ 이상 크면 손실 0</td><td>점수를 확률로 바꾼다</td></tr><tr><td>L_i = Σ max(0, s_j − s_y + Δ)</td><td>L_i = −log(e^(s_y) / Σ e^(s_j))</td></tr><tr><td>마진만 넘으면 더 안 따진다</td><td>정답 확률을 1에 가깝게 계속 밀어붙인다</td></tr></tbody></table></div>
</div>
<figcaption>둘 다 f = Wx + b 위에서 쓴다. 점수 s는 클래스별 선형 점수다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
L_i = \sum_{j \neq y_i} \max\left(0,\ s_j - s_{y_i} + 1\right)
$$

</div>

정답 점수가 모든 오답 점수보다 1 이상 크면 $L_i = 0$이 되어 더 이상 페널티를 주지 않는다. 전체 데이터셋 손실은 모든 표본 손실의 평균에 과적합 방지를 위한 정규화 항 $\lambda R(\mathbf{W})$를 더해 정의한다.

마진 $1$의 의미를 짚어 두자. 마진이 $1$인 이유는 임의의 상수가 아니라, $\mathbf{W}$의 크기를 곱으로 키우면 점수 차이도 따라서 커지므로 마진의 절댓값 자체는 중요하지 않기 때문이다. 정규화 항은 $\mathbf{W}$가 무한히 커지는 것을 막아 이 마진이 의미를 갖게 한다. 정규화의 효과는 다음 예로 확인한다.

입력 $\mathbf{x} = [1, 1, 1, 1]$에서 $\mathbf{w}_1 = [1, 0, 0, 0]$과 $\mathbf{w}_2 = [0.25, 0.25, 0.25, 0.25]$는 점수가 모두 $1$로 같다.

그러나 L2 정규화 $R(\mathbf{W}) = \sum w^2$는 $\mathbf{w}_1$이 $1$, $\mathbf{w}_2$가 $0.25$이므로 정규화는 가중치가 한 픽셀에 쏠린 $\mathbf{w}_1$보다 여러 픽셀에 고르게 퍼진 $\mathbf{w}_2$를 선호한다. 이렇게 일부 픽셀에 의존하지 않게 해서 일반화를 돕는다.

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

Softmax를 직관적으로 읽으면 "점수를 비율로 바꾸는 장치"이다. 지수 함수가 점수의 작은 차이를 비율의 큰 차이로 증폭하고, 모든 값을 양수로 만들며, 합으로 나누어 확률이 되게 한다. 점수에 같은 상수 $c$를 더하면 분자와 분모에 $e^c$가 똑같이 곱해져 확률이 변하지 않으므로, 최댓값을 빼는 안정화가 결과를 바꾸지 않는다.

정답 확률 $p$에 대해 손실 $-\ln p$는 $p = 1$이면 $0$, $p = 0.5$이면 약 $0.69$, $p = 0.1$이면 약 $2.30$, $p \to 0$이면 무한대이다. 확신을 가지고 틀린 예측에 매우 큰 벌점을 준다.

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

<div class="callout callout--ex" data-label="풀이">

클래스가 3개(고양이, 자동차, 개구리)이고 어떤 입력 이미지 2장의 점수가 다음과 같다고 하자.

- 이미지 1 (정답: 고양이): $\mathbf{s}^{(1)} = [3.5,\ 2.0,\ -1.0]$
- 이미지 2 (정답: 자동차): $\mathbf{s}^{(2)} = [2.4,\ 1.5,\ 0.8]$

마진 $\Delta = 1$일 때 각 이미지의 <mark>SVM 손실</mark>과 평균 데이터 손실을 구한다.

1. 이미지 1 (정답 점수 $s_0 = 3.5$):
   - 자동차 항: $\max(0,\ 2.0 - 3.5 + 1) = \max(0,\ -0.5) = 0$
   - 개구리 항: $\max(0,\ -1.0 - 3.5 + 1) = \max(0,\ -3.5) = 0$
   - 따라서 $L_1 = 0 + 0 = 0$.
2. 이미지 2 (정답 점수 $s_1 = 1.5$):
   - 고양이 항: $\max(0,\ 2.4 - 1.5 + 1) = \max(0,\ 1.9) = 1.9$
   - 개구리 항: $\max(0,\ 0.8 - 1.5 + 1) = \max(0,\ 0.3) = 0.3$
   - 따라서 $L_2 = 1.9 + 0.3 = 2.2$.
3. 평균 데이터 손실: $L = (0 + 2.2) / 2 = 1.1$.

</div>

### 예제 2: Softmax 확률과 손실 계산

<div class="callout callout--ex" data-label="풀이">

한 이미지의 3개 클래스 점수가 $\mathbf{s} = [2.0,\ 1.0,\ 0.0]$이고 정답 클래스가 인덱스 0(점수 2.0)이다.

1. 수치 안정화를 위해 최댓값 $2.0$을 빼면 $\tilde{\mathbf{s}} = [0.0,\ -1.0,\ -2.0]$이다.
2. 지수 값: $e^{0} = 1.000$, $e^{-1} \approx 0.368$, $e^{-2} \approx 0.135$. 합은 $1.503$.
3. 확률: $p_0 \approx 1.000 / 1.503 \approx 0.665$, $p_1 \approx 0.245$, $p_2 \approx 0.090$.
4. <mark>교차 엔트로피</mark> 손실(자연로그): $L = -\ln(0.665) \approx 0.408$.

</div>

### 예제 3: 같은 점수로 두 손실 비교

<div class="callout callout--ex" data-label="풀이">

앞 절의 점수 $\mathbf{s} = [1.7, 1.0, 0.8]$(고양이, 강아지, 배)에서 정답이 고양이일 때와 강아지일 때를 비교하자.

1. 정답이 고양이: SVM 손실은 $\max(0, 1.0 - 1.7 + 1) + \max(0, 0.8 - 1.7 + 1) = 0.3 + 0.1 = 0.4$.
2. <mark>Softmax</mark>: $e^{1.7} \approx 5.474$, $e^{1.0} \approx 2.718$, $e^{0.8} \approx 2.226$, 합 $\approx 10.418$. $p_{\text{고양이}} = 5.474 / 10.418 \approx 0.525$이고 손실은 $-\ln 0.525 \approx 0.644$.
3. 정답이 강아지: SVM 손실은 $\max(0, 1.7 - 1.0 + 1) + \max(0, 0.8 - 1.0 + 1) = 1.7 + 0.8 = 2.5$.
4. Softmax: $p_{\text{강아지}} = 2.718 / 10.418 \approx 0.261$이고 손실은 $-\ln 0.261 \approx 1.34$. 정답일 때의 손실이 낮고 오답일 때 높다는 방향은 같다.

</div>

### 예제 4: 마진을 넘어도 Softmax는 계속 개선

<div class="callout callout--ex" data-label="풀이">

점수 $[10, 9, 9]$에서 정답이 첫 클래스라고 하자.

1. SVM 손실: $\max(0, 9 - 10 + 1) \times 2 = 0$. 정답이 마진 $1$ 이상 앞서서 손실이 정확히 $0$이다.
2. Softmax: $e^{10} \approx 22026$, $e^{9} \approx 8103$이므로 합은 $22026 + 2 \times 8103 \approx 38232$. $p \approx 0.576$이고 손실은 $-\ln 0.576 \approx 0.55$.
3. SVM은 이 표본에서 더 학습할 것이 없지만 Softmax는 정답 확률을 $1$에 가깝게 밀어 올리려고 계속 기울기를 만든다.
4. 점수를 $[10, 10, 9]$로 바꾸면 SVM 손실은 $\max(0, 10 - 10 + 1) + 0 = 1$이 되어 마진 위반을 수치로 바로 보여 준다.

</div>

### 예제 5: Softmax 기울기의 값

<div class="callout callout--ex" data-label="풀이">

예제 3의 점수에서 정답이 고양이일 때 점수에 대한 기울기를 구하자. 확률은 $p = [0.525, 0.261, 0.214]$이다.

1. 공식 $\partial L / \partial s_k = p_k - \mathbb{1}(k = y)$를 쓴다.
2. 고양이: $0.525 - 1 = -0.475$. 강아지: $0.261$. 배: $0.214$.
3. 기울기를 모두 더하면 $-0.475 + 0.261 + 0.214 = 0$이다. 확률의 합이 $1$이므로 항상 $0$이 된다.
4. 기울기 하강으로 점수가 $-$ 기울기 방향으로 움직이면 고양이 점수는 올라가고 강아지와 배의 점수는 내려가 정답 확률이 커진다.

</div>

<p class="source">근거: cg-01, 22-29쪽의 SVM/Softmax 계산 절차를 따르되 점수와 수치는 새로 구성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- <mark>**SVM 손실에서 자기 자신 포함**</mark>: 합 $\sum_{j \neq y_i}$에서 $j = y_i$를 빼지 않으면 항상 마진 값 $1$이 불필요하게 더해진다.
- <mark>**Softmax 지수 오버플로**</mark>: 점수가 1000처럼 크면 `np.exp(scores)`가 `inf`가 되어 `NaN`이 발생한다. 반드시 각 행의 최댓값을 뺀 뒤 지수 함수를 적용한다.
- **초기 가중치 손실 검산 누락**: 가중치가 0 근처로 작아 모든 클래스 점수가 거의 같을 때, $C$개 클래스의 초기 Softmax 손실은 약 $\ln C$(예: CIFAR-10은 $\ln 10 \approx 2.30$), SVM 손실은 약 $C - 1$(예: 9)이어야 한다. 구현 디버깅 시 유용한 기준이다.
- **시각 템플릿의 한계 오해**: 선형 분류기에 데이터를 아무리 많이 넣어도 클래스당 템플릿은 1개이므로 비선형 경계는 학습할 수 없다.
- **SVM 손실과 Softmax 손실을 직접 비교**: 두 손실의 크기는 척도가 달라 직접 비교할 수 없다. 같은 모델과 같은 점수에서 어느 쪽이 학습에 유리한지가 아니라, 각 손실이 어떤 성질을 강조하는지를 비교한다.
- **정규화 항을 손실 평균에서 누락**: 전체 손실은 데이터 손실의 평균에 $\lambda R(\mathbf{W})$를 더한 값이다. 정규화 항은 표본 수로 나누지 않는다.
- <mark>**점수를 확률로 읽기**</mark>: 선형 분류기의 점수는 음수일 수도 있고 합이 $1$이 아니다. 확률로 읽으려면 Softmax를 거쳐야 한다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 임의의 3클래스 점수 벡터가 주어졌을 때 SVM 힌지 손실과 Softmax 손실을 직접 계산하고, 모든 점수에 같은 상수 $c$를 더했을 때 두 손실 값이 모두 변하지 않는 이유를 수식으로 확인해 둔다.

</aside>

## 핵심 요약

- 선형 분류기는 $f(\mathbf{x}, \mathbf{W}, \mathbf{b}) = \mathbf{W}\mathbf{x} + \mathbf{b}$로 클래스별 점수를 계산하는 모수 모델이며, 딥러닝 신경망의 기본 블록이다.
- 클래스당 하나의 템플릿(초평면)만 학습하므로 선형 분리 불가능한 데이터에는 한계가 있다.
- 다중 클래스 SVM은 마진 $1$을 넘기면 손실이 0이 되고, Softmax는 점수를 확률 분포로 바꾼 뒤 정답 확률의 음의 로그를 최소화한다.

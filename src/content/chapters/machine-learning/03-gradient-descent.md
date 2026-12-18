---
title: 3 경사하강법
subject: machine-learning
order: 3
summary: 선형 회귀의 MSE 비용 함수, 경사하강법과 학습률, 다중 선형 회귀 벡터 갱신과 정규방정식, 다항 회귀와 L2/L1 정규화를 이해한다.
coverage: mixed
sources:
  - { id: ml-03, pages: "1-36" }
  - { id: ml-18 }
  - { id: ml-25 }
  - { id: ml-40 }
  - { id: ml-43, pages: "1-13" }
---

## 이 단원에서 배울 것

- 선형 회귀 모델과 평균제곱오차(MSE) 비용 함수의 편미분을 유도하고 경사하강법(GD) <mark>갱신식</mark>을 쓸 수 있다.
- 학습률 $\alpha$가 너무 작거나 너무 클 때 발생하는 수렴 거동과 확률적 경사하강법(SGD)의 <mark>차이</mark>를 설명할 수 있다.
- <mark>다중 선형</mark> 회귀의 행렬 표현, 정규방정식(Closed-Form Solution), 다항 회귀, 그리고 L2(Ridge) 및 L1(Lasso) 정규화 비용 함수를 계산할 수 있다.

## 핵심 개념

### 선형 회귀와 MSE 비용 함수, 그리고 경사하강법의 직관

주택 면적 $x$로부터 가격 $y$를 예측하는 가장 단순한 모델이 **<mark>단순 선형 회귀</mark>** $\hat{y} = w x + b$다. 수많은 직선 $(w, b)$ 중에서 "어느 직선이 데이터를 가장 잘 설명하는가?"를 객관적으로 재기 위해, $M$개의 훈련 샘플 $\{(x^{(i)}, y^{(i)})\}_{i=1}^M$에 대한 예측 오차 제곱의 평균인 **평균제곱오차(Mean Squared Error, MSE)** 비용 함수를 정의한다.

![볼록한 MSE 비용 함수 곡면 위 경사하강법 수렴 과정과 Ridge(L2) vs Lasso(L1) 정규화 비교](../../../assets/chapters/machine-learning/03-gradient-descent.svg)

$$
J(w, b) = \frac{1}{2M} \sum_{i=1}^{M} \bigl(\hat{y}^{(i)} - y^{(i)}\bigr)^2
$$

왜 절댓값 $\lvert \hat{y} - y \rvert$ 대신 제곱을 쓸까? (1) 부호가 상쇄되지 않고 큰 오차에 더 큰 벌점을 주며, (2) 모든 곳에서 매끄럽게 미분 가능하고, (3) $(w, b)$에 대한 아래로 볼록한 포물면(**<mark>볼록 함수, Convex Function</mark>**)이 되어 지역 최솟값 함정 없이 **<mark>유일한 전역 최솟값</mark>**이 존재하기 때문이다! (앞 계수에 $\frac{1}{2}$을 붙이면 미분할 때 제곱의 $2$와 약분되어 깔끔해지며 최솟값의 위치는 변하지 않는다.)

**<mark>경사하강법(Gradient Descent, GD)</mark>**은 짙은 안개가 낀 산속에서 가장 낮은 골짜기를 찾아 내려가는 등산객과 같다. 현재 위치 $(w, b)$에서 발밑의 경사(**기울기, Gradient**)를 재고, 오르막의 **정반대 방향(내리막)**으로 보폭(**학습률 $\alpha$**)만큼 한 걸음씩 반복 이동한다.

$$
\begin{aligned}
\frac{\partial J}{\partial w} &= \frac{1}{M}\sum_{i=1}^{M} \bigl(\hat{y}^{(i)} - y^{(i)}\bigr) x^{(i)}, \qquad
\frac{\partial J}{\partial b} = \frac{1}{M}\sum_{i=1}^{M} \bigl(\hat{y}^{(i)} - y^{(i)}\bigr) \\
w &\leftarrow w - \alpha \frac{\partial J}{\partial w}, \qquad
b \leftarrow b - \alpha \frac{\partial J}{\partial b}
\end{aligned}
$$

- 기울기가 양수($> 0$, 오른쪽이 오르막)이면 `w - 양수`로 **왼쪽**으로 내려가고, 기울기가 음수($< 0$, 왼쪽이 오르막)이면 `w - 음수 = w + 양수`로 **오른쪽**으로 내려간다.
- **학습률 $\alpha$의 역할**:
  - $\alpha$가 너무 작으면: 한 걸음이 지나치게 짧아 수렴까지 수만 번 반복해야 한다.
  - $\alpha$가 너무 크면: 골짜기 바닥을 훌쩍 건너뛰어 반대편 더 높은 벽으로 올라타며 진동하거나 비용이 $\infty$로 **발산(Diverge)**한다.

기울기를 구할 때 몇 개의 샘플을 쓰느냐에 따라 세 변형으로 나뉜다.

| 방식 | 1회 갱신에 쓰는 샘플 수 | 장점 | 단점 |
|---|---|---|---|
| **배치 GD (Batch GD)** | 전체 $M$개 | 매 스텝 정확한 기울기로 매끄럽게 수렴 | $M$이 수백만 개면 1스텝조차 매우 느리고 메모리 과다 |
| **확률적 GD (SGD)** | 무작위 **1개** | 스텝당 속도가 극히 빠름, 노이즈 덕분에 비볼록 지역 최솟값 탈출 유리 | 손실이 심하게 출렁이고 정확한 최솟값 주변에서 계속 진동 |
| **미니배치 SGD** | 작은 묶음 **$B$개** (예: 32~256) | GPU 행렬 병렬화 효율 + 안정적 수렴의 **실무 표준** | 배치 크기 $B$ 하이퍼파라미터 추가 |

<p class="source">근거: ml-03, 5-17쪽. ml-18, 3주차 경사하강법 실습</p>

### 다중 선형 회귀의 벡터화와 정규방정식(Closed-Form Solution)

특성이 $N$개인 다중 선형 회귀 $\hat{y} = w_1 x_1 + \dots + w_N x_N + b$는 설계 행렬 $\mathbf{X} \in \mathbb{R}^{M \times N}$과 가중치 벡터 $\mathbf{w} \in \mathbb{R}^N$으로 묶으면 `for` 루프 없이 행렬 곱 한 번으로 모든 편미분을 동시 계산한다.

$$
\nabla_{\mathbf{w}} J = \frac{1}{M} \mathbf{X}^\top (\hat{\mathbf{y}} - \mathbf{y}), \qquad
\frac{\partial J}{\partial b} = \frac{1}{M} \sum_{i=1}^M (\hat{y}^{(i)} - y^{(i)})
$$

편향 $b$까지 $\tilde{\mathbf{w}} = [b, w_1, \dots, w_N]^\top$로 합치고 $\tilde{\mathbf{X}} \in \mathbb{R}^{M \times (N+1)}$(첫 열이 모두 `1`)로 쓰면, 최솟값 조건 $\nabla_{\tilde{\mathbf{w}}} J = \mathbf{0}$을 대수적으로 바로 풀어 반복 없이 단번에 해를 얻는 **정규방정식(Normal Equation / Closed-Form Solution)**이 유도된다.

$$
\tilde{\mathbf{w}}^* = (\tilde{\mathbf{X}}^\top \tilde{\mathbf{X}})^{-1} \tilde{\mathbf{X}}^\top \mathbf{y}
$$

| 비교 항목 | 경사하강법 (GD / SGD) | 정규방정식 (Normal Equation) |
|---|---|---|
| 학습률 $\alpha$ 및 반복 횟수 | 직접 설정 및 튜닝 필요 | **필요 없음** (한 번에 정확한 해) |
| 특성 스케일링 | 수렴 속도를 위해 **필수** | 필요 없음 |
| 계산 복잡도 (특성 $N$ 기준) | 스텝당 $O(MN)$ $\to$ **$N$이 매우 커도 확장 가능** | 역행렬 계산에 **$O(N^3)$** $\to$ $N > 10{,}000$이면 매우 느림 |
| 특이 행렬($\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}}$ 역행렬 불가) | 문제없이 동작 | 역행렬 계산 불가 (의사역행렬 또는 L2 정규화 필요) |

<p class="source">근거: ml-03, 18-30쪽</p>

### 다항 회귀와 L2(Ridge) vs L1(Lasso) 정규화

데이터가 직선이 아니라 곡선 패턴을 띠면, 기존 특성 $x$로부터 $x^2, x^3, \dots, x^d$ 같은 거듭제곱 특성을 새로 만들어 다중 선형 회귀에 넣는 **다항 회귀(Polynomial Regression)**를 쓴다. 입력 $x$에 대해서는 곡선(비선형)이지만, 추정 대상인 가중치 $\mathbf{w}$에 대해서는 여전히 1차 선형 결합이므로 경사하강법과 정규방정식이 그대로 적용된다.

하지만 차수 $d$를 높이면 곡선이 훈련 점의 잡음을 억지로 통과하려 하면서 가중치 $w_j$가 $+10{,}000$, $-9{,}800$처럼 비정상적으로 커지는 **과적합**이 발생한다. **정규화(Regularization)**는 비용 함수에 **"가중치 크기 자체에 대한 벌점(Penalty)"**을 더해 모델이 오차도 줄이면서 동시에 가중치도 작고 부드럽게 유지하도록 강제한다. (절편/편향 $b$는 곡선의 굴곡 복잡도와 무관하므로 벌점에서 제외한다.)

| 정규화 방식 | 비용 함수 $J(\mathbf{w}, b)$ | 기울기 변화 및 기하학적 효과 | 실무 활용 특징 |
|---|---|---|---|
| **L2 정규화 (Ridge)** | $\frac{1}{2M}\sum(\hat{y}^{(i)}-y^{(i)})^2 + \frac{\lambda}{2}\sum_{j=1}^N w_j^2$ | 기울기에 $+\lambda w_j$ 추가 $\to$ 갱신 시 $w_j \leftarrow (1-\alpha\lambda)w_j - \dots$ (**Weight Decay**). 가중치를 0에 가깝게 고르게 축소 | 상관관계가 높은 특성이 많을 때 안정적, 거의 모든 특성을 부드럽게 유지 |
| **L1 정규화 (Lasso)** | $\frac{1}{2M}\sum(\hat{y}^{(i)}-y^{(i)})^2 + \lambda\sum_{j=1}^N \lvert w_j \rvert$ | 마름모 제약 영역의 꼭짓점(축 위)에서 등고선과 만나 불필요한 가중치를 **정확히 0**으로 만듦 | **희소 모델(Sparsity)** 생성, **자동 특성 선택(Feature Selection)** 효과 |

정규화 계수 $\lambda \ge 0$이 `0`이면 일반 선형 회귀와 같고, $\lambda$가 너무 크면 모든 가중치가 0에 가까워져 **과소적합**된다.

<p class="source">근거: ml-03, 31-36쪽. ml-40, L2 정규화 MSE 및 SGD 갱신 기출 유형</p>

<aside class="supplement">

**보충 설명.** MSE 앞에 $\frac{1}{M}$을 쓰는 표기에서는 L2 벌점을 $\lambda \sum w_j^2$ 또는 $\frac{\lambda}{M}\sum w_j^2$로 쓰기도 한다. 시험이나 구현 문제를 풀 때는 주어진 비용 함수의 상수 계수($\frac{1}{2M}$인지 $\frac{1}{M}$인지, $\lambda$에 $1/2$가 붙는지)를 먼저 확인하고 그대로 미분하는 것이 안전하다.

</aside>

## 풀이 예제

### 예제 1: 다중 선형 회귀 SGD 1스텝 손계산과 학습률 안정성 확인

모델 $\hat{y} = w_1 x_1 + w_2 x_2 + b$, 초기 $w_1 = 0.5, w_2 = -0.5, b = 1.0$, 학습률 $\alpha = 0.1$.
단일 샘플 $\mathbf{x} = (2, 4)$, $y = 5$, 손실 $L = \frac{1}{2}(\hat{y} - y)^2$.

1. **<mark>순전파 예측</mark>**: $\hat{y} = 0.5(2) + (-0.5)(4) + 1.0 = 1.0 - 2.0 + 1.0 = 0.0$.
2. **<mark>오차</mark>**: $e = \hat{y} - y = 0.0 - 5.0 = -5.0$. (예측이 정답보다 5만큼 작다.)
3. **<mark>편미분 계산</mark>**:
   - $\frac{\partial L}{\partial w_1} = e \cdot x_1 = (-5.0)(2) = -10.0$
   - $\frac{\partial L}{\partial w_2} = e \cdot x_2 = (-5.0)(4) = -20.0$
   - $\frac{\partial L}{\partial b} = e \cdot 1 = -5.0$
4. **동시 갱신 ($\theta \leftarrow \theta - \alpha \nabla L$)**:
   - $w_1 \leftarrow 0.5 - 0.1(-10.0) = \mathbf{1.5}$
   - $w_2 \leftarrow -0.5 - 0.1(-20.0) = \mathbf{1.5}$
   - $b \leftarrow 1.0 - 0.1(-5.0) = \mathbf{1.5}$
5. **갱신 후 검산(학습률의 민감도 확인)**:
   - 새 예측값 $\hat{y}_{\text{new}} = 1.5(2) + 1.5(4) + 1.5 = 10.5$, 새 오차 $10.5 - 5.0 = +5.5$.
   - 오차 크기가 `5.0 -> 5.5`로 오히려 반대편으로 살짝 넘어갔다! 이유는 증강 입력 벡터 $(2, 4, 1)$의 제곱 노름이 $2^2 + 4^2 + 1^2 = 21$이어서 1스텝 안정 조건 $\alpha < 2/21 \approx 0.095$를 $\alpha = 0.1$이 살짝 넘었기 때문이다. 만약 $\alpha = 0.04$를 썼다면 $\hat{y}_{\text{new}} = 0.0 + 0.04(21)(5.0) = 4.2$로 목표 `5.0`에 부드럽게 다가간다.

### 예제 2: L2 정규화가 포함된 MSE 비용 함수와 기울기 손계산

샘플 2개 $(x^{(1)}=1, y^{(1)}=3)$, $(x^{(2)}=2, y^{(2)}=5)$, 현재 $w = 1$, $b = 1$, $\lambda = 0.4$.
비용 함수: $J(w, b) = \frac{1}{2M}\sum_{i=1}^2 (\hat{y}^{(i)} - y^{(i)})^2 + \frac{\lambda}{2} w^2$ ($M = 2$).

1. **예측과 오차**:
   - 샘플 1: $\hat{y}^{(1)} = 1(1) + 1 = 2 \implies e^{(1)} = 2 - 3 = -1$.
   - 샘플 2: $\hat{y}^{(2)} = 1(2) + 1 = 3 \implies e^{(2)} = 3 - 5 = -2$.
2. **총 비용 계산**:
   - 데이터 손실: $\frac{1}{2 \cdot 2}\bigl((-1)^2 + (-2)^2\bigr) = \frac{1 + 4}{4} = 1.25$.
   - L2 벌점 (편향 $b$ 제외!): $\frac{0.4}{2}(1^2) = 0.20$.
   - 합계: $J(1, 1) = 1.25 + 0.20 = \mathbf{1.45}$.
3. **편미분(기울기) 계산**:
   - $\frac{\partial J}{\partial w} = \frac{1}{2}\bigl((-1)(1) + (-2)(2)\bigr) + 0.4(1) = \frac{-5}{2} + 0.4 = -2.5 + 0.4 = \mathbf{-2.1}$. (데이터 기울기 `-2.5`를 L2 항 `+0.4`가 살짝 끌어당겨 가중치 폭증을 억제한다!)
   - $\frac{\partial J}{\partial b} = \frac{1}{2}\bigl((-1) + (-2)\bigr) = \mathbf{-1.5}$ (편향에는 $+\lambda b$가 붙지 않는다!).

<p class="source">근거: ml-03, 14-24쪽 및 32-36쪽. ml-40, L2 정규화 MSE 및 SGD 갱신 기출 유형을 새 수치로 재구성</p>

<aside class="supplement">

**보충 설명.** `ml-40`(중간고사 기출 메모)에 L2 정규화를 적용한 MSE 비용 계산과 SGD로 $w_0, w_1, b$를 갱신하는 문제가 기록되어 있다. 연습 포인트: 갱신식에서 부호 `w - alpha * grad`를 실수로 `+`로 쓰거나, 오차를 `(y - y_hat)`으로 써 놓고 `-`를 또 붙여 부호가 뒤집히는 실수를 반드시 검산한다.

</aside>

## 자주 틀리는 부분

- **<mark>오차 부호</mark>(`y_hat - y` vs `y - y_hat`) 뒤집힘**: $\frac{\partial}{\partial w}\frac{1}{2}(\hat{y}-y)^2 = (\hat{y}-y)x$이므로 갱신식은 $w \leftarrow w - \alpha(\hat{y}-y)x$다. 직관 검산법: 예측 $\hat{y}$가 정답 $y$보다 작고($\hat{y}-y < 0$) 입력 $x > 0$이면, 예측을 키워야 하므로 $w$가 **<mark>커져야</mark>** 한다! 갱신 후 부호가 상식에 맞는지 항상 1초 검산한다.
- **<mark>편향 $b$까지 정규화 벌점에 포함</mark>**: L1/L2 정규화는 기울기 가중치 $w_1, \dots, w_N$에만 적용하고 절편 $b$는 제외하는 것이 표준이다.
- **<mark>비동기(순차) 갱신 버그</mark>**: 배치 GD에서 $w$를 먼저 바꾼 뒤 바뀐 $w$로 $\hat{y}$를 다시 계산해 $b$를 갱신하면 잘못된 기울기다. 현재 $(w, b)$에서 모든 편미분을 먼저 계산한 뒤 **동시에** 갱신해야 한다.
- **특성 스케일 차이를 방치한 채 경사하강법 실행**: 특성 $x_1 \in [0, 1]$과 $x_2 \in [0, 10{,}000]$을 그대로 넣으면 비용 함수 등고선이 가늘고 긴 타원이 되어 경사하강법이 벽을 튕기며 지그재그로 극심하게 느려진다. 반드시 표준화를 선행한다.

<aside class="supplement">

**보충 설명.** L2 정규화가 추가된 정규방정식은 $\tilde{\mathbf{w}}^* = (\tilde{\mathbf{X}}^\top \tilde{\mathbf{X}} + \lambda \mathbf{I}')^{-1}\tilde{\mathbf{X}}^\top \mathbf{y}$ (여기서 $\mathbf{I}'$은 편향에 해당하는 `(0,0)` 원소가 `0`인 단위행렬)로 쓸 수 있으며, $\lambda > 0$이면 역행렬이 항상 존재한다.

</aside>

## 핵심 요약

- <mark>선형</mark> 회귀는 볼록한 MSE 비용 함수 $J(w, b) = \frac{1}{2M}\sum(\hat{y}^{(i)}-y^{(i)})^2$를 최소화하며, 경사하강법은 음의 기울기 방향으로 학습률 $\alpha$만큼 동시 갱신한다.
- <mark>배치</mark> GD(전체), SGD(1개), 미니배치 SGD($B$개)는 수렴 안정성과 계산 속도 사이의 트레이드오프가 있으며, 학습률 $\alpha$가 너무 크면 발산한다.
- <mark>다중 선형</mark> 회귀는 $\frac{1}{M}\mathbf{X}^\top(\hat{\mathbf{y}}-\mathbf{y})$로 벡터화하며, 특성 수 $N$이 작으면 정규방정식 $(\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}})^{-1}\tilde{\mathbf{X}}^\top\mathbf{y}$로 닫힌 해를 구할 수 있다.
- <mark>다항</mark> 회귀의 과적합은 편향 $b$를 제외한 가중치에 벌점을 주는 L2 정규화(Ridge, 가중치 축소)와 L1 정규화(Lasso, 가중치 0 유도 및 특성 선택)로 억제한다.

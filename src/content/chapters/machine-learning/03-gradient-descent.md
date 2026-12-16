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

- 선형 회귀 모델과 평균제곱오차(MSE) 비용 함수의 편미분을 유도하고 경사하강법(GD) 갱신식을 쓸 수 있다.
- 학습률 $\alpha$가 너무 작거나 너무 클 때 발생하는 수렴 거동과 확률적 경사하강법(SGD)의 차이를 설명할 수 있다.
- 다중 선형 회귀의 행렬 표현, 정규방정식(Closed-Form Solution), 다항 회귀, 그리고 L2(Ridge) 및 L1(Lasso) 정규화 비용 함수를 계산할 수 있다.

## 핵심 개념

### 선형 회귀와 MSE 비용 함수, 경사하강법

단순 선형 회귀는 입력 $x$로부터 연속 출력 $\hat{y} = w x + b$를 예측한다. $M$개의 훈련 샘플 $\{(x^{(i)}, y^{(i)})\}_{i=1}^M$에 대해 예측 오차를 재는 대표 비용 함수는 **평균제곱오차(MSE)**다.

![볼록한 MSE 비용 함수 곡면 위 경사하강법 수렴 과정과 Ridge(L2) vs Lasso(L1) 정규화 비교](../../../assets/chapters/machine-learning/03-gradient-descent.svg)

$$
J(w, b) = \frac{1}{2M} \sum_{i=1}^{M} \bigl(\hat{y}^{(i)} - y^{(i)}\bigr)^2
$$

(강의나 교재에 따라 앞 계수를 $\frac{1}{M}$ 또는 $\frac{1}{2M}$로 쓰며, $\frac{1}{2M}$를 쓰면 미분 시 제곱의 $2$가 약분되어 식이 깔끔해진다.)

**경사하강법(Gradient Descent)**은 비용 함수 $J$의 기울기(gradient) 반대 방향으로 파라미터를 조금씩 이동해 최솟값을 찾는다.

$$
\begin{aligned}
\frac{\partial J}{\partial w} &= \frac{1}{M}\sum_{i=1}^{M} \bigl(\hat{y}^{(i)} - y^{(i)}\bigr) x^{(i)}, \qquad
\frac{\partial J}{\partial b} = \frac{1}{M}\sum_{i=1}^{M} \bigl(\hat{y}^{(i)} - y^{(i)}\bigr) \\
w &\leftarrow w - \alpha \frac{\partial J}{\partial w}, \qquad
b \leftarrow b - \alpha \frac{\partial J}{\partial b}
\end{aligned}
$$

- **학습률 $\alpha$가 너무 작으면**: 최솟값에 도달하기까지 반복 횟수가 지나치게 많아진다.
- **학습률 $\alpha$가 너무 크면**: 최솟값을 건너뛰며 진동하거나 비용이 무한대로 발산(diverge)한다.

전체 $M$개 샘플의 평균 기울기를 한 번에 쓰는 방식을 **배치 경사하강법(Batch GD)**, 샘플 1개마다 즉시 갱신하는 방식을 **확률적 경사하강법(SGD)**, 작은 묶음 $B$개마다 갱신하는 방식을 **미니배치 SGD**라 한다. 선형 회귀의 MSE는 볼록(convex) 함수이므로 적절한 학습률에서 전역 최솟값으로 수렴한다.

<p class="source">근거: ml-03, 5-17쪽. ml-18, 3주차 경사하강법 실습</p>

### 다중 선형 회귀와 정규방정식(Closed-Form)

특성이 $N$개인 다중 선형 회귀에서는 설계 행렬 $\mathbf{X} \in \mathbb{R}^{M \times N}$, 가중치 벡터 $\mathbf{w} \in \mathbb{R}^N$, 오차 벡터 $\mathbf{e} = \mathbf{X}\mathbf{w} + b\mathbf{1} - \mathbf{y}$를 써서 기울기를 행렬 곱 한 번으로 계산한다.

$$
\nabla_{\mathbf{w}} J = \frac{1}{M} \mathbf{X}^\top (\hat{\mathbf{y}} - \mathbf{y}), \qquad
\frac{\partial J}{\partial b} = \frac{1}{M} \sum_{i=1}^M (\hat{y}^{(i)} - y^{(i)})
$$

편향을 흡수한 증강 행렬 $\tilde{\mathbf{X}} \in \mathbb{R}^{M \times (N+1)}$(첫 열이 모두 1)을 쓰고 $\nabla_{\tilde{\mathbf{w}}} J = \mathbf{0}$을 직접 풀면 반복 없이 한 번에 해를 얻는 **정규방정식(Closed-Form Solution)**이 나온다.

$$
\tilde{\mathbf{w}}^* = (\tilde{\mathbf{X}}^\top \tilde{\mathbf{X}})^{-1} \tilde{\mathbf{X}}^\top \mathbf{y}
$$

정규방정식은 학습률을 고를 필요가 없지만 역행렬 계산이 $O(N^3)$이므로 특성 수 $N$이 매우 크거나 $\tilde{\mathbf{X}}^\top \tilde{\mathbf{X}}$가 특이 행렬일 때는 경사하강법이 유리하다.

<p class="source">근거: ml-03, 18-30쪽</p>

### 다항 회귀와 정규화(Ridge, Lasso)

비선형 곡선 관계를 모델링할 때는 $x^2, x^3$ 같은 다항 특성을 추가한 **다항 회귀(Polynomial Regression)**를 사용한다. 입력에 대해서는 비선형이지만 가중치 $\mathbf{w}$에 대해서는 여전히 선형이므로 같은 경사하강법으로 학습할 수 있다.

차수가 높아져 과적합이 생기면 비용 함수에 가중치 크기 벌점 항을 더하는 **정규화(Regularization)**를 적용한다. 편향 $b$는 보통 벌점에서 제외한다.

- **L2 정규화 (Ridge Regression)**:
  $$
  J_{\text{Ridge}}(\mathbf{w}, b) = \frac{1}{2M}\sum_{i=1}^M (\hat{y}^{(i)} - y^{(i)})^2 + \frac{\lambda}{2}\sum_{j=1}^N w_j^2
  $$
  경사하강법 갱신 시 기울기에 $+\lambda w_j$ 항이 추가되어 가중치를 0에 가깝게 부드럽게 축소한다(weight decay).
- **L1 정규화 (Lasso Regression)**: 벌점 항으로 $\lambda \sum_{j=1}^N |w_j|$를 사용한다. 불필요한 특성의 가중치를 **정확히 0**으로 만들어 자동 특성 선택 효과를 낸다.

<p class="source">근거: ml-03, 31-36쪽. ml-40, L2 정규화 MSE 및 SGD 갱신 기출 유형</p>

<aside class="supplement">

**보충 설명.** MSE 앞에 $\frac{1}{M}$을 쓰는 표기에서는 L2 벌점을 $\lambda \sum w_j^2$ 또는 $\frac{\lambda}{M}\sum w_j^2$로 쓰기도 한다. 시험이나 구현 문제를 풀 때는 주어진 비용 함수의 상수 계수($\frac{1}{2M}$인지 $\frac{1}{M}$인지, $\lambda$에 $1/2$가 붙는지)를 먼저 확인하고 그대로 미분하는 것이 안전하다.

</aside>

## 풀이 예제

### 예제 1: 다중 선형 회귀의 SGD 1스텝 손계산

모델 $\hat{y} = w_1 x_1 + w_2 x_2 + b$에서 초기값이 $w_1 = 0.5$, $w_2 = -0.5$, $b = 1.0$, 학습률 $\alpha = 0.1$이다. 단일 샘플 $\mathbf{x} = (2, 4)$, $y = 5$에 대해 손실 $L = \frac{1}{2}(\hat{y} - y)^2$의 SGD 1회 갱신을 수행하자.

1. **예측값**: $\hat{y} = 0.5(2) + (-0.5)(4) + 1.0 = 1.0 - 2.0 + 1.0 = 0.0$.
2. **오차**: $e = \hat{y} - y = 0.0 - 5.0 = -5.0$.
3. **편미분**:
   - $\frac{\partial L}{\partial w_1} = e \cdot x_1 = (-5.0)(2) = -10.0$
   - $\frac{\partial L}{\partial w_2} = e \cdot x_2 = (-5.0)(4) = -20.0$
   - $\frac{\partial L}{\partial b} = e = -5.0$
4. **갱신**:
   - $w_1 \leftarrow 0.5 - 0.1(-10.0) = 1.5$
   - $w_2 \leftarrow -0.5 - 0.1(-20.0) = 1.5$
   - $b \leftarrow 1.0 - 0.1(-5.0) = 1.5$
5. **검산**: 갱신 후 예측은 $1.5(2) + 1.5(4) + 1.5 = 10.5$로 오차 크기가 `5.0 -> 5.5`로 살짝 넘어갔다. 이처럼 $\alpha = 0.1$은 입력 크기 $\|(2,4,1)\|^2 = 21$에 비해 다소 커서(안정 조건 $\alpha < 2/21 \approx 0.095$) 반대로 넘어간 것이며, $\alpha = 0.04$였다면 예측이 `4.2`로 목표 `5`에 부드럽게 수렴한다.

### 예제 2: L2 정규화가 포함된 MSE 비용 함수 계산과 기울기

샘플 2개 $(x^{(1)}=1, y^{(1)}=3)$, $(x^{(2)}=2, y^{(2)}=5)$에 대해 $w = 1$, $b = 1$, $\lambda = 0.4$일 때 비용 함수 $J(w, b) = \frac{1}{2M}\sum_{i=1}^2 (\hat{y}^{(i)} - y^{(i)})^2 + \frac{\lambda}{2} w^2$의 값과 기울기를 구하자.

1. 예측값: $\hat{y}^{(1)} = 1(1)+1 = 2$ (오차 $-1$), $\hat{y}^{(2)} = 1(2)+1 = 3$ (오차 $-2$).
2. 데이터 손실: $\frac{1}{4}\bigl((-1)^2 + (-2)^2\bigr) = \frac{5}{4} = 1.25$.
3. L2 벌점(편향 $b$ 제외): $\frac{0.4}{2}(1^2) = 0.20$.
4. 총 비용: $J = 1.25 + 0.20 = 1.45$.
5. 기울기:
   - $\frac{\partial J}{\partial w} = \frac{1}{2}\bigl((-1)(1) + (-2)(2)\bigr) + 0.4(1) = -2.5 + 0.4 = -2.1$.
   - $\frac{\partial J}{\partial b} = \frac{1}{2}\bigl((-1) + (-2)\bigr) = -1.5$ (편향에는 정규화 항이 붙지 않는다).

<p class="source">근거: ml-03, 14-24쪽 및 32-36쪽. ml-40, L2 정규화 MSE 및 SGD 갱신 기출 유형을 새 수치로 재구성</p>

<aside class="supplement">

**보충 설명.** `ml-40`(중간고사 기출 메모)에 L2 정규화를 적용한 MSE 비용 계산과 SGD로 $w_0, w_1, b$를 갱신하는 문제가 기록되어 있다. 연습 포인트: 갱신식에서 부호 `w - alpha * grad`를 실수로 `+`로 쓰거나, 오차를 `(y - y_hat)`으로 써 놓고 `-`를 또 붙여 부호가 뒤집히는 실수를 반드시 검산한다.

</aside>

## 자주 틀리는 부분

- **오차 부호 혼동**: $\frac{\partial}{\partial w}\frac{1}{2}(\hat{y}-y)^2 = (\hat{y}-y)x$다. 만약 오차를 $(y-\hat{y})$로 정의하면 편미분 앞에 음수가 붙어 갱신식이 $w \leftarrow w + \alpha (y - \hat{y}) x$가 된다. 두 표기 중 하나를 끝까지 일관되게 써야 한다.
- **편향 $b$까지 정규화 벌점에 포함**: 관례적으로 L1/L2 정규화는 가중치 $w_1, \dots, w_N$에만 적용하고 절편(편향) $b$에는 적용하지 않는다.
- **비동기(순차) 갱신 실수**: 배치 경사하강법에서 $w$를 먼저 바꾼 뒤 바뀐 $w$로 $\hat{y}$를 다시 계산해 $b$를 갱신하면 안 된다. 현재 $(w, b)$에서 모든 편미분을 먼저 구한 뒤 **동시에(simultaneously)** 갱신한다.
- **특성 스케일 차이 방치**: 특성 A는 $0\sim 1$, 특성 B는 $0\sim 10{,}000$이면 등고선이 가늘고 길쭉해져 경사하강법이 지그재그로 매우 느리게 수렴한다. 특성 표준화가 중요하다.

<aside class="supplement">

**보충 설명.** L2 정규화가 추가된 정규방정식은 $\tilde{\mathbf{w}}^* = (\tilde{\mathbf{X}}^\top \tilde{\mathbf{X}} + \lambda \mathbf{I}')^{-1}\tilde{\mathbf{X}}^\top \mathbf{y}$ (여기서 $\mathbf{I}'$은 편향에 해당하는 `(0,0)` 원소가 `0`인 단위행렬)로 쓸 수 있으며, $\lambda > 0$이면 역행렬이 항상 존재한다.

</aside>

## 핵심 요약

- 선형 회귀는 MSE 비용 함수를 최소화하며, 경사하강법은 음의 기울기 방향으로 $\alpha$만큼 이동해 파라미터를 갱신한다.
- 학습률 $\alpha$가 너무 작으면 느리게 수렴하고 너무 크면 발산한다.
- 다중 선형 회귀는 행렬 기울기 $\frac{1}{M}\mathbf{X}^\top(\hat{\mathbf{y}}-\mathbf{y})$로 벡터화하며, 특성이 적을 때는 정규방정식 $(\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}})^{-1}\tilde{\mathbf{X}}^\top\mathbf{y}$로 닫힌 해를 구할 수 있다.
- L2 정규화(Ridge)는 가중치를 0에 가깝게 축소하고, L1 정규화(Lasso)는 가중치를 정확히 0으로 만들어 희소성을 유도한다.


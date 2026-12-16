---
title: 4 로지스틱 회귀
subject: machine-learning
order: 4
summary: 시그모이드 함수와 결정 경계, 최대우도추정으로 유도하는 이진 교차 엔트로피(BCE)와 기울기, 다중 분류 소프트맥스, Scikit-learn의 정규화 계수 C를 이해한다.
coverage: mixed
sources:
  - { id: ml-04, pages: "1-39" }
  - { id: ml-19 }
  - { id: ml-26 }
  - { id: ml-39, pages: "1-3" }
  - { id: ml-43, pages: "1-13" }
---

## 이 단원에서 배울 것

- 시그모이드(로지스틱) 함수의 수식, 치역, 도함수 성질과 선형 결정 경계를 설명할 수 있다.
- 로지스틱 회귀에서 MSE 대신 이진 교차 엔트로피(BCE)를 쓰는 이유(볼록성과 최대우도추정)와 기울기 공식을 유도할 수 있다.
- 다중 분류의 OvR(One-vs-Rest)과 소프트맥스(Multinomial) 회귀, 교차 엔트로피 손실을 계산할 수 있다.
- Scikit-learn `LogisticRegression`의 매개변수 `C`와 정규화 강도 $\lambda$ 사이의 반비례 관계를 이해한다.

## 핵심 개념

### 시그모이드 함수와 이진 분류 모델

분류 문제($y \in \{0, 1\}$)에 일반 선형 회귀를 그대로 쓰면 출력이 $(-\infty, \infty)$로 벗어나고 이상치 하나가 결정 경계를 크게 흔든다. **로지스틱 회귀(Logistic Regression)**는 선형 점수 $z = \mathbf{w}^\top \mathbf{x} + b$를 **시그모이드(Sigmoid) 함수**에 통과시켜 클래스 $1$일 확률 $P(y=1 \mid \mathbf{x}) \in (0, 1)$을 예측한다.

![시그모이드 함수 σ(z) = 1/(1+e^-z) S자 곡선, 결정 경계 z=0 및 이진 교차 엔트로피(BCE) 손실](../../../assets/chapters/machine-learning/04-logistic-regression.svg)

$$
\hat{y} = \sigma(z) = \frac{1}{1 + e^{-z}}, \qquad
\sigma'(z) = \sigma(z)\bigl(1 - \sigma(z)\bigr)
$$

시그모이드는 $z = 0$일 때 $\sigma(0) = 0.5$이며, $\sigma(-z) = 1 - \sigma(z)$ 대칭성을 가진다. 임계값 $0.5$를 기준으로 $\hat{y} \ge 0.5$ 즉 $\mathbf{w}^\top \mathbf{x} + b \ge 0$이면 클래스 $1$, 미만이면 클래스 $0$으로 분류하므로 결정 경계는 선형 초평면 $\mathbf{w}^\top \mathbf{x} + b = 0$이다.

<p class="source">근거: ml-04, 2-10쪽. ml-39(OCR 추출), 시그모이드 함수 성질 기출 범위</p>

### 최대우도추정과 이진 교차 엔트로피(BCE)

로지스틱 회귀에 MSE를 쓰면 시그모이드의 비선형성 때문에 비용 함수가 **비볼록(non-convex)**해져 수많은 지역 최솟값에 갇히고, 예측이 극단적으로 틀렸을 때도 $\sigma'(z) \approx 0$ 때문에 기울기가 사라진다.

대신 베르누이 분포 우도 $\prod_{i=1}^M \hat{y}^{(i)\,y^{(i)}}(1-\hat{y}^{(i)})^{1-y^{(i)}}$를 최대화(음의 로그 우도 최소화)하면 볼록 함수인 **이진 교차 엔트로피(Binary Cross Entropy, BCE)** 비용 함수가 유도된다.

$$
\begin{aligned}
J(\mathbf{w}, b) = -\frac{1}{M} \sum_{i=1}^{M} \Bigl[& y^{(i)} \ln \hat{y}^{(i)} \\
&+ \bigl(1 - y^{(i)}\bigr) \ln \bigl(1 - \hat{y}^{(i)}\bigr) \Bigr]
\end{aligned}
$$

연쇄 법칙으로 $J$를 미분하면 시그모이드 도함수 $\hat{y}(1-\hat{y})$가 분모와 정확히 약분되어, 선형 회귀와 형태가 놀랍도록 동일한 기울기 공식이 나온다.

$$
\frac{\partial J}{\partial \mathbf{w}} = \frac{1}{M} \mathbf{X}^\top (\hat{\mathbf{y}} - \mathbf{y}), \qquad
\frac{\partial J}{\partial b} = \frac{1}{M} \sum_{i=1}^{M} (\hat{y}^{(i)} - y^{(i)})
$$

단, 여기서 $\hat{y}^{(i)}$는 $\mathbf{w}^\top \mathbf{x}^{(i)} + b$가 아니라 $\sigma(\mathbf{w}^\top \mathbf{x}^{(i)} + b)$다. 구현 시 $\ln(0)$ 오버플로/언더플로를 막기 위해 `np.clip(y_hat, 1e-15, 1 - 1e-15)`나 log-sum-exp 안정화 기법을 적용한다.

<p class="source">근거: ml-04, 11-23쪽. ml-19, 4주차 로지스틱 회귀 실습</p>

### 다중 분류(OvR, Softmax)와 정규화 계수 `C`

클래스가 $K \ge 3$개인 다중 분류는 두 방식으로 확장한다.

1. **OvR (One-vs-Rest)**: 각 클래스 $k$마다 "클래스 $k$ vs 나머지 전부" 이진 분류기를 $K$개 학습해 가장 높은 확률을 내는 클래스를 고른다.
2. **다항 로지스틱 회귀 (Softmax Regression)**: 클래스별 점수 $z_k = \mathbf{w}_k^\top \mathbf{x} + b_k$에 **소프트맥스**를 적용해 합이 1인 확률 분포를 만들고 **범주형 교차 엔트로피**를 최소화한다.
   $$
   P(y = k \mid \mathbf{x}) = \frac{e^{z_k}}{\sum_{j=1}^{K} e^{z_j}}, \qquad
   L = -\sum_{k=1}^{K} y_k \ln \hat{y}_k
   $$

Scikit-learn의 `LogisticRegression(C=...)`에서 매개변수 **`C`는 정규화 강도 $\lambda$의 역수($C = 1/\lambda$)**다.
- **`C`가 작을수록**: 정규화가 **강해져** 가중치 크기가 작아지고 결정 경계가 단순해진다(과소적합 방향).
- **`C`가 클수록**: 정규화가 **약해져** 훈련 데이터에 더 밀착한다(과적합 방향).

<p class="source">근거: ml-04, 29-39쪽</p>

<aside class="supplement">

**보충 설명.** 시그모이드 함수에서 로그 오즈(log-odds, 로짓)를 계산하면 $\ln\frac{p}{1-p} = z = \mathbf{w}^\top \mathbf{x} + b$가 된다. 즉 로지스틱 회귀는 클래스 1의 확률 자체가 아니라 **로그 오즈를 입력 특성의 선형 함수로 모델링**하는 방법이다.

</aside>

## 풀이 예제

### 예제 1: 시그모이드 도함수와 BCE 단일 샘플 기울기 계산

$z = \mathbf{w}^\top \mathbf{x} + b$일 때 $\sigma(z) = \frac{1}{1+e^{-z}}$에 대해 다음을 계산하자.

1. **$\sigma(z)$가 $k$일 때 $\sigma'(z)$와 $\sigma(-z)$**:
   - $\sigma'(z) = k(1 - k)$. 예를 들어 $z = 0$이면 $k = 0.5$이므로 $\sigma'(0) = 0.5 \times 0.5 = 0.25$(시그모이드 도함수의 최댓값).
   - $\sigma(-z) = 1 - k$.
2. **로지스틱 회귀 1스텝 갱신**: $\mathbf{x} = (2, -1)$, $y = 1$, 초기 $\mathbf{w} = (0, 0)$, $b = 0$, 학습률 $\alpha = 0.2$이다.
   - $z = 0(2) + 0(-1) + 0 = 0 \implies \hat{y} = \sigma(0) = 0.5$.
   - BCE 손실: $L = -\bigl(1 \cdot \ln 0.5 + 0 \cdot \ln 0.5\bigr) = \ln 2 \approx 0.693$.
   - 기울기: $\hat{y} - y = 0.5 - 1 = -0.5$.
     - $\frac{\partial L}{\partial w_1} = (-0.5)(2) = -1.0$, $\frac{\partial L}{\partial w_2} = (-0.5)(-1) = 0.5$, $\frac{\partial L}{\partial b} = -0.5$.
   - 갱신: $w_1 = 0 - 0.2(-1.0) = 0.2$, $w_2 = 0 - 0.2(0.5) = -0.1$, $b = 0 - 0.2(-0.5) = 0.1$.
   - 갱신 후 새 로짓: $z_{\text{new}} = 0.2(2) + (-0.1)(-1) + 0.1 = 0.6 > 0 \implies \hat{y}_{\text{new}} = \sigma(0.6) \approx 0.646$으로 정답 $y=1$에 가까워졌다.

### 예제 2: 3클래스 소프트맥스 확률과 교차 엔트로피 손실

어느 샘플의 3클래스 로짓 점수가 $\mathbf{z} = (2, 1, 0)$이고 실제 정답이 클래스 0(원-핫 $\mathbf{y} = (1, 0, 0)$)이다. ($e^2 \approx 7.389$, $e^1 \approx 2.718$, $e^0 = 1$)

1. 지수 합: $S = 7.389 + 2.718 + 1 = 11.107$.
2. 소프트맥스 확률:
   - $\hat{y}_0 = 7.389 / 11.107 \approx 0.665$
   - $\hat{y}_1 = 2.718 / 11.107 \approx 0.245$
   - $\hat{y}_2 = 1.000 / 11.107 \approx 0.090$ (합 $= 1.000$)
3. 범주형 교차 엔트로피 손실: $L = -\ln(0.665) \approx 0.408$.
4. 로짓에 대한 기울기: $\frac{\partial L}{\partial \mathbf{z}} = \hat{\mathbf{y}} - \mathbf{y} = (0.665 - 1,\ 0.245,\ 0.090) = (-0.335,\ 0.245,\ 0.090)$.

<p class="source">근거: ml-04, 14-18쪽 및 31-32쪽. ml-39(OCR 추출), 21년도 중간고사 시그모이드 문항 유형 참고해 새 수치로 구성</p>

<aside class="supplement">

**보충 설명.** `ml-39`(2021-1 중간고사 OCR)에서 시그모이드 함수의 성질과 도함수를 묻는 문항이 확인된다. 소프트맥스 계산 시 모든 로짓에서 최댓값 $\max(\mathbf{z})$를 빼고 지수를 취해도 확률은 수학적으로 완전히 동일하며, 큰 로짓에 의한 `exp` 오버플로를 방지할 수 있다.

</aside>

## 자주 틀리는 부분

- **로지스틱 회귀를 회귀 알고리즘으로 오해**: 이름에 "회귀"가 들어가지만 출력 확률을 임계값으로 나누어 클래스를 판별하는 **분류 알고리즘**이다.
- **Scikit-learn `C`의 방향 반대로 기억**: `C`는 $\lambda$가 아니라 $1/\lambda$다. `C=0.01`이 강한 정규화이고 `C=100`이 약한 정규화다.
- **BCE에 `log` 밑을 혼동**: 자연로그 $\ln$을 쓸 때 도함수가 깔끔하게 $\hat{y}-y$가 된다. 밑이 10이나 2인 로그를 쓰면 상수 인자가 추가로 붙는다.
- **시그모이드 포화 구간에서의 큰 초기 가중치**: 초기 가중치가 너무 커서 $|z|$가 매우 크면 $\sigma(z)$가 0이나 1에 붙어 MSE에서는 기울기가 거의 0이 된다(BCE는 분모 약분으로 이를 완화한다).

<aside class="supplement">

**보충 설명.** 이진 분류에서 소프트맥스(클래스 2개)를 쓰는 것은 시그모이드 1개를 쓰는 것과 수학적으로 동치다: $\frac{e^{z_1}}{e^{z_1}+e^{z_0}} = \frac{1}{1+e^{-(z_1-z_0)}}$.

</aside>

## 핵심 요약

- 로지스틱 회귀는 선형 점수에 시그모이드 $\sigma(z) = 1/(1+e^{-z})$를 적용해 확률을 추정하는 선형 분류기이며, 도함수는 $\sigma(z)(1-\sigma(z))$다.
- MSE는 비볼록하므로 최대우도추정에서 유도된 볼록 비용 함수 BCE를 사용하며, 기울기는 $\frac{1}{M}\mathbf{X}^\top(\hat{\mathbf{y}}-\mathbf{y})$다.
- 다중 분류는 OvR 또는 소프트맥스 + 범주형 교차 엔트로피로 확장한다.
- Scikit-learn의 `C`는 정규화 강도 $\lambda$의 역수이므로 `C`가 작을수록 정규화가 강하다.


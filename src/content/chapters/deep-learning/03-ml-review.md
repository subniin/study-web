---
title: L03 ML 복습
subject: deep-learning
order: 3
summary: 모델, 손실, 최적화기의 세 요소로 지도 학습을 정리하고 선형 회귀와 로지스틱 회귀, 경사 하강 변형을 계산한다.
coverage: mixed
sources:
  - { id: dl-03, pages: "1-25" }
  - { id: dl-23, pages: "1-3" }
  - { id: dl-24, pages: "1-8" }
---

## 이 단원에서 배울 것

- 머신러닝 절차를 데이터, 모델, 손실 함수, 최적화기로 나누어 설명할 수 있다.
- 선형 회귀와 로지스틱 회귀의 손실과 기울기 $(\hat{y}-y)\mathbf{x}$를 유도하고 한 걸음을 손으로 갱신할 수 있다.
- 배치, 확률적, 미니배치 경사 하강의 차이와 과적합, 과소적합의 의미를 구분할 수 있다.

## 핵심 개념: 학습 문제를 네 조각으로 나누기

### 지도 학습의 구성

지도 학습은 입력 $\mathbf{x}$와 정답 $y$의 쌍으로 이루어진 데이터 $\mathcal{D} = \{(\mathbf{x}_i, y_i)\}_{i=1}^N$에서 예측 함수 $f_\theta$를 배운다. $y$가 연속값이면 회귀, 이산 범주이면 분류다. 어떤 문제든 같은 네 조각으로 풀 수 있다.

1. 데이터 $\mathcal{D}$를 확인한다.
2. 모델 $f_\theta(\mathbf{x})$를 정한다. 예: 선형 모델 $\theta^\top \mathbf{x}$ (편향은 $x_0 = 1$로 흡수한다).
3. 손실 $L(\theta)$로 모델이 얼마나 틀렸는지 수치로 정의한다.
4. 최적화기가 $L$을 줄이도록 $\theta$를 갱신한다.

학습은 $\theta^\star = \arg\min_\theta L(\theta)$를 찾는 일이고, 평가는 학습에 쓰지 않은 시험 데이터에서 한다. 학습 데이터에는 잘 맞지만 시험 데이터에서 나빠지면 과적합, 둘 다 나쁘면 과소적합이다. 모델 용량과 데이터 양의 균형이 핵심이다.

<p class="source">근거: dl-03, 기계학습 틀과 지도 학습 구간</p>

### 선형 회귀

모델 $\hat{y} = \theta_0 + \theta_1 x$, 손실은 평균제곱오차 $L = \frac{1}{N}\sum_i (\hat{y}_i - y_i)^2$이다. 기울기는

![선형 회귀(MSE), 로지스틱 회귀(Sigmoid + BCE) 및 경사 하강법 3변형(Batch/SGD/Mini-batch) 비교](../../../assets/chapters/deep-learning/03-ml-review.svg)

$$
\frac{\partial L}{\partial \theta_0} = \frac{2}{N}\sum_i (\hat{y}_i - y_i), \qquad \frac{\partial L}{\partial \theta_1} = \frac{2}{N}\sum_i (\hat{y}_i - y_i)\,x_i
$$

이다. 닫힌 해가 있지만 특징 차원이 매우 크면 계산이 비싸므로 경사 하강을 쓴다.

### 로지스틱 회귀

선형 출력은 $(-\infty, \infty)$ 범위라 확률로 읽을 수 없고 이상치에 민감하다. 시그모이드 $\sigma(z) = 1/(1+e^{-z})$로 구겨서 $P(y=1\mid\mathbf{x}) = \sigma(\theta^\top\mathbf{x})$로 둔다. 결정 경계는 $\theta^\top \mathbf{x} = 0$이다. 손실은 이진 교차 엔트로피(BCE)다.

$$
\ell = -\left[ y\log\sigma(z) + (1-y)\log(1-\sigma(z)) \right], \qquad z = \theta^\top\mathbf{x}
$$

연쇄 법칙을 쓰면 $\sigma'(z) = \sigma(z)(1-\sigma(z))$ 덕분에 항이 깔끔하게 정리된다.

$$
\frac{\partial \ell}{\partial \hat{y}}\cdot\frac{\partial \hat{y}}{\partial z}\cdot\frac{\partial z}{\partial \theta} = \frac{\hat{y}-y}{\hat{y}(1-\hat{y})}\cdot \hat{y}(1-\hat{y})\cdot \mathbf{x} = (\hat{y}-y)\,\mathbf{x}
$$

자신 있게 틀린 예측일수록 손실이 크다. 예컨대 $y=1$인데 $\hat{y} = 0.1$이면 $-\ln 0.1 \approx 2.30$, $\hat{y}=0.9$이면 약 $0.105$이다.

<p class="source">근거: dl-03, 로지스틱 회귀와 BCE 기울기 유도 구간</p>

### 경사 하강의 세 변형

전체 데이터로 기울기를 계산하면 배치 GD(안정적이지만 한 번 갱신이 비싸다), 표본 하나로 계산하면 SGD(빠르지만 경로가 흔들린다), 크기 $B$인 부분 집합으로 계산하면 미니배치 GD다. 미니배치 크기는 하이퍼파라미터이고, PyTorch에서는 `loss.backward()`가 기울기를, `optim.SGD`가 갱신을 맡는다.

```python
import torch

w = torch.zeros(2, requires_grad=True)
opt = torch.optim.SGD([w], lr=0.5)
x = torch.tensor([[1.0, -1.0], [1.0, 2.0]])  # 첫 열은 편향용 1
y = torch.tensor([0.0, 1.0])

for _ in range(1):
    p = torch.sigmoid(x @ w)
    loss = torch.nn.functional.binary_cross_entropy(p, y)
    opt.zero_grad()
    loss.backward()
    opt.step()
```

<aside class="supplement">

**보충 설명.** 잡음이 섞인 SGD 기울기는 평균적으로는 내리막을 향하므로 얕은 국소 최소를 벗어나는 데 도움이 될 수 있다. 다만 항상 그렇다는 보장은 없다. 위 코드의 `opt.zero_grad()`를 빼면 기울기가 반복마다 누적된다는 점도 기억해 둔다. 경사 하강과 로지스틱 회귀의 기초 전개는 [머신러닝 3단원 경사하강](../../machine-learning/03-gradient-descent/)과 [4단원 로지스틱 회귀](../../machine-learning/04-logistic-regression/)에서도 이어서 복습할 수 있다.

</aside>

## 풀이 예제

### 예제 1: 로지스틱 회귀 한 걸음

모델 $P(y=1\mid x) = \sigma(\theta_0 + \theta_1 x)$, 초기값 $\theta = (0.2, 0.5)$, 데이터 $(x_1, y_1) = (-1, 0)$, $(x_2, y_2) = (2, 1)$, 학습률 $\eta = 1$이다.

1. 로짓: $z_1 = 0.2 - 0.5 = -0.3$, $z_2 = 0.2 + 1.0 = 1.2$.
2. 확률: $\hat{y}_1 = \sigma(-0.3) \approx 0.4256$, $\hat{y}_2 = \sigma(1.2) \approx 0.7685$. $z \ge 0$이면 클래스 1로 보는 기준에서 예측 클래스는 각각 0과 1이다.
3. 오차: $\hat{y}_1 - y_1 = 0.4256$, $\hat{y}_2 - y_2 = -0.2315$.
4. 평균 기울기: $g_0 = \frac{1}{2}(0.4256 - 0.2315) \approx 0.0970$, $g_1 = \frac{1}{2}\left(0.4256\cdot(-1) + (-0.2315)\cdot 2\right) \approx -0.4443$.
5. 갱신: $\theta_0 = 0.2 - 0.0970 = 0.1030$, $\theta_1 = 0.5 + 0.4443 = 0.9443$.
6. 손실 확인: 갱신 전 BCE $\approx 0.4088$, 갱신 후 $\approx 0.2432$로 줄었다.

### 예제 2: 선형 회귀 한 걸음과 미니배치 횟수

데이터 $(1,1), (2,3), (4,4)$, 모델 $\hat{y} = \theta_0 + \theta_1 x$, 초기값 $\theta = (0, 1)$, $\eta = 0.1$, 손실은 $L = \frac{1}{3}\sum(\hat{y}-y)^2$이다.

1. 예측 $(1, 2, 4)$, 오차 $\hat{y}-y = (0, -1, 0)$.
2. $\partial L/\partial\theta_0 = \frac{2}{3}(0 - 1 + 0) = -\frac{2}{3}$, $\partial L/\partial\theta_1 = \frac{2}{3}(0\cdot 1 - 1\cdot 2 + 0\cdot 4) = -\frac{4}{3}$.
3. 갱신: $\theta_0 = 0 + 0.1\cdot\frac{2}{3} \approx 0.0667$, $\theta_1 = 1 + 0.1\cdot\frac{4}{3} \approx 1.1333$.
4. 손실: 갱신 전 $L = \frac{1}{3}(0+1+0) \approx 0.3333$, 갱신 후 $L \approx 0.2815$로 줄었다.
5. 표본이 2000개이고 미니배치가 50개이면 한 에폭에 $2000/50 = 40$번 갱신한다. 배치 GD는 1번, SGD는 2000번이다.

<p class="source">근거: dl-03, 경사 하강 변형과 예제 구간. dl-23, dl-24, 과제 1의 선형 모델 갱신 계산 유형</p>

<aside class="supplement">

**보충 설명.** 두 예제의 숫자는 이 사이트용으로 새로 만들었다. 손계산에서는 시그모이드 값을 힌트로 주는 경우가 많으므로 $\sigma(0)=0.5$, $\sigma(1)\approx 0.73$ 같은 값을 외워 두면 편하다.

</aside>

## 자주 틀리는 부분

- **기울기에 $1/N$ 빠뜨리기**: 평균 손실의 기울기는 표본별 기울기의 평균이다. 합만 구하면 학습률이 $N$배가 된 효과가 난다.
- **오차 부호**: 로지스틱 회귀 기울기는 $(\hat{y}-y)\mathbf{x}$이다. $(y-\hat{y})$로 쓰면 갱신 방향이 반대가 된다.
- **경계값 처리**: $\theta^\top\mathbf{x} = 0$, 즉 확률 0.5일 때 클래스를 어느 쪽에 넣을지는 약속이다. 답안에 사용한 기준을 한 줄 밝혀 두면 안전하다.
- **선형 회귀를 분류에 쓰기**: 출력 범위가 제한되지 않고 먼 이상치에 경계가 끌려가므로 분류에는 시그모이드와 교차 엔트로피를 쓴다.

<aside class="supplement">

**보충 설명.** 교안의 서로 다른 슬라이드가 확률 0.5의 처리를 다르게 적은 경우가 있다("이상" 대 "초과"). 답안을 쓸 때는 어떤 기준으로 경계값을 처리했는지 밝혀 두는 것이 좋다.

</aside>

## 핵심 요약

- 학습 문제는 데이터, 모델, 손실, 최적화기로 분해되며 평가는 보지 않은 데이터에서 한다.
- 로지스틱 회귀의 표본별 기울기는 $(\hat{y}-y)\mathbf{x}$이고, 선형 회귀의 MSE 기울기는 $\frac{2}{N}\sum(\hat{y}-y)\mathbf{x}$이다.
- 배치, SGD, 미니배치는 기울기를 계산하는 데이터 양만 다르다.


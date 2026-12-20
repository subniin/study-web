---
title: 손실 함수와 MLE
subject: deep-learning
order: 6
summary: 손실 함수를 최대 우도 추정으로 유도하고 회귀의 MSE, 분류의 교차 엔트로피, 소프트맥스의 성질을 계산한다.
coverage: mixed
sources:
  - { id: dl-06, pages: "1-30" }
  - { id: dl-07, pages: "1-8" }
  - { id: dl-19, pages: "1-7" }
---

## 이 단원에서 배울 것

- 모델이 <mark>값이</mark> 아니라 확률 분포의 파라미터를 예측한다는 관점을 설명할 수 있다.
- 우도, <mark>로그</mark> 우도, 음의 로그 우도의 관계를 쓰고 미분으로 최대 우도 추정값을 구할 수 있다.
- 가우시안 가정에서 MSE가, 베르누이와 범주형 가정에서 교차 엔트로피가 나오는 과정을 유도하고 <mark>소프트맥스 손실</mark>을 손으로 계산할 수 있다.

## 핵심 개념: 정답에 높은 확률을 주는 모델

### 우도와 최대 우도 추정

<div class="callout callout--def" data-label="정의">

<mark>**기존 방식**</mark>은 "예측값과 정답의 거리를 재는" 손실을 설계자가 감으로 골랐다. <mark>확률 관점</mark>은 질문을 바꾼다. "이 모델이 정답이 나올 확률을 얼마나 높게 매겼는가?" 모델이 정답에 높은 확률을 줄수록 좋은 모델이다.

</div>

이 관점은 손실 함수를 설계자의 취향이 아니라 데이터가 따르는 분포에 대한 가정에서 도출하게 해 준다. 회귀든 분류든 같은 틀로 설명되고, 새로운 문제(순서형, 개수, 양수 값)에서도 알맞은 분포를 고르면 손실이 저절로 따라온다.

<div class="callout callout--key" data-label="공식">

모델이 입력 $\mathbf{x}$마다 출력 $y$에 대한 분포 $p(y \mid \boldsymbol{\theta})$의 파라미터를 내놓는다고 보자. $\boldsymbol{\theta} = f[\mathbf{x}, \boldsymbol{\phi}]$이다. 학습 데이터가 서로 독립이면 관측 전체의 확률, 즉 우도는 곱이다.

$$
L(\boldsymbol{\phi}) = \prod_{i=1}^{N} p\left(y_i \mid f[\mathbf{x}_i, \boldsymbol{\phi}]\right)
$$

</div>

<div class="callout callout--key" data-label="공식">

항 하나하나가 작으므로 곱은 매우 작아지고 계산이 불안정하다. 로그를 취하면 곱이 합이 되고, 로그는 단조 증가라 최대점이 그대로 유지된다. 최적화에서는 최소화가 관례이므로 부호를 바꾼 음의 로그 우도(NLL)를 손실로 쓴다.

$$
\hat{\boldsymbol{\phi}} = \arg\max_{\boldsymbol{\phi}} \sum_i \log p(y_i \mid \boldsymbol{\theta}_i) = \arg\min_{\boldsymbol{\phi}} \left[ -\sum_i \log p(y_i \mid \boldsymbol{\theta}_i) \right]
$$

</div>

### 손실 함수를 만드는 4단계

각 단계를 문제 유형에 적용하면 다음과 같다.

| 문제 | 정의역 | 분포 | 모델 출력 | 손실 |
|---|---|---|---|---|
| 회귀 | 실수 $(-\infty, \infty)$ | 정규 분포 | 평균 $\mu$ | MSE |
| 이진 분류 | $\{0, 1\}$ | 베르누이 | $\lambda = \sigma(z)$ | BCE |
| 다중 분류 | $\{1, \dots, C\}$ | 범주형 | 소프트맥스 $\mathbf{p}$ | 교차 엔트로피 |
| 개수 | $\{0, 1, 2, \dots\}$ | 포아송 | 비율 $\lambda > 0$ | 포아송 NLL |

출력층에서 분포의 파라미터가 허용 범위 안에 들도록 하는 것이 활성화 함수의 역할이다. <mark>확률</mark>은 $(0,1)$, 양수 비율은 $\exp$나 softplus로 보장한다.

1. 예측 대상의 정의역에 맞는 분포 $p(y\mid\boldsymbol{\theta})$를 고른다.
2. 모델이 그 분포의 파라미터를 예측하게 한다.
3. 학습 데이터에서 NLL을 최소화하는 $\boldsymbol{\phi}$를 찾는다.
4. 추론할 때는 분포 자체를 돌려주거나, 그 분포의 최댓값 $\hat{y} = \arg\max_y p(y\mid\boldsymbol{\theta})$를 돌려준다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. MLE에서 손실 함수까지</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>분포 선택</b><span>정규, 베르누이, 범주</span></li>
<li><b>모수화</b><span>μ, p, softmax</span></li>
<li><b>NLL 최소화</b><span>−log p(y|x)</span></li>
<li><b>손실 함수</b><span>MSE, BCE, CE</span></li>
</ol>
</div>
<figcaption>회귀는 정규분포라서 MSE, 이진 분류는 베르누이라서 BCE, 다중 분류는 범주분포라서 CE가 나온다. 회귀는 μ = f(x), 이진은 p = σ(f(x)), 다중은 softmax로 모수를 만든다.</figcaption>
</figure>

<p class="source">근거: dl-06, 최대 우도와 손실 함수 설계 순서 구간. dl-07, 복습 구간의 동전 예제 아이디어를 새 상황으로 바꿈</p>

### 세 가지 대표 손실

가우시안 NLL이 MSE가 되는 유도를 따라가 보자. 정규 분포의 밀도는 $p(y\mid\mu,\sigma^2) = \dfrac{1}{\sqrt{2\pi\sigma^2}}\exp\!\left[-\dfrac{(y-\mu)^2}{2\sigma^2}\right]$이다.

1. 로그를 취한다: $\log p = -\tfrac12\log(2\pi\sigma^2) - \dfrac{(y-\mu)^2}{2\sigma^2}$.
2. 부호를 바꾸고 $N$개를 합한다: $\mathrm{NLL} = \sum_i\left[\dfrac{(y_i-\mu_i)^2}{2\sigma^2} + \tfrac12\log(2\pi\sigma^2)\right]$.
3. $\sigma$가 상수이면 둘째 항은 $\boldsymbol{\phi}$와 무관하다. 첫째 항만 최소화하면 되고 $\tfrac{1}{2\sigma^2}$은 양의 상수이므로 최솟값 위치가 같다.
4. 따라서 $\arg\min_{\boldsymbol{\phi}}\sum_i (y_i - \mu_i)^2$, 즉 MSE와 같다.

베르누이도 같은 방식이다. $p(y\mid\lambda) = \lambda^y(1-\lambda)^{1-y}$에서 $y=1$이면 $\lambda$, $y=0$이면 $1-\lambda$다. 로그를 취해 부호를 바꾸면 $-[y\log\lambda + (1-y)\log(1-\lambda)]$로 BCE가 된다.

- <dfn>회귀(정규 분포)</dfn>: $p(y\mid\mu,\sigma^2) = \mathcal{N}(\mu, \sigma^2)$, 모델은 평균 $\mu = f[\mathbf{x},\boldsymbol{\phi}]$를 예측한다. NLL을 정리하면 $\sum_i (y_i - \mu_i)^2$에 비례하는 항이 남으므로 MSE와 같다.
- <dfn>이진 분류(베르누이)</dfn>: 모델 출력에 시그모이드를 적용해 $\lambda = \sigma(z) \in (0,1)$를 얻고 $p(y\mid\lambda) = \lambda^y(1-\lambda)^{1-y}$이다. NLL이 BCE다.
- <dfn>다중 분류(범주형)</dfn>: 로짓 $\mathbf{z}\in\mathbb{R}^C$에 소프트맥스를 적용해 $p_c = e^{z_c}/\sum_j e^{z_j}$를 얻고 손실은 $-\log p_{y}$이다.

소프트맥스 손실의 로짓에 대한 기울기는 $\partial \ell / \partial z_c = p_c - \mathbb{1}[c=y]$로, 예측 확률에서 원-핫 정답을 뺀 값이다. <mark>소프트맥스</mark>는 모든 로짓에 같은 상수를 더해도 결과가 변하지 않고, 로짓의 순서도 바뀌지 않는다.

<p class="source">근거: dl-06, 단변량 회귀와 이진 분류 손실 예시 구간</p>

<aside class="supplement">

**보충 설명.** 가우시안 NLL을 풀어 쓰면 $\sum_i\left[\frac{(y_i-\mu_i)^2}{2\sigma^2} + \frac12\log(2\pi\sigma^2)\right]$이다. $\sigma$를 고정된 상수로 보면 둘째 항은 $\boldsymbol{\phi}$와 무관하므로 MSE가 손실이 된다. 반대로 $\sigma$까지 예측하게 하면 입력마다 불확실성이 다른 모델을 만들 수 있다.

</aside>

## 풀이 예제

### 예제 1: 미분으로 푸는 <mark>최대</mark> 우도 <mark>추정</mark>

<div class="callout callout--ex" data-label="풀이">

주사위 모양의 장치가 결과 a, b, c 중 하나를 낸다. 확률은 $P(a) = q$, $P(b) = q$, $P(c) = 1-2q$이고 $0<q<0.5$이다. 8번 관측해 a가 2번, b가 1번, c가 5번 나왔다.

1. 우도: $L(q) = q^2 \cdot q \cdot (1-2q)^5 = q^3(1-2q)^5$.
2. 로그 우도: $\ell(q) = 3\ln q + 5\ln(1-2q)$.
3. 미분: $\ell'(q) = \dfrac{3}{q} - \dfrac{10}{1-2q}$.
4. $\ell'(q) = 0$: $3(1-2q) = 10q \Rightarrow 3 = 16q \Rightarrow q = \dfrac{3}{16}$.
5. 범위 확인: $0 < 3/16 < 0.5$를 만족한다. $\ell''(q) < 0$이므로 최대점이다.

풀이 패턴은 개수 세기, 확률의 곱, 로그, 미분, 미분값을 0으로 놓기, 범위 확인의 순서다.

</div>

### 예제 2: <mark>소프트맥스 교차</mark> <mark>엔트로피</mark>

<div class="callout callout--ex" data-label="풀이">

로짓 $\mathbf{z} = (2, 1, 0)$, 정답 클래스는 둘째 클래스이다.

1. 지수: $e^2 \approx 7.389$, $e^1 \approx 2.718$, $e^0 = 1$. 합 $\approx 11.107$.
2. 확률: $\mathbf{p} \approx (0.6652,\ 0.2447,\ 0.0900)$.
3. 손실: $-\ln 0.2447 \approx 1.408$.
4. 기울기: $\mathbf{p} - \text{onehot} = (0.6652,\ -0.7553,\ 0.0900)$. 합이 0이다.
5. 정답이 첫째 클래스였다면 손실은 $-\ln 0.6652 \approx 0.408$이고, 로짓을 모두 절반으로 줄여 $(1, 0.5, 0)$이 되면 확률은 $(0.5065, 0.3072, 0.1863)$으로 평평해져 손실이 $0.680$으로 커진다. 순서는 같아 예측 클래스, 즉 정확도는 그대로이다. 편향이 있으면 가중치만 줄일 때 순서가 바뀔 수 있으므로 이 결론은 로짓 전체를 같은 비율로 줄일 때에 한한다.

</div>

### 예제 3: 동전의 최대 우도

<div class="callout callout--ex" data-label="풀이">

동전을 10번 던져 앞면 7번, 뒷면 3번이 나왔다. 앞면 확률을 $p$라 한다.

1. 우도: $L(p) = p^7(1-p)^3$.
2. 로그 우도: $\ell(p) = 7\ln p + 3\ln(1-p)$.
3. 미분: $\ell'(p) = \dfrac{7}{p} - \dfrac{3}{1-p} = 0$.
4. 정리: $7(1-p) = 3p \Rightarrow 7 = 10p \Rightarrow p = 0.7$. 관측된 앞면 비율 그대로다.
5. 이 값에서 우도는 $0.7^7\cdot0.3^3 \approx 0.0824\cdot0.027 = 0.00222$이고, $p = 0.5$이면 $0.5^{10} \approx 0.00098$로 훨씬 작다. 관측을 가장 그럴듯하게 만드는 값이 MLE다.

</div>

### 예제 4: 이진 분류의 로짓에서 손실과 기울기

<div class="callout callout--ex" data-label="풀이">

로짓 $z = 1.5$, 정답 $y = 1$이다.

1. 확률: $\sigma(1.5) = \dfrac{1}{1+e^{-1.5}} = \dfrac{1}{1 + 0.2231} \approx 0.8176$.
2. 손실: $-\ln 0.8176 \approx 0.2014$.
3. 로짓에 대한 기울기: $\hat{y} - y = 0.8176 - 1 = -0.1824$. 음수이므로 $z$를 키우는 방향으로 갱신된다.
4. 정답이 $y = 0$이었다면 손실은 $-\ln(1-0.8176) = -\ln 0.1824 \approx 1.702$이고 기울기는 $+0.8176$이다. 틀릴수록 기울기가 크다.

</div>

### 예제 5: 소프트맥스의 수치 안정성

<div class="callout callout--ex" data-label="풀이">

로짓 $\mathbf{z} = (1000, 1001)$에서 $e^{1000}$은 컴퓨터가 표현하지 못하는 큰 수(오버플로)다. 소프트맥스는 모든 로짓에서 같은 상수를 빼도 변하지 않는 성질로 해결한다.

1. 최댓값 1001을 뺀다: $\mathbf{z}' = (-1, 0)$.
2. 지수: $e^{-1} \approx 0.3679$, $e^0 = 1$. 합 $1.3679$.
3. 확률: $\mathbf{p} = (0.2689,\ 0.7311)$.
4. 원래 로짓의 차이가 1이고 소프트맥스는 차이만 보므로 결과가 같다. 이 때문에 구현에서는 `log_softmax`나 `cross_entropy(logits)`를 쓴다.

</div>

<p class="source">근거: dl-06, 소프트맥스 교차 엔트로피 구간. dl-19, 2025-2학기 중간고사의 최대 우도 풀이 패턴을 새 확률 모델과 새 관측으로 바꾸어 재구성</p>

<aside class="supplement">

보충 설명. 예제 1의 값 $3/16$은 직관으로도 확인된다. 관측에서 a와 b는 합쳐 3번 나왔고 두 사건의 확률이 같은 $q$인데 c는 5번이다. 비율 $3:5$를 $2q:(1-2q)$에 대응시키면 $2q = 3/8$, 즉 $q = 3/16$이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>우도를 합으로 쓰기</mark>**: 독립 관측의 우도는 곱이고, 로그를 취한 뒤에야 합이 된다.
- **<mark>부호</mark>**: NLL은 로그 우도의 음수다. 최대화와 최소화를 섞어 부호를 틀리기 쉽다.
- **<mark>소프트맥스 입력</mark>**: 소프트맥스는 확률이 아닌 로짓을 받는다. 확률에 다시 소프트맥스를 걸면 안 된다.
- **<mark>로짓 축소의 효과</mark>**: 순서가 같으면 정확도는 같지만 확률 분포가 평평해져 손실은 달라진다.
- **MLE 범위 확인**: 미분이 0인 해가 허용 범위 밖이면 답이 될 수 없다.
- **MSE와 가우시안의 관계**: MSE는 오차가 정규 분포이고 분산이 일정하다는 가정의 결과다. 이상치가 많은 데이터에는 이 가정이 맞지 않아 MAE나 Huber 손실이 선택되기도 한다.
- **교차 엔트로피에 확률과 로짓을 섞기**: 프레임워크의 손실 함수가 로짓을 받는지 확률을 받는지 확인한다. 로짓을 받는 함수에 소프트맥스를 이미 거친 값을 넣으면 확률이 이중으로 눌려 학습이 나빠진다.

</div>

<aside class="supplement">

**보충 설명.** 교차 엔트로피 $H(P,Q) = -\sum_x P(x)\log Q(x)$에서 $P$를 원-핫 정답 분포로 두면 $-\log Q(y)$만 남는다. 그래서 "NLL"과 "교차 엔트로피"는 분류에서 같은 값을 가리킨다.

</aside>

## 핵심 요약

- <mark>손실</mark>은 모델이 정답에 높은 확률을 주도록 만드는 음의 로그 우도에서 나온다.
- 가우시안은 MSE, 베르누이는 BCE, 범주형은 소프트맥스 <mark>교차 엔트로피</mark>를 낳는다.
- <mark>소프트맥스</mark> 손실의 로짓 기울기는 $\mathbf{p} - \text{onehot}$이다.

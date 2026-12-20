---
title: ML 복습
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

- <mark>머신러닝 절차</mark>를 데이터, 모델, 손실 함수, 최적화기로 나누어 설명할 수 있다.
- 선형 회귀와 로지스틱 회귀의 손실과 기울기 $(\hat{y}-y)\mathbf{x}$를 유도하고 한 <mark>걸음</mark>을 손으로 갱신할 수 있다.
- <mark>배치</mark>, 확률적, 미니배치 경사 하강의 차이와 과적합, 과소적합의 의미를 구분할 수 있다.

## 핵심 개념: 학습 문제를 네 조각으로 나누기

### 지도 학습의 구성

학습의 목적이 "학습 데이터를 외우는 것"이 아니라 "처음 보는 데이터를 맞히는 것"이라는 점이 모든 것의 출발이다. 시험공부로 비유하면 기출 문제 답만 외운 학생은 같은 문제에서는 만점이지만 새 문제에서는 무너진다(과적합). 반대로 기본 개념조차 공부하지 않은 학생은 어떤 문제도 못 푼다(과소적합).

그래서 데이터를 학습용, 검증용, 시험용으로 나누고, 학습에 쓰지 않은 데이터의 성적으로 모델을 평가한다.

지도 학습은 입력 $\mathbf{x}$와 정답 $y$의 쌍으로 이루어진 데이터 $\mathcal{D} = \{(\mathbf{x}_i, y_i)\}_{i=1}^N$에서 예측 함수 $f_\theta$를 배운다. $y$가 연속값이면 회귀, 이산 범주이면 분류다. 어떤 문제든 같은 네 조각으로 풀 수 있다.

1. 데이터 $\mathcal{D}$를 확인한다.
2. 모델 $f_\theta(\mathbf{x})$를 정한다. 예: 선형 모델 $\theta^\top \mathbf{x}$ (편향은 $x_0 = 1$로 흡수한다).
3. 손실 $L(\theta)$로 모델이 얼마나 틀렸는지 수치로 정의한다.
4. 최적화기가 $L$을 줄이도록 $\theta$를 갱신한다.

학습은 $\theta^\star = \arg\min_\theta L(\theta)$를 찾는 일이고, 평가는 학습에 쓰지 않은 시험 데이터에서 한다. 학습 데이터에는 잘 맞지만 시험 데이터에서 나빠지면 과적합, 둘 다 나쁘면 과소적합이다. 모델 용량과 데이터 양의 균형이 핵심이다.

| 상태 | 학습 오차 | 검증 오차 | 원인 | 대처 |
|---|---|---|---|---|
| 과소적합 | 높음 | 높음 | 모델이 너무 단순하거나 학습 부족 | 모델 용량 확대, 더 오래 학습 |
| 적절 | 낮음 | 낮음(학습과 비슷) | 균형 | 유지 |
| 과적합 | 매우 낮음 | 높음(차이 큼) | 모델이 너무 복잡하거나 데이터 부족 | 정규화, 데이터 증가, 조기 종료 |

<p class="source">근거: dl-03, 기계학습 틀과 지도 학습 구간</p>

### 선형 회귀

선형 회귀를 눈으로 보면 데이터 점들 사이를 지나는 직선을 찾는 일이다. <mark>손실</mark>은 각 점에서 직선까지의 세로 거리(잔차)의 제곱 평균이다. 제곱을 쓰는 이유는 부호가 상쇄되지 않게 하고 큰 오차를 더 강하게 벌주며, 손실이 $\theta$의 이차 함수가 되어 최솟값이 하나이고 미분이 쉽기 때문이다.

이 손실 곡면은 그릇 모양이라 어디서 시작해도 경사 하강이 같은 최솟값으로 간다.

모델 $\hat{y} = \theta_0 + \theta_1 x$, 손실은 평균제곱오차 $L = \frac{1}{N}\sum_i (\hat{y}_i - y_i)^2$이다. 기울기는

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. 모델이 복잡해질 때 훈련 오차와 검증 오차 (모식도)</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">훈련 오차는 계속 줄고 검증 오차는 줄다가 다시 늘어나는 곡선</title>
<desc id="v1-d">모델 복잡도가 커지면 훈련 오차는 계속 줄어든다. 검증 오차는 어느 지점까지 줄다가 다시 늘어난다. 그 지점 오른쪽이 과적합이다. 모식도다.</desc>
<line class="g-grid" x1="40" y1="216" x2="388" y2="216"/>
<line class="g-grid" x1="40" y1="127.1" x2="388" y2="127.1"/>
<line class="g-grid" x1="40" y1="38.2" x2="388" y2="38.2"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-s1" points="40,31.6 47,43.6 53.9,54.9 60.9,65.3 67.8,74.9 74.8,84 81.8,92.4 88.7,100.4 95.7,107.8 102.6,114.7 109.6,121.1 116.6,127.1 123.5,132.7 130.5,137.8 137.4,142.7 144.4,147.1 151.4,151.3 158.3,155.3 165.3,158.9 172.2,162.2 179.2,165.6 186.2,168.4 193.1,171.1 200.1,173.8 207,176.2 214,178.4 221,180.4 227.9,182.4 234.9,184.2 241.8,186 248.8,187.6 255.8,189.1 262.7,190.4 269.7,191.8 276.6,192.9 283.6,194 290.6,195.1 297.5,196 304.5,196.9 311.4,197.8 318.4,198.4 325.4,199.3 332.3,200 339.3,200.7 346.2,201.1 353.2,201.8 360.2,202.2 367.1,202.7 374.1,203.1 381,203.6 388,204"/>
<polyline class="g-s2" points="40,31.6 47,43.6 53.9,54.7 60.9,65.1 67.8,74.7 74.8,83.6 81.8,91.8 88.7,99.6 95.7,106.7 102.6,113.1 109.6,119.3 116.6,124.9 123.5,130 130.5,134.7 137.4,139.1 144.4,143.1 151.4,146.7 158.3,150.2 165.3,153.1 172.2,156 179.2,158.4 186.2,160.7 193.1,162.7 200.1,164.4 207,166 214,167.3 221,168.4 227.9,169.6 234.9,170.4 241.8,171.1 248.8,171.6 255.8,172 262.7,172.2 269.7,172.2 276.6,172.2 283.6,172.2 290.6,172 297.5,171.6 304.5,171.3 311.4,170.7 318.4,170 325.4,169.3 332.3,168.7 339.3,167.8 346.2,166.7 353.2,165.8 360.2,164.7 367.1,163.3 374.1,162.2 381,160.9 388,159.6"/>
<g class="g-mark"><circle cx="273.2" cy="172.4" r="9"/><text x="273.2" y="172.4">1</text></g>
<text class="g-tick" x="34" y="220" text-anchor="end">0</text>
<text class="g-tick" x="34" y="131.1" text-anchor="end">4</text>
<text class="g-tick" x="34" y="42.2" text-anchor="end">8</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">낮음</text>
<text class="g-tick" x="214" y="236" text-anchor="middle"></text>
<text class="g-tick" x="388" y="236" text-anchor="middle">높음</text>
<text class="g-label" x="46" y="10">오차</text>
<text class="g-label" x="388" y="254" text-anchor="end">모델 복잡도</text>
</svg>
<ul class="viz-legend">
<li><i class=""></i>훈련 오차</li>
<li><i class="s2"></i>검증 오차</li>
</ul>
<ol class="viz-notes">
<li><b>1</b><span>검증 오차가 가장 낮은 지점이 알맞은 복잡도다. 이보다 오른쪽은 과적합이다.</span></li>
</ol>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>모델 복잡도</th><th>낮음</th><th>2</th><th>4</th><th>6</th><th>8</th><th>높음</th></tr></thead><tbody>
<tr><th>훈련 오차</th><td>8.3</td><td>4.27</td><td>2.27</td><td>1.28</td><td>0.79</td><td>0.54</td></tr>
<tr><th>검증 오차</th><td>8.3</td><td>4.35</td><td>2.59</td><td>2</td><td>2.07</td><td>2.54</td></tr>
</tbody></table></div>
</details>
<figcaption>훈련 오차만 보고 모델을 고르면 과적합을 못 본다. 그래서 검증 데이터를 따로 둔다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
\frac{\partial L}{\partial \theta_0} = \frac{2}{N}\sum_i (\hat{y}_i - y_i), \qquad \frac{\partial L}{\partial \theta_1} = \frac{2}{N}\sum_i (\hat{y}_i - y_i)\,x_i
$$

</div>

이다. 닫힌 해가 있지만 특징 차원이 매우 크면 계산이 비싸므로 경사 하강을 쓴다.

### 로지스틱 회귀

분류에 MSE를 쓰지 않는 이유를 정리하자. 확률 출력 $\hat{y}$에 MSE를 쓰면 $\hat{y}$이 정답과 정반대로 포화되었을 때(예: 정답 1인데 $\hat{y} \approx 0$) 시그모이드의 기울기가 0에 가까워 오차 신호가 사라진다.

<div class="callout callout--def" data-label="정의">

<mark>**교차 엔트로피**</mark>는 로그가 이 포화를 상쇄해서 기울기가 $(\hat{y}-y)\mathbf{x}$로 깔끔하게 남으므로, 많이 틀릴수록 크게 갱신된다. 시그모이드 값은 아래처럼 외워 두면 손계산이 빠르다.

</div>

| $z$ | $-2$ | $-1$ | $0$ | $1$ | $2$ |
|---|---|---|---|---|---|
| $\sigma(z)$ | 0.119 | 0.269 | 0.500 | 0.731 | 0.881 |

$\sigma(-z) = 1 - \sigma(z)$이므로 양수 쪽만 알면 음수 쪽도 구할 수 있다.

<div class="callout callout--def" data-label="정의">

<mark>**선형 출력**</mark>은 $(-\infty, \infty)$ 범위라 확률로 읽을 수 없고 이상치에 민감하다. 시그모이드 $\sigma(z) = 1/(1+e^{-z})$로 구겨서 $P(y=1\mid\mathbf{x}) = \sigma(\theta^\top\mathbf{x})$로 둔다.

</div>

<div class="callout callout--def" data-label="정의">

<mark>**결정 경계**</mark>는 $\theta^\top \mathbf{x} = 0$이다. 손실은 이진 교차 엔트로피(BCE)다.

</div>

<div class="callout callout--key" data-label="공식">

$$
\ell = -\left[ y\log\sigma(z) + (1-y)\log(1-\sigma(z)) \right], \qquad z = \theta^\top\mathbf{x}
$$

</div>

<div class="callout callout--key" data-label="공식">

연쇄 법칙을 쓰면 $\sigma'(z) = \sigma(z)(1-\sigma(z))$ 덕분에 항이 깔끔하게 정리된다.

$$
\frac{\partial \ell}{\partial \hat{y}}\cdot\frac{\partial \hat{y}}{\partial z}\cdot\frac{\partial z}{\partial \theta} = \frac{\hat{y}-y}{\hat{y}(1-\hat{y})}\cdot \hat{y}(1-\hat{y})\cdot \mathbf{x} = (\hat{y}-y)\,\mathbf{x}
$$

</div>

자신 있게 틀린 예측일수록 손실이 크다. 예컨대 $y=1$인데 $\hat{y} = 0.1$이면 $-\ln 0.1 \approx 2.30$, $\hat{y}=0.9$이면 약 $0.105$이다.

<p class="source">근거: dl-03, 로지스틱 회귀와 BCE 기울기 유도 구간</p>

### 경사 하강의 세 변형

세 방식을 한눈에 비교하면 다음과 같다.

| 방식 | 한 번 갱신에 쓰는 표본 | 에폭당 갱신 횟수 | 기울기 잡음 | 특징 |
|---|---|---|---|---|
| 배치 GD | 전체 $N$개 | 1 | 없음 | 안정적, 한 번이 비쌈 |
| SGD | 1개 | $N$ | 큼 | 빠르게 시작, 경로가 흔들림 |
| 미니배치 | $B$개 | $N/B$ | 중간 | GPU 병렬성과 안정성의 절충 |

현대 딥러닝은 거의 미니배치를 쓴다. 배치가 작으면 잡음이 정규화 효과를 주고 메모리를 아끼지만 GPU를 덜 쓰며, 배치가 크면 안정적이지만 일반화가 나빠지는 경향이 있다.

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

**보충 설명.** 잡음이 섞인 SGD 기울기는 평균적으로는 내리막을 향하므로 얕은 국소 최소를 벗어나는 데 도움이 될 수 있다. 다만 항상 그렇다는 보장은 없다. 위 코드의 `opt.zero_grad()`를 빼면 기울기가 반복마다 누적된다는 점도 기억해 둔다.

경사 하강과 로지스틱 회귀의 기초 전개는 [머신러닝 3장 경사하강](../../machine-learning/03-gradient-descent/)과 [4장 로지스틱 회귀](../../machine-learning/04-logistic-regression/)에서도 이어서 복습할 수 있다.

</aside>

## 풀이 예제

### 예제 1: <mark>로지스틱 회귀</mark> 한 <mark>걸음</mark>

<div class="callout callout--ex" data-label="풀이">

모델 $P(y=1\mid x) = \sigma(\theta_0 + \theta_1 x)$, 초기값 $\theta = (0.2, 0.5)$, 데이터 $(x_1, y_1) = (-1, 0)$, $(x_2, y_2) = (2, 1)$, 학습률 $\eta = 1$이다.

1. 로짓: $z_1 = 0.2 - 0.5 = -0.3$, $z_2 = 0.2 + 1.0 = 1.2$.
2. 확률: $\hat{y}_1 = \sigma(-0.3) \approx 0.4256$, $\hat{y}_2 = \sigma(1.2) \approx 0.7685$. $z \ge 0$이면 클래스 1로 보는 기준에서 예측 클래스는 각각 0과 1이다.
3. 오차: $\hat{y}_1 - y_1 = 0.4256$, $\hat{y}_2 - y_2 = -0.2315$.
4. 평균 기울기: $g_0 = \frac{1}{2}(0.4256 - 0.2315) \approx 0.0970$, $g_1 = \frac{1}{2}\left(0.4256\cdot(-1) + (-0.2315)\cdot 2\right) \approx -0.4443$.
5. 갱신: $\theta_0 = 0.2 - 0.0970 = 0.1030$, $\theta_1 = 0.5 + 0.4443 = 0.9443$.
6. 손실 확인: 갱신 전 BCE $\approx 0.4088$, 갱신 후 $\approx 0.2432$로 줄었다.

</div>

### 예제 2: <mark>선형 회귀</mark> 한 걸음과 <mark>미니배치 횟수</mark>

<div class="callout callout--ex" data-label="풀이">

데이터 $(1,1), (2,3), (4,4)$, 모델 $\hat{y} = \theta_0 + \theta_1 x$, 초기값 $\theta = (0, 1)$, $\eta = 0.1$, 손실은 $L = \frac{1}{3}\sum(\hat{y}-y)^2$이다.

1. 예측 $(1, 2, 4)$, 오차 $\hat{y}-y = (0, -1, 0)$.
2. $\partial L/\partial\theta_0 = \frac{2}{3}(0 - 1 + 0) = -\frac{2}{3}$, $\partial L/\partial\theta_1 = \frac{2}{3}(0\cdot 1 - 1\cdot 2 + 0\cdot 4) = -\frac{4}{3}$.
3. 갱신: $\theta_0 = 0 + 0.1\cdot\frac{2}{3} \approx 0.0667$, $\theta_1 = 1 + 0.1\cdot\frac{4}{3} \approx 1.1333$.
4. 손실: 갱신 전 $L = \frac{1}{3}(0+1+0) \approx 0.3333$, 갱신 후 $L \approx 0.2815$로 줄었다.
5. 표본이 2000개이고 미니배치가 50개이면 한 에폭에 $2000/50 = 40$번 갱신한다. 배치 GD는 1번, SGD는 2000번이다.

</div>

### 예제 3: BCE 값 비교

<div class="callout callout--ex" data-label="풀이">

정답이 $y = 1$일 때 예측 확률에 따른 손실을 계산한다.

| $\hat{y}$ | $-\ln\hat{y}$ | 해석 |
|---|---|---|
| 0.9 | 0.105 | 확신 있게 맞음, 손실 작음 |
| 0.5 | 0.693 | 무작위 추측 수준 |
| 0.1 | 2.303 | 확신 있게 틀림, 손실 큼 |
| 0.01 | 4.605 | 거의 확정적으로 틀림, 손실 폭증 |

1. 정답이 $y = 0$이면 $-\ln(1-\hat{y})$이므로 위 표에서 $\hat{y}$ 대신 $1-\hat{y}$을 넣는다.
2. 확률이 0에 가까운 값을 정답 클래스에 줄수록 손실이 무한대로 가므로, 구현에서는 $\log(0)$을 피하려고 작은 수를 더하거나 로짓에서 직접 계산(`BCEWithLogitsLoss`)한다.

</div>

### 예제 4: 닫힌 해와 경사 하강 비교

<div class="callout callout--ex" data-label="풀이">

예제 2의 데이터 $(1,1), (2,3), (4,4)$에 대한 최소제곱 해를 구해 한 걸음 갱신 결과와 비교한다.

1. 평균: $\bar{x} = 7/3 \approx 2.333$, $\bar{y} = 8/3 \approx 2.667$.
2. 편차 곱의 합: $\sum(x-\bar{x})(y-\bar{y}) = (-1.333)(-1.667) + (-0.333)(0.333) + (1.667)(1.333) \approx 2.222 - 0.111 + 2.222 = 4.333$.
3. 분산 합: $\sum(x-\bar{x})^2 = 1.778 + 0.111 + 2.778 = 4.667$.
4. 기울기 $\theta_1 = 4.333/4.667 = 13/14 \approx 0.929$, 절편 $\theta_0 = \bar{y} - \theta_1\bar{x} = 8/3 - (13/14)(7/3) = 1/2$.
5. 손실: 예측 $(1.429, 2.357, 4.214)$, 오차 $(0.429, -0.643, 0.214)$, $L = (0.184 + 0.413 + 0.046)/3 \approx 0.214$.
6. 경사 하강 한 걸음 뒤 손실 0.2815는 최솟값 0.214에 가까워졌지만 아직 도달하지 못한 상태다. 반복하면 이 값으로 수렴한다.

</div>

<p class="source">근거: dl-03, 경사 하강 변형과 예제 구간. dl-23, dl-24, 과제 1의 선형 모델 갱신 계산 유형</p>

<aside class="supplement">

보충 설명. 두 예제의 숫자는 이 사이트용으로 새로 만들었다. 손계산에서는 시그모이드 값을 힌트로 주는 경우가 많으므로 $\sigma(0)=0.5$, $\sigma(1)\approx 0.73$ 같은 값을 외워 두면 편하다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>기울기에 $1/N$ 빠뜨리기</mark>**: 평균 손실의 기울기는 표본별 기울기의 평균이다. 합만 구하면 학습률이 $N$배가 된 효과가 난다.
- **<mark>오차 부호</mark>**: 로지스틱 회귀 기울기는 $(\hat{y}-y)\mathbf{x}$이다. $(y-\hat{y})$로 쓰면 갱신 방향이 반대가 된다.
- **<mark>경계값 처리</mark>**: $\theta^\top\mathbf{x} = 0$, 즉 확률 0.5일 때 클래스를 어느 쪽에 넣을지는 약속이다. 답안에 사용한 기준을 한 줄 밝혀 두면 안전하다.
- **<mark>선형 회귀를 분류에 쓰기</mark>**: 출력 범위가 제한되지 않고 먼 이상치에 경계가 끌려가므로 분류에는 시그모이드와 교차 엔트로피를 쓴다.
- **검증 데이터로 학습**: 검증과 시험 데이터를 학습에 섞으면 성능이 부풀려진다. 하이퍼파라미터 선택은 검증 데이터, 최종 평가는 시험 데이터로 한다.
- **로짓과 확률의 혼동**: $z = \theta^\top\mathbf{x}$는 로짓이고 $\sigma(z)$가 확률이다. 결정 경계는 $z = 0$, 즉 확률 0.5다.

</div>

<aside class="supplement">

**보충 설명.** 교안의 서로 다른 슬라이드가 확률 0.5의 처리를 다르게 적은 경우가 있다("이상" 대 "초과"). 답안을 쓸 때는 어떤 기준으로 경계값을 처리했는지 밝혀 두는 것이 좋다.

</aside>

## 핵심 요약

- 학습 문제는 데이터, 모델, <mark>손실</mark>, 최적화기로 분해되며 평가는 보지 않은 데이터에서 한다.
- <mark>로지스틱</mark> 회귀의 표본별 기울기는 $(\hat{y}-y)\mathbf{x}$이고, 선형 회귀의 MSE 기울기는 $\frac{2}{N}\sum(\hat{y}-y)\mathbf{x}$이다.
- <mark>배치</mark>, SGD, 미니배치는 기울기를 계산하는 데이터 양만 다르다.

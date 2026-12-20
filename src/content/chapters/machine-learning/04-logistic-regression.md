---
title: 로지스틱 회귀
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

- 시그모이드(로지스틱) 함수의 수식, 치역, 도함수 성질과 선형 <mark>결정 경계</mark>를 설명할 수 있다.
- <mark>로지스틱</mark> 회귀에서 MSE 대신 이진 교차 엔트로피(BCE)를 쓰는 이유(볼록성과 최대우도추정)와 기울기 공식을 유도할 수 있다.
- 다중 분류의 OvR(One-vs-Rest)과 소프트맥스(Multinomial) 회귀, 교차 <mark>엔트로피 손실</mark>을 계산할 수 있다.
- Scikit-learn `LogisticRegression`의 매개변수 `C`와 정규화 강도 $\lambda$ 사이의 <mark>반비례 관계</mark>를 이해한다.

## 핵심 개념

### 왜 분류 문제에 선형 회귀를 그대로 쓰면 안 되는가: 시그모이드와 결정 경계

이메일이 스팸($y=1$)인지 정상($y=0$)인지 판별하는 이진 분류 문제에 3장의 선형 회귀 $\hat{y} = \mathbf{w}^\top \mathbf{x} + b$를 그대로 적용하면 두 가지 큰 문제가 생긴다.

1. <mark>확률 해석 불가</mark>: 직선의 출력은 $(-\infty, +\infty)$ 범위로 뻗어 나가 `1.8`이나 `-0.4`처럼 확률이 될 수 없는 값이 나온다.
2. <mark>이상치에 의한 경계 붕괴</mark>: 명백히 스팸인 극단적 이상치 샘플 하나가 오른쪽 멀리 놓이면, 직선이 그 점의 제곱오차를 줄이려고 전체 기울기를 눕혀 버려 멀쩡한 결정 경계가 엉망으로 밀려난다.

<dfn>로지스틱 회귀(Logistic Regression)</dfn>는 선형 점수(로짓, Logit) $z = \mathbf{w}^\top \mathbf{x} + b$를 부드러운 S자 곡선인 <mark>시그모이드(Sigmoid) 함수</mark>에 통과시켜 출력을 정확히 $(0, 1)$ 구간, 즉 **클래스 $1$일 확률 $\hat{y} = P(y=1 \mid \mathbf{x})$**로 압축한다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. 시그모이드 σ(z) = 1 / (1 + e^(−z))</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">z가 0일 때 0.5를 지나는 S자 곡선</title>
<desc id="v1-d">z가 작으면 0에, 크면 1에 가까워지고 z=0에서 정확히 0.5다. 확률 0.5를 기준으로 클래스를 가르면 z=0이 결정 경계다.</desc>
<line class="g-grid" x1="40" y1="216" x2="388" y2="216"/>
<line class="g-grid" x1="40" y1="116" x2="388" y2="116"/>
<line class="g-grid" x1="40" y1="16" x2="388" y2="16"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-s1" points="40,215.6 45.8,215.4 51.6,215.2 57.4,215.2 63.2,215 69,214.6 74.8,214.4 80.6,214 86.4,213.6 92.2,213 98,212.4 103.8,211.6 109.6,210.6 115.4,209.6 121.2,208.2 127,206.6 132.8,204.6 138.6,202.2 144.4,199.4 150.2,196 156,192.2 161.8,187.6 167.6,182.4 173.4,176.4 179.2,169.8 185,162.2 190.8,154 196.6,145.2 202.4,135.8 208.2,126 214,116 219.8,106 225.6,96.2 231.4,86.8 237.2,78 243,69.8 248.8,62.2 254.6,55.6 260.4,49.6 266.2,44.4 272,39.8 277.8,36 283.6,32.6 289.4,29.8 295.2,27.4 301,25.4 306.8,23.8 312.6,22.4 318.4,21.4 324.2,20.4 330,19.6 335.8,19 341.6,18.4 347.4,18 353.2,17.6 359,17.4 364.8,17 370.6,16.8 376.4,16.8 382.2,16.6 388,16.4"/>
<polyline class="g-ref" points="40,116 388,116"/>
<g class="g-mark"><circle cx="214" cy="116" r="9"/><text x="214" y="116">1</text></g>
<text class="g-tick" x="34" y="220" text-anchor="end">0</text>
<text class="g-tick" x="34" y="120" text-anchor="end">0.5</text>
<text class="g-tick" x="34" y="20" text-anchor="end">1</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">-6</text>
<text class="g-tick" x="214" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="388" y="236" text-anchor="middle">6</text>
<text class="g-label" x="46" y="10">σ(z)</text>
<text class="g-label" x="388" y="254" text-anchor="end">z = wᵀx + b</text>
</svg>
<ul class="viz-legend">
<li><i class=""></i>σ(z)</li>
<li><i class="ref"></i>p = 0.5</li>
</ul>
<ol class="viz-notes">
<li><b>1</b><span>z = 0이 결정 경계다. 이 점에서 오즈가 1이다.</span></li>
</ol>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>z = wᵀx + b</th><th>-6</th><th>-2</th><th>0</th><th>2</th><th>6</th></tr></thead><tbody>
<tr><th>σ(z)</th><td>0.002</td><td>0.119</td><td>0.5</td><td>0.881</td><td>0.998</td></tr>
<tr><th>p = 0.5</th><td>0.5</td><td>0.5</td><td>0.5</td><td>0.5</td><td>0.5</td></tr>
</tbody></table></div>
</details>
<figcaption>선형 점수 z를 확률로 바꾼다. 손실은 이진 교차 엔트로피(BCE)이고, log(p/(1−p))는 로짓이다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
\hat{y} = \sigma(z) = \frac{1}{1 + e^{-z}}, \qquad
\sigma'(z) = \sigma(z)\bigl(1 - \sigma(z)\bigr)
$$

</div>

시그모이드가 사랑받는 4가지 수학적 성질은 다음과 같다.

- <mark>치역</mark>: 모든 실수 $z \in (-\infty, \infty)$에 대해 $\sigma(z) \in (0, 1)$이며 단조 증가한다.
- <dfn>중심과 대칭성</dfn>: $z = 0$일 때 $\sigma(0) = 0.5$이며, 점대칭 <dfn>$\sigma(-z) = 1 - \sigma(z)$</dfn>가 성립한다.
- <dfn>도함수의 간결함</dfn>: $\sigma'(z) = \sigma(z)(1 - \sigma(z))$로 자기 자신의 값만으로 미분이 끝나며, $z = 0$에서 최댓값 $0.5 \times 0.5 = \mathbf{0.25}$를 갖고 $\lvert z \rvert \to \infty$일수록 $0$으로 평평해진다(포화 구간).
- <dfn>선형 결정 경계</dfn>: 기본 임계값 `0.5`를 기준으로 $\hat{y} \ge 0.5 \iff \sigma(z) \ge 0.5 \iff \mathbf{w}^\top \mathbf{x} + b \ge 0$이면 클래스 `1`, 미만이면 클래스 `0`으로 판정한다. 따라서 로지스틱 회귀는 비선형 시그모이드를 거치더라도 **결정 경계 자체는 여전히 선형 초평면 $\mathbf{w}^\top \mathbf{x} + b = 0$**이다.

<p class="source">근거: ml-04, 2-10쪽. ml-39(OCR 추출), 시그모이드 함수 성질 기출 범위</p>

### 왜 MSE 대신 이진 교차 엔트로피(BCE)를 쓰는가: 최대우도추정과 볼록성

로지스틱 회귀에 선형 회귀처럼 MSE $\frac{1}{2M}\sum(\sigma(z^{(i)}) - y^{(i)})^2$를 쓰면 두 가지 치명적 문제가 발생한다.

1. <dfn>비볼록(Non-Convex) 곡면</dfn>: 시그모이드가 제곱 안에 들어가면서 비용 함수가 울퉁불퉁해져 경사하강법이 전역 최솟값이 아닌 지역 최솟값에 갇힌다.
2. <dfn>오분류 시 기울기 소실</dfn>: 정답이 $y = 1$인데 모델이 완전히 틀리게 $z = -10$ ($\hat{y} \approx 0.000045$)으로 확신하고 있다고 하자. 크게 반성하고 빠르게 수정해야 하는데, MSE의 기울기에는 $\sigma'(z) = \hat{y}(1-\hat{y}) \approx 0.000045$가 곱해져 <dfn>완전히 틀렸을수록 오히려 학습이 멈춰 버리는</dfn> 모순이 생긴다.

이를 완벽히 해결하는 원리가 통계학의 **최대우도추정(MLE, Maximum Likelihood Estimation)**이다.

각 샘플이 베르누이 분포 $P(y \mid \mathbf{x}) = \hat{y}^y (1 - \hat{y})^{1-y}$를 따른다고 볼 때, 전체 $M$개 샘플의 결합 우도 $\prod_{i=1}^M (\hat{y}^{(i)})^{y^{(i)}} (1-\hat{y}^{(i)})^{1-y^{(i)}}$를 최대화하는 것은 곱셈을 덧셈으로 바꾼 <dfn>음의 평균 로그 우도(Negative Log-Likelihood)</dfn>를 최소화하는 것과 정확히 동치다.

<div class="callout callout--key" data-label="공식">

이것이 바로 <dfn>이진 교차 엔트로피(Binary Cross Entropy, BCE)</dfn>다.

$$
\begin{aligned}
J(\mathbf{w}, b) = -\frac{1}{M} \sum_{i=1}^{M} \Bigl[& y^{(i)} \ln \hat{y}^{(i)} \\
&+ \bigl(1 - y^{(i)}\bigr) \ln \bigl(1 - \hat{y}^{(i)}\bigr) \Bigr]
\end{aligned}
$$

</div>

BCE의 직관은 명쾌하다:

- 정답이 $y = 1$일 때: 손실은 $-\ln \hat{y}$. 모델이 $\hat{y} \to 1$로 맞히면 손실 $0$, 반대로 $\hat{y} \to 0$으로 완전히 틀리면 손실이 <dfn>$+\infty$로 폭증</dfn>해 강력한 벌점을 준다.
- 정답이 $y = 0$일 때: 손실은 $-\ln(1 - \hat{y})$. 모델이 $\hat{y} \to 0$으로 맞히면 손실 $0$, $\hat{y} \to 1$로 틀리면 손실이 <dfn>$+\infty$로 폭증</dfn>한다.

<div class="callout callout--key" data-label="공식">

BCE는 $(\mathbf{w}, b)$의 <dfn>볼록(Convex) 함수</dfn>다. 연쇄 법칙으로 미분하면 시그모이드 도함수 $\hat{y}(1-\hat{y})$가 로그 미분의 분모와 약분되어, 기울기 소실 없이 선형 회귀와 같은 꼴의 기울기가 나온다.

$$
\frac{\partial J}{\partial \mathbf{w}} = \frac{1}{M} \mathbf{X}^\top (\hat{\mathbf{y}} - \mathbf{y}), \qquad
\frac{\partial J}{\partial b} = \frac{1}{M} \sum_{i=1}^{M} (\hat{y}^{(i)} - y^{(i)})
$$

</div>

단, 선형 회귀와 식 모양은 같지만 여기서 $\hat{\mathbf{y}}$는 $\mathbf{X}\mathbf{w}+b$가 아니라 <dfn>$\sigma(\mathbf{X}\mathbf{w}+b)$</dfn>임을 잊지 말아야 한다.

구현할 때는 $\hat{y}$가 정확히 `0`이나 `1`이 되어 $\ln(0) = -\infty$ 오류가 나지 않도록 `np.clip(y_hat, 1e-15, 1 - 1e-15)`나 log-sum-exp 안정화를 적용한다.

<p class="source">근거: ml-04, 11-23쪽. ml-19, 4주차 로지스틱 회귀 실습</p>

### 다중 분류(OvR vs Softmax)와 Scikit-learn 정규화 계수 `C`

클래스가 $K \ge 3$개인 다중 분류로 확장하는 두 가지 대표 전략을 비교하자.

| 방식 | 구조 | 확률 합이 1인가 | 손실 함수 |
|---|---|---|---|
| <dfn>OvR (One-vs-Rest)</dfn> | 각 클래스 $k$마다 "클래스 $k$ vs 나머지 전부" 이진 로지스틱 분류기 $K$개를 독립 학습 | 각 분류기가 독립이라 합이 1이 아님 (가장 큰 점수 선택) | $K$개의 개별 BCE |
| <dfn>다항 로지스틱 회귀 (Softmax Regression)</dfn> | 클래스별 로짓 $z_k = \mathbf{w}_k^\top \mathbf{x} + b_k$에 <dfn>소프트맥스</dfn> 적용 | **항상 $\sum_{k=1}^K \hat{y}_k = 1$인 정식 확률 분포** | <dfn>범주형 교차 엔트로피</dfn> $L = -\sum_{k=1}^K y_k \ln \hat{y}_k$ |

$$
P(y = k \mid \mathbf{x}) = \frac{e^{z_k}}{\sum_{j=1}^{K} e^{z_j}}
$$

**Scikit-learn `LogisticRegression(C=...)`의 정규화 계수 `C`**
선형 분리 가능한 데이터에 정규화 없이 로지스틱 회귀를 학습하면, 경계를 더 확실히 나누려고 가중치 $\|\mathbf{w}\| \to \infty$로 끝없이 커지며 과적합된다.

그래서 Scikit-learn의 `LogisticRegression`은 기본적으로 L2 정규화가 켜져 있다. 이때 매개변수 **`C`는 정규화 강도 $\lambda$의 역수($C = 1 / \lambda$)**다.

- <dfn>`C`가 작을수록</dfn> ($\lambda$ 큼, 예: `C=0.01`): <dfn>강한 정규화</dfn> $\to$ 가중치 축소, 결정 경계 단순화(과소적합 방향).
- <dfn>`C`가 클수록</dfn> ($\lambda$ 작음, 예: `C=100`): <dfn>약한 정규화</dfn> $\to$ 훈련 데이터에 밀착(과적합 방향).

<p class="source">근거: ml-04, 29-39쪽</p>

<aside class="supplement">

**보충 설명.** 시그모이드 함수에서 로그 오즈(log-odds, 로짓)를 계산하면 $\ln\frac{p}{1-p} = z = \mathbf{w}^\top \mathbf{x} + b$가 된다. 즉 로지스틱 회귀는 클래스 1의 확률 자체가 아니라 <dfn>로그 오즈를 입력 특성의 선형 함수로 모델링</dfn>하는 방법이다.

</aside>

## 풀이 예제

### 예제 1: 시그모이드 성질과 로지스틱 회귀 1스텝 손계산

<div class="callout callout--ex" data-label="풀이">

1. <mark>시그모이드 대칭·도함수 응용</mark>: 어떤 $z$에서 $\sigma(z) = k$라고 할 때:
   - $\sigma(-z) = 1 - k$. (예: $\sigma(z) = 0.8$이면 $\sigma(-z) = 0.2$.)
   - $\sigma'(z) = k(1 - k)$. ($z = 0$일 때 $k = 0.5$이므로 $\sigma'(0) = 0.5 \times 0.5 = \mathbf{0.25}$, 최댓값.)
2. <mark>단일 샘플 BCE 경사하강 1스텝</mark>: $\mathbf{x} = (2, -1)$, $y = 1$, 초기 $\mathbf{w} = (0, 0)$, $b = 0$, 학습률 $\alpha = 0.2$.
   - <mark>순전파</mark>: $z = 0(2) + 0(-1) + 0 = 0 \implies \hat{y} = \sigma(0) = 0.5$.
   - BCE 손실: $L = -\bigl(1 \cdot \ln 0.5 + 0 \cdot \ln 0.5\bigr) = \ln 2 \approx 0.693$.
   - 오차 및 편미분: $\hat{y} - y = 0.5 - 1 = -0.5$.
     - $\frac{\partial L}{\partial w_1} = (-0.5)(2) = -1.0$
     - $\frac{\partial L}{\partial w_2} = (-0.5)(-1) = +0.5$
     - $\frac{\partial L}{\partial b} = -0.5$
   - 가중치 갱신:
     - $w_1 \leftarrow 0 - 0.2(-1.0) = \mathbf{0.2}$
     - $w_2 \leftarrow 0 - 0.2(0.5) = \mathbf{-0.1}$
     - $b \leftarrow 0 - 0.2(-0.5) = \mathbf{0.1}$
   - 개선 확인: 새 로짓 $z_{\text{new}} = 0.2(2) + (-0.1)(-1) + 0.1 = 0.6 \implies \hat{y}_{\text{new}} = \sigma(0.6) \approx 0.646$, 새 손실 $-\ln(0.646) \approx 0.437$로 초기 `0.693`에서 뚜렷하게 감소했다.

</div>

### 예제 2: 3클래스 소프트맥스 확률, 손실, 기울기 손계산

<div class="callout callout--ex" data-label="풀이">

3클래스 로짓 $\mathbf{z} = (2, 1, 0)$, 정답 클래스 0(원-핫 $\mathbf{y} = (1, 0, 0)$). ($e^2 \approx 7.389$, $e^1 \approx 2.718$, $e^0 = 1.000$)

1. 지수 합: $S = 7.389 + 2.718 + 1.000 = 11.107$.
2. 소프트맥스 확률:
   - $\hat{y}_0 = 7.389 / 11.107 \approx \mathbf{0.665}$
   - $\hat{y}_1 = 2.718 / 11.107 \approx \mathbf{0.245}$
   - $\hat{y}_2 = 1.000 / 11.107 \approx \mathbf{0.090}$ (합계 $0.665 + 0.245 + 0.090 = 1.000$ 검산!)
3. 범주형 교차 엔트로피 손실: $L = -(1 \cdot \ln 0.665 + 0 + 0) \approx \mathbf{0.408}$.
4. 로짓 기울기 $\frac{\partial L}{\partial \mathbf{z}} = \hat{\mathbf{y}} - \mathbf{y}$:
   - $(0.665 - 1,\ 0.245 - 0,\ 0.090 - 0) = (-0.335,\ +0.245,\ +0.090)$.
   - 직관 확인: 정답 클래스 0의 로짓은 음의 기울기이므로 갱신 시 커지고, 오답 클래스 1, 2의 로짓은 양의 기울기이므로 갱신 시 작아지며, 기울기 세 성분의 합은 항상 `0`이다.

</div>

<p class="source">근거: ml-04, 14-18쪽 및 31-32쪽. ml-39(OCR 추출), 21년도 중간고사 시그모이드 문항 유형 참고해 새 수치로 구성</p>

<aside class="supplement">

보충 설명. `ml-39`(2021-1 중간고사 OCR)에서 시그모이드 함수의 성질과 도함수를 묻는 문항이 확인된다. 소프트맥스 계산 시 모든 로짓에서 최댓값 $\max(\mathbf{z})$를 빼고 지수를 취해도 확률은 수학적으로 완전히 동일하며, 큰 로짓에 의한 `exp` 오버플로를 방지할 수 있다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>로지스틱 회귀를 회귀 모델로 착각</mark>**: 이름에 "회귀"가 붙은 이유는 내부에서 로그 오즈를 선형 회귀처럼 계산하기 때문이지, 실제 목적은 이산 클래스를 판별하는 **<mark>분류 알고리즘</mark>**이다.
- **Scikit-learn의 `C` 방향을 $\lambda$와 똑같이 <mark>생각함</mark>**: `C = 1/lambda`다. 따라서 `C`를 줄일수록(`100 -> 1 -> 0.01`) 정규화가 **<mark>강해지고</mark>** 결정 경계가 단순해진다.
- **BCE 로그 밑 혼동**: 자연로그 $\ln$을 쓸 때 도함수가 깔끔하게 $\hat{y} - y$가 된다. 밑이 2나 10이면 $1 / \ln 2$ 같은 상수 배수가 붙는다.
- **시그모이드 결정 경계가 곡선이라고 착각**: 원래 특성 $\mathbf{x}$에 그대로 로지스틱 회귀를 쓰면 $\sigma(\mathbf{w}^\top \mathbf{x} + b) = 0.5 \iff \mathbf{w}^\top \mathbf{x} + b = 0$이므로 결정 경계는 **선형 직선/초평면**이다. 비선형 경계를 만들려면 다항 특성을 추가하거나 커널 SVM/신경망을 써야 한다.

</div>

<aside class="supplement">

**보충 설명.** 이진 분류에서 소프트맥스(클래스 2개)를 쓰는 것은 시그모이드 1개를 쓰는 것과 수학적으로 동치다: $\frac{e^{z_1}}{e^{z_1}+e^{z_0}} = \frac{1}{1+e^{-(z_1-z_0)}}$.

</aside>

## 핵심 요약

- 로지스틱 회귀는 선형 점수(로그 오즈) $z = \mathbf{w}^\top \mathbf{x} + b$에 시그모이드 $\sigma(z) = 1/(1+e^{-z})$를 적용해 확률을 추정하는 선형 분류기이며, $\sigma(-z) = 1-\sigma(z)$, $\sigma'(z) = \sigma(z)(1-\sigma(z))$ <mark>성질</mark>을 가진다.
- MSE는 비볼록하고 <mark>오분류</mark> 시 기울기가 소실되므로, 최대우도추정에서 유도된 볼록 비용 함수 BCE를 쓰며 기울기는 $\frac{1}{M}\mathbf{X}^\top(\hat{\mathbf{y}}-\mathbf{y})$로 깔끔히 정리된다.
- <mark>다중</mark> 분류는 OvR 또는 소프트맥스 + 범주형 교차 엔트로피로 확장하며, 로짓 기울기는 $\hat{\mathbf{y}} - \mathbf{y}$다.
- Scikit-learn `LogisticRegression`의 `C`는 <mark>정규화</mark> 강도 $\lambda$의 역수($1/\lambda$)이므로 `C`가 작을수록 정규화가 강하다.

---
title: 수학 기초
subject: deep-learning
order: 2
summary: 텐서와 행렬 곱, 기울기, 확률의 기본 규칙, 엔트로피를 딥러닝 계산에 필요한 만큼 정리한다.
coverage: mixed
sources:
  - { id: dl-02, pages: "1-22" }
  - { id: dl-22, pages: "1-2" }
  - { id: dl-24, pages: "1-8" }
---

## 이 단원에서 배울 것

- <mark>스칼라</mark>, 벡터, 행렬, 텐서의 차원과 내적, 노름, 행렬 곱을 계산할 수 있다.
- 다변수 함수의 기울기가 가리키는 방향을 이해하고 경사 하강 한 <mark>걸음</mark>을 손으로 계산할 수 있다.
- 주변화, 조건부 확률, 베이즈 규칙, <mark>엔트로피</mark>를 사용해 간단한 확률 문제를 풀 수 있다.

## 핵심 개념: 데이터를 표현하고 오차를 따라 내려가기

딥러닝의 수학은 세 가지 질문에 대응한다. 입력과 가중치를 어떻게 적을까(선형대수), 오차가 줄어드는 방향을 어떻게 찾을까(미분), 불확실한 관측을 어떻게 다룰까(확률)이다.

### 텐서와 <mark>연산</mark>

스칼라, 벡터, 행렬, 텐서를 쓰는 실제 이유는 "배치 계산"이다. 이미지 한 장은 높이, 너비, 채널의 3차원 텐서이고, 미니배치 32장을 묶으면 4차원 텐서 $(32, C, H, W)$가 된다. 이렇게 묶으면 한 번의 행렬 곱으로 32개 표본을 동시에 처리해 GPU가 효율적으로 일한다.

그래서 모양(shape)을 항상 적어 두고 연산마다 모양이 맞는지 확인하는 것이 딥러닝 디버깅의 기본이다.

- 스칼라는 0차원 수 $x \in \mathbb{R}$, 벡터는 1차원 배열 $\mathbf{x} \in \mathbb{R}^n$, 행렬은 2차원 배열 $\mathbf{A} \in \mathbb{R}^{m \times n}$이다. 차원이 더 높은 배열은 모두 텐서라 부르고, PyTorch의 `torch.tensor`가 이 모두를 한 자료형으로 다룬다.
- 노름은 벡터의 크기를 재는 도구다. $\ell_1$은 절댓값의 합, $\ell_2$는 제곱합의 제곱근, $\ell_\infty$는 가장 큰 성분의 절댓값이다.

| 개념 | 차원 | 기호 | 딥러닝에서의 예 |
|---|---|---|---|
| 스칼라 | 0 | $x$ | 손실값, 학습률 |
| 벡터 | 1 | $\mathbf{x}$ | 한 표본의 특징, 편향 |
| 행렬 | 2 | $\mathbf{A}$ | 가중치 $\mathbf{W}$, 표본 묶음 |
| 3차원 텐서 | 3 | | 이미지 한 장(채널, 높이, 너비) |
| 4차원 텐서 | 4 | | 이미지 미니배치 |

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. f(x) = x²와 x=2에서의 기울기</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">x 제곱 곡선과 x가 2인 점의 접선</title>
<desc id="v1-d">f(x)=x² 곡선 위의 x=2, f=4인 점에서 접선의 기울기는 4다. 기울기가 양수이면 x를 줄이는 쪽(왼쪽)으로 가야 값이 작아진다.</desc>
<line class="g-grid" x1="40" y1="216" x2="388" y2="216"/>
<line class="g-grid" x1="40" y1="104.9" x2="388" y2="104.9"/>
<line class="g-grid" x1="40" y1="16" x2="388" y2="16"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-s1" points="40,16 45.8,29.1 51.6,41.8 57.4,54 63.2,65.8 69,77.1 74.8,88 80.6,98.4 86.4,108.4 92.2,118 98,127.1 103.8,135.8 109.6,144 115.4,151.8 121.2,159.1 127,166 132.8,172.4 138.6,178.4 144.4,184 150.2,189.1 156,193.8 161.8,198 167.6,201.8 173.4,205.1 179.2,208 185,210.4 190.8,212.4 196.6,214 202.4,215.1 208.2,215.8 214,216 219.8,215.8 225.6,215.1 231.4,214 237.2,212.4 243,210.4 248.8,208 254.6,205.1 260.4,201.8 266.2,198 272,193.8 277.8,189.1 283.6,184 289.4,178.4 295.2,172.4 301,166 306.8,159.1 312.6,151.8 318.4,144 324.2,135.8 330,127.1 335.8,118 341.6,108.4 347.4,98.4 353.2,88 359,77.1 364.8,65.8 370.6,54 376.4,41.8 382.2,29.1 388,16"/>
<polyline class="g-s2" points="272,216 388,38.2"/>
<g class="g-mark"><circle cx="330" cy="127.1" r="9"/><text x="330" y="127.1">1</text></g>
<text class="g-tick" x="34" y="220" text-anchor="end">0</text>
<text class="g-tick" x="34" y="108.9" text-anchor="end">5</text>
<text class="g-tick" x="34" y="20" text-anchor="end">9</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">-3</text>
<text class="g-tick" x="214" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="388" y="236" text-anchor="middle">3</text>
<text class="g-label" x="46" y="10">f(x)</text>
<text class="g-label" x="388" y="254" text-anchor="end">x</text>
</svg>
<ul class="viz-legend">
<li><i class=""></i>f(x) = x²</li>
<li><i class="s2"></i>x=2의 접선 (기울기 4)</li>
</ul>
<ol class="viz-notes">
<li><b>1</b><span>기울기 f′(2) = 4. 기울기의 반대 방향으로 가면 값이 줄어든다.</span></li>
</ol>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>x</th><th>-3</th><th>-2</th><th>0</th><th>2</th><th>3</th></tr></thead><tbody>
<tr><th>f(x) = x²</th><td>9</td><td>4</td><td>0</td><td>4</td><td>9</td></tr>
<tr><th>x=2의 접선 (기울기 4)</th><td>-</td><td>-</td><td>-</td><td>4</td><td>8</td></tr>
</tbody></table></div>
</details>
<figcaption>다변수 함수에서는 기울기가 벡터(∇f)이고, 등고선에 수직이며 가장 가파르게 오르는 방향을 가리킨다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
\|\mathbf{x}\|_1 = \sum_i |x_i|, \qquad \|\mathbf{x}\|_2 = \sqrt{\sum_i x_i^2}, \qquad \|\mathbf{x}\|_\infty = \max_i |x_i|
$$

</div>

- 내적 $\mathbf{x}^\top \mathbf{y} = \sum_i x_i y_i = \|\mathbf{x}\|\|\mathbf{y}\|\cos\theta$는 두 벡터가 얼마나 같은 방향인지 나타낸다. 내적이 0이면 직교한다.
- 행렬 곱 $(\mathbf{A}\mathbf{B})_{ij} = \sum_k a_{ik} b_{kj}$는 안쪽 차원이 같아야 한다. $\mathbf{A} \in \mathbb{R}^{m \times k}$, $\mathbf{B} \in \mathbb{R}^{k \times n}$이면 결과는 $\mathbb{R}^{m \times n}$이다. 뉴런 $m$개짜리 층이 입력 $\mathbf{x} \in \mathbb{R}^k$를 처리하는 계산이 바로 $\mathbf{y} = \mathbf{W}\mathbf{x}$이며, $\mathbf{W} \in \mathbb{R}^{m \times k}$이다.

<p class="source">근거: dl-02, 텐서와 벡터와 행렬 연산 구간</p>

### 기울기와 <mark>최적화</mark>

등산에 빗대면 이해가 쉽다. 안개 속 산에서 가장 낮은 계곡을 찾는다고 하자. 지도는 없지만 발밑의 경사는 느낄 수 있다. 그러면 지금 위치에서 가장 가파르게 내려가는 방향으로 한 걸음 가는 것을 반복하면 계곡에 닿을 수 있다. 기울기가 "오르막이 가장 가파른 방향"을 알려 주므로 그 반대로 가면 내리막이다. 학습률 $\eta$는 한 걸음의 크기다.

너무 작으면 오래 걸리고 너무 크면 계곡을 건너뛴다.

<div class="callout callout--key" data-label="공식">

스칼라 함수 $f:\mathbb{R}^n \to \mathbb{R}$의 기울기(gradient)는 각 변수에 대한 편미분을 모은 벡터다.

$$
\nabla f(\mathbf{x}) = \left(\frac{\partial f}{\partial x_1}, \dots, \frac{\partial f}{\partial x_n}\right)^\top
$$

</div>

<div class="callout callout--key" data-label="공식">

기울기는 함수가 가장 가파르게 증가하는 방향을 가리키므로, 값을 줄이려면 반대로 움직인다. 이것이 경사 하강이다.

$$
\mathbf{x} \leftarrow \mathbf{x} - \eta \nabla f(\mathbf{x})
$$

</div>

$f:\mathbb{R}^n \to \mathbb{R}$이면 $\nabla f$는 $\mathbb{R}^n \to \mathbb{R}^n$으로 가는 함수라는 점에 주의한다.

자주 쓰는 공식은 $\nabla_{\mathbf{x}}(\mathbf{b}^\top \mathbf{x}) = \mathbf{b}$, $\nabla_{\mathbf{x}}(\mathbf{x}^\top \mathbf{A}\mathbf{x}) = (\mathbf{A}+\mathbf{A}^\top)\mathbf{x}$이다.

합성 함수는 연쇄 법칙 $\frac{dz}{dx} = \frac{dz}{dy}\frac{dy}{dx}$로 미분하며, 이 규칙이 7장 역전파의 뼈대다.

<p class="source">근거: dl-02, 행렬 미분과 기울기 구간. dl-22, 과제 1 이차 함수 최적화 유형</p>

### <mark>확률</mark>과 <mark>정보 이론</mark>

엔트로피의 직관은 "결과를 알려 주는 데 평균 몇 번의 예/아니오 질문이 필요한가"이다. 공정한 동전은 결과가 둘이고 확률이 같으므로 한 번($H = 1$비트)이면 된다. 항상 앞면이 나오는 동전은 질문할 필요가 없으므로 $H = 0$이다. 분포가 균등할수록 불확실성이 크고 엔트로피가 크다. 이 개념은 교차 엔트로피 손실과 KL 발산에서 다시 쓰인다.

- 주변화: $P(A) = \sum_B P(A, B)$. 결합 확률에서 나머지 변수를 모두 더하면 한 변수의 확률이 된다.
- 조건부 확률: $P(A \mid B) = P(A,B)/P(B)$.
- 베이즈 규칙: $P(A \mid B) = \dfrac{P(B \mid A)P(A)}{P(B)}$. 분모 $P(B)$는 주변화로 구한다.
- 기댓값은 확률로 가중한 평균이고, 엔트로피 $H(p) = -\sum_x p(x)\log p(x)$는 분포의 불확실성이다. 로그의 밑이 2이면 단위는 비트다.

<p class="source">근거: dl-02, 확률과 정보 이론 구간</p>

<aside class="supplement">

**보충 설명.** 기울기 공식 $\nabla(\mathbf{x}^\top\mathbf{A}\mathbf{x}) = (\mathbf{A}+\mathbf{A}^\top)\mathbf{x}$는 $\mathbf{A}$가 대칭이면 $2\mathbf{A}\mathbf{x}$로 줄어든다. 손계산에서는 공식을 외우기보다 식을 $x_1, x_2$로 모두 전개해서 편미분하는 편이 실수가 적다.

</aside>

## 풀이 예제

### 예제 1: <mark>내적</mark>, <mark>노름</mark>, 각도

<div class="callout callout--ex" data-label="풀이">

$\mathbf{u} = (1, -2, 4)^\top$, $\mathbf{v} = (3, 0, -1)^\top$이다.

1. 내적: $1\cdot 3 + (-2)\cdot 0 + 4\cdot(-1) = -1$.
2. 노름: $\|\mathbf{u}\|_2 = \sqrt{1+4+16} = \sqrt{21}$, $\|\mathbf{v}\|_2 = \sqrt{9+0+1} = \sqrt{10}$.
3. 코사인: $\cos\theta = \dfrac{-1}{\sqrt{21}\sqrt{10}} = \dfrac{-1}{\sqrt{210}} \approx -0.069$. 내적이 음수이므로 두 벡터 사이 각은 $90^\circ$보다 조금 크다.

</div>

### 예제 2: 이차 함수의 <mark>경사 하강</mark> 한 <mark>걸음</mark>

<div class="callout callout--ex" data-label="풀이">

$f(x_1, x_2) = x_1^2 + x_1 x_2 + 2x_2^2 - 3x_1$이고 시작점은 $(2, 1)$, 학습률 $\eta = 0.1$이다.

1. 편미분: $\partial f/\partial x_1 = 2x_1 + x_2 - 3$, $\partial f/\partial x_2 = x_1 + 4x_2$.
2. $(2,1)$에서의 기울기: $(4+1-3,\ 2+4) = (2, 6)$.
3. 갱신: $(2 - 0.1\cdot 2,\ 1 - 0.1\cdot 6) = (1.8, 0.4)$.
4. 확인: $f(2,1) = 4+2+2-6 = 2$이고 $f(1.8, 0.4) = 3.24 + 0.72 + 0.32 - 5.4 = -1.12$이므로 값이 줄었다.

</div>

### 예제 3: 베이즈 규칙과 엔트로피

<div class="callout callout--ex" data-label="풀이">

어떤 질환의 유병률이 2%이고, 검사는 환자를 90% 확률로 양성으로, 정상인을 5% 확률로 양성으로 판정한다.

1. 양성 확률(주변화): $P(+) = 0.9\cdot 0.02 + 0.05\cdot 0.98 = 0.018 + 0.049 = 0.067$.
2. 양성일 때 환자일 확률: $P(\text{환자}\mid +) = 0.018/0.067 \approx 0.269$. 검사가 정확해 보여도 유병률이 낮으면 양성의 약 73%는 정상인이다.
3. 분포 $p = (0.5, 0.25, 0.25)$의 엔트로피(밑 2): $-(0.5\log_2 0.5 + 2\cdot 0.25\log_2 0.25) = 0.5 + 1.0 = 1.5$비트.

</div>

### 예제 4: 행렬 곱의 모양 검산

<div class="callout callout--ex" data-label="풀이">

한 층이 입력 3차원, 출력 2차원이고 미니배치가 4개인 경우다.

1. 배치 입력 $\mathbf{X} \in \mathbb{R}^{4\times3}$(행이 표본), 가중치 $\mathbf{W} \in \mathbb{R}^{3\times2}$, 편향 $\mathbf{b} \in \mathbb{R}^{2}$.
2. $\mathbf{X}\mathbf{W}$의 모양은 $(4\times3)(3\times2) = (4\times2)$. 안쪽 차원 3이 같으므로 정의된다.
3. 편향은 브로드캐스트로 각 행에 더해져 최종 출력은 $4\times2$다. 표본 4개 각각에 출력 2개가 있다.
4. 파라미터 수는 $3\times2 + 2 = 8$개다. 배치 크기 4는 파라미터 수와 무관하다.

</div>

### 예제 5: 기울기를 수치로 확인하기

<div class="callout callout--ex" data-label="풀이">

$f(x) = x^2 - 4x$에서 $x = 3$일 때 기울기를 구하고 한 걸음 이동한다.

1. 미분: $f'(x) = 2x - 4$이므로 $f'(3) = 2$. 양수이므로 오른쪽이 오르막이다.
2. $\eta = 0.25$: $x \leftarrow 3 - 0.25\cdot2 = 2.5$. 다음 기울기 $f'(2.5) = 1$.
3. $x \leftarrow 2.5 - 0.25\cdot1 = 2.25$. 매 걸음 기울기가 줄어 최소점 $x = 2$에 다가간다.
4. $\eta = 1$로 하면 $3 \to 1 \to 3 \to 1$을 반복하며 최소점을 넘나든다. 진동이 일어나는 예다.

</div>

<p class="source">근거: dl-02, 연습 문제 유형. dl-24, 과제 1 풀이의 계산 절차</p>

<aside class="supplement">

보충 설명. 위 수치는 모두 새로 만든 값이다. 예제 3은 교안의 주변화 규칙과 베이즈 규칙을 한 문제로 합친 보충 문제다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>기울기 방향</mark>**: 기울기는 함수가 증가하는 방향이다. 손실을 줄이려면 $-\nabla f$로 움직인다. 부호를 빼먹는 실수가 가장 흔하다.
- **<mark>행렬 곱의 차원</mark>**: $\mathbf{A}\mathbf{B}$가 정의되는 조건은 $\mathbf{A}$의 열 수와 $\mathbf{B}$의 행 수가 같은 것이다. 순서를 바꾸면 결과도, 정의 여부도 달라진다.
- **<mark>주변 확률과 조건부 확률 혼동</mark>**: $P(A,B)/P(B)$는 주변 확률이 아니라 $P(A \mid B)$이다.
- **<mark>기울기 정의역</mark>**: $f:\mathbb{R}^M \to \mathbb{R}$의 기울기는 $\mathbb{R}^M \to \mathbb{R}^M$ 함수다. 스칼라가 아니다.
- **엔트로피의 로그 밑**: 밑이 2이면 비트, 자연로그이면 냇(nat)이다. 문제에서 지정한 밑을 쓴다.
- **베이즈 규칙의 분모**: $P(B)$를 따로 주지 않으면 주변화로 직접 구해야 한다. 분자만 보고 확률이라 단정하지 않는다.

</div>

<aside class="supplement">

**보충 설명.** 노름 표기에서 첨자가 없는 $\|\mathbf{x}\|$는 보통 $\ell_2$ 노름을 뜻한다. 정규화 단원에서 $\ell_1$과 $\ell_2$를 구분해 쓰므로 첨자를 확인하는 습관을 들인다.

</aside>

## 핵심 요약

- 층 하나의 계산은 $\mathbf{y} = \mathbf{W}\mathbf{x}$ 꼴의 <mark>행렬</mark> 곱이며, 차원 맞추기가 첫 번째 검산이다.
- 기울기는 가장 <mark>가파른 증가</mark> 방향이므로 학습은 $\mathbf{x} \leftarrow \mathbf{x} - \eta\nabla f$로 진행한다.
- 주변화와 <mark>베이즈</mark> 규칙으로 확률을 계산하고, 엔트로피로 분포의 불확실성을 잰다.

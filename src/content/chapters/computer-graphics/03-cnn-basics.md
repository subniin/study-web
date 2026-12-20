---
title: CNN 기초
subject: computer-graphics
order: 3
summary: 합성곱 신경망(CNN)이 공간 구조를 보존하는 원리, 3D 필터와 활성화 지도, ReLU 비선형성, 1x1 합성곱과 풀링 연산을 정리한다.
coverage: source
sources:
  - { id: cg-02, pages: "1-16" }
  - { id: cg-03, pages: "1-15, 35-46" }
  - { id: cg-04, pages: "2-8" }
  - { id: cg-05, pages: "1-2" }
---

## 이 단원에서 배울 것

- 완전 연결 층(FC)과 합성곱 층(Conv)의 차이를 공간 구조 보존 관점에서 설명할 수 있다.
- 3차원 입력 볼륨 위를 필터가 이동하며 활성화 지도(activation map)를 생성하는 과정과 계층적 특징 학습을 이해한다.
- ReLU 활성화 함수의 역할과 한계, 그리고 Max/Average/Min 풀링의 목적을 설명하고 손으로 계산할 수 있다.

## 핵심 개념: 공간 구조를 지키는 합성곱과 풀링

### 완전 연결 층에서 합성곱 층으로

완전 연결 층(Fully Connected, Dense, Affine 층)은 $32 \times 32 \times 3$ 이미지를 길이 $3072$의 벡터로 펼쳐 내적한다. 펼치는 순간 인접한 픽셀의 2차원 위치 관계가 깨지고 파라미터 수도 급격히 늘어난다.

**왜 합성곱인가.** 이미지에는 두 가지 구조적 성질이 있다.

- <dfn>지역성</dfn>: 가까운 픽셀끼리 의미 있게 연결되고 멀리 있는 픽셀끼리는 상관이 약하다.
- <dfn>위치 불변성</dfn>: 고양이 귀는 이미지 어디에 있어도 같은 귀이다.

완전 연결 층은 이 둘을 모르고 모든 픽셀을 모든 출력에 연결한다. 합성곱 층은 작은 필터를 이미지 전체에 <dfn>공유</dfn>해 지역 패턴을 한 번만 학습하고 모든 위치에서 찾는다.

규모 차이를 숫자로 보자. $32 \times 32 \times 3$ 입력에 $5 \times 5 \times 3$ 필터 $10$개를 쓰면 출력은 $28 \times 28 \times 10 = 7{,}840$개이고 파라미터는 $(75 + 1) \times 10 = 760$개다.

같은 입출력 크기를 완전 연결로 만들면 $3073 \times 7840 = 24{,}092{,}320$개로 약 $3$만 배 이상이다.

| 구분 | 완전 연결 | 합성곱 |
|------|-----------|--------|
| 연결 | 모든 입력과 모든 출력 | 필터 크기의 국소 영역 |
| 가중치 공유 | 없음 | 모든 위치에서 같은 필터 |
| 입력 구조 | 1차원으로 펼침 | 3차원 볼륨 유지 |
| 파라미터 수 | 입력 크기에 비례 | 필터 크기와 개수에만 의존 |
| 이동에 대한 반응 | 위치마다 따로 학습 | 위치가 이동하면 활성화도 이동(등변성) |

<div class="callout callout--def" data-label="정의">

<mark>**합성곱 층(Convolutional layer)**</mark>은 이미지를 펼치지 않고 $H \times W \times D$의 3차원 볼륨을 그대로 유지한다.

- 필터(커널)는 가로세로가 작지만(예: $5 \times 5$) <dfn>깊이는 항상 입력 깊이 $D$와 같다</dfn>(예: $5 \times 5 \times 3$).
- 필터를 모든 공간 위치로 미끄러뜨리며 국소 영역과 내적하고 편향을 더하면 2차원 <mark>**활성화 지도(activation map)**</mark> 1장이 나온다.
- 필터를 $K$개 쓰면 지도가 $K$장이고, 깊이 방향으로 쌓으면 출력 깊이가 $K$가 된다.

</div>

<figure class="viz viz-volume" data-viz="volume" data-rx="-16" data-ry="-34">
<p class="viz-title">그림. 필터 K개가 만드는 출력 볼륨</p>
<div class="viz-stage">
<div class="vol-scene" role="group" aria-label="3차원 그림. 입력 32×32×3, 필터 5×5×3, 출력 28×28×K. 끌어서 돌리거나 방향키를 누른다." aria-describedby="vol-desc">
<div class="vol-world">
<div class="vol-stack vol-in"><i class="pl"></i><i class="pl"></i><i class="pl"></i></div>
<div class="vol-stack vol-f"><i class="pl"></i><i class="pl"></i><i class="pl"></i></div>
<div class="vol-stack vol-out" style="--n:10"><i class="pl" style="--i:0"></i><i class="pl" style="--i:1"></i><i class="pl" style="--i:2"></i><i class="pl" style="--i:3"></i><i class="pl" style="--i:4"></i><i class="pl" style="--i:5"></i><i class="pl" style="--i:6"></i><i class="pl" style="--i:7"></i><i class="pl" style="--i:8"></i><i class="pl" style="--i:9"></i></div>
</div>
</div>
<ul class="vol-labels">
<li><b>입력</b><span>32×32×3</span></li>
<li><b>필터 1개</b><span>5×5×3</span></li>
<li><b>출력</b><span>28×28×<span data-k-label>10</span></span></li>
</ul>
<div class="viz-controls js-only"><label>필터 개수 K <input type="range" min="1" max="10" value="10"> <span data-k-label>10</span></label></div>
<p class="vol-hint js-only">그림을 끌어서 돌려 본다. 방향키도 쓸 수 있다.</p>
</div>
<figcaption id="vol-desc">입력의 세 채널(빨강, 초록, 파랑 판)을 필터의 세 판이 한 번에 훑어 지도 한 장을 만든다. 필터가 K개면 지도 K장이 깊이 방향으로 쌓인다. 필터 깊이 3은 입력 깊이와 같아야 한다.</figcaption>
</figure>

한 위치의 계산을 적어 보자. 입력의 $5 \times 5 \times 3$ 조각과 필터의 같은 위치 원소끼리 곱해 $75$개의 곱을 더하고 편향을 더하면 숫자 하나가 나온다. 이것이 지도의 한 칸이다. 채널이 여러 개여도 채널별 내적을 모두 합해 하나의 수로 만든다.

<div class="callout callout--ex" data-label="계산 예">

입력이 $2 \times 2 \times 2$이고 두 채널이 각각 $\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$, $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$, 필터의 두 채널이 $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$, $\begin{pmatrix} 2 & 1 \\ 0 & -1 \end{pmatrix}$, 편향이 $0.5$이면 다음과 같다.

- 채널 1: $1 \cdot 1 + 2 \cdot 0 + 0 \cdot 0 + 1 \cdot 1 = 2$
- 채널 2: $0 \cdot 2 + 1 \cdot 1 + 1 \cdot 0 + 0 \cdot (-1) = 1$
- 합: $2 + 1 + 0.5 = 3.5$

이 $3.5$가 지도의 한 칸이다. 지도 한 장은 필터 하나가 이미지 전체에서 자기가 찾는 패턴이 어디에 있는지 알려 주는 지도다.

</div>

<p class="source">근거: cg-02, 2-15쪽(FC vs CNN, 필터 이동과 활성화 지도). cg-03, 2-15쪽(Convolution Operation)</p>

### 계층적 특징과 $1 \times 1$ 합성곱

합성곱 층을 여러 개 쌓으면 앞쪽 층은 모서리(edge)나 색 얼룩 같은 저수준 특징을, 중간 층은 코너와 부분 형태를, 뒤쪽 층은 객체의 고수준 의미를 포착한다. 각 뉴런이 입력에서 바라보는 국소 영역을 <mark>**수용 영역(receptive field)**</mark>이라 한다.

<div class="callout callout--def" data-label="정의">

<dfn>$1 \times 1$ 합성곱</dfn>은 공간 크기를 유지한 채 같은 위치의 모든 채널에 걸쳐 내적한다. 해상도를 건드리지 않고 채널 수(깊이)를 줄이거나 늘리며 채널 간 정보를 결합한다.

</div>

계산을 보자. 한 위치의 채널 값이 $[2, 0, 1]$이고 $1 \times 1 \times 3$ 필터 두 개가 $[1, 2, 0]$, $[0, -1, 3]$이면 출력은 $2 \cdot 1 + 0 \cdot 2 + 1 \cdot 0 = 2$, $2 \cdot 0 + 0 \cdot (-1) + 1 \cdot 3 = 3$으로 $[2, 3]$이다. 채널 $3$개가 $2$개로 줄었다.

채널 $256$개를 $64$개로 줄이는 $1 \times 1$ 층은 $(256 + 1) \times 64 = 16{,}448$개 파라미터만 쓴다. 그래서 뒤에 오는 큰 필터의 연산량을 줄이는 병목(bottleneck)으로 쓰인다.

수용 영역은 층을 쌓을수록 커진다. $3 \times 3$ 합성곱($S = 1$)을 한 층 쌓으면 $3 \times 3$, 두 층이면 $5 \times 5$, 세 층이면 $7 \times 7$이다.

같은 $7 \times 7$ 수용 영역을 만드는 비용을 비교하면 작은 필터를 깊게 쌓는 편이 싸다.

| 방식 | 파라미터 수 (채널 $C$) | $C = 64$일 때 (편향 제외) |
|---|---|---|
| $7 \times 7$ 필터 한 층 | $49C^2$ | $200{,}704$ |
| $3 \times 3$ 필터 세 층 | $3 \times 9C^2 = 27C^2$ | $110{,}592$ |

층이 많을수록 비선형 활성화도 더 많이 거쳐 더 복잡한 패턴을 표현한다. 그래서 작은 필터를 깊게 쌓는 설계가 널리 쓰인다.

<p class="source">근거: cg-02, 12-16쪽(계층적 특징). cg-03, 35-38쪽(1x1 Convolution 및 Receptive Field)</p>

### 활성화 함수와 ReLU

선형 변환(합성곱이나 FC)만 아무리 여러 층 쌓아도 전체 함수는 하나의 선형 함수와 같다. 비선형 결정 경계를 학습하려면 층 사이에 <dfn>활성화 함수(activation function)</dfn>가 필수다.

<div class="callout callout--def" data-label="정의">

CNN에서 가장 널리 쓰이는 활성화 함수는 <mark>**ReLU(Rectified Linear Unit)**</mark>다.

$
\text{ReLU}(x) = \max(0, x)
$

</div>

| | 내용 |
|---|---|
| 장점 | 계산이 빠르다. 양수에서 기울기가 1이라 시그모이드보다 기울기 소실(vanishing gradient)을 완화한다. 음수를 0으로 만들어 희소 활성화(sparse activation)를 유도한다 |
| 한계 | 입력이 계속 음수이면 기울기가 0이 되어 가중치가 갱신되지 않는 <mark>**죽은 뉴런(dead neuron)**</mark>이 생길 수 있다. 출력이 0 중심이 아니다 |

활성화 함수별 특징을 비교하면 ReLU가 널리 쓰이는 이유가 분명해진다.

| 함수 | 식 | 출력 범위 | 장점 | 단점 |
|------|----|-----------|------|------|
| Sigmoid | $1/(1 + e^{-x})$ | $(0, 1)$ | 확률처럼 해석 가능 | 양끝에서 기울기가 거의 $0$, 출력이 $0$ 중심 아님 |
| Tanh | $(e^x - e^{-x})/(e^x + e^{-x})$ | $(-1, 1)$ | $0$ 중심 | 양끝에서 기울기 소실 |
| ReLU | $\max(0, x)$ | $[0, \infty)$ | 빠르고 기울기 소실 완화 | 음수 구간 기울기 $0$(죽은 뉴런) |
| Leaky ReLU | $\max(0.01x, x)$ | $(-\infty, \infty)$ | 음수에도 작은 기울기 유지 | 기울기 계수 선택 필요 |

기울기 소실은 층을 거슬러 올라가며 $1$보다 작은 값을 계속 곱해 기울기가 $0$으로 사라지는 현상이다. 시그모이드의 기울기는 최대 $0.25$이므로 $10$층을 거치면 $0.25^{10} \approx 10^{-6}$이 된다. ReLU는 양수에서 기울기가 $1$이라 이 문제를 줄인다.

<p class="source">근거: cg-04, 2-8쪽(Activation Function, ReLU 장단점). cg-05, 1쪽(기말 확인 항목)</p>

### 풀링 층 (Pooling Layer)

풀링 층은 특징 지도의 가로와 세로 크기를 줄여 연산량과 파라미터 수를 낮추고 작은 위치 이동에 덜 민감하게 만든다(다운샘플링).

<div class="callout callout--key" data-label="핵심">

풀링은 <dfn>각 채널마다 독립적으로</dfn> 적용되므로 깊이(채널 수)는 변하지 않는다. 학습 파라미터도 없다.

</div>

출력 크기는 $\lfloor (W - F)/S \rfloor + 1$이다. $28 \times 28 \times 16$ 입력에 $2 \times 2$, 보폭 $2$ 풀링을 적용하면 $\lfloor (28 - 2)/2 \rfloor + 1 = 14$이므로 $14 \times 14 \times 16$이다.

최대 풀링이 선호되는 이유는 패턴이 있는지가 중요하고 정확히 어느 픽셀에 있는지는 덜 중요하기 때문이다. 영역에서 가장 강한 반응만 남기므로 패턴이 한두 픽셀 이동해도 출력이 같다(작은 이동 불변성).

| 풀링 | 남기는 값 | 효과 |
|------|-----------|------|
| Max | 가장 큰 반응 | 뚜렷한 특징 보존, 가장 널리 사용 |
| Average | 평균 | 부드럽게 요약, 전역 평균 풀링에 활용 |
| Min | 가장 작은 반응 | 거의 쓰이지 않음 |

보통 풀링 층에는 제로 패딩을 적용하지 않고 $2 \times 2$ 필터, 보폭 2를 표준으로 쓴다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. Conv, ReLU, Pool 한 블록을 지나며 변하는 크기</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>입력</b><span>32×32×3</span></li>
<li><b>Conv</b><span>28×28×10</span></li>
<li><b>ReLU</b><span>크기 그대로<br>28×28×10</span></li>
<li><b>Pool</b><span>14×14×10</span></li>
</ol>
</div>
<figcaption>Conv는 5×5×3 필터 10개로 깊이를 10으로 바꾸고, ReLU는 크기를 바꾸지 않으며, Pool은 2×2, 보폭 2로 가로세로만 절반으로 줄인다.</figcaption>
</figure>

<p class="source">근거: cg-03, 39-46쪽(Pooling Layer, Max/Average Pooling). cg-05, 1-2쪽(풀링 개념 및 계산 유형)</p>

<aside class="supplement">

**보충 설명.** 기말 평가 자료(`cg-05`)에서도 합성곱의 공간 구조 보존, 다중 필터의 활성화 지도 생성, 풀링이 깊이를 유지하면서 공간 차원만 줄인다는 성질, ReLU의 음수 입력 처리, 그리고 $4 \times 4$ 행렬에 대한 Min/Max/Average 풀링 계산이 핵심 주제로 확인된다.

</aside>

## 풀이 예제

### 예제 1: $4 \times 4$ 행렬의 Max, Min, Average 풀링

다음 $4 \times 4$ 특징 지도에 크기 $2 \times 2$, 보폭(stride) $2$의 풀링을 적용해 보자.

$$
X = \begin{pmatrix}
2 & 6 & 0 & 4 \\
8 & 4 & 2 & 10 \\
1 & 3 & 5 & 7 \\
9 & 5 & 3 & 1
\end{pmatrix}
$$

입력을 겹치지 않는 4개의 $2 \times 2$ 블록으로 나눈다.

- 좌상단: $\{2, 6, 8, 4\}$, 우상단: $\{0, 4, 2, 10\}$
- 좌하단: $\{1, 3, 9, 5\}$, 우하단: $\{5, 7, 3, 1\}$

1. <mark>**Max Pooling**</mark>:
   $$
   \begin{pmatrix} 8 & 10 \\ 9 & 7 \end{pmatrix}
   $$
2. <mark>**Min Pooling**</mark>:
   $$
   \begin{pmatrix} 2 & 0 \\ 1 & 1 \end{pmatrix}
   $$
3. <mark>**Average Pooling**</mark>:
   - 좌상단 평균: $(2+6+8+4)/4 = 5.0$
   - 우상단 평균: $(0+4+2+10)/4 = 4.0$
   - 좌하단 평균: $(1+3+9+5)/4 = 4.5$
   - 우하단 평균: $(5+7+3+1)/4 = 4.0$
   $$
   \begin{pmatrix} 5.0 & 4.0 \\ 4.5 & 4.0 \end{pmatrix}
   $$

### 예제 2: 합성곱 후 ReLU 활성화 적용

$3 \times 3$ 단일 채널 입력과 $2 \times 2$ 필터(편향 $b = -1$), 패딩 0, 보폭 1을 계산하고 ReLU를 적용한다.

$$
X = \begin{pmatrix}
1 & 0 & 2 \\
3 & -1 & 1 \\
0 & 2 & -2
\end{pmatrix}, \quad
K = \begin{pmatrix}
1 & -1 \\
0 & 2
\end{pmatrix}
$$

1. 합성곱 결과($2 \times 2$):
   - 좌상단: $(1\cdot1 + 0\cdot(-1) + 3\cdot0 + (-1)\cdot2) - 1 = -2$
   - 우상단: $(0\cdot1 + 2\cdot(-1) + (-1)\cdot0 + 1\cdot2) - 1 = -1$
   - 좌하단: $(3\cdot1 + (-1)\cdot(-1) + 0\cdot0 + 2\cdot2) - 1 = 7$
   - 우하단: $((-1)\cdot1 + 1\cdot(-1) + 2\cdot0 + (-2)\cdot2) - 1 = -7$
2. ReLU 적용($\max(0, x)$): 음수 원소 $-2, -1, -7$이 모두 0이 되어 최종 출력은 $\begin{pmatrix} 0 & 0 \\ 7 & 0 \end{pmatrix}$이다.

### 예제 3: 활성화 지도의 크기와 연산량

입력 $8 \times 8 \times 3$에 $3 \times 3 \times 3$ 필터 $4$개, 패딩 $0$, 보폭 $1$을 적용한다.

1. 출력 가로세로는 $8 - 3 + 1 = 6$이므로 출력 볼륨은 $6 \times 6 \times 4$이다.
2. 파라미터 수는 필터당 $27 + 1 = 28$개이므로 $28 \times 4 = 112$개.
3. 곱셈 횟수는 출력 한 칸마다 $27$번이고 출력 칸이 $6 \times 6 \times 4 = 144$개이므로 $144 \times 27 = 3{,}888$번이다.
4. 입력 크기가 커져도 파라미터는 $112$개로 그대로이고 출력 칸 수만큼 연산량이 늘어난다.

### 예제 4: Conv, ReLU, 풀링을 모두 거친 값 추적

$4 \times 4$ 단일 채널 입력에 $2 \times 2$ 필터를 적용하고 ReLU, $2 \times 2$ 최대 풀링을 차례로 적용한다.

$$
X = \begin{pmatrix} 1 & 2 & 0 & 1 \\ 3 & 1 & 2 & 0 \\ 0 & 1 & 3 & 2 \\ 1 & 0 & 1 & 2 \end{pmatrix}, \qquad
K = \begin{pmatrix} 1 & -1 \\ 1 & 0 \end{pmatrix}, \quad b = 0
$$

1. 합성곱(보폭 $1$, 패딩 $0$)은 $3 \times 3$ 출력이다. 각 칸 $= x_{i,j} - x_{i,j+1} + x_{i+1,j}$.
2. 첫 행: $(1 - 2 + 3) = 2$, $(2 - 0 + 1) = 3$, $(0 - 1 + 2) = 1$.
3. 둘째 행: $(3 - 1 + 0) = 2$, $(1 - 2 + 1) = 0$, $(2 - 0 + 3) = 5$.
4. 셋째 행: $(0 - 1 + 1) = 0$, $(1 - 3 + 0) = -2$, $(3 - 2 + 1) = 2$.
5. ReLU로 음수 $-2$가 $0$이 되어 $\begin{pmatrix} 2 & 3 & 1 \\ 2 & 0 & 5 \\ 0 & 0 & 2 \end{pmatrix}$.
6. $3 \times 3$에 $2 \times 2$ 풀링, 보폭 $2$를 적용하면 $\lfloor (3 - 2)/2 \rfloor + 1 = 1$이므로 왼쪽 위 $2 \times 2$ 블록의 최댓값 $\max(2, 3, 2, 0) = 3$ 하나가 남고 마지막 행과 열은 버려진다.

<p class="source">근거: cg-03, 39-44쪽. cg-05, 2쪽의 풀링 계산 형식을 참고하되 행렬 수치는 새로 구성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- <mark>**풀링이 깊이(채널 수)도 줄인다는 오해**</mark>: 풀링은 가로와 세로 크기만 다운샘플링한다. 입력이 $28 \times 28 \times 16$이면 $2 \times 2$, stride 2 풀링 후 출력은 $14 \times 14 \times 16$으로 깊이는 16 그대로다.
- **필터 깊이를 출력 채널 수로 착각**: 각 필터의 깊이는 항상 현재 층의 **입력** 깊이 $C_{\text{in}}$과 같아야 내적이 가능하다. 출력 깊이는 필터의 개수 $C_{\text{out}}$로 결정된다.
- <mark>**ReLU의 음수 출력 혼동**</mark>: ReLU는 음수 입력에 대해 음수 값을 그대로 내지 않고 정확히 $0$을 출력한다.
- <mark>**풀링 파라미터 존재 착각**</mark>: 풀링 층은 단순 통계 연산(최댓값, 평균 등)이므로 학습 가중치가 0개다.
- **필터 한 장을 출력 한 칸으로 착각**: 필터 하나는 입력 전체를 훑어 활성화 지도 한 장(2차원 배열)을 만든다. 출력 한 칸이 아니다.
- **채널별 내적을 합치지 않는 실수**: 입력 채널이 여러 개이면 채널마다 내적한 값을 모두 더해 하나의 수로 만든다. 채널마다 따로 출력이 나오는 것이 아니다.
- **풀링 영역이 입력 크기를 나누지 않는 경우**: 풀링 크기가 입력을 정확히 나누지 않으면 남는 가장자리 행과 열이 버려진다(예: $3 \times 3$ 입력에 $2 \times 2$, 보폭 $2$).

</div>

<aside class="supplement">

**보충 설명.** CNN 블록은 보통 `Conv → ReLU → Pool` 순서로 배치한다. 일부 구조에서는 `Pool` 전에 `BatchNorm`을 추가해 학습 안정성을 높인다.

</aside>

## 핵심 요약

- 합성곱 층은 입력의 3차원 공간 구조를 유지하면서 국소 영역과 필터의 내적으로 활성화 지도를 생성한다.
- 여러 필터를 쓰면 필터 수만큼 활성화 지도가 쌓여 출력 깊이가 되며, 층이 깊어질수록 저수준에서 고수준 특징으로 추상화된다.
- ReLU는 비선형성을 도입해 선형 모델의 한계를 넘게 하고, 풀링은 채널 수를 유지한 채 공간 크기를 줄인다.

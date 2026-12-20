---
title: 비지도 학습
subject: machine-learning
order: 8
summary: K-means와 K-means++, 엘보우 기법과 실루엣 계수, 병합 계층적 군집화와 덴드로그램, 밀도 기반 DBSCAN과 이상치 탐지를 이해한다.
coverage: mixed
sources:
  - { id: ml-08, pages: "1-39" }
  - { id: ml-31 }
---

## 이 단원에서 배울 것

- K-means의 할당-갱신 반복 과정과 K-means++ 초기 중심 <mark>선택 원리</mark>를 단계별로 추적할 수 있다.
- <mark>최적 군집</mark> 수 $K$를 고르는 엘보우(Distortion/SSE) 기법과 실루엣 계수(Silhouette Score)를 계산하고 해석할 수 있다.
- 병합 계층적 군집화(Single/Complete/Average Linkage, Dendrogram)와 밀도 기반 DBSCAN(Core, Border, Noise)의 <mark>차이</mark>를 비교할 수 있다.

## 핵심 개념

### 왜 비지도 군집화가 필요한가: K-means와 K-means++, 최적 $K$ 선택

현실 세계의 데이터 대부분에는 사람이 일일이 달아 놓은 정답 레이블 $y$가 없다. 예를 들어 쇼핑몰의 수백만 고객 로그를 보고 "비슷한 구매 패턴을 보이는 고객 그룹이 몇 개나 있는지" 탐색하거나, 수많은 뉴스 기사를 주제별로 자동 묶어 내는 작업이 바로 <mark>비지도 학습의 군집화(Clustering)</mark>다.

목표는 **같은 군집 안의 점들은 서로 가깝게(높은 응집도), 서로 다른 군집 간에는 멀게(높은 분리도)** 데이터를 분할하는 것이다.

<div class="callout callout--key" data-label="공식">

가장 널리 쓰이는 프로토타입 기반 알고리즘 <dfn>K-means</dfn>는 각 샘플과 자신이 속한 군집 중심점(Centroid) $\boldsymbol{\mu}_k$ 사이의 제곱 유클리드 거리 합, 즉 <dfn>군집 내 오차 제곱합(Distortion / Inertia / SSE)</dfn>을 최소화한다.

$$\text{SSE} = \sum_{k=1}^{K} \sum_{\mathbf{x}^{(i)} \in C_k} \bigl\|\mathbf{x}^{(i)} - \boldsymbol{\mu}_k\bigr\|_2^2$$

</div>

모든 조합을 전수 탐색하는 것은 NP-난해이므로, K-means는 두 단계를 번갈아 반복해 빠르게 수렴한다.

1. <mark>초기화</mark>: $K$개의 초기 중심점 $\boldsymbol{\mu}_1, \dots, \boldsymbol{\mu}_K$를 배치한다.
2. <mark>할당(Assignment)</mark>: 모든 샘플 $\mathbf{x}^{(i)}$를 유클리드 거리가 가장 가까운 중심점의 군집 $C_k$에 배정한다.
3. <mark>갱신(Update)</mark>: 각 군집 $C_k$의 새 중심점을 소속 샘플들의 산술 평균 $\boldsymbol{\mu}_k = \frac{1}{\lvert C_k \rvert}\sum_{\mathbf{x}^{(i)} \in C_k} \mathbf{x}^{(i)}$로 이동한다.
4. 군집 배정이 더 이상 변하지 않거나 중심 이동이 허용치 이하가 될 때까지 2~3단계를 반복한다(매 단계 SSE가 단조 감소하므로 유한 번 안에 반드시 수렴한다).

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. K-means (점 1, 2, 3, 10, 11, 12, K = 2)</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>중심을 고른다</h4>
<div class="viz-cellrow"><span>점</span><ul class="viz-cells"><li>1</li><li>2</li><li class="hi">3<small>중심 1</small></li><li class="hi">10<small>중심 2</small></li><li>11</li><li>12</li></ul></div>
<p>중심 2개를 임의로 정한다(여기서는 3과 10).</p>
</li>
<li>
<h4>가까운 중심에 할당</h4>
<div class="viz-cellrow"><span>군집 A</span><ul class="viz-cells"><li>1</li><li>2</li><li>3</li></ul></div>
<div class="viz-cellrow"><span>군집 B</span><ul class="viz-cells"><li>10</li><li>11</li><li>12</li></ul></div>
<p>각 점을 가장 가까운 중심의 군집에 넣는다.</p>
</li>
<li>
<h4>중심을 평균으로</h4>
<div class="viz-cellrow"><span>중심</span><ul class="viz-cells"><li class="hi">2<small>A 평균</small></li><li class="hi">11<small>B 평균</small></li></ul></div>
<p>군집의 평균으로 중심을 옮기고, 할당이 더 안 바뀔 때까지 2~3을 되풀이한다.</p>
</li>
</ol>
</div>
<figcaption>K-means++는 처음 중심을 서로 멀리 뽑는다. 계층적 군집은 가까운 것부터 합치고, DBSCAN은 밀도로 군집과 잡음을 가른다.</figcaption>
</figure>

<dfn>초기화 함정과 K-means++</dfn>: SSE 목적 함수는 비볼록하므로 초기 중심점 2개가 우연히 같은 덩어리에 몰려 뽑히면 나쁜 <dfn>지역 최솟값(Local Minimum)</dfn>에 갇힐 수 있다.

<dfn>K-means++</dfn>는 첫 중심점 1개만 무작위로 고른 뒤, 나머지 $K-1$개 중심점은 각 샘플 $\mathbf{x}$에서 가장 가까운 기존 중심점까지의 거리 제곱 <dfn>$D(\mathbf{x})^2$에 비례하는 확률</dfn>로 순차 선택한다.

멀리 떨어진 데이터 덩어리에서 다음 중심이 뽑힐 확률이 압도적으로 높아져 초기 중심이 고르게 퍼지고 수렴 속도와 품질이 극적으로 개선된다.

<dfn>최적의 군집 수 $K$를 고르는 두 가지 내재 평가 지표</dfn>
정답 레이블이 없으므로 군집 자체의 기하학적 품질로 $K$를 판단한다.

- <dfn>엘보우(Elbow) 기법</dfn>: $K = 1, 2, 3, \dots$을 늘리며 SSE(Distortion) 곡선을 그린다. $K$가 커질수록 SSE는 무조건 줄어들지만, 실제 군집 수에 도달한 직후부터는 감소 폭이 급격히 둔해진다. 팔꿈치처럼 꺾이는 지점을 $K$로 선택한다.
- <dfn>실루엣 계수(Silhouette Coefficient)</dfn>: 샘플 $i$에 대해
  - $a^{(i)}$ (응집도): 같은 군집 안의 다른 모든 점들과의 평균 거리 (작을수록 좋음)
  - $b^{(i)}$ (분리도): <dfn>가장 가까운 다른 이웃 군집</dfn>의 모든 점들과의 평균 거리 (클수록 좋음)
  $$s^{(i)} = \frac{b^{(i)} - a^{(i)}}{\max\bigl(a^{(i)},\, b^{(i)}\bigr)} \in [-1, +1]$$
  - $s^{(i)} \approx +1$: 자기 군집에 촘촘히 붙어 있고 남의 군집과 멀리 떨어짐(이상적).
  - $s^{(i)} \approx 0$: 두 군집의 경계선 위에 애매하게 걸쳐 있음.
  - $s^{(i)} < 0$: 자기 군집보다 남의 군집에 더 가까움(잘못 배정됨). 전체 평균 실루엣 점수가 가장 높은 $K$를 고른다.

<p class="source">근거: ml-08, 3-20쪽. ml-31, 9주차 군집화 실습</p>

### 계층적 군집화(Hierarchical Clustering)와 밀도 기반 DBSCAN

K-means는 빠르고 단순하지만 세 가지 뚜렷한 한계가 있다: **(1) $K$를 미리 지정해야 하고, (2) 둥근 구형(볼록) 군집만 잘 나누며, (3) 모든 이상치(Noise)도 강제로 어느 군집엔가 포함시켜 중심을 끌어당긴다.** 이 한계를 각각 다른 관점에서 극복하는 두 알고리즘을 비교하자.

#### 1. 병합 계층적 군집화 (Agglomerative Hierarchical Clustering)

모든 샘플 $M$개를 각자 크기 1짜리 독립 군집으로 시작한 뒤(Bottom-Up), 매 단계에서 <dfn>가장 가까운 두 군집을 하나로 병합</dfn>해 결국 1개의 전체 군집이 될 때까지 합쳐 나간다. 이 병합 이력을 나뭇가지 그림으로 그린 것이 <dfn>덴드로그램(Dendrogram)</dfn>이다.

$K$를 미리 정할 필요 없이 덴드로그램을 보고 원하는 거리 높이에서 수평으로 자르면(`cut_tree`) 원하는 개수의 군집을 즉시 얻는다.

두 군집 $C_A, C_B$ 사이의 거리를 재는 <dfn>연결 기준(Linkage)</dfn>에 따라 군집 모양이 크게 달라진다.

- <dfn>Single Linkage (최단 연결)</dfn>: $\min_{x \in C_A, y \in C_B} d(x, y)$. 비볼록·길쭉한 군집도 연결하지만, 두 군집 사이에 잡음 점 몇 개가 징검다리처럼 놓이면 엉뚱하게 합쳐지는 <dfn>체이닝(Chaining)</dfn>에 취약하다.
- <dfn>Complete Linkage (최장 연결)</dfn>: $\max_{x \in C_A, y \in C_B} d(x, y)$. 군집 지름을 억제해 둥글고 조밀한 군집을 만들지만 이상치에 민감하다.
- <dfn>Average Linkage / Ward Linkage</dfn>: 평균 거리 또는 병합 시 SSE 증가량 최소화(Ward)를 기준으로 삼는다.

#### 2. DBSCAN (Density-Based Spatial Clustering of Applications with Noise)

"밀도가 높은(점들이 빽빽한) 영역은 연결해서 하나의 군집으로 묶고, 듬성듬성한 빈 공간에 동떨어진 점은 과감히 잡음(이상치)으로 버리자"는 밀도 기반 발상이다. 두 하이퍼파라미터 <dfn>이웃 반경 $\varepsilon$ (`eps`)</dfn>과 <dfn>최소 이웃 수 `MinPts`</dfn>만으로 모든 점을 세 유형으로 분류한다.

- <dfn>핵심 점(Core Point)</dfn>: 반경 $\varepsilon$ 안에 <dfn>자기 자신을 포함해 `MinPts`개 이상</dfn>의 점이 있는 밀집 지역의 중심 점.
- <dfn>경계 점(Border Point)</dfn>: 자신은 핵심 점이 아니지만(`MinPts` 미만), 어떤 핵심 점의 $\varepsilon$-이웃 반경 안에 들어가 그 군집의 테두리에 붙는 점.
- <dfn>잡음 점(Noise / Outlier)</dfn>: 핵심 점도 아니고 어떤 핵심 점의 이웃도 아닌 고립 점(레이블 `-1` 부여).

| 비교 항목 | K-means (K-means++) | 병합 계층적 군집화 | DBSCAN |
|---|---|---|---|
| 군집 수 $K$ 사전 지정 | <dfn>필수</dfn> | 불필요 (덴드로그램 사후 절단) | <dfn>불필요</dfn> (자동 결정) |
| 잘 찾는 군집 형태 | 구형·볼록(보로노이 분할), 비슷한 크기 | Linkage에 따라 다양 | 초승달·동심원 등 <dfn>임의의 비볼록 형태</dfn> |
| 이상치(Noise) 처리 | 취약 (중심점이 이상치에 끌림) | 취약 (특히 Complete Linkage) | <dfn>우수</dfn> (잡음 점 `-1`로 자동 분리) |
| 주요 약점 | 초기값 민감, 비볼록 불가 | 대규모 데이터에 느림($O(M^2 \sim M^3)$) | <dfn>군집별 밀도 차이가 클 때</dfn> 단일 `eps`로 동시 포착 어려움 |

<p class="source">근거: ml-08, 21-39쪽</p>

<aside class="supplement">

**보충 설명.** K-means, 계층적 군집화, DBSCAN 모두 유클리드 거리 등 거리 척도에 의존하므로, 특성 간 단위가 다르면(예: 연봉 vs 나이) 군집화 전에 반드시 표준화(`StandardScaler`)를 수행해야 하며 고차원에서는 PCA로 차원을 축소한 뒤 군집화하면 효과적이다.

</aside>

## 풀이 예제

### 예제 1: K-means 지역 최솟값 추적과 실루엣 계수 손계산

<div class="callout callout--ex" data-label="풀이">

1) 나쁜 초기화로 지역 최솟값에 갇히는 K-means 추적
2차원 직사각형 꼭짓점 4개: $P_1(0, 0), P_2(0, 2), P_3(6, 0), P_4(6, 2)$. 눈으로 보면 좌우 쌍 $\{P_1, P_2\}$와 $\{P_3, P_4\}$로 묶는 것이 명백히 최적이다.

하지만 $K=2$에서 초기 중심을 위아래 $\boldsymbol{\mu}_1 = (0, 0)$, $\boldsymbol{\mu}_2 = (0, 2)$로 잘못 잡았다고 하자.

- <mark>1회차 할당</mark>:
  - $P_1(0,0)$: $\boldsymbol{\mu}_1$ 거리 $0$ vs $\boldsymbol{\mu}_2$ 거리 $2$ $\to C_1$.
  - $P_2(0,2)$: $\boldsymbol{\mu}_1$ 거리 $2$ vs $\boldsymbol{\mu}_2$ 거리 $0$ $\to C_2$.
  - $P_3(6,0)$: $\boldsymbol{\mu}_1$ 제곱거리 $36$ vs $\boldsymbol{\mu}_2$ 제곱거리 $36+4=40$ $\to C_1$.
  - $P_4(6,2)$: $\boldsymbol{\mu}_1$ 제곱거리 $40$ vs $\boldsymbol{\mu}_2$ 제곱거리 $36$ $\to C_2$.
  - 군집: $C_1 = \{P_1, P_3\}$, $C_2 = \{P_2, P_4\}$.
- <mark>1회차 갱신</mark>: $\boldsymbol{\mu}_1 = (\frac{0+6}{2}, 0) = (3, 0)$, $\boldsymbol{\mu}_2 = (3, 2)$.
- <mark>2회차 할당</mark>: 모든 점의 배정이 바뀌지 않아 즉시 수렴.
- SSE 비교: 이 수렴 결과의 $\text{SSE} = 4 \times 3^2 = \mathbf{36}$이다. 반면 전역 최적 군집 $\{P_1, P_2\}$(중심 $(0,1)$)와 $\{P_3, P_4\}$(중심 $(6,1)$)의 $\text{SSE} = 4 \times 1^2 = \mathbf{4}$다. K-means++는 첫 중심이 $(0,0)$이면 거리 제곱이 $36, 40$인 오른쪽 점들을 $4$인 $(0,2)$보다 9~10배 높은 확률로 두 번째 중심으로 뽑아 이 함정을 피한다.

2) 실루엣 계수 계산 (전역 최적 $C_1 = \{(0,0), (0,2)\}$, $C_2 = \{(6,0), (6,2)\}$에서 $P_1(0,0)$ 기준):

- $a(P_1)$: 같은 군집 $C_1$의 다른 점 $P_2(0,2)$와의 거리 $= \mathbf{2.0}$.
- $b(P_1)$: 가장 가까운 타 군집 $C_2$의 점들과의 평균 거리 $= \frac{d(P_1, P_3) + d(P_1, P_4)}{2} = \frac{6 + \sqrt{36+4}}{2} = \frac{6 + 6.325}{2} \approx \mathbf{6.162}$.
- 실루엣 계수: $s(P_1) = \frac{6.162 - 2.0}{\max(2.0, 6.162)} = \frac{4.162}{6.162} \approx \mathbf{+0.675}$ (잘 분리된 양호한 군집!).

</div>

### 예제 2: DBSCAN 핵심 점, 경계 점, 잡음 점 판별

<div class="callout callout--ex" data-label="풀이">

1차원 직선 위의 5개 점 `A=0, B=1, C=2, D=3, E=7`, 파라미터 `eps = 1.5`, `MinPts = 3` (자기 자신 포함).

| 점 | $\varepsilon$-이웃 (거리 $\le 1.5$) | 이웃 수 | 판정 | 최종 군집 |
|---|---|---|---|---|
| `A(0)` | `{A, B}` | 2 ($< 3$) | 핵심 점 `B`의 이웃 $\to$ Border Point | Cluster 0 |
| `B(1)` | `{A, B, C}` | 3 ($\ge 3$) | Core Point | Cluster 0 |
| `C(2)` | `{B, C, D}` | 3 ($\ge 3$) | Core Point (`B`와 밀도 연결) | Cluster 0 |
| `D(3)` | `{C, D}` | 2 ($< 3$) | 핵심 점 `C`의 이웃 $\to$ Border Point | Cluster 0 |
| `E(7)` | `{E}` | 1 ($< 3$) | 어떤 핵심 점의 이웃도 아님 $\to$ Noise | `-1` (이상치) |

</div>

<p class="source">근거: ml-08, 6-18쪽 및 27-35쪽. 점 좌표와 수치 예제는 기말 범위 연습용으로 새로 구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: 기말 범위 비지도 학습에서는 (1) K-means의 할당-갱신 표 추적과 지역 최솟값 사례, (2) 실루엣 공식의 $a$(같은 군집)와 $b$(가장 가까운 타 군집) 구분, (3) 주어진 `eps`와 `MinPts`에서 Core/Border/Noise 분류를 손으로 직접 계산해 두는 것이 핵심이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>엘보우</mark> 기법에서 SSE가 가장 작은 $K$를 최적이라고 고름**: $K = M$(점마다 군집 1개)일 때 SSE는 항상 `0`이지만 아무런 군집화 의미가 없다. 최솟값이 아니라 감소 폭이 뚝 꺾이는 **<mark>팔꿈치(Elbow) 지점</mark>**을 찾아야 한다.
- **DBSCAN의 `MinPts` 개수에서 자기 자신을 빼고 셈**: 표준 정의와 Scikit-learn은 반경 $\varepsilon$ 안에 **<mark>자기 자신을 포함</mark>**해 `MinPts`개 이상일 때 핵심 점으로 판정한다.
- **K-means로 <mark>초승달</mark>·동심원 데이터를 나누려 함**: K-means의 분할 경계는 중심점들의 수직이등분선(볼록한 보로노이 셀)이므로 비볼록 형태를 절대 올바르게 분리할 수 없다. 비볼록 데이터나 이상치가 많은 데이터에는 **DBSCAN**을 쓴다.
- **실루엣 계수 공식의 분자 부호 반전**: 공식은 $\frac{b - a}{\max(a, b)}$다. 내부 거리 $a$가 작고 외부 거리 $b$가 클수록 `+1`에 가까워진다.

</div>

<aside class="supplement">

**보충 설명.** 계층적 군집화에서 `Complete Linkage`는 이상치 때문에 군집 간 최대 거리가 커지고, `Single Linkage`는 두 군집 사이에 다리처럼 놓인 몇 개의 잡음 점 때문에 두 큰 군집이 하나로 합쳐지는 체이닝(chaining) 현상에 취약하다.

</aside>

## 핵심 요약

- K-means는 가장 가까운 중심점 할당과 평균 중심점 갱신을 반복해 SSE를 최소화하며, K-means++는 $D(\mathbf{x})^2$ 비례 확률로 초기 중심을 분산시켜 지역 <mark>최솟값 위험</mark>을 줄인다.
- <mark>군집</mark> 품질과 최적 $K$는 엘보우(SSE 꺾임) 기법과 실루엣 계수 $s = (b-a)/\max(a,b) \in [-1, 1]$로 평가한다.
- 병합 계층적 군집화는 Linkage(Single/Complete/Average)로 <mark>덴드로그램</mark>을 구축해 사후에 $K$를 결정하며, DBSCAN은 `eps`와 `MinPts`로 Core·Border·Noise를 구분해 $K$ 지정 없이 비볼록 군집과 이상치를 탐지한다.

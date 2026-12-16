---
title: 9 비지도 학습
subject: machine-learning
order: 8
summary: K-means와 K-means++, 엘보우 기법과 실루엣 계수, 병합 계층적 군집화와 덴드로그램, 밀도 기반 DBSCAN과 이상치 탐지를 이해한다.
coverage: mixed
sources:
  - { id: ml-08, pages: "1-39" }
  - { id: ml-31 }
---

## 이 단원에서 배울 것

- K-means의 할당-갱신 반복 과정과 K-means++ 초기 중심 선택 원리를 단계별로 추적할 수 있다.
- 최적 군집 수 $K$를 고르는 엘보우(Distortion/SSE) 기법과 실루엣 계수(Silhouette Score)를 계산하고 해석할 수 있다.
- 병합 계층적 군집화(Single/Complete/Average Linkage, Dendrogram)와 밀도 기반 DBSCAN(Core, Border, Noise)의 차이를 비교할 수 있다.

## 핵심 개념

### K-means와 K-means++, 최적 $K$ 선택

비지도 학습의 대표 과제인 **군집화(Clustering)**는 레이블이 없는 데이터에서 유사한 샘플끼리 묶는다. **K-means**는 군집 내 제곱 유클리드 거리 합(**Distortion / Inertia / SSE**)을 최소화하는 $K$개의 중심점(Centroid) $\boldsymbol{\mu}_1, \dots, \boldsymbol{\mu}_K$를 찾는다.

![비지도 군집화 알고리즘 3종(K-means, 계층적 군집화, DBSCAN 밀도 기반) 구조와 선택 기준 비교](../../../assets/chapters/machine-learning/08-unsupervised.svg)

1. 초기 중심점 $K$개를 선택한다.
2. **할당(Assignment)**: 각 데이터 $\mathbf{x}^{(i)}$를 가장 가까운 중심점 $\boldsymbol{\mu}_k$의 군집 $C_k$에 배정한다.
3. **갱신(Update)**: 각 군집의 새 중심점을 소속 샘플들의 산술 평균 $\boldsymbol{\mu}_k = \frac{1}{|C_k|}\sum_{\mathbf{x}^{(i)} \in C_k} \mathbf{x}^{(i)}$로 옮긴다.
4. 군집 배정이 더 이상 변하지 않을 때까지 2~3단계를 반복한다.

무작위 초기화는 지역 최솟값(local minimum)에 갇히거나 수렴이 느려질 수 있다. **K-means++**는 첫 중심점을 무작위로 고른 뒤, 다음 중심점을 **기존 중심점들과의 최단 거리 제곱 $D(\mathbf{x})^2$에 비례하는 확률**로 순차 선택해 초기 중심들을 멀리 퍼뜨린다.

적절한 $K$를 고르는 대표 내재 평가 지표는 두 가지다.

- **엘보우(Elbow) 기법**: $K$를 늘릴수록 군집 내 오차 제곱합(Distortion)은 항상 단조 감소한다. 감소 폭이 급격히 완만해지는 팔꿈치(elbow) 지점을 $K$로 고른다.
- **실루엣 계수(Silhouette Coefficient)**: 샘플 $i$에 대해 같은 군집 내 다른 점들과의 평균 거리 $a^{(i)}$(응집도)와 가장 가까운 이웃 군집 점들과의 평균 거리 $b^{(i)}$(분리도)를 비교한다.
  $$
  s^{(i)} = \frac{b^{(i)} - a^{(i)}}{\max\bigl(a^{(i)},\, b^{(i)}\bigr)} \in [-1, 1]
  $$
  `1`에 가까울수록 군집이 잘 분리되었고, `0` 근처면 경계에 애매하게 걸쳐 있으며, 음수면 잘못된 군집에 배정된 것이다.

<p class="source">근거: ml-08, 3-20쪽. ml-31, 9주차 군집화 실습</p>

### 계층적 군집화(Hierarchical Clustering)와 DBSCAN

#### 병합 계층적 군집화 (Agglomerative Clustering)

모든 샘플을 각자 독립된 군집으로 시작한 뒤, 거리 행렬을 바탕으로 가장 가까운 두 군집을 하나로 합치는 과정을 반복해 트리 형태의 **덴드로그램(Dendrogram)**을 만든다. 원하는 높이에서 트리를 자르면(`cut_tree`) $K$를 사후에 결정할 수 있다. 두 군집 사이의 거리 정의(Linkage)는 대표적으로 세 가지다.

- **Single Linkage**: 두 군집에서 **가장 가까운 점 쌍**의 거리(긴 사슬 모양 군집이 생기기 쉬움).
- **Complete Linkage**: 두 군집에서 **가장 먼 점 쌍**의 거리(둥글고 조밀한 군집 선호).
- **Average Linkage**: 모든 점 쌍 거리의 평균.

#### DBSCAN (Density-Based Spatial Clustering of Applications with Noise)

K-means는 구형(볼록) 군집을 가정하고 $K$를 미리 정해야 하며 이상치(노이즈)를 무조건 어느 군집엔가 억지로 넣는다. **DBSCAN**은 반경 $\varepsilon$ (`eps`)과 최소 이웃 수 `MinPts` 두 파라미터로 **밀도가 높은 영역**을 연결해 군집을 만든다.

- **핵심 점(Core Point)**: 반경 $\varepsilon$ 안에 자기 자신을 포함해 `MinPts`개 이상의 점이 있는 점.
- **경계 점(Border Point)**: 자신은 핵심 점이 아니지만, 어떤 핵심 점의 $\varepsilon$-이웃 안에 속하는 점.
- **잡음 점(Noise / Outlier)**: 핵심 점도 경계 점도 아닌 점(군집 레이블 `-1`).

DBSCAN은 **군집 수 $K$를 미리 지정할 필요가 없고**, 초승달/동심원 같은 **비볼록(임의 형태) 군집**을 잘 찾으며, **이상치를 자연스럽게 분리**한다. 단, 군집마다 밀도 차이가 매우 크면 단일 `eps`로 모두 잡기 어렵다.

<p class="source">근거: ml-08, 21-39쪽</p>

<aside class="supplement">

**보충 설명.** K-means, 계층적 군집화, DBSCAN 모두 유클리드 거리 등 거리 척도에 의존하므로, 특성 간 단위가 다르면(예: 연봉 vs 나이) 군집화 전에 반드시 표준화(`StandardScaler`)를 수행해야 하며 고차원에서는 PCA로 차원을 축소한 뒤 군집화하면 효과적이다.

</aside>

## 풀이 예제

### 예제 1: 1차원/2차원 K-means 1~2회 반복과 실루엣 계수 계산

1. **K-means 손계산**: 2차원 점 4개 $P_1(0, 0), P_2(0, 2), P_3(6, 0), P_4(6, 2)$에 대해 $K=2$, 초기 중심점 $\boldsymbol{\mu}_1 = (0, 0)$, $\boldsymbol{\mu}_2 = (0, 2)$로 시작하자.
   - **1회차 할당**:
     - $P_1(0,0)$ -> $\boldsymbol{\mu}_1$ (거리 0 vs 2)
     - $P_2(0,2)$ -> $\boldsymbol{\mu}_2$ (거리 2 vs 0)
     - $P_3(6,0)$ -> $\boldsymbol{\mu}_1$ (제곱거리 $36$ vs $40$)
     - $P_4(6,2)$ -> $\boldsymbol{\mu}_2$ (제곱거리 $40$ vs $36$)
     - 군집: $C_1 = \{P_1, P_3\}$, $C_2 = \{P_2, P_4\}$.
   - **1회차 갱신**: $\boldsymbol{\mu}_1 = (3, 0)$, $\boldsymbol{\mu}_2 = (3, 2)$.
   - **2회차 할당**: $P_1, P_3$은 여전히 $\boldsymbol{\mu}_1$에, $P_2, P_4$는 여전히 $\boldsymbol{\mu}_2$에 가까워 **수렴**한다!
   - 이때 총 제곱거리 합(SSE)은 $4 \times 3^2 = 36$이다. 반면 좌우 군집 $\{P_1, P_2\}$와 $\{P_3, P_4\}$의 SSE는 $4 \times 1^2 = 4$로 훨씬 작다. 즉 나쁜 초기 중심점 때문에 지역 최솟값(`SSE=36`)에 갇힌 전형적 사례이며, K-means++를 쓰면 멀리 떨어진 $(6,0)$ 쪽이 두 번째 중심으로 뽑힐 확률이 높아 전역 최적(`SSE=4`)을 쉽게 찾는다.
2. **실루엣 계수 계산**: 위 전역 최적 군집 $C_1 = \{(0,0), (0,2)\}$, $C_2 = \{(6,0), (6,2)\}$에서 점 $P_1(0,0)$의 실루엣 계수를 구하자.
   - 같은 군집 내 다른 점 $P_2(0,2)$와의 평균 거리: $a = 2$.
   - 이웃 군집 $C_2$의 점들과의 거리: $d(P_1, P_3) = 6$, $d(P_1, P_4) = \sqrt{36 + 4} = \sqrt{40} \approx 6.325 \implies b = \frac{6 + 6.325}{2} \approx 6.162$.
   - 실루엣 계수: $s = \frac{6.162 - 2}{6.162} \approx 0.675$.

### 예제 2: DBSCAN 핵심 점, 경계 점, 잡음 점 판별

1차원 직선 위의 점 `A=0, B=1, C=2, D=3, E=7`에 대해 `eps = 1.5`, `MinPts = 3`으로 DBSCAN을 적용하자(자기 자신도 $\varepsilon$-이웃에 포함).

1. 각 점의 $\varepsilon$-이웃(거리 $\le 1.5$):
   - `A(0)`: `{A, B}` (2개 < 3)
   - `B(1)`: `{A, B, C}` (3개 $\ge 3$) -> **Core Point**
   - `C(2)`: `{B, C, D}` (3개 $\ge 3$) -> **Core Point**
   - `D(3)`: `{C, D}` (2개 < 3)
   - `E(7)`: `{E}` (1개 < 3)
2. `A`는 핵심 점 `B`의 이웃이고, `D`는 핵심 점 `C`의 이웃이므로 `A`와 `D`는 **Border Point**다.
3. `B`와 `C`가 서로 $\varepsilon$-이웃으로 연결되어 있으므로 `{A, B, C, D}`가 하나의 군집을 이루고, `E`는 어떤 핵심 점의 이웃도 아니므로 **Noise(Outlier, `-1`)**로 판정된다.

<p class="source">근거: ml-08, 6-18쪽 및 27-35쪽. 점 좌표와 수치 예제는 기말 범위 연습용으로 새로 구성</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: 기말 범위 비지도 학습에서는 (1) K-means의 할당-갱신 표 추적과 지역 최솟값 사례, (2) 실루엣 공식의 $a$(같은 군집)와 $b$(가장 가까운 타 군집) 구분, (3) 주어진 `eps`와 `MinPts`에서 Core/Border/Noise 분류를 손으로 직접 계산해 두는 것이 핵심이다.

</aside>

## 자주 틀리는 부분

- **K-means 엘보우에서 Distortion이 최소인 $K$를 고르는 실수**: $K = M$(모든 샘플이 자기만의 군집)일 때 Distortion은 항상 `0`이 된다. 최소값이 아니라 감소율이 급격히 꺾이는 **팔꿈치 지점**을 골라야 한다.
- **DBSCAN의 `MinPts`에 자기 자신을 빼고 세는 실수**: Scikit-learn과 표준 정의에서는 $\varepsilon$ 반경 이웃 수에 **자기 자신을 포함**해 `MinPts` 이상이면 핵심 점으로 본다.
- **K-means로 초승달/고리 모양 데이터를 분리하려 시도**: K-means의 결정 경계는 보로노이(Voronoi) 선형 분할이므로 비볼록 형태에는 부적합하며 DBSCAN이나 계층적 군집화(Single Linkage)가 적합하다.
- **실루엣 계수의 $a$와 $b$ 부호 반전**: 공식은 $\frac{b - a}{\max(a, b)}$다. 같은 군집 거리 $a$가 작고 다른 군집 거리 $b$가 클수록 `+1`에 가까워진다.

<aside class="supplement">

**보충 설명.** 계층적 군집화에서 `Complete Linkage`는 이상치에 의해 군집 간 최대 거리가 커지는 특성이 있고, `Single Linkage`는 두 군집 사이에 다리처럼 놓인 몇 개의 잡음 점 때문에 두 큰 군집이 하나로 합쳐지는 체이닝(chaining) 현상에 취약하다.

</aside>

## 핵심 요약

- K-means는 가장 가까운 중심점 할당과 평균 중심점 갱신을 반복하며, K-means++는 거리 제곱 비례 확률로 초기 중심을 분산시켜 지역 최솟값 위험을 줄인다.
- 엘보우 기법과 실루엣 계수 $s = (b-a)/\max(a,b)$로 군집 품질과 $K$를 평가한다.
- 병합 계층적 군집화는 거리 행렬과 Linkage(Single/Complete/Average)로 덴드로그램을 생성해 사후에 $K$를 자른다.
- DBSCAN은 `eps`와 `MinPts`로 Core, Border, Noise 점을 구분해 $K$ 지정 없이 임의 형태의 군집과 이상치를 탐지한다.


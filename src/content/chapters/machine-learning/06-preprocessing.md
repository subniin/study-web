---
title: 전처리
subject: machine-learning
order: 6
summary: 결측치 처리, 범주형 인코딩(순서형 vs 원-핫), 정규화와 표준화, 특성 선택, 그리고 PCA와 LDA 차원 축소의 수학적 원리와 투영 계산을 이해한다.
coverage: mixed
sources:
  - { id: ml-06, pages: "1-39" }
  - { id: ml-21 }
  - { id: ml-28 }
  - { id: ml-40 }
  - { id: ml-44, pages: "1-10" }
---

## 이 단원에서 배울 것

- <mark>결측치 제거</mark>/대체, 순서형과 명목형 범주 인코딩(원-핫 인코딩), Min-Max 정규화와 Z-score 표준화의 차이를 적용할 수 있다.
- <mark>스케일러</mark>를 훈련 세트에만 `fit`하고 테스트 세트에는 `transform`만 적용해야 하는 이유(데이터 누수 방지)를 설명할 수 있다.
- 공분산 행렬의 고윳값과 고유벡터를 이용한 PCA 차원 축소 절차와 설명된 분산 비율, <mark>투영 좌표</mark>를 손으로 계산할 수 있다.
- 비지도 차원 축소인 PCA와 지도 차원 축소인 LDA의 목적 함수와 최대 차원 수 <mark>차이</mark>를 구분할 수 있다.

## 핵심 개념

### 왜 "쓰레기가 들어가면 쓰레기가 나온다(Garbage In, Garbage Out)"인가: 기본 전처리 3단계

<div class="callout callout--key" data-label="절차">

현실의 원본 데이터에는 빈칸(`NaN`), 문자열 범주(`"서울"`, `"XL"`), 단위가 제각각인 숫자(`나이 25` vs `연봉 50,000,000`)가 뒤섞여 있다. 아무리 정교한 SVM이나 신경망이라도 이 원시 데이터를 그대로 넣으면 오류가 나거나 성능이 바닥을 친다. 전처리의 핵심 3단계를 원리와 함께 정리하자.

1. <mark>결측치(Missing Value) 처리</mark>:
   - <dfn>제거(`dropna(axis=0/1)`)</dfn>: 결측이 있는 행이나 결측 비율이 지나치게 높은 열을 삭제한다. 간편하지만 귀중한 샘플이나 특성을 대량 잃을 위험이 있다.
   - <dfn>대체(`SimpleImputer`)</dfn>: 수치형은 평균(`mean`)이나 이상치에 강한 중앙값(`median`), 범주형은 최빈값(`most_frequent`)으로 채워 샘플 수를 보존한다.
2. <dfn>범주형 특성 인코딩(Categorical Encoding)</dfn>:
   - <mark>순서형(Ordinal) 특성</mark> (예: 티셔츠 크기 `S < M < L < XL`): 값 사이에 명확한 서열이 존재하므로 크기를 반영한 정수로 매핑한다(`{"S": 1, "M": 2, "L": 3, "XL": 4}`).
   - <mark>명목형(Nominal) 특성</mark> (예: 색상 `빨강, 파랑, 초록` 또는 도시명): 값 사이에 크기 순서가 전혀 없다. 만약 `0, 1, 2`로 인코딩하면 선형 모델이나 kNN이 "초록(2)이 파랑(1)보다 크고, 빨강(0)과 초록(2)의 평균이 파랑(1)이다"라는 엉터리 가정을 학습한다. 따라서 각 범주를 독립된 0/1 이진 열로 펼치는 **원-핫 인코딩(One-Hot Encoding, `pd.get_dummies`, `OneHotEncoder`)**을 적용해야 한다.
3. <mark>수치형 스케일링(Feature Scaling)</mark>:
   - <dfn>정규화 (Min-Max Scaling)</dfn>: $x_{\text{norm}} = \frac{x - x_{\min}}{x_{\max} - x_{\min}} \in [0, 1]$. 픽셀 값처럼 상한·하한이 뚜렷할 때 유리하지만, 단 하나의 극단적 이상치(예: `10,000`)만 있어도 나머지 정상 값들이 모두 `[0, 0.01]` 좁은 구석에 찌그러지는 약점이 있다.
   - <dfn>표준화 (Standardization / Z-score)</dfn>: $x_{\text{std}} = \frac{x - \mu}{\sigma}$ (평균 `0`, 표준편차 `1`). 경계를 강제하지 않아 이상치에 훨씬 덜 민감하며, 경사하강법, 로지스틱 회귀, SVM, kNN, PCA의 사실상 기본 스케일러다.
   - <dfn>절대 원칙 (데이터 누수 방지)</dfn>: 스케일러의 통계량($\mu, \sigma$ 또는 $x_{\min}, x_{\max}$)은 **반드시 훈련 세트(`X_train`)에서만 추정(`fit_transform`)**하고, 테스트 세트에는 훈련 세트에서 구한 통계량을 그대로 적용(`transform`)해야 한다. 전체 데이터에 먼저 `fit_transform`을 한 뒤 나누면 미래의 테스트 분포 정보가 훈련에 새어 들어가는 <dfn>데이터 누수(Data Leakage)</dfn>가 발생한다.

</div>

<p class="source">근거: ml-06, 2-13쪽. ml-21, 6주차 전처리 실습</p>

### 특성 선택 vs 차원 축소: PCA와 LDA의 수학적 원리

특성 수 $d$가 너무 많으면 <dfn>차원의 저주</dfn>로 거리 기반 모델이 무너지고, 불필요한 노이즈 특성 때문에 모델이 과적합된다. 차원을 줄이는 방법은 두 갈래다.

- <dfn>특성 선택(Feature Selection)</dfn>: 원래 특성들 중 중요한 일부만 고르고 나머지를 버린다(L1 정규화, 랜덤 포레스트 중요도, 순차 특성 선택 SBS). 원래 특성의 해석력이 그대로 남는다.
- <dfn>특성 추출 / 차원 축소(Dimensionality Reduction)</dfn>: 원래 특성들을 선형 결합해 정보를 압축한 <dfn>새로운 저차원 축</dfn>을 만든다. 대표 양대 기법이 <dfn>PCA</dfn>와 <dfn>LDA</dfn>다.

<figure class="viz" data-viz="table">
<p class="viz-title">그림. 스케일링 전후 (키 160, 170, 180 cm)</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>방법</th><th>160</th><th>170</th><th>180</th></tr></thead><tbody><tr><td>원값</td><td>160</td><td>170</td><td>180</td></tr><tr><td>표준화 (평균 0, 표준편차 1)</td><td>−1.22</td><td>0</td><td>1.22</td></tr><tr><td>Min-Max (0~1)</td><td>0</td><td>0.5</td><td>1</td></tr></tbody></table></div>
</div>
<figcaption>스케일러는 Train 데이터로만 fit하고 Test에는 transform만 한다. 범주형은 인코딩, 결측치는 평균, 중앙값, 최빈값으로 채운다.</figcaption>
</figure>

#### 1. PCA (Principal Component Analysis, 주성분 분석)

<dfn>PCA</dfn>는 클래스 레이블을 전혀 보지 않는 <dfn>비지도 차원 축소</dfn>다. 직관적으로 3차원 물체를 2차원 사진으로 찍을 때, 물체의 형태가 가장 잘 드러나도록(점들이 겹치지 않고 가장 넓게 퍼져 보이도록) 카메라 각도를 고르는 것과 같다. 즉 **투영된 데이터의 분산(정보량)이 최대가 되는 서로 직교하는 축(주성분, PC)**을 순서대로 찾는다.

<div class="callout callout--key" data-label="절차">

<dfn>PCA 5단계 절차</dfn>:

1. <dfn>표준화</dfn>: 각 특성의 평균을 0, 표준편차를 1로 맞춘다($\mathbf{X}_{\text{std}}$). (단위가 큰 특성이 분산을 독점하는 것을 막기 위해 필수!)
2. <dfn>공분산 행렬 계산</dfn>: $d \times d$ 대칭 행렬 $\boldsymbol{\Sigma} = \frac{1}{M-1} \mathbf{X}_{\text{std}}^\top \mathbf{X}_{\text{std}}$를 구한다.
3. <dfn>고윳값 분해</dfn>: $\boldsymbol{\Sigma}\mathbf{v} = \lambda \mathbf{v}$를 풀어 고윳값 $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_d \ge 0$과 대응하는 단위 고유벡터 $\mathbf{v}_1, \dots, \mathbf{v}_d$를 내림차순 정렬한다. 여기서 **고윳값 $\lambda_j$가 곧 $j$번째 주성분 축 위로 투영했을 때의 분산 크기**다.
4. <dfn>투영 행렬 구성 및 변환</dfn>: 상위 $k$개 고유벡터를 열로 묶어 $\mathbf{W} = [\mathbf{v}_1, \dots, \mathbf{v}_k] \in \mathbb{R}^{d \times k}$를 만들고, $\mathbf{Z} = \mathbf{X}_{\text{std}} \mathbf{W} \in \mathbb{R}^{M \times k}$로 $k$차원 압축 좌표를 얻는다.
5. <dfn>설명된 분산 비율(Explained Variance Ratio)</dfn>: $j$번째 주성분이 전체 정보 중 얼마나 보존하는지 $\frac{\lambda_j}{\sum_{i=1}^d \lambda_i}$로 계산한다(보통 누적 80~95%가 되도록 $k$ 선택).

</div>

#### 2. LDA (Linear Discriminant Analysis, 선형 판별 분석)

PCA는 전체 분산이 가장 큰 축을 찾지만, 만약 클래스가 분산이 작은 방향을 따라 깔끔히 갈라져 있다면 PCA는 오히려 두 클래스를 겹쳐 버릴 수 있다. <dfn>LDA</dfn>는 클래스 레이블 $y$를 적극적으로 활용하는 <dfn>지도 차원 축소</dfn>다.

- <dfn>목표 (Fisher 판별 기준)</dfn>: 서로 다른 클래스 평균들 사이의 거리(<dfn>클래스 간 산포 행렬 $\mathbf{S}_B$</dfn>)는 <dfn>최대화</dfn>하고, 같은 클래스 내부 점들의 퍼짐(<dfn>클래스 내 산포 행렬 $\mathbf{S}_W$</dfn>)은 <dfn>최소화</dfn>하는 투영 방향 $\mathbf{w}$를 찾는다.
  $$J(\mathbf{w}) = \frac{\mathbf{w}^\top \mathbf{S}_B \mathbf{w}}{\mathbf{w}^\top \mathbf{S}_W \mathbf{w}}$$
- $\mathbf{S}_W^{-1}\mathbf{S}_B$의 고윳값 분해로 판별 축을 구한다. 이때 클래스가 $C$개이면 $C$개의 클래스 평균 벡터는 최대 $C-1$차원 부분 공간에 놓이므로($\operatorname{rank}(\mathbf{S}_B) \le C - 1$), LDA가 추출할 수 있는 선형 판별 축의 최대 개수는 특성 수 $d$가 아무리 커도 <dfn>최대 $\min(d, C - 1)$개</dfn>다.

| 비교 항목 | PCA (주성분 분석) | LDA (선형 판별 분석) |
|---|---|---|
| 학습 유형 | <dfn>비지도 학습</dfn> (레이블 $y$ 미사용) | <dfn>지도 학습</dfn> (클래스 레이블 $y$ 사용) |
| 최적화 목표 | 전체 데이터의 <dfn>분산 최대화</dfn> | <dfn>클래스 간 산포 / 클래스 내 산포 비율 최대화</dfn> |
| 분해 대상 행렬 | 공분산 행렬 $\boldsymbol{\Sigma}$ | $\mathbf{S}_W^{-1}\mathbf{S}_B$ |
| 최대 추출 차원 수 | 최대 특성 수 <dfn>$d$</dfn> | 최대 클래스 수 - 1 (<dfn>$C - 1$</dfn>) |
| 주요 전제 가정 | 분산이 큰 방향이 중요한 정보 | 각 클래스가 정규분포·동일 공분산·선형 분리 가능 |

<p class="source">근거: ml-06, 14-39쪽. ml-40, PCA 주성분 개념 및 투영 계산 기출 유형</p>

<aside class="supplement">

**보충 설명.** 공분산 행렬은 대칭 양반정치 행렬이므로 모든 고윳값이 실수이며 음이 아니고($\lambda_i \ge 0$), 서로 다른 고윳값에 대응하는 고유벡터들은 항상 서로 직교한다. PCA가 표준화를 먼저 요구하는 이유는 단위(예: mm vs km)가 큰 특성이 분산 전체를 독점해 첫 번째 주성분을 왜곡하는 것을 막기 위해서다.

</aside>

## 풀이 예제

### 예제 1: PCA 설명된 분산 비율과 투영 좌표 손계산

<div class="callout callout--ex" data-label="풀이">

표준화된 2차원 샘플 $\mathbf{x}^{(1)} = (2, 2)$, $\mathbf{x}^{(2)} = (-1, 1)$과 공분산 행렬의 고윳값·단위 고유벡터가 다음과 같다.

- $\lambda_1 = 3.2$, $\mathbf{v}_1 = \left(\frac{1}{\sqrt{2}},\, \frac{1}{\sqrt{2}}\right)^\top$ ($\|\mathbf{v}_1\| = \sqrt{1/2 + 1/2} = 1$ 확인)
- $\lambda_2 = 0.8$, $\mathbf{v}_2 = \left(-\frac{1}{\sqrt{2}},\, \frac{1}{\sqrt{2}}\right)^\top$ ($\mathbf{v}_1 \cdot \mathbf{v}_2 = 0$ 직교 확인)

1. <mark>제1주성분(PC1)의 설명된 분산 비율</mark>:
   $$\frac{\lambda_1}{\lambda_1 + \lambda_2} = \frac{3.2}{3.2 + 0.8} = \frac{3.2}{4.0} = \mathbf{0.80\ (80\%)}$$
   2차원을 1차원으로 절반 압축해도 전체 분산의 80%가 보존된다.
2. 1차원(PC1) 투영 좌표 $z = \mathbf{x}^\top \mathbf{v}_1$:
   - $\mathbf{x}^{(1)} = (2, 2)$: $z^{(1)} = 2\cdot\frac{1}{\sqrt{2}} + 2\cdot\frac{1}{\sqrt{2}} = \frac{4}{\sqrt{2}} = \mathbf{2\sqrt{2}} \approx 2.828$.
   - $\mathbf{x}^{(2)} = (-1, 1)$: $z^{(2)} = (-1)\cdot\frac{1}{\sqrt{2}} + 1\cdot\frac{1}{\sqrt{2}} = \mathbf{0}$.
3. 2차원 전체 회전 좌표 $\mathbf{Z} = \mathbf{X}\mathbf{W}$ ($\mathbf{W} = [\mathbf{v}_1, \mathbf{v}_2]$):
   - $\mathbf{x}^{(1)}$의 PC2 좌표: $2(-\frac{1}{\sqrt{2}}) + 2(\frac{1}{\sqrt{2}}) = 0 \implies \mathbf{(2\sqrt{2},\ 0)}$.
   - $\mathbf{x}^{(2)}$의 PC2 좌표: $(-1)(-\frac{1}{\sqrt{2}}) + 1(\frac{1}{\sqrt{2}}) = \sqrt{2} \implies \mathbf{(0,\ \sqrt{2})}$.
   - (검산: 직교 변환이므로 원점으로부터의 길이 보존. $\|\mathbf{x}^{(1)}\|^2 = 4+4=8 = (2\sqrt{2})^2+0^2$, $\|\mathbf{x}^{(2)}\|^2 = 1+1=2 = 0^2+(\sqrt{2})^2$.)

</div>

### 예제 2: 훈련 통계량 고정 기반 Min-Max 정규화와 표준화

<div class="callout callout--ex" data-label="풀이">

훈련 세트 단일 특성 값이 `[10, 20, 30]`이고, 테스트 세트에 새 샘플 `x_test = 40`이 들어왔다.

1. 훈련 세트에서만 통계량 추정(`fit`):
   - $x_{\min} = 10$, $x_{\max} = 30$, 평균 $\mu = 20$.
   - 모표준편차 $\sigma = \sqrt{\frac{(10-20)^2 + (20-20)^2 + (30-20)^2}{3}} = \sqrt{\frac{200}{3}} \approx 8.165$.
2. <mark>Min-Max 정규화 적용</mark>:
   - 훈련 세트(`fit_transform`): `[(10-10)/20, (20-10)/20, (30-10)/20] = [0.0, 0.5, 1.0]`.
   - 테스트 샘플 `40`(`transform`만!): 훈련의 `10, 30`을 그대로 사용해 $\frac{40 - 10}{30 - 10} = \mathbf{1.5}$. (테스트 값이 훈련 최대치를 넘으면 `1.0`을 초과할 수 있으며, 이를 억지로 다시 `fit`하면 데이터 누수다!)
3. <mark>표준화 적용</mark>:
   - 테스트 샘플 `40`: $\frac{40 - 20}{8.165} \approx \mathbf{+2.45}$ (훈련 평균보다 2.45 표준편차 위에 위치).

</div>

<p class="source">근거: ml-06, 11-13쪽 및 24-34쪽. ml-40, PCA 주성분 투영 기출 유형을 새 벡터와 수치로 재구성</p>

<aside class="supplement">

보충 설명. `ml-40`(중간고사 기출 메모)에 PCA의 주성분(PC) 설명과 주어진 고윳값/고유벡터를 이용해 데이터 $\mathbf{x}$를 새 주성분 공간으로 투영하는 계산 문항이 기록되어 있다.

연습 포인트: 주어진 고유벡터가 단위 벡터($\|\mathbf{v}\|=1$)인지 먼저 확인하고, 아니면 $\|\mathbf{v}\|$로 나눈 뒤 내적 $\mathbf{x}^\top \mathbf{v}$를 계산한다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>전체</mark> 데이터에 먼저 `fit_transform`한 뒤 분할함**: 테스트 세트의 평균·분산·최소·최대가 훈련에 반영되는 전형적인 **<mark>데이터 누수</mark>**다. 항상 `train_test_split`이 먼저이고, 스케일러와 PCA의 `fit`은 오직 `X_train`에만 수행한다.
- **<mark>명목형</mark> 특성에 `0, 1, 2` 라벨 인코딩 적용**: 크기 순서가 없는 명목형 특성(도시, 혈액형 등)에 정수를 부여하면 모델이 거짓 서열을 학습한다. 반드시 **<mark>원-핫 인코딩</mark>**을 쓴다(단, 타깃 $y$는 정수 인코딩이 정상이다).
- **PCA에서 고유벡터를 정규화하지 않고 그대로 내적함**: 문제에서 주어진 고유벡터가 $(1, 1)^\top$처럼 길이가 $1$이 아닐 때는 반드시 단위 벡터 $\frac{1}{\sqrt{2}}(1, 1)^\top$로 정규화한 뒤 투영해야 한다.
- **PCA와 LDA의 지도/비지도 구분 및 최대 차원 수 혼동**: PCA는 비지도(최대 $d$차원), LDA는 지도(최대 $C-1$차원)다. 특성이 100개여도 이진 분류($C=2$)에 LDA를 적용하면 축은 딱 **1개**만 나온다.

</div>

<aside class="supplement">

**보충 설명.** 원-핫 인코딩을 선형 회귀나 정규화 없는 로지스틱 회귀에 넣을 때는 모든 더미 열의 합이 항상 1이 되어 다중공선성(dummy variable trap)이 생길 수 있으므로 필요에 따라 `drop_first=True`로 한 열을 제거한다.

</aside>

## 핵심 요약

- 결측치는 제거 또는 평균/중앙값/최빈값으로 대체하고, 순서형은 정수 매핑, 명목형은 원-핫 <mark>인코딩</mark>을 적용하며, Min-Max 정규화와 Z-score 표준화는 반드시 훈련 세트에서만 `fit`해야 데이터 누수를 막는다.
- PCA는 표준화 데이터의 공분산 행렬 고윳값·<mark>단위 고유벡터</mark>를 구해 분산이 최대인 직교 주성분으로 투영하는 비지도 차원 축소이며, 설명된 분산 비율은 $\lambda_j / \sum \lambda_i$다.
- LDA는 클래스 간 산포($\mathbf{S}_B$) 대비 클래스 내 산포($\mathbf{S}_W$) <mark>비율</mark>을 최대화하는 지도 차원 축소이며, 최대 $C - 1$개의 판별 축을 생성한다.

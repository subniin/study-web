---
title: 6 전처리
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

- 결측치 제거/대체, 순서형과 명목형 범주 인코딩(원-핫 인코딩), Min-Max 정규화와 Z-score 표준화의 차이를 적용할 수 있다.
- 스케일러를 훈련 세트에만 `fit`하고 테스트 세트에는 `transform`만 적용해야 하는 이유(데이터 누수 방지)를 설명할 수 있다.
- 공분산 행렬의 고윳값과 고유벡터를 이용한 PCA 차원 축소 절차와 설명된 분산 비율, 투영 좌표를 손으로 계산할 수 있다.
- 비지도 차원 축소인 PCA와 지도 차원 축소인 LDA의 목적 함수와 최대 차원 수 차이를 구분할 수 있다.

## 핵심 개념

### 결측치, 범주형 인코딩, 수치 스케일링

좋은 모델보다 좋은 입력 데이터가 먼저다. 전처리의 기본 3단계는 다음과 같다.

1. **결측치 처리**: 행/열을 삭제(`dropna(axis=0/1)`)하거나 Scikit-learn의 `SimpleImputer`로 평균(mean), 중앙값(median), 최빈값(most_frequent)으로 대체한다.
2. **범주형 특성 인코딩**:
   - **순서형(Ordinal)** 특성(예: `S < M < L`): 크기 순서가 있으므로 정수로 매핑한다(`{"S": 1, "M": 2, "L": 3}`).
   - **명목형(Nominal)** 특성(예: `빨강, 파랑, 초록`): 크기 순서가 없으므로 `0, 1, 2`로 두면 모델이 `초록 > 파랑`으로 오해한다. 각 범주를 독립 이진 열로 펼치는 **원-핫 인코딩(One-Hot Encoding, `pd.get_dummies`, `OneHotEncoder`)**을 적용한다.
3. **수치형 스케일링**:
   - **정규화 (Min-Max Scaling)**: $x_{\text{norm}} = \frac{x - x_{\min}}{x_{\max} - x_{\min}} \in [0, 1]$. 경계가 일정할 때 유용하지만 이상치에 민감하다.
   - **표준화 (Standardization)**: $x_{\text{std}} = \frac{x - \mu}{\sigma}$ (평균 0, 표준편차 1). 이상치에 덜 민감하고 경사하강법, SVM, PCA에 가장 널리 쓰인다.
   - **핵심 원칙**: 평균 $\mu$와 표준편차 $\sigma$(또는 최소/최대값)는 **반드시 훈련 세트(`X_train`)에서만 추정(`fit_transform`)**하고, 테스트 세트에는 그 통계량을 그대로 적용(`transform`)해야 데이터 누수를 막는다.

<p class="source">근거: ml-06, 2-13쪽. ml-21, 6주차 전처리 실습</p>

### 특성 선택과 차원 축소: PCA vs LDA

불필요한 특성을 줄여 차원의 저주와 과적합을 완화하는 방법은 **특성 선택(Feature Selection)**(원래 특성 중 일부를 고름: 정보 이득, L1 정규화, 순차 특성 선택)과 **특성 추출 / 차원 축소(Dimensionality Reduction)**(원래 특성을 조합해 새 저차원 축을 만듦: PCA, LDA)로 나뉜다.

![데이터 전처리(결측치, 인코딩, 스케일링)와 차원 축소 기법 PCA(비지도 최대 분산) vs LDA(지도 클래스 분리) 비교](../../../assets/chapters/machine-learning/06-preprocessing.svg)

#### PCA (Principal Component Analysis, 주성분 분석)

**PCA**는 클래스 레이블을 쓰지 않는 **비지도 차원 축소**다. 데이터의 **분산(정보량)이 가장 크게 보존되는 서로 직교하는 축(주성분, Principal Component)**을 찾는다.

1. 특성 행렬 $\mathbf{X}$를 열별로 **표준화(평균 0, 분산 1)**한다.
2. 공분산 행렬 $\boldsymbol{\Sigma} = \frac{1}{M-1} \mathbf{X}_{\text{std}}^\top \mathbf{X}_{\text{std}}$ ($d \times d$)를 계산한다.
3. $\boldsymbol{\Sigma}\mathbf{v} = \lambda \mathbf{v}$를 풀어 고윳값 $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_d$와 단위 고유벡터 $\mathbf{v}_1, \dots, \mathbf{v}_d$를 구한다.
4. 상위 $k$개 고유벡터를 열로 묶어 투영 행렬 $\mathbf{W} = [\mathbf{v}_1, \dots, \mathbf{v}_k] \in \mathbb{R}^{d \times k}$를 만들고 $\mathbf{Z} = \mathbf{X}_{\text{std}} \mathbf{W}$로 차원을 축소한다.
5. 각 주성분이 보존하는 정보 비율(**설명된 분산 비율, Explained Variance Ratio**)은 $\frac{\lambda_j}{\sum_{i=1}^d \lambda_i}$다.

#### LDA (Linear Discriminant Analysis, 선형 판별 분석)

**LDA**는 클래스 레이블을 활용하는 **지도 차원 축소**다. 클래스 간 산포($\mathbf{S}_B$)는 최대화하고 클래스 내 산포($\mathbf{S}_W$)는 최소화하는 투영 방향 $\mathbf{w}$를 찾는다(Fisher 판별 기준).

$$
J(\mathbf{w}) = \frac{\mathbf{w}^\top \mathbf{S}_B \mathbf{w}}{\mathbf{w}^\top \mathbf{S}_W \mathbf{w}}
$$

$\mathbf{S}_W^{-1}\mathbf{S}_B$의 고유벡터를 구해 투영하며, 클래스 수가 $C$개일 때 $\mathbf{S}_B$의 랭크가 최대 $C-1$이므로 LDA로 얻을 수 있는 선형 판별 축은 **최대 $C - 1$개**다(PCA는 최대 특성 수 $d$개).

<p class="source">근거: ml-06, 14-39쪽. ml-40, PCA 주성분 개념 및 투영 계산 기출 유형</p>

<aside class="supplement">

**보충 설명.** 공분산 행렬은 대칭 양반정치 행렬이므로 모든 고윳값이 실수이며 음이 아니고($\lambda_i \ge 0$), 서로 다른 고윳값에 대응하는 고유벡터들은 항상 서로 직교한다. PCA가 표준화를 먼저 요구하는 이유는 단위(예: mm vs km)가 큰 특성이 분산 전체를 독점해 첫 번째 주성분을 왜곡하는 것을 막기 위해서다.

</aside>

## 풀이 예제

### 예제 1: PCA 고윳값 해석과 데이터 투영 손계산

표준화된 2차원 데이터 $\mathbf{x}^{(1)} = (2, 2)$, $\mathbf{x}^{(2)} = (-1, 1)$이 주어졌고, 이 데이터셋의 공분산 행렬 고윳값과 단위 고유벡터가 다음과 같다.
- $\lambda_1 = 3.2$, $\mathbf{v}_1 = \left(\frac{1}{\sqrt{2}}, \frac{1}{\sqrt{2}}\right)^\top$
- $\lambda_2 = 0.8$, $\mathbf{v}_2 = \left(-\frac{1}{\sqrt{2}}, \frac{1}{\sqrt{2}}\right)^\top$

1. **제1주성분(PC1)의 설명된 분산 비율**:
   $$
   \frac{\lambda_1}{\lambda_1 + \lambda_2} = \frac{3.2}{3.2 + 0.8} = \frac{3.2}{4.0} = 0.80\ (80\%)
   $$
   1차원으로 줄여도 전체 분산의 80%를 유지한다.
2. **1차원(PC1)으로 투영한 새 좌표 $z = \mathbf{x}^\top \mathbf{v}_1$**:
   - $\mathbf{x}^{(1)} = (2, 2) \implies z^{(1)} = 2\cdot\frac{1}{\sqrt{2}} + 2\cdot\frac{1}{\sqrt{2}} = \frac{4}{\sqrt{2}} = 2\sqrt{2} \approx 2.828$.
   - $\mathbf{x}^{(2)} = (-1, 1) \implies z^{(2)} = (-1)\cdot\frac{1}{\sqrt{2}} + 1\cdot\frac{1}{\sqrt{2}} = 0$.
3. **2차원 전체 주성분 좌표 $\mathbf{Z} = \mathbf{X}\mathbf{W}$** ($\mathbf{W} = [\mathbf{v}_1, \mathbf{v}_2]$):
   - $\mathbf{x}^{(1)}$: $(2\sqrt{2},\ 0)$
   - $\mathbf{x}^{(2)}$: $(0,\ \sqrt{2})$

### 예제 2: Min-Max 정규화 vs 표준화 및 테스트 데이터 변환

훈련 세트 특성 값이 `[10, 20, 30]`이고 테스트 세트에 새 샘플 `x_test = 40`이 들어왔다.

1. **훈련 세트 통계량**: $x_{\min}=10$, $x_{\max}=30$, 평균 $\mu = 20$, 모표준편차 $\sigma = \sqrt{\frac{100+0+100}{3}} = \sqrt{\frac{200}{3}} \approx 8.165$.
2. **Min-Max 정규화**:
   - 훈련 세트: `[0.0, 0.5, 1.0]`.
   - 테스트 샘플 `40`: **훈련 세트의 최소/최대값(10, 30)을 그대로 써서** $\frac{40 - 10}{30 - 10} = 1.5$가 된다(테스트 샘플이 훈련 범위를 벗어나면 `[0, 1]` 밖의 값이 나올 수 있으며 이는 정상이다).
3. **표준화**:
   - 테스트 샘플 `40`: $\frac{40 - 20}{8.165} \approx 2.45$.

<p class="source">근거: ml-06, 11-13쪽 및 24-34쪽. ml-40, PCA 주성분 투영 기출 유형을 새 벡터와 수치로 재구성</p>

<aside class="supplement">

**보충 설명.** `ml-40`(중간고사 기출 메모)에 PCA의 주성분(PC) 설명과 주어진 고윳값/고유벡터를 이용해 데이터 $\mathbf{x}$를 새 주성분 공간으로 투영하는 계산 문항이 기록되어 있다. 연습 포인트: 주어진 고유벡터가 단위 벡터($\|\mathbf{v}\|=1$)인지 먼저 확인하고, 아니면 $\|\mathbf{v}\|$로 나눈 뒤 내적 $\mathbf{x}^\top \mathbf{v}$를 계산한다.

</aside>

## 자주 틀리는 부분

- **전체 데이터에 `fit_transform` 후 `train_test_split` 수행**: 테스트 세트의 평균/분산 정보가 훈련 스케일링에 섞이는 대표적인 **데이터 누수(Data Leakage)**다. 반드시 분할을 먼저 하고 훈련 세트에만 `fit`해야 한다.
- **명목형 범주에 정수 라벨 인코딩 적용**: `서울=0, 부산=1, 대구=2`로 넣으면 선형 모델이나 kNN이 `대구`와 `서울`이 `부산`보다 두 배 멀다고 오해한다. 명목형 특성에는 원-핫 인코딩을 쓴다(단, 타깃 클래스 레이블 $y$는 정수 인코딩이 정상이다).
- **PCA와 LDA의 지도/비지도 구분 혼동**: PCA는 클래스 레이블을 쓰지 않아 최대 분산 방향을 찾고, LDA는 클래스 레이블을 써서 클래스 분리가 최대인 방향을 찾는다.
- **LDA 차원 수 상한 실수**: 특성 수가 13개여도 클래스가 3개(예: Wine 데이터)라면 LDA로 뽑을 수 있는 판별 축은 최대 $3 - 1 = 2$개뿐이다.

<aside class="supplement">

**보충 설명.** 원-핫 인코딩을 선형 회귀나 정규화 없는 로지스틱 회귀에 넣을 때는 모든 더미 열의 합이 항상 1이 되어 다중공선성(dummy variable trap)이 생길 수 있으므로 필요에 따라 `drop_first=True`로 한 열을 제거한다.

</aside>

## 핵심 요약

- 명목형 특성은 원-핫 인코딩, 순서형 특성은 정수 매핑을 쓰며, 스케일러(정규화/표준화)는 반드시 훈련 세트에서만 `fit`하고 테스트 세트에는 `transform`만 적용한다.
- PCA는 표준화된 데이터의 공분산 행렬 고윳값/고유벡터를 구해 분산이 최대인 직교 축으로 투영하는 비지도 차원 축소다.
- 설명된 분산 비율은 $\lambda_j / \sum \lambda_i$로 계산한다.
- LDA는 클래스 간 산포 대 클래스 내 산포 비율을 최대화하는 지도 차원 축소이며, 최대 $C - 1$개의 축을 생성한다.


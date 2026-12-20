---
title: ML 개념
subject: machine-learning
order: 2
summary: 지도/비지도/강화학습의 분류, 데이터 표기와 파이프라인, 과적합과 하이퍼파라미터, Scikit-learn fit/predict 기본 흐름을 이해한다.
coverage: mixed
sources:
  - { id: ml-02, pages: "1-50" }
  - { id: ml-17 }
  - { id: ml-24 }
  - { id: ml-40 }
---

## 이 단원에서 배울 것

- 지도 학습(회귀, 분류), 비지도 학습(군집화, 차원 축소), 강화학습의 입력 형태와 <mark>목표 차이</mark>를 구분할 수 있다.
- 머신러닝 기본 표기(특성 행렬 $\mathbf{X}$, 타깃 벡터 $\mathbf{y}$, 샘플 수 $M$, 특성 수 $N$)와 시스템 <mark>구축 단계</mark>를 설명할 수 있다.
- <mark>과적합</mark>(Overfitting)과 과소적합(Underfitting), 파라미터와 하이퍼파라미터의 차이를 설명할 수 있다.
- Scikit-learn의 `train_test_split`, `.fit()`, `.predict()`, `.score()` <mark>표준</mark> 워크플로를 작성할 수 있다.

## 핵심 개념

### 왜 규칙 기반 프로그래밍에서 머신러닝으로 넘어왔는가

전통적인 소프트웨어 개발에서는 사람이 문제의 규칙을 완벽히 이해해 `if-else` 코드로 직접 작성한다(입력 데이터 + 규칙 $\to$ 출력). 하지만 스팸 이메일 필터나 손글씨 숫자 인식처럼 예외가 끝없이 변하고 규칙을 말로 정의하기 어려운 문제에서는 `if-else`가 금세 한계에 부딪힌다. 스패머가 `"무료"`를 `"무.료"`로 바꾸기만 해도 수동 규칙은 즉시 무력화된다.

<mark>머신러닝(Machine Learning)</mark>은 이 방향을 뒤집는다(입력 데이터 + 정답 $\to$ 규칙/모델 자동 학습). 사람이 규칙을 일일이 적는 대신, **데이터 속에 숨은 통계적 패턴을 알고리즘이 스스로 학습해 처음 보는 새로운 입력에 대해서도 일반화된 예측이나 결정을 내리게 만드는 접근법**이다.

머신러닝은 학습 시 주어지는 피드백(신호)의 형태에 따라 크게 <mark>세 가지 패러다임</mark>으로 분류된다.

<div class="callout callout--key" data-label="핵심">

| 패러다임 | 학습 데이터 형태 | 핵심 목표 | 대표 과제 및 알고리즘 |
|---|---|---|---|
| <mark>지도 학습</mark> (Supervised) | 입력 $\mathbf{x}$ + <dfn>정답 레이블 $y$</dfn> 쌍 $\{(\mathbf{x}^{(i)}, y^{(i)})\}$ | 입력 $\to$ 정답 매핑 함수 $f(\mathbf{x}) \approx y$ 학습 | <mark>회귀</mark>(연속 실수 예측: 주택 가격, 기온) / <dfn>분류</dfn>(이산 범주 예측: 스팸 판별, 질병 진단) |
| <dfn>비지도 학습</dfn> (Unsupervised) | <dfn>정답 없이 입력 $\mathbf{x}$만</dfn> $\{\mathbf{x}^{(i)}\}$ | 데이터 자체의 숨은 구조·분포·압축 표현 발견 | <dfn>군집화</dfn>(고객 세분화: K-means, DBSCAN) / <dfn>차원 축소</dfn>(PCA, t-SNE) |
| <dfn>강화학습</dfn> (Reinforcement) | 상태 $s$, 행동 $a$, 환경의 <dfn>보상 신호 $r$</dfn> | 환경과 순차 상호작용하며 <dfn>장기 누적 보상 최대화 정책</dfn> 학습 | 보드게임(알파고), 로봇 제어, 자율주행 (Q-Learning, DQN) |

</div>

<p class="source">근거: ml-02, 2-17쪽</p>

### 표준 표기법, 일반화(과적합 vs 과소적합), 파라미터 vs 하이퍼파라미터

머신러닝 문헌과 코드에서 표 형식 데이터셋은 일관된 행렬 표기를 따른다.

- **특성 행렬(Feature Matrix) $\mathbf{X} \in \mathbb{R}^{M \times N}$**: 행(Row)이 <dfn>샘플(데이터 개수 $M$)</dfn>, 열(Column)이 <dfn>특성(속성 개수 $N$)</dfn>이다. $i$번째 샘플 벡터는 $\mathbf{x}^{(i)}$, 그 $j$번째 특성 값은 $x_j^{(i)}$로 표기한다.
- **타깃 벡터(Target / Label Vector) $\mathbf{y} \in \mathbb{R}^M$**: 각 샘플에 대응하는 정답 값 모음.

실제 머신러닝 시스템은 한 번에 모델을 돌리지 않고 **전처리(결측치 처리, 인코딩, 스케일링, 차원 축소) $\to$ 학습(Training) $\to$ 검증 및 튜닝(Validation) $\to$ 최종 평가(Evaluation) $\to$ 배포 및 예측(Prediction)**이라는 일관된 파이프라인으로 구축한다.

머신러닝의 궁극적 목표는 훈련 문제를 100점 맞히는 것이 아니라, **학습 때 한 번도 본 적 없는 새로운 테스트 데이터에서도 잘 맞히는 능력, 곧 일반화(Generalization)**다. 모델 복잡도(예: 다항식 차수 $d$, 의사결정나무 깊이 `max_depth`)를 조절할 때 두 가지 실패 영역이 나타난다.

| 상태 | 훈련 오차 | 테스트 오차 | 원인 (직관) | 대표 해결책 |
|---|---|---|---|---|
| <dfn>과소적합 (Underfitting, 고편향)</dfn> | <dfn>높음</dfn> | <dfn>높음</dfn> | 모델이 너무 단순해 데이터 본연의 패턴조차 못 담음 (곡선 데이터에 직선 적합) | 모델 복잡도 증가(다항 차수/트리 깊이 늘림), 유의미한 새 특성 추가, 정규화 완화 |
| <dfn>적정 적합 (Good Fit)</dfn> | 낮음 | <dfn>낮음</dfn> | 본질적 패턴만 포착하고 잡음은 무시 | 목표 상태 |
| <dfn>과적합 (Overfitting, 고분산)</dfn> | <dfn>매우 낮음</dfn> | <dfn>높음 (격차 큼)</dfn> | 모델이 너무 복잡해 훈련 데이터의 우연한 잡음(Noise)까지 통째로 암기 | <dfn>더 많은 훈련 데이터 수집</dfn>, 모델 단순화(`max_depth` 축소), <dfn>정규화(L1/L2) 강화</dfn>, 드롭아웃 |

모델을 제어할 때 반드시 구별해야 하는 또 하나의 쌍이 <dfn>파라미터</dfn>와 <dfn>하이퍼파라미터</dfn>다.

- <dfn>파라미터(Parameter)</dfn>: `.fit(X_train, y_train)` 학습 과정에서 <dfn>데이터로부터 모델이 자동으로 최적화해 찾는 내부 변수</dfn>다. (예: 선형 회귀의 가중치 $\mathbf{w}$와 절편 $b$, 의사결정나무의 각 노드 분할 기준값, 신경망의 층별 가중치 행렬)
- <dfn>하이퍼파라미터(Hyperparameter)</dfn>: 학습을 시작하기 **전에 사람이(또는 교차 검증 탐색으로) 모델 생성자에 미리 지정해 주는 외부 설정값**이다. (예: 학습률 $\alpha$, 다항 회귀 차수 $d$, 의사결정나무 `max_depth`, kNN의 이웃 수 $k$, 정규화 계수 $\lambda$ 또는 `C`)

<dfn>왜 훈련/검증/테스트 3분할(또는 K-겹 교차 검증)이 필요한가?</dfn>
만약 테스트 세트를 보면서 `max_depth=3, 5, 7, 10`을 바꿔 보고 테스트 점수가 가장 높은 `7`을 골랐다면, 그 순간 테스트 세트의 정보가 모델 선택에 흘러 들어가 버렸다(<dfn>데이터 누수</dfn>).

따라서 테스트 세트는 최종 성적표를 잴 때까지 금고에 잠가 두고, 하이퍼파라미터 선택은 반드시 훈련 세트 내부를 $K$조각으로 나누어 번갈아 검증하는 <dfn>K-겹 교차 검증(K-Fold Cross Validation)</dfn>으로 수행해야 공정하다.

<p class="source">근거: ml-02, 18-33쪽. ml-40, 중간고사 핵심 개념 문항 범위</p>

### Scikit-learn 표준 API 워크플로

Scikit-learn의 최대 강점은 선형 회귀, SVM, 의사결정나무, 랜덤 포레스트 등 어떤 알고리즘을 쓰더라도 모든 모델이 **`초기화(하이퍼파라미터) -> fit(훈련) -> predict(예측) / score(평가)`**라는 통일된 추정기(Estimator) 인터페이스를 따른다는 점이다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. scikit-learn 표준 워크플로</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>분할</b><span>3분할</span></li>
<li><b>fit</b><span>w, b 학습</span></li>
<li><b>predict</b><span>검증 데이터로 점검, 조정</span></li>
<li><b>평가</b><span>Test는 마지막에 1회</span></li>
</ol>
</div>
<figcaption>Test를 미리 보면 데이터 누수가 생겨 성능이 부풀려진다. 전처리도 Train에서만 fit한다. 3분할은 Train, Val, Test이고 fit은 훈련 데이터로 w, b를 배운다.</figcaption>
</figure>

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. 과소적합, 적절, 과적합</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">과소적합</th><th scope="col">적절</th><th scope="col">과적합</th></tr></thead><tbody><tr><td>훈련 오차와 검증 오차 모두 크다</td><td>두 오차가 낮고 서로 비슷하다</td><td>훈련 오차는 작은데 검증 오차가 크다</td></tr><tr><td>모델이 너무 단순(편향 큼)</td><td></td><td>모델이 너무 복잡(분산 큼)</td></tr></tbody></table></div>
</div>
<figcaption>훈련 오차와 검증 오차의 간격으로 상태를 읽는다.</figcaption>
</figure>

```python
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

# 1. 훈련 70%, 테스트 30% 계층적 분할 (반환 순서 주의!)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=42, stratify=y
)

# 2. 하이퍼파라미터를 지정해 모델 객체 생성
model = DecisionTreeClassifier(max_depth=3, random_state=42)

# 3. 훈련 데이터로 내부 파라미터 학습
model.fit(X_train, y_train)

# 4. 처음 보는 테스트 데이터로 예측 및 정확도 평가
y_pred = model.predict(X_test)
acc = model.score(X_test, y_test)
```

<p class="source">근거: ml-02, 37-45쪽. ml-17, 2주차 Scikit-learn 실습</p>

<aside class="supplement">

**보충 설명.** 분류 문제에서 `train_test_split`을 호출할 때 `stratify=y` 옵션을 주면 원본 데이터의 클래스 비율이 훈련 세트와 테스트 세트에 동일하게 유지되어, 클래스 불균형이 있을 때 테스트 세트에 특정 클래스가 빠지는 사고를 예방한다.

</aside>

## 풀이 예제

### 예제 1: 문제 유형 분류 및 파라미터 vs 하이퍼파라미터 판별

<div class="callout callout--ex" data-label="풀이">

1. <mark>문제 유형 판별</mark>:
   - "고객의 장바구니 구매 이력만 보고 정답 없이 유사한 소비 성향 그룹 4개를 자동 발견한다." $\to$ <mark>비지도 학습 (군집화)</mark>.
   - "주택 면적, 방 개수, 역세권 거리로 매매가(만 원 단위 연속 실수)를 예측한다." $\to$ <mark>지도 학습 (회귀)</mark>.
   - "흉부 X-ray 영상에서 정상, 폐렴, 결핵 중 하나를 판별한다." $\to$ 지도 학습 (다중 분류).
   - "자율주행 에이전트가 차선 유지(+1)와 충돌(-100) 보상을 받으며 매 순간 조향각을 결정한다." $\to$ 강화학습.
2. 파라미터 vs 하이퍼파라미터 판별:
   - 다항 회귀 모델 $\hat{y} = w_0 + w_1 x + w_2 x^2 + \dots + w_d x^d$에서
     - 차수 $d$는 학습 전에 사람이 정하는 하이퍼파라미터다.
     - 계수 $w_0, w_1, \dots, w_d$는 훈련 데이터로 경사하강법/정규방정식이 추정하는 파라미터다.
   - $d$를 지나치게 크게 잡으면(예: 데이터 15개에 $d=14$) 곡선이 모든 훈련 점을 구불구불하게 통과해 훈련 오차는 0이 되지만 새 점에서는 크게 벗어나는 과적합이 발생한다.

</div>

### 예제 2: 데이터 분할 shape 계산과 훈련/테스트 점수 진단

<div class="callout callout--ex" data-label="풀이">

샘플 $M = 200$개, 특성 $N = 4$개인 데이터셋을 `train_test_split(X, y, test_size=0.25, stratify=y)`로 분할해 모델 A, B, C를 학습·평가했다.

1. 분할 배열 shape 확인:
   - 테스트 샘플 수: $200 \times 0.25 = 50$ $\implies$ `X_test.shape == (50, 4)`, `y_test.shape == (50,)`.
   - 훈련 샘플 수: $200 - 50 = 150$ $\implies$ `X_train.shape == (150, 4)`, `y_train.shape == (150,)`.
2. 모델별 과적합/과소적합 진단 및 처방:
   - 모델 A (훈련 `62%`, 테스트 `60%`): 둘 다 낮음 $\implies$ 과소적합(Underfitting). 모델 복잡도를 높이거나(예: `max_depth` 증가, 비선형 모델 적용) 새 특성을 추가한다.
   - 모델 B (훈련 `99%`, 테스트 `71%`): 훈련만 높고 테스트와 `28%p` 큰 격차 $\implies$ 과적합(Overfitting). 훈련 데이터를 더 모으거나, 정규화 강화·가지치기(`max_depth` 축소)로 복잡도를 낮춘다.
   - 모델 C (훈련 `92%`, 테스트 `90%`): 훈련과 테스트 모두 높고 격차가 작음 $\implies$ 양호한 일반화.

</div>

<p class="source">근거: ml-02, 27-33쪽 및 40-44쪽. ml-40, 중간고사 개념 및 Scikit-learn 분할 유형을 참고해 새 수치로 구성</p>

<aside class="supplement">

보충 설명. `ml-40`(중간고사 기출 메모)에 과적합, 하이퍼파라미터 정의 및 Scikit-learn 데이터 분할 후 트리 학습 코드 작성 유형이 기록되어 있다. 연습 포인트: `train_test_split` 인자 순서(`X_train, X_test, y_train, y_test`)와 `fit`/`predict`/`score` 호출 순서를 손으로 막힘없이 쓸 수 있게 익혀 둔다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>테스트</mark> 세트로 하이퍼파라미터를 반복 튜닝함(데이터 누수)**: 테스트 점수만 보고 모델 설정을 고르면 테스트 세트가 검증 세트로 변질되어 실제 배포 성능을 과대평가하게 된다. 튜닝은 반드시 훈련 세트 내부의 검증 세트나 K-겹 교차 검증으로 한다.
- **<mark>파라미터와 하이퍼파라미터를 반대로 분류</mark>**: 가중치 $w$, 절편 $b$, 결정나무의 실제 분기 임계값은 학습으로 정해지는 **<mark>파라미터</mark>**이고, 학습률 $\alpha$, `max_depth`, $k$, 정규화 계수 $\lambda$는 학습 전에 지정하는 **<mark>하이퍼파라미터</mark>**다.
- **숫자 형태의 클래스 레이블을 회귀로 오해**: 클래스가 `0, 1, 2`(예: 세 종류의 붓꽃 품종)처럼 정수로 표현되어 있어도 숫자 사이에 연속적 크기 관계가 없으므로 회귀가 아니라 **다중 분류**다.
- **`train_test_split` 반환 변수 순서 실수**: 반환 순서는 **`X_train, X_test, y_train, y_test`**(X 둘 먼저, y 둘 나중)다. 습관적으로 `X_train, y_train, X_test, y_test`로 받아 `fit()`에서 차원 불일치 오류를 내는 실수가 매우 잦다.

</div>

<aside class="supplement">

**보충 설명.** 딥러닝은 머신러닝의 하위 분야로, 사람이 특성을 수동 설계하는 대신 다층 신경망이 이미지(CNN), 순차 데이터(RNN/Transformer)에서 계층적 표현을 직접 학습한다.

</aside>

## 핵심 요약

- <mark>머신러닝</mark>은 데이터에서 패턴을 학습해 일반화하는 기법으로, 지도 학습(회귀·분류), 비지도 학습(군집화·차원 축소), 강화학습(보상 기반 정책 학습)으로 구분된다.
- <mark>특성</mark> 행렬은 $\mathbf{X} \in \mathbb{R}^{M \times N}$(샘플 $M$, 특성 $N$), 파라미터는 학습으로 추정되는 내부 값, 하이퍼파라미터는 교차 검증으로 튜닝하는 외부 설정값이다.
- <mark>훈련</mark>·테스트 오차가 모두 높으면 과소적합(고편향), 훈련 오차만 낮고 테스트 오차가 높으면 과적합(고분산)이다.
- Scikit-learn은 `train_test_split(..., stratify=y) -> 모델 생성 -> fit(X_train, y_train) -> predict/score(X_test)`의 통일된 워크플로를 제공한다.

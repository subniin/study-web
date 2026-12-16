---
title: 2 ML 개념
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

- 지도 학습(회귀, 분류), 비지도 학습(군집화, 차원 축소), 강화학습의 입력 형태와 목표 차이를 구분할 수 있다.
- 머신러닝 기본 표기(특성 행렬 $\mathbf{X}$, 타깃 벡터 $\mathbf{y}$, 샘플 수 $M$, 특성 수 $N$)와 시스템 구축 단계를 설명할 수 있다.
- 과적합(Overfitting)과 과소적합(Underfitting), 파라미터와 하이퍼파라미터의 차이를 설명할 수 있다.
- Scikit-learn의 `train_test_split`, `.fit()`, `.predict()`, `.score()` 표준 워크플로를 작성할 수 있다.

## 핵심 개념

### 머신러닝의 정의와 세 가지 패러다임

명시적인 규칙(`if-else`)을 사람이 일일이 코딩하는 대신, **데이터에서 패턴을 학습해 새로운 입력에 대해 예측이나 결정을 수행하는 알고리즘**이 머신러닝이다. 스팸 필터를 규칙으로만 만들면 변형된 스팸마다 규칙을 고쳐야 하지만, 머신러닝 모델은 이메일 데이터로부터 스팸 특징을 자동으로 학습한다.

머신러닝은 학습에 주어지는 신호 형태에 따라 세 갈래로 나뉜다.

1. **지도 학습(Supervised Learning)**: 입력 $\mathbf{x}$와 정답 레이블 $y$의 쌍 $\{(\mathbf{x}^{(i)}, y^{(i)})\}$이 주어진다.
   - **회귀(Regression)**: $y$가 연속 실수 값일 때(예: 주택 가격, 기온 예측).
   - **분류(Classification)**: $y$가 이산 범주(클래스)일 때(예: 스팸/정상 이진 분류, 붓꽃 3종 다중 분류).
2. **비지도 학습(Unsupervised Learning)**: 정답 레이블 $y$ 없이 입력 $\mathbf{x}$만 주어진다. 데이터의 숨은 구조를 찾는 **군집화(Clustering)**와 정보 손실을 줄이며 특성 수를 줄이는 **차원 축소(Dimensionality Reduction, 예: PCA)**가 대표적이다.
3. **강화학습(Reinforcement Learning)**: 에이전트가 환경과 상호작용하며 행동(Action)을 선택하고 보상(Reward)을 받아 **누적 보상을 최대화하는 정책(Policy)**을 학습한다.

<p class="source">근거: ml-02, 2-17쪽</p>

### 데이터 표기, 모델 복잡도와 과적합, 하이퍼파라미터

표 형식 데이터셋은 보통 $M$개의 샘플(행)과 $N$개의 특성(Feature, 열)으로 이루어진 행렬 $\mathbf{X} \in \mathbb{R}^{M \times N}$과 타깃 벡터 $\mathbf{y} \in \mathbb{R}^M$으로 나타낸다. 머신러닝 시스템은 **전처리(결측치 처리, 스케일링, 차원 축소) -> 학습(Training) -> 평가(Evaluation) -> 예측(Prediction)** 파이프라인으로 구축한다.

모델 복잡도와 일반화 성능의 관계에서 핵심 개념 두 가지를 구분해야 한다.

- **과적합(Overfitting)**: 모델이 너무 복잡해 훈련 데이터의 잡음(noise)까지 외워 버린 상태다. 훈련 오차는 매우 낮지만, 처음 보는 테스트 데이터에서는 오차가 크게 올라간다(일반화 실패).
- **과소적합(Underfitting)**: 모델이 너무 단순해 데이터의 본질적 패턴조차 포착하지 못한 상태다. 훈련 오차와 테스트 오차 모두 높다.
- **파라미터(Parameter) vs 하이퍼파라미터(Hyperparameter)**:
  - **파라미터**: 학습 과정에서 데이터로부터 모델이 자동으로 추정하는 내부 값(예: 선형 회귀의 가중치 $w$와 절편 $b$).
  - **하이퍼파라미터**: 학습 시작 전에 사람이(또는 교차 검증 탐색으로) 미리 정해 주는 설정 값(예: 학습률 $\alpha$, 의사결정나무 최대 깊이 `max_depth`, kNN의 이웃 수 $k$, 정규화 계수 $\lambda$).

일반화 성능을 공정하게 재려면 데이터를 훈련 세트와 테스트 세트로 분리해야 하며, 하이퍼파라미터 선택 시 테스트 세트를 미리 훔쳐보지 않기 위해 훈련 세트 안에서 **K-겹 교차 검증(K-fold Cross Validation)**을 수행한다.

<p class="source">근거: ml-02, 18-33쪽. ml-40, 중간고사 핵심 개념 문항 범위</p>

### Scikit-learn 기본 API 흐름

Scikit-learn은 모델 종류가 달라도 일관된 추정기(Estimator) 인터페이스를 제공한다.

![Scikit-learn 표준 머신러닝 파이프라인(분할 -> fit -> predict -> evaluate)과 파라미터 vs 하이퍼파라미터 비교](../../../assets/chapters/machine-learning/02-ml-concepts.svg)

```python
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

# 1. 훈련 70%, 테스트 30% 분할
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=42, stratify=y
)

# 2. 하이퍼파라미터를 지정해 모델 생성
model = DecisionTreeClassifier(max_depth=3, random_state=42)

# 3. 훈련 데이터로 파라미터 학습
model.fit(X_train, y_train)

# 4. 테스트 데이터 예측 및 정확도 평가
y_pred = model.predict(X_test)
acc = model.score(X_test, y_test)
```

<p class="source">근거: ml-02, 37-45쪽. ml-17, 2주차 Scikit-learn 실습</p>

<aside class="supplement">

**보충 설명.** 분류 문제에서 `train_test_split`을 호출할 때 `stratify=y` 옵션을 주면 원본 데이터의 클래스 비율이 훈련 세트와 테스트 세트에 동일하게 유지되어, 클래스 불균형이 있을 때 테스트 세트에 특정 클래스가 빠지는 사고를 예방한다.

</aside>

## 풀이 예제

### 예제 1: 문제 유형 및 파라미터 vs 하이퍼파라미터 분류

다음 네 가지 과제에 대해 적합한 머신러닝 패러다임(회귀, 분류, 비지도, 강화학습)을 판별하자.

1. 고객의 구매 이력 데이터에서 레이블 없이 유사한 소비 성향 그룹 4개를 자동 발견한다 -> **비지도 학습 (군집화)**.
2. 주택 면적, 방 개수, 역세권 거리로 매매가(만 원 단위)를 예측한다 -> **지도 학습 (회귀)**.
3. 흉부 X-ray 영상에서 정상, 폐렴, 결핵 중 하나를 판별한다 -> **지도 학습 (다중 분류)**.
4. 자율주행 에이전트가 차선 유지와 충돌 회피 보상을 받으며 조향각을 순차적으로 결정한다 -> **강화학습**.

또한 다항 회귀 모델 $\hat{y} = w_0 + w_1 x + w_2 x^2 + \dots + w_d x^d$에서 **차수 $d$는 하이퍼파라미터**이고, **계수 $w_0, w_1, \dots, w_d$는 파라미터**다. $d$를 지나치게 크게 잡으면 훈련 점들을 구불구불하게 전부 통과해 과적합이 발생한다.

### 예제 2: 훈련/테스트 정확도 진단과 Scikit-learn 데이터 분할 계산

샘플 200개, 특성 4개인 데이터셋을 `test_size=0.25`로 분할해 모델 A, B, C를 평가했다.

1. 분할 크기: 테스트 세트는 $200 \times 0.25 = 50$개(`X_test.shape == (50, 4)`), 훈련 세트는 $150$개(`X_train.shape == (150, 4)`)다.
2. 모델별 진단:
   - **모델 A**: 훈련 정확도 `62%`, 테스트 정확도 `60%` -> 둘 다 낮으므로 **과소적합(Underfitting)**. 모델 복잡도를 높이거나 유용한 특성을 추가한다.
   - **모델 B**: 훈련 정확도 `99%`, 테스트 정확도 `71%` -> 훈련과 테스트 간 격차가 크므로 **과적합(Overfitting)**. 데이터 추가, 정규화 강화, 트리 깊이 제한 등으로 복잡도를 줄인다.
   - **모델 C**: 훈련 정확도 `92%`, 테스트 정확도 `90%` -> 적절한 일반화 상태.

<p class="source">근거: ml-02, 27-33쪽 및 40-44쪽. ml-40, 중간고사 개념 및 Scikit-learn 분할 유형을 참고해 새 수치로 구성</p>

<aside class="supplement">

**보충 설명.** `ml-40`(중간고사 기출 메모)에 과적합, 하이퍼파라미터 정의 및 Scikit-learn 데이터 분할 후 트리 학습 코드 작성 유형이 기록되어 있다. 연습 포인트: `train_test_split` 인자 순서(`X_train, X_test, y_train, y_test`)와 `fit`/`predict`/`score` 호출 순서를 손으로 막힘없이 쓸 수 있게 익혀 둔다.

</aside>

## 자주 틀리는 부분

- **테스트 세트로 하이퍼파라미터를 튜닝하는 데이터 누수**: 테스트 세트를 보고 `max_depth`를 여러 번 바꿔 최고 점수를 고르면 테스트 세트가 사실상 검증 세트가 되어 일반화 성능이 과대평가된다. 튜닝은 훈련 세트 내 교차 검증으로 해야 한다.
- **파라미터와 하이퍼파라미터 혼동**: 가중치 $w$, 편향 $b$, 의사결정나무의 분할 기준값은 학습으로 정해지는 파라미터이고, 학습률 $\alpha$, `max_depth`, $k$는 학습 전에 설정하는 하이퍼파라미터다.
- **회귀와 분류의 혼동**: 숫자로 코딩된 우편번호나 클래스 번호(`0, 1, 2`)를 예측하는 문제는 크기 순서가 있는 연속량이 아니므로 회귀가 아니라 **분류**다.
- **`train_test_split` 반환 순서 실수**: 반환 순서는 `(X_train, X_test, y_train, y_test)`다. `(X_train, y_train, X_test, y_test)`로 받아 형태 오류를 내는 실수가 잦다.

<aside class="supplement">

**보충 설명.** 딥러닝은 머신러닝의 하위 분야로, 사람이 특성을 수동 설계하는 대신 다층 신경망이 이미지(CNN), 순차 데이터(RNN/Transformer)에서 계층적 표현을 직접 학습한다.

</aside>

## 핵심 요약

- 머신러닝은 지도 학습(회귀, 분류), 비지도 학습(군집화, 차원 축소), 강화학습으로 나뉜다.
- 파라미터는 데이터로 학습되는 내부 값이고, 하이퍼파라미터는 학습 전에 설정해 교차 검증으로 튜닝하는 외부 설정이다.
- 훈련 성능만 높고 테스트 성능이 낮으면 과적합, 둘 다 낮으면 과소적합이다.
- Scikit-learn은 `train_test_split -> 모델 초기화 -> fit(X_train, y_train) -> predict/score(X_test)`의 일관된 인터페이스를 사용한다.


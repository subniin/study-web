---
title: 7 평가와 앙상블
subject: machine-learning
order: 7
summary: 파이프라인과 계층적 K-겹 교차 검증, 편향-분산과 학습/검증 곡선, 혼동 행렬과 Precision/Recall/F1/ROC-AUC, 앙상블(Voting, Bagging, AdaBoost, Gradient Boosting)을 이해한다.
coverage: mixed
sources:
  - { id: ml-07, pages: "1-36" }
  - { id: ml-22 }
  - { id: ml-29 }
  - { id: ml-30 }
  - { id: ml-40 }
---

## 이 단원에서 배울 것

- `make_pipeline`, 계층적 K-겹 교차 검증, `GridSearchCV`를 결합해 데이터 누수 없이 하이퍼파라미터를 탐색할 수 있다.
- 학습 곡선(Learning Curve)과 검증 곡선(Validation Curve)으로 고편향(과소적합)과 고분산(과적합)을 진단할 수 있다.
- 혼동 행렬에서 Accuracy, Precision, Recall(TPR), FPR, F1 점수를 계산하고 임계값 변화에 따른 ROC 곡선과 AUC를 해석할 수 있다.
- 앙상블의 다수결 투표, Bagging(부트스트랩, 분산 감소), Boosting(AdaBoost, Gradient Boosting, 편향 감소)의 원리를 비교할 수 있다.

## 핵심 개념

### 파이프라인, 교차 검증, 편향-분산 진단

전처리(스케일링, PCA)와 분류기를 `make_pipeline(StandardScaler(), PCA(n_components=2), LogisticRegression())`으로 묶으면 교차 검증의 **각 폴드(fold)마다 훈련 폴드에만 전처리기가 `fit`**되어 데이터 누수를 원천 방지한다.

- **Stratified K-Fold CV**: 각 폴드에 클래스 비율을 원본과 동일하게 유지해 $K$번 학습/평가 평균을 구한다.
- **GridSearchCV**: 후보 하이퍼파라미터 조합의 격자 전체를 교차 검증으로 평가해 최적 조합을 찾는다.
- **편향(Bias) vs 분산(Variance)**:
  - **높은 편향(과소적합)**: 훈련 샘플 수를 늘려도(학습 곡선) 훈련 점수와 검증 점수가 둘 다 낮게 수렴한다. 모델 복잡도를 높이거나 특성을 추가해야 한다.
  - **높은 분산(과적합)**: 훈련 점수는 매우 높지만 검증 점수와 큰 격차가 난다. 데이터를 더 모으거나 정규화를 강화한다.
  - **검증 곡선(Validation Curve)**: 가로축을 하이퍼파라미터 값(예: `C` 또는 `max_depth`)으로 두고 훈련/검증 점수 변화를 그려 최적 복잡도 지점을 찾는다.

<p class="source">근거: ml-07, 2-13쪽. ml-22, 7주차 파이프라인 및 검증 실습</p>

### 혼동 행렬, Precision/Recall/F1, ROC-AUC

양성 10%, 음성 90%인 불균형 데이터에서는 무조건 "음성"만 찍어도 정확도(Accuracy)가 `90%`가 나오므로 단순 정확도만 보면 안 된다. **혼동 행렬(Confusion Matrix)**의 4칸(TP, FP, FN, TN)으로부터 다음 지표를 계산한다.

![이진 분류 혼동 행렬(TP, FP, FN, TN), 정밀도·재현율·F1 공식 및 앙상블(Bagging vs Boosting) 비교](../../../assets/chapters/machine-learning/07-evaluation-ensemble.svg)

$$
\begin{aligned}
\text{Accuracy} &= \frac{TP + TN}{TP + TN + FP + FN} \\
\text{Precision} &= \frac{TP}{TP + FP}, \qquad
\text{Recall (TPR)} = \frac{TP}{TP + FN} \\
\text{FPR} &= \frac{FP}{FP + TN}, \qquad
F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}
\end{aligned}
$$

- **Precision(정밀도)**: 양성이라고 예측한 것 중 진짜 양성 비율(스팸 필터처럼 정상 메일을 스팸으로 잘못 잡는 FP를 줄여야 할 때 중요).
- **Recall(재현율 / 민감도 / TPR)**: 실제 양성 중 모델이 놓치지 않고 찾아낸 비율(암 진단처럼 환자를 놓치는 FN이 치명적일 때 중요).
- **ROC 곡선과 AUC**: 분류 확률 임계값(threshold)을 `1`에서 `0`까지 낮춰 가며 가로축 **FPR**, 세로축 **TPR**의 궤적을 그린 것이 ROC 곡선이다. 곡선 아래 면적 **AUC**는 `1.0`이면 완벽한 분류기, `0.5`이면 무작위 추측과 같다.
- **임계값 조정**: 확률 임계값을 **높이면** 양성 판정이 엄격해져 FP와 **FPR이 낮아지고** Precision이 올라가는 대신 Recall(TPR)은 낮아진다. 반대로 임계값을 낮추면 Recall은 올라가지만 FPR도 함께 올라간다.

<p class="source">근거: ml-07, 14-21쪽. ml-40, 혼동 행렬 지표 및 FPR 감소용 임계값 조정 기출 유형</p>

### 앙상블 학습: Voting, Bagging, Boosting

여러 약한(또는 서로 다른) 분류기를 결합해 단일 모델보다 높은 일반화 성능을 얻는 기법이 **앙상블(Ensemble)**이다.

1. **Majority Voting (다수결 투표)**: 서로 다른 알고리즘(예: 로지스틱 회귀, 결정나무, kNN)을 각각 학습해 하드 보팅(예측 클래스 다수결) 또는 소프트 보팅(예측 확률 평균)으로 최종 클래스를 결정한다.
2. **Bagging (Bootstrap Aggregating)**: 원본 훈련 세트에서 **복원 추출(Bootstrap)**로 여러 부분 데이터셋을 만들어 같은 종류의 깊은(고분산) 모델을 **병렬로 독립 학습**한 뒤 평균/다수결로 합친다. 대표적으로 **분산(과적합)을 줄이는 효과**가 크다(Random Forest는 Bagging에 무작위 특성 선택을 추가한 확장판).
3. **Boosting (부스팅)**: 얕은 트리(`max_depth=1` 결정 그루터기 등 고편향 약한 학습기)를 **순차적으로** 쌓아 이전 모델의 실수를 보완하며 주로 **편향(Bias)을 줄인다**.
   - **AdaBoost**: 이전 단계에서 **오분류한 샘플의 가중치를 높여** 다음 약한 학습기가 틀린 샘플에 집중하도록 학습한다.
   - **Gradient Boosting**: 이전 단계까지의 앙상블 예측과 실제값의 **잔차(Residual, 음의 손실 기울기)**를 타깃으로 새 회귀 트리를 순차적으로 적합시켜 더한다: $F_m(\mathbf{x}) = F_{m-1}(\mathbf{x}) + \eta\, h_m(\mathbf{x})$.

<p class="source">근거: ml-07, 22-36쪽. ml-29, ml-30, 앙상블 실습</p>

<aside class="supplement">

**보충 설명.** $F_1$ 점수는 정밀도와 재현율의 산술 평균이 아니라 **조화 평균**이다. 만약 Precision `1.0`, Recall `0.02`라면 산술 평균은 `0.51`이지만 조화 평균 $F_1 \approx 0.039$로 극단적 불균형에 엄격한 벌점을 준다.

</aside>

## 풀이 예제

### 예제 1: 혼동 행렬 지표 계산과 FPR 감소를 위한 임계값 조정

100명의 환자 검사에서 실제 양성 20명, 실제 음성 80명이다. 분류기 예측 결과가 `TP = 16`, `FN = 4`, `FP = 8`, `TN = 72`일 때 각 지표를 구하자.

1. **Accuracy**: $\frac{16 + 72}{100} = 0.88$ (88%).
2. **Precision**: $\frac{16}{16 + 8} = \frac{16}{24} \approx 0.667$.
3. **Recall (TPR)**: $\frac{16}{16 + 4} = \frac{16}{20} = 0.800$.
4. **FPR**: $\frac{8}{8 + 72} = \frac{8}{80} = 0.100$.
5. **F1 Score**: $\frac{2 \times (2/3) \times (4/5)}{2/3 + 4/5} = \frac{16/15}{22/15} = \frac{16}{22} \approx 0.727$.
6. **FPR을 `0.10`보다 낮추려면?**: 양성 판정 확률 임계값을 기본 `0.5`에서 더 **높은 값(예: `0.7` 또는 `0.8`)으로 올려야** 한다. 임계값을 높이면 확신이 매우 큰 샘플만 양성으로 분류하므로 거짓 양성 `FP`가 줄어 `FPR`이 감소한다(대신 일부 진짜 양성도 놓쳐 `TPR`은 함께 내려갈 수 있다).

### 예제 2: Gradient Boosting의 잔차(Residual) 적합 1단계 손계산

3개 샘플의 실제 타깃이 $\mathbf{y} = (10, 14, 21)$이다. 학습률 $\eta = 0.5$로 MSE 기반 Gradient Boosting을 수행하자.

1. **초기 모델 $F_0$**: 타깃의 평균 상수 예측 $F_0 = \frac{10 + 14 + 21}{3} = 15$.
2. **1단계 잔차 $r_1 = y - F_0$**:
   - $r_1 = (10 - 15,\ 14 - 15,\ 21 - 15) = (-5,\ -1,\ +6)$.
3. **약한 회귀 트리 $h_1$ 적합**: 첫 두 샘플을 왼쪽 리프(평균 잔차 $\frac{-5 + (-1)}{2} = -3$), 세 번째 샘플을 오른쪽 리프(평균 잔차 $+6$)로 나누었다고 하자.
4. **앙상블 갱신 $F_1 = F_0 + \eta h_1$**:
   - $F_1 = (15 + 0.5(-3),\ 15 + 0.5(-3),\ 15 + 0.5(6)) = (13.5,\ 13.5,\ 18.0)$.
5. **오차 감소 확인**: 초기 제곱오차 합은 $25 + 1 + 36 = 62$였으나, 1단계 후 새 잔차는 $(-3.5,\ +0.5,\ +3.0)$으로 제곱오차 합이 $12.25 + 0.25 + 9.0 = 21.5$로 크게 줄어들었다.

<p class="source">근거: ml-07, 14-19쪽 및 33-36쪽. ml-40, 혼동 행렬 및 FPR 임계값 기출 유형을 새 수치로 재구성</p>

<aside class="supplement">

**보충 설명.** `ml-40`(중간고사 기출 메모)에 혼동 행렬에서 적중률, 정밀도, 재현율을 구하고 FPR을 낮추기 위한 임계값 설정 방향을 묻는 문항이 확인된다. 연습 포인트: Precision 분모는 **예측 양성(`TP+FP`)**, Recall(TPR) 분모는 **실제 양성(`TP+FN`)**, FPR 분모는 **실제 음성(`FP+TN`)**임을 분모 기준으로 구분하면 혼동하지 않는다.

</aside>

## 자주 틀리는 부분

- **FPR의 분모를 `TP + FP`로 착각**: FPR은 "실제 음성 중에서 잘못 양성으로 찍은 비율"이므로 분모가 **`FP + TN`**이다.
- **FPR을 줄이려 임계값을 낮추는 반대 방향 실수**: 임계값을 낮추면 더 많은 샘플을 양성으로 찍게 되어 `FP`가 늘고 `FPR`이 올라간다. `FPR`을 낮추려면 임계값을 **높여야** 한다.
- **Bagging과 Boosting의 병렬성 및 목표 혼동**: Bagging은 독립된 깊은 모델을 **병렬**로 학습해 **분산**을 줄이고, Boosting은 약한 모델을 **순차**로 학습해 **편향**을 줄인다.
- **불균형 데이터에서 높은 Accuracy에 안심**: 99:1 데이터에서 무조건 다수 클래스만 예측해도 Accuracy 99%가 나오지만 Recall과 F1은 0이다.

<aside class="supplement">

**보충 설명.** 클래스 불균형이 극심할 때(양성이 1% 미만)는 TN이 지나치게 커서 FPR이 작게 보이므로 ROC 곡선보다 **Precision-Recall(PR) 곡선**이 모델 변별력을 더 정직하게 보여 준다.

</aside>

## 핵심 요약

- `make_pipeline`과 `StratifiedKFold`, `GridSearchCV`를 결합하면 데이터 누수 없이 공정하게 모델을 검증하고 튜닝할 수 있다.
- 학습 곡선에서 훈련/검증 점수가 모두 낮으면 고편향(과소적합), 훈련만 높고 격차가 크면 고분산(과적합)이다.
- Precision은 `TP/(TP+FP)`, Recall(TPR)은 `TP/(TP+FN)`, FPR은 `FP/(FP+TN)`이며, 임계값을 높이면 FPR은 줄고 Recall도 낮아지는 트레이드오프가 생긴다.
- Bagging은 부트스트랩 병렬 학습으로 분산을 줄이고, Boosting(AdaBoost, Gradient Boosting)은 오분류 가중치와 잔차에 대한 순차 학습으로 편향을 줄인다.


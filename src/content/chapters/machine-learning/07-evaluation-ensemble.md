---
title: 평가와 앙상블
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

- `make_pipeline`, <mark>계층적</mark> K-겹 교차 검증, `GridSearchCV`를 결합해 데이터 누수 없이 하이퍼파라미터를 탐색할 수 있다.
- 학습 <mark>곡선</mark>(Learning Curve)과 검증 곡선(Validation Curve)으로 고편향(과소적합)과 고분산(과적합)을 진단할 수 있다.
- 혼동 행렬에서 Accuracy, Precision, Recall(TPR), FPR, F1 <mark>점수</mark>를 계산하고 임계값 변화에 따른 ROC 곡선과 AUC를 해석할 수 있다.
- 앙상블의 다수결 투표, Bagging(부트스트랩, 분산 감소), Boosting(AdaBoost, Gradient Boosting, 편향 감소)의 <mark>원리</mark>를 비교할 수 있다.

## 핵심 개념

### 파이프라인, 교차 검증, 그리고 편향-분산 진단 곡선

6장에서 훈련 세트에만 스케일러와 PCA를 `fit`해야 한다는 원칙을 배웠다. 그런데 K-겹 교차 검증을 돌릴 때 사람이 매 폴드마다 수동으로 `fit`/`transform`을 코딩하면 번거롭고 실수하기 쉽다.

Scikit-learn의 **`make_pipeline(StandardScaler(), PCA(n_components=2), LogisticRegression())`**은 전처리 단계와 모델을 하나의 추정기 객체로 묶어, 교차 검증의 **매 폴드마다 훈련 폴드에만 전처리기를 자동 `fit`하고 검증 폴드에는 `transform`만 적용**함으로써 데이터 누수를 원천 차단한다.

- <dfn>Stratified K-Fold CV (계층적 K-겹 교차 검증)</dfn>: 전체 훈련 데이터를 $K$개 폴드로 나누되, 각 폴드의 클래스 비율이 원본과 동일하도록 유지한 뒤 $K$번 번갈아 검증해 평균 성능과 표준편차를 구한다.
- <dfn>GridSearchCV</dfn>: 후보 하이퍼파라미터 조합의 격자(예: `C = [0.01, 0.1, 1, 10]`, `gamma = [0.01, 0.1, 1]` $\to 4 \times 3 = 12$개 조합) 전체에 대해 교차 검증을 자동 실행해 최적 조합을 찾아낸다.

모델의 성능이 기대에 못 미칠 때, "데이터를 더 모아야 하는지" 아니면 "더 복잡한 모델로 바꿔야 하는지"를 감이 아니라 근거로 진단하는 도구가 <mark>학습 곡선</mark>과 <mark>검증 곡선</mark>이다.

| 진단 곡선 | 가로축 | 세로축 | 진단 패턴과 처방 |
|---|---|---|---|
| <mark>학습 곡선</mark> (Learning Curve) | 훈련 샘플 수 $M$ | 훈련 / 검증 점수 | - 두 곡선 모두 <mark>낮은 점수에 수렴</mark> $\implies$ <dfn>고편향(과소적합)</dfn>. 데이터 추가는 소용없고 <dfn>모델 복잡도 증가·특성 추가</dfn> 필요.<br>- 훈련은 높고 검증과 <dfn>큰 간격 유지</dfn> $\implies$ <dfn>고분산(과적합)</dfn>. <dfn>데이터 추가·정규화 강화·차원 축소</dfn> 필요. |
| <dfn>검증 곡선</dfn> (Validation Curve) | 하이퍼파라미터 값 (예: `C`, `max_depth`) | 훈련 / 검증 점수 | - 왼쪽(단순): 둘 다 낮음(과소적합).<br>- 오른쪽(복잡): 훈련은 계속 오르지만 검증이 꺾여 하락(과적합).<br>- <dfn>검증 곡선의 정점</dfn>이 최적 하이퍼파라미터 지점. |

<p class="source">근거: ml-07, 2-13쪽. ml-22, 7주차 파이프라인 및 검증 실습</p>

### 혼동 행렬, Precision / Recall / F1, 그리고 ROC-AUC와 임계값 트레이드오프

암 환자가 1%, 정상인이 99%인 의료 데이터에서, 모든 사람을 무조건 "정상(음성)"이라고 찍는 엉터리 모델도 <dfn>정확도(Accuracy)가 99%</dfn>나 나온다. 이처럼 클래스 불균형이 있거나 거짓 양성(FP)과 거짓 음성(FN)의 대가가 크게 다를 때는 반드시 <dfn>혼동 행렬(Confusion Matrix)</dfn>의 네 칸으로 성능을 분해해 평가해야 한다.

| 실제 \ 예측 | 예측 양성 (Positive) | 예측 음성 (Negative) |
|---|---|---|
| <dfn>실제 양성 (Positive)</dfn> | <dfn>TP</dfn> (진짜 양성, 적중) | <dfn>FN</dfn> (거짓 음성, 놓침) |
| <dfn>실제 음성 (Negative)</dfn> | <dfn>FP</dfn> (거짓 양성, 오경보) | <dfn>TN</dfn> (진짜 음성, 적중) |

<figure class="viz" data-viz="table">
<p class="viz-title">그림. 혼동 행렬</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th></th><th>예측 양성</th><th>예측 음성</th></tr></thead><tbody><tr><td>실제 양성</td><td>TP (정탐)</td><td>FN (미탐, 2종 오류)</td></tr><tr><td>실제 음성</td><td>FP (오탐, 1종 오류)</td><td>TN (정기각)</td></tr></tbody></table></div>
</div>
<figcaption>정밀도 = TP/(TP+FP), 재현율 = TP/(TP+FN)이다. ROC 곡선은 임계값을 바꿔 가며 거짓 양성률(가로)과 참 양성률(세로)을 그리고, 곡선 아래 면적 AUC가 클수록 좋다.</figcaption>
</figure>

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. 앙상블의 두 방식</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">Bagging</th><th scope="col">Boosting</th></tr></thead><tbody><tr><td>부트스트랩 표본으로 독립적으로 학습</td><td>앞 모델의 오류를 다음 모델이 보완</td></tr><tr><td>투표나 평균으로 합쳐 분산을 줄인다</td><td>순차적으로 학습해 편향을 줄인다</td></tr><tr><td>예: 랜덤 포레스트</td><td>예: AdaBoost, Gradient Boosting</td></tr></tbody></table></div>
</div>
<figcaption>배깅은 병렬로, 부스팅은 순서대로 모델을 쌓는다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
\begin{aligned}
\text{Accuracy} &= \frac{TP + TN}{TP + TN + FP + FN} \\
\text{Precision} &= \frac{TP}{TP + FP}, \qquad
\text{Recall (TPR)} = \frac{TP}{TP + FN} \\
\text{FPR} &= \frac{FP}{FP + TN}, \qquad
F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}
\end{aligned}
$$

</div>

- <dfn>Precision (정밀도)</dfn>: "양성이라고 <dfn>예측한 것 중</dfn> 진짜 양성 비율". 스팸 필터에서 정상 업무 메일을 스팸함으로 잘못 버리는 <dfn>FP(오경보)</dfn>가 치명적일 때 최우선으로 본다.
- <dfn>Recall (재현율 / 민감도 / TPR)</dfn>: "<dfn>실제 양성 중</dfn> 모델이 놓치지 않고 잡아낸 비율". 암 진단이나 금융 사기 탐지처럼 환자를 정상으로 놓치는 <dfn>FN(미탐)</dfn>이 치명적일 때 최우선으로 본다.
- <dfn>FPR (거짓 양성률)</dfn>: "<dfn>실제 음성 중</dfn> 잘못 양성으로 찍은 비율"($\frac{FP}{FP+TN}$).
- <dfn>임계값(Threshold) 조정의 방향성</dfn>: 확률 출력 모델에서 양성 판정 임계값 $\tau$를 기본 `0.5`에서
  - <dfn>높이면</dfn> (예: `0.5 -> 0.8`): 양성 판정이 까다로워져 `FP`와 <dfn>`FPR`이 감소</dfn>하고 `Precision`이 올라가는 대신, 애매한 양성도 놓쳐 `Recall(TPR)`은 낮아진다.
  - <dfn>낮추면</dfn> (예: `0.5 -> 0.2`): 더 많은 샘플을 양성으로 잡아 `Recall(TPR)`이 올라가는 대신, 오경보 `FP`와 <dfn>`FPR`도 함께 증가</dfn>한다.
- <dfn>ROC 곡선과 AUC</dfn>: 임계값 $\tau$를 `1`에서 `0`까지 연속적으로 낮추면서 점 `(\text{FPR}, \text{TPR})`이 `(0,0)`에서 `(1,1)`로 그리는 궤적이 <dfn>ROC 곡선</dfn>이다. 왼쪽 위 `(0, 1)` 모서리에 바짝 붙을수록 이상적이며, 곡선 아래 면적 <dfn>AUC</dfn>는 `1.0`(완벽), `0.5`(동전 던지기 수준) 사이의 값을 가진다.

<p class="source">근거: ml-07, 14-21쪽. ml-40, 혼동 행렬 지표 및 FPR 감소용 임계값 조정 기출 유형</p>

### 앙상블 학습: 집단 지성으로 편향과 분산을 공략하기

똑똑하지만 각자 다른 실수를 저지르는 여러 분류기의 예측을 결합하면, 개별 오차가 상쇄되어 단일 모델보다 훨씬 뛰어난 일반화 성능을 얻을 수 있다. 이를 <dfn>앙상블(Ensemble) 학습</dfn>이라 하며 세 가지 대표 패러다임이 있다.

1. <dfn>Majority Voting (다수결 투표)</dfn>: 서로 다른 알고리즘(예: 로지스틱 회귀 + 결정나무 + kNN)을 같은 데이터로 각각 학습한 뒤 결합한다. 각 모델의 예측 클래스에 1표씩 주는 <dfn>하드 보팅(Hard Voting)</dfn>과, 각 모델의 예측 확률을 평균 내어 가장 높은 클래스를 고르는 <dfn>소프트 보팅(Soft Voting)</dfn>(보통 확률 신뢰도를 반영해 성능이 더 좋음)이 있다.
2. <dfn>Bagging (Bootstrap Aggregating)</dfn>: 원본 훈련 세트에서 <dfn>복원 추출(Bootstrap)</dfn>로 서로 조금씩 다른 표본 데이터셋을 여러 개 만들어, 같은 종류의 <dfn>복잡하고 깊은 모델(저편향·고분산, 예: 가지치기 안 한 결정나무)</dfn>을 <dfn>병렬로 독립 학습</dfn>한 뒤 평균/다수결로 합친다. 독립된 고분산 모델들의 예측을 평균 내므로 <dfn>분산(과적합)을 극적으로 줄인다</dfn>. 여기에 각 노드 분할 시 특성도 무작위 일부만 후보로 보게 해 트리 간 상관관계까지 더 낮춘 것이 <dfn>랜덤 포레스트(Random Forest)</dfn>다.
3. <dfn>Boosting (부스팅)</dfn>: 반대로 매우 단순한 <dfn>약한 학습기(고편향·저분산, 예: 깊이 1짜리 결정 그루터기)</dfn>를 <dfn>순차적으로</dfn> 하나씩 덧붙이며 이전 모델이 틀린 부분을 집중 보완해 <dfn>편향(Bias)을 크게 줄인다</dfn>.
   - <dfn>AdaBoost</dfn>: 초기엔 모든 샘플 가중치가 같지만, 이전 약한 학습기가 <dfn>오분류한 샘플의 가중치를 키우고</dfn> 맞힌 샘플 가중치는 줄여 다음 학습기가 어려운 샘플에 집중하게 만든 뒤, 정확도가 높은 학습기에 더 큰 투표 가중치를 부여한다.
   - <dfn>Gradient Boosting</dfn>: 이전 단계까지의 앙상블 예측 $F_{m-1}(\mathbf{x})$와 실제 타깃 $y$의 차이인 **잔차(Residual, 일반 손실 함수에서는 음의 기울기 $-\frac{\partial L}{\partial F}$)**를 새 타깃으로 삼아 회귀 트리 $h_m(\mathbf{x})$를 적합하고 학습률 $\eta$를 곱해 더해 나간다: $F_m(\mathbf{x}) = F_{m-1}(\mathbf{x}) + \eta\, h_m(\mathbf{x})$.

| 비교 항목 | Majority Voting | Bagging (Random Forest) | Boosting (AdaBoost / Gradient Boosting) |
|---|---|---|---|
| 기본 학습기 성격 | 서로 다른 종류의 모델들 | 같은 종류의 <dfn>복잡한 모델(고분산)</dfn> | 같은 종류의 <dfn>단순한 약한 학습기(고편향)</dfn> |
| 학습 방식 | 독립·병렬 | 복원 추출(부트스트랩) 기반 <dfn>병렬 학습</dfn> | 이전 오차/잔차에 의존하는 <dfn>순차 학습</dfn> |
| 주된 오차 감소 목표 | 개별 모델 편향·분산 완화 | <dfn>분산(과적합) 감소</dfn> | <dfn>편향(과소적합) 감소</dfn> (지나치면 과적합 주의) |

<p class="source">근거: ml-07, 22-36쪽. ml-29, ml-30, 앙상블 실습</p>

<aside class="supplement">

**보충 설명.** $F_1$ 점수는 정밀도와 재현율의 산술 평균이 아니라 <dfn>조화 평균</dfn>이다. 만약 Precision `1.0`, Recall `0.02`라면 산술 평균은 `0.51`이지만 조화 평균 $F_1 \approx 0.039$로 극단적 불균형에 엄격한 벌점을 준다.

</aside>

## 풀이 예제

### 예제 1: <mark>혼동 행렬</mark> 5대 <mark>지표</mark> 계산과 FPR 감소를 위한 <mark>임계값 조정</mark>

<div class="callout callout--ex" data-label="풀이">

100명의 환자 검사 결과: 실제 양성 20명, 실제 음성 80명. 모델 예측 결과 `TP = 16`, `FN = 4`, `FP = 8`, `TN = 72`.

1. Accuracy: $\frac{16 + 72}{100} = \mathbf{0.88}$ (88%).
2. Precision: $\frac{16}{16 + 8} = \frac{16}{24} = \frac{2}{3} \approx \mathbf{0.667}$. (양성 예측 24명 중 16명 진짜)
3. Recall (TPR): $\frac{16}{16 + 4} = \frac{16}{20} = \mathbf{0.800}$. (실제 양성 20명 중 16명 검출)
4. FPR: $\frac{8}{8 + 72} = \frac{8}{80} = \mathbf{0.100}$. (실제 음성 80명 중 8명 오경보)
5. $F_1$ Score:
   $$F_1 = \frac{2 \times (2/3) \times (4/5)}{2/3 + 4/5} = \frac{16/15}{22/15} = \frac{16}{22} \approx \mathbf{0.727}$$
6. FPR을 `0.10`보다 낮추기 위한 임계값 조정: 양성 판정 임계값을 기본 `0.5`에서 더 높은 값(예: `0.7~0.8`)으로 올려야 한다. 기준이 엄격해지므로 확신이 매우 높은 샘플만 양성으로 분류되어 `FP`와 `FPR`이 줄어들고 `Precision`이 상승한다(대신 일부 양성도 놓쳐 `TPR`은 내려갈 수 있다).

</div>

### 예제 2: Gradient Boosting의 <mark>잔차 적합</mark> 1단계 손계산

<div class="callout callout--ex" data-label="풀이">

3개 샘플의 실제 타깃 $\mathbf{y} = (10, 14, 21)$, 학습률 $\eta = 0.5$, MSE 손실.

1. 초기 상수 예측 $F_0$: MSE를 최소화하는 상수는 타깃의 평균 $\implies F_0 = \frac{10 + 14 + 21}{3} = \mathbf{15}$.
   - 초기 제곱오차 합(SSE): $(10-15)^2 + (14-15)^2 + (21-15)^2 = 25 + 1 + 36 = \mathbf{62}$.
2. 1단계 잔차 $r_1 = y - F_0$ 계산:
   - $r_1 = (10 - 15,\ 14 - 15,\ 21 - 15) = \mathbf{(-5,\ -1,\ +6)}$.
3. 약한 회귀 트리 $h_1$를 잔차 $r_1$에 적합:
   - 트리가 샘플 1, 2를 왼쪽 리프(평균 잔차 $\frac{-5 + (-1)}{2} = -3$), 샘플 3을 오른쪽 리프(평균 잔차 $+6$)로 나누었다고 하자.
4. 앙상블 갱신 $F_1 = F_0 + \eta\, h_1$:
   - $F_1 = \bigl(15 + 0.5(-3),\ 15 + 0.5(-3),\ 15 + 0.5(6)\bigr) = \mathbf{(13.5,\ 13.5,\ 18.0)}$.
5. 오차 감소 검산:
   - 새 잔차 $r_2 = y - F_1 = (-3.5,\ +0.5,\ +3.0)$.
   - 새 제곱오차 합: $(-3.5)^2 + 0.5^2 + 3.0^2 = 12.25 + 0.25 + 9.0 = \mathbf{21.5}$ (초기 `62`에서 크게 감소!). 다음 단계 $h_2$는 이제 새 잔차 $r_2$를 맞추도록 순차 학습한다.

</div>

<p class="source">근거: ml-07, 14-19쪽 및 33-36쪽. ml-40, 혼동 행렬 및 FPR 임계값 기출 유형을 새 수치로 재구성</p>

<aside class="supplement">

보충 설명. `ml-40`(중간고사 기출 메모)에 혼동 행렬에서 적중률, 정밀도, 재현율을 구하고 FPR을 낮추기 위한 임계값 설정 방향을 묻는 문항이 확인된다. 연습 포인트: Precision 분모는 예측 양성(`TP+FP`), Recall(TPR) 분모는 실제 양성(`TP+FN`), FPR 분모는 실제 음성(`FP+TN`)임을 분모 기준으로 구분하면 혼동하지 않는다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>FPR의 분모를 `TP + FP`로 착각</mark>**: `TP + FP`는 예측 양성 전체(Precision 분모)다. **FPR**은 실제 음성 중 오경보 비율이므로 분모가 반드시 **`FP + TN`**이다.
- **FPR을 낮추려고 임계값을 낮추는 <mark>반대</mark> 방향 실수**: 임계값을 낮추면 너그럽게 양성을 찍어 `FP`가 늘고 `FPR`이 올라간다. `FPR`을 줄이려면 임계값을 **<mark>높여야</mark>** 한다.
- **Bagging과 Boosting의 병렬성과 <mark>오차</mark> 감소 목표 혼동**: **Bagging = 병렬 + 고분산 깊은 모델 + 분산 감소**, **Boosting = 순차 + 고편향 얕은 모델 + 편향 감소**로 대칭 쌍을 외워 둔다.
- **불균형 데이터에서 높은 Accuracy만 보고 좋은 모델이라 단정**: 99:1 데이터에서 무조건 음성만 예측해도 Accuracy는 99%지만 Recall과 F1은 `0`이다. 반드시 혼동 행렬과 F1/AUC를 함께 확인한다.

</div>

<aside class="supplement">

**보충 설명.** 클래스 불균형이 극심할 때(양성이 1% 미만)는 TN이 지나치게 커서 FPR이 작게 보이므로 ROC 곡선보다 **Precision-Recall(PR) 곡선**이 모델 변별력을 더 정직하게 보여 준다.

</aside>

## 핵심 요약

- `make_pipeline`, `StratifiedKFold`, `GridSearchCV`를 <mark>결합하면</mark> 매 폴드마다 전처리기를 훈련 폴드에만 적합해 데이터 누수 없이 공정하게 검증·튜닝할 수 있다.
- 학습 곡선과 <mark>검증</mark> 곡선으로 고편향(과소적합: 둘 다 낮음)과 고분산(과적합: 훈련만 높고 격차 큼)을 진단해 알맞은 처방을 선택한다.
- 혼동 행렬에서 Precision = `TP/(TP+FP)`, Recall(TPR) = `TP/(TP+FN)`, FPR = `FP/(FP+TN)`, F1은 Precision과 Recall의 조화 평균이며, <mark>임계값</mark>을 높이면 FPR은 줄고 Recall도 내려간다.
- <mark>앙상블</mark>은 Majority Voting, 병렬 부트스트랩으로 분산을 줄이는 Bagging(Random Forest), 순차 오차/잔차 보완으로 편향을 줄이는 Boosting(AdaBoost, Gradient Boosting)으로 나뉜다.

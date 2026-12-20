---
title: 의사결정나무, kNN, SVM
subject: machine-learning
order: 5
summary: 의사결정나무의 엔트로피와 지니 불순도 및 정보 이득, kNN과 차원의 저주, SVM 최대 마진 유도와 커널 트릭을 이해한다.
coverage: mixed
sources:
  - { id: ml-05, pages: "1-39" }
  - { id: ml-20 }
  - { id: ml-27 }
  - { id: ml-40 }
  - { id: ml-44, pages: "1-10" }
---

## 이 단원에서 배울 것

- 의사결정나무의 불순도 지표(Entropy, Gini Index)와 정보 이득(Information Gain)을 계산해 최적 <mark>분할 특성</mark>을 선택할 수 있다.
- kNN의 <mark>비모수적 특성</mark>, 거리 척도(Minkowski), 이웃 수 $k$의 영향, 차원의 저주를 설명할 수 있다.
- SVM의 초평면과 <mark>마진</mark> 폭 $\frac{2}{\|\mathbf{w}\|}$를 수학적으로 유도하고, 소프트 마진과 커널 트릭의 원리를 이해한다.

## 핵심 개념

### 비선형 분류의 세 가지 고전 패러다임

4장의 로지스틱 회귀는 깔끔하고 빠르지만 결정 경계가 직선(선형 초평면) 하나뿐이라는 한계가 있다. 현실 데이터처럼 클래스가 복잡한 영역에 흩어져 있을 때 이를 해결하는 세 가지 완전히 다른 철학의 분류기를 배운다.

- <mark>의사결정나무(Decision Tree)</mark>: "스무고개 질문"처럼 특성 축에 수직인 분할을 반복해 공간을 직사각형 구역으로 쪼갠다.
- <dfn>kNN</dfn>: "유유상종"처럼 새 데이터와 가장 가까운 $k$개 이웃에게 다수결로 물어본다.
- <dfn>SVM</dfn>: "가장 안전한 경계선"처럼 두 클래스 사이의 여백(마진)을 극대화하고, 필요하면 커널 트릭으로 고차원 공간에서 비선형 분리를 수행한다.

### 의사결정나무(Decision Tree)와 랜덤 포레스트

<div class="callout callout--key" data-label="공식">

의사결정나무는 데이터를 어떤 기준으로 쪼개야 가장 빨리 순수한(한 클래스만 남은) 리프 노드에 도달할 수 있을지 <mark>불순도(Impurity)</mark> 지표로 평가한다. 한 노드 $D$에서 클래스 $c$의 비율을 $p_c$라 할 때 두 대표 불순도는 다음과 같다.

$$
\begin{aligned}
I_H(D) &= -\sum_{c} p_c \log_2 p_c \qquad (\text{Entropy}) \\
I_G(D) &= 1 - \sum_{c} p_c^2 \qquad\quad (\text{Gini Index})
\end{aligned}
$$

</div>

- <mark>직관</mark>: 노드 안의 모든 샘플이 같은 클래스($p_1 = 1, p_2 = 0$)이면 불순도는 <dfn>`0`(완전 순수)</dfn>이다. 반대로 이진 분류에서 클래스가 반반(`0.5 : 0.5`)으로 가장 혼잡할 때 불순도는 최댓값(Entropy `1.0`, Gini `0.5`)을 가진다. 지니 지수는 로그 계산이 없어 CART 알고리즘(Scikit-learn 기본값)에서 연산이 더 빠르며, 실전에서는 둘 다 거의 비슷한 트리를 만든다.

<div class="callout callout--key" data-label="공식">

부모 노드 $D_p$를 특성 $A$의 조건으로 자식 노드 $D_1, D_2, \dots$로 나누었을 때, 분할 전 불순도에서 <mark>자식 샘플 비율로 가중 평균한 분할 후 불순도</mark>를 뺀 감소량이 <dfn>정보 이득(Information Gain)</dfn>이다.

$$
IG(D_p, A) = I(D_p) - \sum_{j} \frac{\lvert D_j \rvert}{\lvert D_p \rvert} I(D_j)
$$

</div>

트리는 매 노드마다 모든 후보 특성과 분할 임계값 중 <dfn>$IG$가 최대가 되는 분할을 탐욕적(Greedy)으로 선택</dfn>한다.

- <dfn>장점</dfn>: 사람이 규칙(`if 꽃잎 길이 <= 2.45 then ...`)을 그대로 읽고 해석할 수 있고(화이트박스), 특성 스케일링(표준화)이 전혀 필요 없다.
- <dfn>단점과 해결</dfn>: 제약 없이 리프가 100% 순수해질 때까지 키우면 훈련 점 하나하나를 외워 극심하게 <dfn>과적합</dfn>된다. 이를 막기 위해 최대 깊이(`max_depth`)나 최소 리프 샘플 수(`min_samples_leaf`)를 제한하는 <dfn>가지치기(Pruning)</dfn>를 적용하거나, 부트스트랩 표본과 무작위 특성 부분집합으로 수많은 트리를 만들어 다수결로 합치는 <dfn>랜덤 포레스트(Random Forest)</dfn>로 분산을 크게 줄인다.

<p class="source">근거: ml-05, 3-21쪽. ml-40, 지니 불순도 기반 정보 이득 기출 유형</p>

### kNN (K-Nearest Neighbors)과 차원의 저주

<dfn>kNN</dfn>은 훈련 시점에 어떤 가중치나 방정식도 학습하지 않고 데이터를 메모리에 그대로 저장해 두었다가, 테스트 샘플 $\mathbf{x}$가 들어오는 순간 비로소 모든 훈련 샘플과의 거리를 재어 가장 가까운 $k$개의 다수결(분류) 또는 평균(회귀)을 반환하는 <dfn>비모수적 지연 학습(Non-parametric Lazy Learning)</dfn>이다.

<div class="callout callout--key" data-label="공식">

거리 척도의 일반화인 <dfn>민코프스키(Minkowski) 거리</dfn>:

$$d(\mathbf{x}, \mathbf{z}) = \left(\sum_{j=1}^N \lvert x_j - z_j \rvert^p\right)^{1/p}$$

</div>

- $p = 1$: <dfn>맨해튼 거리(L1)</dfn>로, 격자 도로를 따라 이동하는 거리다.
- $p = 2$: <dfn>유클리드 거리(L2)</dfn>로, 가장 흔한 직선 거리다.

- <dfn>하이퍼파라미터 $k$의 편향-분산 트레이드오프</dfn>:
  - $k = 1$처럼 너무 작으면 이상치 하나에 결정 경계가 울퉁불퉁하게 끌려 <dfn>과적합(고분산)</dfn>된다.
  - $k$가 너무 크면(예: $k = M$) 멀리 있는 다수 클래스 표까지 끌어와 경계가 뭉개지며 <dfn>과소적합(고편향)</dfn>된다. 이진 분류에서는 동률(Tie)을 피하기 위해 보통 홀수 $k$를 쓴다.
- <dfn>치명적 약점 2가지</dfn>:
  1. <dfn>특성 스케일 민감성</dfn>: 연봉(단위: 수천만)과 나이(단위: 수십)를 스케일링 없이 유클리드 거리에 넣으면 연봉이 거리 전체를 지배해 나이가 완전히 무시된다. <dfn>표준화가 필수</dfn>다.
  2. <dfn>차원의 저주(Curse of Dimensionality)</dfn>: 특성 차원 $N$이 커지면 공간의 부피가 지수적으로 팽창해 데이터가 극도로 희소해진다. 고차원에서는 "가장 가까운 이웃까지의 거리"와 "가장 먼 점까지의 거리"가 거의 같아져 "가까운 이웃"이라는 전제 자체가 무너지며, 예측 시마다 전체 훈련 데이터와 거리를 계산해야 하므로 예측 속도도 느려진다.

<p class="source">근거: ml-05, 22-28쪽</p>

### SVM (Support Vector Machine): 최대 마진 초평면과 커널 트릭

두 클래스를 완벽히 가르는 직선은 무수히 많다. 그중에서 새 테스트 데이터가 들어왔을 때 가장 덜 틀릴 안전한 직선은 무엇일까? <dfn>SVM</dfn>의 답은 명쾌하다: **"양쪽 클래스의 가장 가까운 경계 샘플들(서포트 벡터, Support Vectors)로부터 양쪽으로 가장 넓은 도로(마진, Margin)를 확보하는 한가운데 초평면"**을 찾는 것이다.

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. 세 가지 분류기</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">Decision Tree</th><th scope="col">kNN</th><th scope="col">SVM</th></tr></thead><tbody><tr><td>불순도 감소가 최대인 분할을 고른다</td><td>가까운 k개의 다수결</td><td>마진을 최대화하는 경계</td></tr><tr><td>지니 = 1 − Σp², 순수할수록 0</td><td>거리 기반이라 스케일링 필요</td><td>서포트 벡터만 경계를 정한다</td></tr><tr><td>스케일링이 필요 없고 해석이 쉽다</td><td>k가 작으면 과적합, 크면 과소적합</td><td>커널로 비선형 경계</td></tr><tr><td>과적합은 가지치기, 랜덤 포레스트로</td><td></td><td></td></tr></tbody></table></div>
</div>
<figcaption>선형 경계로 안 나뉘면 트리나 kNN, 커널 SVM이 후보다.</figcaption>
</figure>

<aside class="supplement">

**보충 설명 (SVM 최대 마진 유도).** 결정 경계 $\mathbf{w}^\top \mathbf{x} + b = 0$에 평행하면서 양성/음성 서포트 벡터가 놓이는 두 경계면을 각각 $\mathbf{w}^\top \mathbf{x}_+ + b = +1$과 $\mathbf{w}^\top \mathbf{x}_- + b = -1$로 정규화할 수 있다. 두 식을 빼면 다음과 같다.

$$
\mathbf{w}^\top (\mathbf{x}_+ - \mathbf{x}_-) = 2
$$

법선 단위 벡터 $\frac{\mathbf{w}}{\|\mathbf{w}\|}$ 방향으로 $\mathbf{x}_+ - \mathbf{x}_-$를 정사영한 길이가 바로 두 경계면 사이의 전체 마진 폭 $M$이다.

$$
M = \frac{\mathbf{w}^\top (\mathbf{x}_+ - \mathbf{x}_-)}{\|\mathbf{w}\|} = \frac{2}{\|\mathbf{w}\|}
$$

따라서 마진 $M = \frac{2}{\|\mathbf{w}\|}$를 최대화하는 문제는 $\|\mathbf{w}\|$를 최소화하는 것, 즉 미분이 편리한 볼록 이차 최적화 문제와 정확히 동치다.

$$
\begin{aligned}
\min_{\mathbf{w}, b}\quad & \frac{1}{2}\|\mathbf{w}\|^2 \\
\text{s.t.}\quad & y^{(i)}(\mathbf{w}^\top \mathbf{x}^{(i)} + b) \ge 1 \quad (\forall i)
\end{aligned}
$$

데이터가 선형 분리되지 않을 때는 각 샘플의 마진 침범량인 슬랙 변수 $\xi_i \ge 0$을 허용하는 <dfn>소프트 마진 SVM</dfn>을 쓴다: $\min \frac{1}{2}\|\mathbf{w}\|^2 + C\sum_i \xi_i$, 제약 $y^{(i)}(\mathbf{w}^\top \mathbf{x}^{(i)} + b) \ge 1 - \xi_i$. 여기서 $C$가 크면 오분류 벌점이 커져 마진이 좁아지고(과적합 위험), $C$가 작으면 일부 오분류를 허용하며 마진이 넓어진다.

</aside>

**커널 트릭(Kernel Trick): 차원을 올리지 않고도 고차원에서 선형 분리하기**
동심원처럼 원래 2차원 공간에서 어떤 직선으로도 나눌 수 없는 비선형 데이터도, 3차원 공간(예: $z = x_1^2 + x_2^2$)으로 들어 올리면 평면 하나로 깔끔하게 잘린다.

하지만 데이터를 일일이 고차원(심지어 무한 차원) 특징 벡터 $\phi(\mathbf{x})$로 변환해 계산하면 연산량이 폭발한다.

놀랍게도 SVM의 쌍대 최적화 문제에는 입력 데이터가 오직 **두 벡터의 내적 $\phi(\mathbf{x})^\top \phi(\mathbf{z})$** 형태로만 등장한다.

따라서 고차원 좌표 $\phi(\mathbf{x})$를 직접 구하지 않고 원래 저차원 입력만으로 고차원 내적 값을 바로 계산해 주는 **커널 함수 $K(\mathbf{x}, \mathbf{z}) = \phi(\mathbf{x})^\top \phi(\mathbf{z})$**를 대입하는 기법이 <dfn>커널 트릭</dfn>이다.

- <dfn>다항 커널</dfn>: $K(\mathbf{x}, \mathbf{z}) = (\mathbf{x}^\top \mathbf{z} + c)^d$
- <dfn>가우시안 RBF 커널 (가장 널리 쓰임)</dfn>: $K(\mathbf{x}, \mathbf{z}) = \exp\bigl(-\gamma \|\mathbf{x} - \mathbf{z}\|^2\bigr)$ (암묵적으로 무한 차원 공간에 매핑!). 여기서 하이퍼파라미터 <dfn>$\gamma$가 클수록</dfn> 각 서포트 벡터의 영향 반경이 좁아져 결정 경계가 섬처럼 구불구불해지며 <dfn>과적합</dfn> 위험이 커진다.

| 모델 | 결정 경계 형태 | 스케일링 필수 여부 | 핵심 하이퍼파라미터 | 주요 장단점 |
|---|---|---|---|---|
| <dfn>의사결정나무</dfn> | 축 평행 계단형 | <dfn>불필요</dfn> | `max_depth`, `min_samples_leaf` | 해석성 최고, 단일 트리는 과적합 쉬움 |
| <dfn>kNN</dfn> | 비선형 국소 경계 | <dfn>필수</dfn> | 이웃 수 $k$, 거리 척도 $p$ | 구현 단순·학습 0, 예측 느림·차원의 저주 |
| <dfn>SVM (선형/RBF)</dfn> | 최대 마진 초평면 / 부드러운 비선형 곡선 | <dfn>필수</dfn> | 벌점 `C`, RBF 폭 `gamma` | 고차원·소~중규모에 강력, 초대용량 훈련 느림 |

<p class="source">근거: ml-05, 29-39쪽. ml-20, 5주차 DT/kNN/SVM 실습</p>

## 풀이 예제

### 예제 1: 지니 불순도 기반 정보 이득(Gini Gain) 손계산

<div class="callout callout--ex" data-label="풀이">

6개 샘플의 타깃 `y = [N, Y, Y, Y, N, N]` (Y 3개, N 3개), 이진 특성 `x1 = [1, 1, 1, 0, 0, 0]`으로 분할할 때 정보 이득을 구하자.

1. 부모 노드 $D_p$ 불순도: $p_Y = 3/6 = 0.5$, $p_N = 3/6 = 0.5$.
   $$I_G(D_p) = 1 - (0.5^2 + 0.5^2) = 1 - 0.5 = 0.5$$
2. <mark>자식 노드별 불순도</mark>:
   - 왼쪽 자식 $D_L$ (`x1 = 1`, 3개): `[N, Y, Y]` $\implies p_Y = 2/3,\ p_N = 1/3$.
     $$I_G(D_L) = 1 - \left(\frac{4}{9} + \frac{1}{9}\right) = \frac{4}{9} \approx 0.444$$
   - 오른쪽 자식 $D_R$ (`x1 = 0`, 3개): `[Y, N, N]` $\implies p_Y = 1/3,\ p_N = 2/3$.
     $$I_G(D_R) = 1 - \left(\frac{1}{9} + \frac{4}{9}\right) = \frac{4}{9} \approx 0.444$$
3. <mark>가중 평균 후 정보 이득 계산</mark>:
   $$IG(D_p, x_1) = 0.5 - \left(\frac{3}{6}\cdot\frac{4}{9} + \frac{3}{6}\cdot\frac{4}{9}\right) = \frac{1}{2} - \frac{4}{9} = \frac{1}{18} \approx \mathbf{0.056}$$
4. 만약 다른 특성 `x2`가 왼쪽 `[Y, Y, Y]`($I_G=0$), 오른쪽 `[N, N, N]`($I_G=0$)으로 완벽히 나눈다면 $IG = 0.5 - 0 = 0.5$로 압도적으로 높아 `x2`가 루트 분할 특성으로 채택된다.

</div>

### 예제 2: 2차원 하드 마진 선형 SVM 초평면과 마진 폭 계산

<div class="callout callout--ex" data-label="풀이">

양성 서포트 벡터 $P_1 = (3, 3)$, 음성 서포트 벡터 $N_1 = (1, 1)$만 주어졌을 때 최대 마진 초평면을 구하자.

1. 두 점을 잇는 벡터 $\mathbf{d} = (3-1, 3-1) = (2, 2)$는 초평면에 수직이므로 법선 벡터는 $\mathbf{w} = c(1, 1)$ ($c > 0$).
2. 두 점의 한가운데 중점 $(2, 2)$가 결정 경계 $\mathbf{w}^\top \mathbf{x} + b = 0$ 위에 있어야 하므로:
   $$c(2) + c(2) + b = 0 \implies b = -4c$$
3. 양성 서포트 벡터 조건 $\mathbf{w}^\top P_1 + b = +1$ 적용:
   $$c(3) + c(3) - 4c = 2c = 1 \implies c = 0.5$$
4. <mark>초평면 완성</mark>: $\mathbf{w} = (0.5, 0.5)$, $b = -2$ $\implies$ 결정 경계 $0.5x_1 + 0.5x_2 - 2 = 0$, 즉 `x_1 + x_2 = 4`.
5. 마진 폭 교차 검산:
   - 공식: $\|\mathbf{w}\| = \sqrt{0.5^2 + 0.5^2} = \frac{\sqrt{2}}{2} \implies M = \frac{2}{\|\mathbf{w}\|} = \frac{2}{\sqrt{2}/2} = \mathbf{2\sqrt{2}} \approx 2.828$.
   - 기하학 직접 거리: $P_1(3,3)$과 $N_1(1,1)$ 사이 유클리드 거리 $\sqrt{2^2 + 2^2} = \mathbf{2\sqrt{2}}$로 정확히 일치.

</div>

<p class="source">근거: ml-05, 8-11쪽 및 30-31쪽. ml-40, 지니 이득 기출 유형 참고. 모든 표본과 좌표는 새로 구성</p>

<aside class="supplement">

보충 설명.

2차원 다항 커널 $K(\mathbf{x}, \mathbf{z}) = (\mathbf{x}^\top \mathbf{z})^2$을 전개하면 $(x_1 z_1 + x_2 z_2)^2 = x_1^2 z_1^2 + 2 x_1 x_2 z_1 z_2 + x_2^2 z_2^2 = \phi(\mathbf{x})^\top \phi(\mathbf{z})$이며, 여기서 암묵적 특징 매핑은 $\phi(\mathbf{x}) = (x_1^2,\ \sqrt{2}\, x_1 x_2,\ x_2^2)$다.

명시적으로 3차원 변환을 계산하지 않고 2차원 내적 제곱 한 번으로 같은 결과를 얻는다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>정보 이득</mark> 계산 시 자식 불순도를 단순 평균함**: 왼쪽 자식에 1개, 오른쪽 자식에 9개가 들어갔는데 $\frac{I(D_L) + I(D_R)}{2}$로 계산하면 큰 오답이다. 반드시 각 자식의 샘플 비율 $\frac{\lvert D_j \rvert}{\lvert D_p \rvert}$로 가중 평균해야 한다.
- **kNN과 SVM에 <mark>특성 스케일링</mark> 없이 적용**: 거리(kNN)와 마진 노름 $\|\mathbf{w}\|$·RBF 커널 거리(SVM)는 특성 단위에 극도로 민감하다. 반면 의사결정나무는 각 특성의 대소 순서만 보므로 스케일링의 영향을 받지 않는다.
- **SVM의 `C`와 <mark>마진</mark> 폭 관계를 거꾸로 암기**: `C`는 슬랙 변수(마진 침범/오분류)에 매기는 **<mark>벌점</mark>**이다. 따라서 **`C`가 클수록** 오분류를 용납하지 않아 **마진이 좁아지고(과적합 위험)**, **`C`가 작을수록** 오분류를 너그럽게 허용하며 **마진이 넓어진다**.
- **서포트 벡터가 아닌 샘플을 옮겼을 때 SVM 경계가 바뀐다고 착각**: 하드 마진 SVM의 결정 경계는 오직 마진 경계선 위에 딱 걸쳐 있는 **서포트 벡터**만으로 결정된다. 마진 바깥쪽의 비서포트 벡터는 이동하거나 삭제해도 초평면이 전혀 변하지 않는다.

</div>

<aside class="supplement">

**보충 설명.** 의사결정나무는 각 노드가 하나의 특성 축으로만 분할하므로 결정 경계가 계단(직교 사각형) 모양으로 생기는 반면, 로지스틱 회귀와 선형 SVM은 대각선 직선 경계를, RBF SVM과 kNN은 부드러운 비선형 곡선 경계를 만든다.

</aside>

## 핵심 요약

- 의사결정나무는 Entropy나 Gini 불순도의 가중 감소량(정보 이득)을 최대화하는 축 <mark>분할</mark>을 탐욕적으로 반복하며, 가지치기와 랜덤 포레스트로 과적합을 완화한다.
- kNN은 <mark>비모수 지연</mark> 학습으로 스케일링이 필수이며, $k$가 작으면 과적합, 크면 과소적합, 고차원에서는 차원의 저주로 거리 변별력이 무너진다.
- SVM은 서포트 벡터와의 마진 $2/\|\mathbf{w}\|$를 최대화($\frac{1}{2}\|\mathbf{w}\|^2$ 최소화)하며, 소프트 마진($C$)으로 비분리 데이터를 다루고 커널 트릭(다항, RBF $\gamma$)으로 고차원 변환 없이 <mark>비선형 분리</mark>를 수행한다.

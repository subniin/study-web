---
title: L09 Optimizer
subject: deep-learning
order: 9
summary: 학습률의 영향, 모멘텀과 NAG, RMSProp과 Adam, AdamW의 갱신식을 비교하고 손으로 몇 걸음 따라간다.
coverage: mixed
sources:
  - { id: dl-09, pages: "1-18" }
  - { id: dl-19, pages: "1-7" }
  - { id: dl-26 }
---

## 이 단원에서 배울 것

- 비볼록 손실 지형에서 경사 하강이 겪는 어려움(학습률, 안장점, 지그재그)을 설명할 수 있다.
- 모멘텀, RMSProp, Adam의 갱신식을 쓰고 몇 단계를 손으로 계산할 수 있다.
- SGD, 모멘텀, Adam의 궤적을 구분하고 AdamW가 Adam과 다른 점을 말할 수 있다.

## 핵심 개념: 같은 기울기, 다른 걸음걸이

### 경사 하강의 어려움

$\boldsymbol{\theta}\leftarrow\boldsymbol{\theta}-\eta\nabla L(\boldsymbol{\theta})$에서 학습률 $\eta$가 너무 작으면 수렴이 느리고 너무 크면 발산하거나 진동한다. 학습 초반에는 크게, 뒤로 갈수록 작게 줄이는 학습률 감쇠가 흔한 절충이다. 깊은 망의 손실은 국소 최소, 안장점, 평평한 구간, 방향마다 곡률이 다른 골짜기가 뒤섞인 비볼록 지형이다. 모든 파라미터에 같은 $\eta$를 쓰면 어떤 방향은 부드럽게 수렴하고 다른 방향은 진동하거나 발산한다.

한 번의 갱신에 쓰는 데이터 양은 배치 GD(안정적이지만 느림), SGD(빠르지만 잡음), 미니배치(절충)로 나뉜다는 점은 3단원과 같다.

<p class="source">근거: dl-09, 배치 크기와 학습률 문제 구간</p>

### 모멘텀과 NAG

모멘텀은 과거 걸음의 이동 평균을 유지해 관성을 준다.

$$
\mathbf{v}_t = \gamma\,\mathbf{v}_{t-1} + \eta\,\nabla L(\boldsymbol{\theta}_t), \qquad \boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \mathbf{v}_t
$$

보통 $\gamma\approx 0.9$이다. 부호가 번갈아 바뀌는 방향의 걸음은 서로 상쇄되어 지그재그가 줄고, 같은 방향으로 계속 가는 성분은 쌓여 빨라진다. 대신 관성 때문에 최저점을 지나칠 수 있다. NAG는 먼저 관성만큼 앞으로 간 지점 $\boldsymbol{\theta}_t - \gamma\mathbf{v}_{t-1}$에서 기울기를 계산해 방향을 미리 보정한다.

### 적응형 학습률: RMSProp과 Adam

파라미터마다 필요한 걸음이 다르므로 기울기 크기에 반비례하게 학습률을 조절한다. RMSProp은 기울기 제곱의 이동 평균 $\mathbf{s}_t = \beta\mathbf{s}_{t-1} + (1-\beta)\mathbf{g}_t^2$을 쓰고 갱신은

![최적화 알고리즘 계보(SGD -> Momentum/NAG, AdaGrad -> RMSProp -> Adam) 비교](../../../assets/chapters/deep-learning/09-optimizer.svg)

$$
\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \frac{\eta}{\sqrt{\mathbf{s}_t} + \varepsilon}\,\mathbf{g}_t
$$

이다. 기울기가 계속 큰 방향은 걸음이 줄고 작은 방향은 늘어난다. Adam은 방향(1차 모멘트)과 크기(2차 모멘트)를 모두 쓴다.

$$
\mathbf{m}_t = \beta_1\mathbf{m}_{t-1} + (1-\beta_1)\mathbf{g}_t, \quad \mathbf{v}_t = \beta_2\mathbf{v}_{t-1} + (1-\beta_2)\mathbf{g}_t^2
$$

$$
\hat{\mathbf{m}}_t = \frac{\mathbf{m}_t}{1-\beta_1^t}, \quad \hat{\mathbf{v}}_t = \frac{\mathbf{v}_t}{1-\beta_2^t}, \quad \boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta\,\frac{\hat{\mathbf{m}}_t}{\sqrt{\hat{\mathbf{v}}_t}+\varepsilon}
$$

$\mathbf{m}_0 = \mathbf{v}_0 = \mathbf{0}$에서 시작하므로 초기에는 값이 0쪽으로 치우친다. $1-\beta^t$로 나누는 편향 보정이 이를 바로잡는다. 흔한 기본값은 $\beta_1 = 0.9$, $\beta_2 = 0.999$이다.

AdamW는 L2 규제를 손실에 더하지 않고 가중치 감쇠 $-\eta\lambda\boldsymbol{\theta}$를 갱신식에 분리해서 적용한다. Adam에서 L2 항이 기울기에 섞이면 적응형 크기 조절에 의해 감쇠 강도가 파라미터마다 왜곡되기 때문이다.

<p class="source">근거: dl-09, 모멘텀과 NAG, RMSProp, Adam, AdamW 구간</p>

### 코드로 보는 사용법

```python
import torch

model = torch.nn.Linear(10, 1)
opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2)
sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=100)

for step in range(100):
    loss = model(torch.randn(32, 10)).pow(2).mean()
    opt.zero_grad()
    loss.backward()
    opt.step()
    sched.step()
```

<aside class="supplement">

**보충 설명.** 이 단원의 교안은 18쪽으로 얇아 기말 범위 연습용 문제를 보충했다. 2025-2학기 중간고사에는 궤적 그림을 보고 최적화기를 맞히고 이유를 쓰는 문항이 있었다(dl-21 분석). 연습 포인트: SGD는 지그재그로 느리고, 모멘텀은 관성으로 진동을 줄이며 빨라지지만 목표를 지나칠 수 있고, Adam은 방향별 걸음 크기를 조절해 곧게 수렴한다는 세 문장으로 정리해 둔다. 어떤 최적화기도 전역 최소를 보장하지 않는다.

</aside>

## 풀이 예제

공통 설정: $f(w) = w^2$, $\nabla f = 2w$, 시작 $w_0 = 4$, $\eta = 0.1$.

### 예제 1: SGD와 모멘텀

1. SGD: $w_1 = 4 - 0.1\cdot 8 = 3.2$, $w_2 = 3.2 - 0.1\cdot 6.4 = 2.56$, $w_3 = 2.048$. 매번 $0.8$배가 된다.
2. 모멘텀($\gamma = 0.9$): $v_1 = 0.1\cdot 8 = 0.8$, $w_1 = 3.2$. $g_2 = 6.4$, $v_2 = 0.9\cdot 0.8 + 0.64 = 1.36$, $w_2 = 1.84$. $g_3 = 3.68$, $v_3 = 0.9\cdot 1.36 + 0.368 = 1.592$, $w_3 = 0.248$.
3. 같은 세 걸음에서 모멘텀이 훨씬 빠르게 0에 접근했다. 다음 걸음에서는 관성 때문에 0을 지나쳐 음수로 갈 수 있다.

### 예제 2: RMSProp과 Adam의 초기 걸음

1. RMSProp($\beta = 0.9$, $\varepsilon \approx 0$): $g_1 = 8$, $s_1 = 0.1\cdot 64 = 6.4$, $w_1 = 4 - 0.1\cdot 8/\sqrt{6.4} \approx 3.684$. $g_2 \approx 7.368$, $s_2 = 0.9\cdot 6.4 + 0.1\cdot 54.29 \approx 11.19$, $w_2 \approx 3.464$.
2. Adam($\beta_1 = 0.9$, $\beta_2 = 0.999$): $t=1$에서 $m_1 = 0.8$, $v_1 = 0.064$. 보정하면 $\hat{m}_1 = 8$, $\hat{v}_1 = 64$이므로 걸음은 $0.1\cdot 8/\sqrt{64} = 0.1$이다. 즉 첫 걸음은 기울기 크기와 무관하게 약 $\eta$이다. $w_1 = 3.9$.
3. $t=2$: $g_2 = 7.8$, $m_2 = 0.72 + 0.78 = 1.5$, $v_2 \approx 0.1248$, $\hat{m}_2 \approx 7.895$, $\hat{v}_2 \approx 62.42$이므로 걸음 $\approx 0.1\cdot 7.895/7.901 \approx 0.0999$, $w_2 \approx 3.800$.

### 예제 3: 학습률의 효과와 서술형

1. $f(w) = w^2$에서 갱신은 $w \leftarrow (1 - 2\eta)w$이다. $\eta = 0.5$이면 한 번에 0이 되고, $\eta = 1$이면 부호만 바뀌며 진동하고, $\eta = 1.1$이면 $|1 - 2.2| = 1.2 > 1$이라 발산한다.
2. 진술 판단: "Adam은 전역 최소에 수렴함을 보장한다"(거짓), "SGD는 항상 전체 배치 GD보다 빨리 수렴한다"(거짓), "RMSProp은 파라미터별로 학습률을 조절한다"(참). 단정적인 표현(항상, 보장)은 거짓일 가능성이 높다.

<p class="source">근거: dl-09, 모멘텀과 Adam 갱신식 구간. dl-19, 2025-2학기 중간고사의 최적화기 궤적과 진술 판별 유형을 새 함수와 새 수치로 재구성</p>

<aside class="supplement">

**보충 설명.** 위 수치는 모두 새로 구성했고 보정 항과 $\varepsilon$ 효과는 무시할 수 있는 크기다. 모멘텀 구현은 문헌에 따라 $\mathbf{v}$에 $\eta$를 곱하는 위치가 다르므로 문제에 주어진 식을 따른다.

</aside>

## 자주 틀리는 부분

- **Adam 편향 보정 누락**: 초기 단계에서 $\mathbf{m}, \mathbf{v}$는 0쪽으로 치우쳐 있다. 보정 없이는 첫 걸음이 지나치게 작다.
- **모멘텀의 부호**: 관성은 이전 걸음 방향을 유지하는 항이다. 기울기와 반대 방향을 더하는 것이 아니다.
- **적응형이면 항상 더 좋다는 오해**: 문제에 따라 모멘텀 SGD가 더 잘 일반화하기도 한다.
- **Adam과 AdamW 혼동**: 둘의 차이는 가중치 감쇠를 기울기에 섞느냐 분리하느냐이다.
- **학습률 감쇠와 적응형의 중복 오해**: 적응형 최적화기에도 학습률 스케줄은 여전히 쓴다.

<aside class="supplement">

**보충 설명.** Adam의 $\varepsilon$은 분모가 0이 되는 것을 막는 작은 수($10^{-8}$ 정도)로, 손계산에서는 보통 무시한다.

</aside>

## 핵심 요약

- 모멘텀은 이동 평균으로 진동을 줄이고 가속하며, RMSProp은 기울기 제곱의 이동 평균으로 파라미터별 걸음을 조절한다.
- Adam은 둘을 합치고 편향 보정을 하며 첫 걸음은 대략 $\eta$ 크기이다. AdamW는 가중치 감쇠를 분리한다.
- 어떤 최적화기도 전역 최소를 보장하지 않고, 학습률은 여전히 가장 민감한 하이퍼파라미터다.


---
title: Optimizer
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

- <mark>비볼록 손실</mark> 지형에서 경사 하강이 겪는 어려움(학습률, 안장점, 지그재그)을 설명할 수 있다.
- 모멘텀, RMSProp, Adam의 갱신식을 쓰고 몇 <mark>단계</mark>를 손으로 계산할 수 있다.
- SGD, 모멘텀, Adam의 <mark>궤적</mark>을 구분하고 AdamW가 Adam과 다른 점을 말할 수 있다.

## 핵심 개념: 같은 기울기, 다른 걸음걸이

### <mark>경사</mark> 하강의 <mark>어려움</mark>

안개 낀 계곡을 걸어 내려가는 사람을 생각해 보자. 발밑 경사만 보고 내려가는데, 계곡이 좁고 긴 협곡 모양이라면 가파른 양쪽 벽에서 튕겨 다니며(지그재그) 협곡을 따라가는 진짜 방향으로는 느리게 간다. 평평한 고원에서는 경사가 거의 없어 걸음이 멈추고, 말안장 모양 지점에서는 어느 방향은 오르막이고 다른 방향은 내리막이라 헷갈린다.

이 세 상황(지그재그, 평탄 구간, 안장점)이 최적화기를 개선하려는 동기다.

$\boldsymbol{\theta}\leftarrow\boldsymbol{\theta}-\eta\nabla L(\boldsymbol{\theta})$에서 학습률 $\eta$가 너무 작으면 수렴이 느리고 너무 크면 발산하거나 진동한다. 학습 초반에는 크게, 뒤로 갈수록 작게 줄이는 학습률 감쇠가 흔한 절충이다.

깊은 망의 손실은 국소 최소, 안장점, 평평한 구간, 방향마다 곡률이 다른 골짜기가 뒤섞인 비볼록 지형이다. 모든 파라미터에 같은 $\eta$를 쓰면 어떤 방향은 부드럽게 수렴하고 다른 방향은 진동하거나 발산한다.

한 번의 갱신에 쓰는 데이터 양은 배치 GD(안정적이지만 느림), SGD(빠르지만 잡음), 미니배치(절충)로 나뉜다는 점은 3장과 같다.

<p class="source">근거: dl-09, 배치 크기와 학습률 문제 구간</p>

### 모멘텀과 NAG

<div class="callout callout--def" data-label="정의">

<mark>**모멘텀**</mark>은 눈덩이를 굴리는 것과 비슷하다. 눈덩이가 내리막에서 구르면 속도가 쌓이고, 작은 요철은 관성으로 넘어간다. $\gamma = 0.9$는 직전 속도의 90%를 유지한다는 뜻이다.

</div>

일정한 기울기 $g$가 계속되면 속도가 $\eta g(1 + \gamma + \gamma^2 + \cdots) = \eta g/(1-\gamma)$로 수렴해 일반 SGD의 $10$배 걸음이 된다. 반대로 기울기 부호가 번갈아 바뀌는 협곡의 좁은 방향에서는 서로 상쇄되어 진동이 줄어든다.

<div class="callout callout--key" data-label="공식">

모멘텀은 과거 걸음의 이동 평균을 유지해 관성을 준다.

$$
\mathbf{v}_t = \gamma\,\mathbf{v}_{t-1} + \eta\,\nabla L(\boldsymbol{\theta}_t), \qquad \boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \mathbf{v}_t
$$

</div>

보통 $\gamma\approx 0.9$이다. 부호가 번갈아 바뀌는 방향의 걸음은 서로 상쇄되어 지그재그가 줄고, 같은 방향으로 계속 가는 성분은 쌓여 빨라진다. 대신 관성 때문에 최저점을 지나칠 수 있다. NAG는 먼저 관성만큼 앞으로 간 지점 $\boldsymbol{\theta}_t - \gamma\mathbf{v}_{t-1}$에서 기울기를 계산해 방향을 미리 보정한다.

### <mark>적응형 학습률</mark>: RMSProp과 Adam

파라미터마다 필요한 걸음이 다르므로 기울기 크기에 반비례하게 학습률을 조절한다. RMSProp은 기울기 제곱의 이동 평균 $\mathbf{s}_t = \beta\mathbf{s}_{t-1} + (1-\beta)\mathbf{g}_t^2$을 쓰고 갱신은

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. 좁은 골짜기에서 SGD와 Momentum의 경로 (모식도)</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">SGD는 위아래로 진동하며 가고 Momentum은 부드럽게 최솟값으로 간다</title>
<desc id="v1-d">손실이 w2 방향으로 훨씬 가파른 골짜기에서 SGD는 w2 부호를 바꾸며 크게 진동하고 w1 방향으로 천천히 간다. Momentum은 진동 폭이 작고 w1 방향으로 더 멀리 나아간다.</desc>
<line class="g-grid" x1="40" y1="199.3" x2="388" y2="199.3"/>
<line class="g-grid" x1="40" y1="116" x2="388" y2="116"/>
<line class="g-grid" x1="40" y1="32.7" x2="388" y2="32.7"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-s2" points="74.8,32.7 92.9,188.5 110.3,51.8 125.6,171.8 140.2,66.8 153.4,158.5 166,78.5 177.1,148.5 187.6,87.7 197.3,141 206.3,94.3 215.4,135.2 223,99.3 230,131 236.3,103.5"/>
<polyline class="g-s1" points="74.8,32.7 82.5,95.2 92.9,141.8 104.7,146 117.3,125.2 129.8,108.5 141.6,105.2 152.8,111.8 163.2,118.5 172.9,119.3 182.7,117.7 191,115.2 199.4,114.3 207,115.2 214,116"/>
<text class="g-tick" x="34" y="203.3" text-anchor="end">-1</text>
<text class="g-tick" x="34" y="120" text-anchor="end">0</text>
<text class="g-tick" x="34" y="36.7" text-anchor="end">1</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">-4</text>
<text class="g-tick" x="179.2" y="236" text-anchor="middle">-2</text>
<text class="g-tick" x="318.4" y="236" text-anchor="middle">0</text>
<text class="g-label" x="46" y="10">w2</text>
<text class="g-label" x="388" y="254" text-anchor="end">w1</text>
</svg>
<ul class="viz-legend">
<li><i class="s2"></i>SGD</li>
<li><i class=""></i>Momentum</li>
</ul>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>스텝</th><th>SGD (w1, w2)</th><th>Momentum (w1, w2)</th></tr></thead><tbody><tr><th>0</th><td>-3.5, 1</td><td>-3.5, 1</td></tr><tr><th>1</th><td>-3.24, -0.87</td><td>-3.39, 0.25</td></tr><tr><th>2</th><td>-2.99, 0.77</td><td>-3.24, -0.31</td></tr><tr><th>3</th><td>-2.77, -0.67</td><td>-3.07, -0.36</td></tr><tr><th>4</th><td>-2.56, 0.59</td><td>-2.89, -0.11</td></tr><tr><th>5</th><td>-2.37, -0.51</td><td>-2.71, 0.09</td></tr><tr><th>6</th><td>-2.19, 0.45</td><td>-2.54, 0.13</td></tr></tbody></table></div>
</details>
<figcaption>손실 f = ½(w1² + 25·w2²)에서 같은 출발점(−3.5, 1)에서 14스텝 돌린 결과다(SGD 학습률 0.075, Momentum 학습률 0.03, β 0.5). Momentum은 이전 방향을 누적해 진동을 줄인다. RMSProp과 Adam은 파라미터마다 학습률을 조절한다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \frac{\eta}{\sqrt{\mathbf{s}_t} + \varepsilon}\,\mathbf{g}_t
$$

</div>

<div class="callout callout--key" data-label="공식">

이다. 기울기가 계속 큰 방향은 걸음이 줄고 작은 방향은 늘어난다. Adam은 방향(1차 모멘트)과 크기(2차 모멘트)를 모두 쓴다.

$$
\mathbf{m}_t = \beta_1\mathbf{m}_{t-1} + (1-\beta_1)\mathbf{g}_t, \quad \mathbf{v}_t = \beta_2\mathbf{v}_{t-1} + (1-\beta_2)\mathbf{g}_t^2
$$

</div>

$$
\hat{\mathbf{m}}_t = \frac{\mathbf{m}_t}{1-\beta_1^t}, \quad \hat{\mathbf{v}}_t = \frac{\mathbf{v}_t}{1-\beta_2^t}, \quad \boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta\,\frac{\hat{\mathbf{m}}_t}{\sqrt{\hat{\mathbf{v}}_t}+\varepsilon}
$$

$\mathbf{m}_0 = \mathbf{v}_0 = \mathbf{0}$에서 시작하므로 초기에는 값이 0쪽으로 치우친다. $1-\beta^t$로 나누는 편향 보정이 이를 바로잡는다. 흔한 기본값은 $\beta_1 = 0.9$, $\beta_2 = 0.999$이다.

AdamW는 L2 규제를 손실에 더하지 않고 가중치 감쇠 $-\eta\lambda\boldsymbol{\theta}$를 갱신식에 분리해서 적용한다. Adam에서 L2 항이 기울기에 섞이면 적응형 크기 조절 때문에 감쇠 강도가 파라미터마다 달라지기 때문이다.

최적화기를 한눈에 비교하면 다음과 같다.

| 최적화기 | 상태 변수 | 핵심 아이디어 | 장점 | 단점 |
|---|---|---|---|---|
| SGD | 없음 | 기울기의 반대로 이동 | 단순, 일반화 좋음 | 지그재그, 학습률에 민감 |
| 모멘텀 | 속도 $\mathbf{v}$ | 이동 평균으로 관성 | 진동 감소, 가속 | 목표 지나침 |
| NAG | 속도 $\mathbf{v}$ | 앞서 간 지점에서 기울기 | 지나침 완화 | 구현이 조금 복잡 |
| RMSProp | 제곱 평균 $\mathbf{s}$ | 파라미터별 걸음 조절 | 방향별 곡률 대응 | 방향 정보 약함 |
| Adam | $\mathbf{m}, \mathbf{v}$ | 방향과 크기를 모두 사용 | 튜닝이 쉬움 | 일반화가 SGD보다 약한 경우도 |
| AdamW | $\mathbf{m}, \mathbf{v}$ | Adam과 분리된 감쇠 | 규제 효과가 올바름 | 하이퍼파라미터 증가 |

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

**보충 설명.** 이 단원의 교안은 18쪽으로 얇아 기말 범위 연습용 문제를 보충했다. 2025-2학기 중간고사에는 궤적 그림을 보고 최적화기를 맞히고 이유를 쓰는 문항이 있었다(dl-21 분석).

연습 포인트: SGD는 지그재그로 느리고, 모멘텀은 관성으로 진동을 줄이며 빨라지지만 목표를 지나칠 수 있고, Adam은 방향별 걸음 크기를 조절해 곧게 수렴한다는 세 문장으로 정리해 둔다. 어떤 최적화기도 전역 최소를 보장하지 않는다.

</aside>

## 풀이 예제

공통 설정: $f(w) = w^2$, $\nabla f = 2w$, 시작 $w_0 = 4$, $\eta = 0.1$.

### 예제 1: SGD와 <mark>모멘텀</mark>

<div class="callout callout--ex" data-label="풀이">

1. SGD: $w_1 = 4 - 0.1\cdot 8 = 3.2$, $w_2 = 3.2 - 0.1\cdot 6.4 = 2.56$, $w_3 = 2.048$. 매번 $0.8$배가 된다.
2. 모멘텀($\gamma = 0.9$): $v_1 = 0.1\cdot 8 = 0.8$, $w_1 = 3.2$. $g_2 = 6.4$, $v_2 = 0.9\cdot 0.8 + 0.64 = 1.36$, $w_2 = 1.84$. $g_3 = 3.68$, $v_3 = 0.9\cdot 1.36 + 0.368 = 1.592$, $w_3 = 0.248$.
3. 같은 세 걸음에서 모멘텀이 훨씬 빠르게 0에 접근했다. 다음 걸음에서는 관성 때문에 0을 지나쳐 음수로 갈 수 있다.

</div>

### 예제 2: RMSProp과 Adam의 초기 <mark>걸음</mark>

<div class="callout callout--ex" data-label="풀이">

1. RMSProp($\beta = 0.9$, $\varepsilon \approx 0$): $g_1 = 8$, $s_1 = 0.1\cdot 64 = 6.4$, $w_1 = 4 - 0.1\cdot 8/\sqrt{6.4} \approx 3.684$. $g_2 \approx 7.368$, $s_2 = 0.9\cdot 6.4 + 0.1\cdot 54.29 \approx 11.19$, $w_2 \approx 3.464$.
2. Adam($\beta_1 = 0.9$, $\beta_2 = 0.999$): $t=1$에서 $m_1 = 0.8$, $v_1 = 0.064$. 보정하면 $\hat{m}_1 = 8$, $\hat{v}_1 = 64$이므로 걸음은 $0.1\cdot 8/\sqrt{64} = 0.1$이다. 즉 첫 걸음은 기울기 크기와 무관하게 약 $\eta$이다. $w_1 = 3.9$.
3. $t=2$: $g_2 = 7.8$, $m_2 = 0.72 + 0.78 = 1.5$, $v_2 \approx 0.1248$, $\hat{m}_2 \approx 7.895$, $\hat{v}_2 \approx 62.42$이므로 걸음 $\approx 0.1\cdot 7.895/7.901 \approx 0.0999$, $w_2 \approx 3.800$.

</div>

### 예제 3: 학습률의 효과와 <mark>서술형</mark>

<div class="callout callout--ex" data-label="풀이">

1. $f(w) = w^2$에서 갱신은 $w \leftarrow (1 - 2\eta)w$이다. $\eta = 0.5$이면 한 번에 0이 되고, $\eta = 1$이면 부호만 바뀌며 진동하고, $\eta = 1.1$이면 $|1 - 2.2| = 1.2 > 1$이라 발산한다.
2. 진술 판단: "Adam은 전역 최소에 수렴함을 보장한다"(거짓), "SGD는 항상 전체 배치 GD보다 빨리 수렴한다"(거짓), "RMSProp은 파라미터별로 학습률을 조절한다"(참). 단정적인 표현(항상, 보장)은 거짓일 가능성이 높다.

</div>

### 예제 4: <mark>협곡</mark> 함수에서의 지그재그

<div class="callout callout--ex" data-label="풀이">

$f(w_1, w_2) = w_1^2 + 10 w_2^2$를 시작점 $(4, 1)$, $\eta = 0.1$로 SGD 최적화한다. 기울기는 $(2w_1, 20w_2)$이다.

1. 첫 걸음: 기울기 $(8, 20)$, 갱신 $(4 - 0.8,\ 1 - 2.0) = (3.2, -1.0)$.
2. 둘째 걸음: 기울기 $(6.4, -20)$, 갱신 $(3.2 - 0.64,\ -1.0 + 2.0) = (2.56, 1.0)$.
3. $w_2$는 $1 \to -1 \to 1 \to -1$로 진동하며 줄지 않는다(배율 $1 - 20\eta = -1$). $w_1$은 매번 $0.8$배로 천천히 준다.
4. 학습률을 $0.05$로 줄이면 $w_2$의 배율이 $1 - 20\cdot0.05 = 0$이라 한 번에 0이 되지만 $w_1$의 배율은 $0.9$라 더 느려진다. 한 학습률로는 두 방향을 동시에 만족시키기 어렵다.
5. Adam은 첫 걸음에 각 방향을 약 $\eta$ 크기로 움직여 $(3.9, 0.9)$로 가고, 방향별 크기가 정규화되어 이 문제에 더 알맞다.

</div>

### 예제 5: 학습률 스케줄

<div class="callout callout--ex" data-label="풀이">

최대 학습률 $\eta_{\max} = 0.1$, 총 $T = 100$ 스텝의 코사인 감쇠 $\eta_t = 0.5\,\eta_{\max}\left(1 + \cos\dfrac{\pi t}{T}\right)$를 쓴다.

1. $t = 0$: $\cos 0 = 1$이므로 $\eta_0 = 0.1$.
2. $t = 25$: $\cos(\pi/4) \approx 0.7071$이므로 $\eta = 0.05\times1.7071 = 0.0854$.
3. $t = 50$: $\cos(\pi/2) = 0$이므로 $\eta = 0.05$.
4. $t = 100$: $\cos\pi = -1$이므로 $\eta = 0$.
5. 처음 몇 백 스텝은 학습률을 0에서 선형으로 올리는 워밍업을 앞에 붙이기도 한다. Adam의 2차 모멘트 추정이 처음에는 불안정하기 때문이다.

</div>

<p class="source">근거: dl-09, 모멘텀과 Adam 갱신식 구간. dl-19, 2025-2학기 중간고사의 최적화기 궤적과 진술 판별 유형을 새 함수와 새 수치로 재구성</p>

<aside class="supplement">

보충 설명. 위 수치는 모두 새로 구성했고 보정 항과 $\varepsilon$ 효과는 무시할 수 있는 크기다. 모멘텀 구현은 문헌에 따라 $\mathbf{v}$에 $\eta$를 곱하는 위치가 다르므로 문제에 주어진 식을 따른다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>Adam 편향 보정 누락</mark>**: 초기 단계에서 $\mathbf{m}, \mathbf{v}$는 0쪽으로 치우쳐 있다. 보정 없이는 첫 걸음이 지나치게 작다.
- **<mark>모멘텀의 부호</mark>**: 관성은 이전 걸음 방향을 유지하는 항이다. 기울기와 반대 방향을 더하는 것이 아니다.
- **<mark>적응형이면 항상 더 좋다는 오해</mark>**: 문제에 따라 모멘텀 SGD가 더 잘 일반화하기도 한다.
- **<mark>Adam과 AdamW 혼동</mark>**: 둘의 차이는 가중치 감쇠를 기울기에 섞느냐 분리하느냐이다.
- **학습률 감쇠와 적응형의 중복 오해**: 적응형 최적화기에도 학습률 스케줄은 여전히 쓴다.
- **모멘텀 $\gamma$의 의미**: $\gamma$가 클수록 과거를 더 오래 기억한다. 1에 가까우면 거의 멈추지 않고 진동한다.
- **Adam의 첫 걸음**: 보정 때문에 기울기 크기와 상관없이 약 $\eta$ 크기다. 기울기가 크다고 첫 걸음이 크지 않다.

</div>

<aside class="supplement">

**보충 설명.** Adam의 $\varepsilon$은 분모가 0이 되는 것을 막는 작은 수($10^{-8}$ 정도)로, 손계산에서는 보통 무시한다.

</aside>

## 핵심 요약

- 모멘텀은 이동 평균으로 진동을 줄이고 가속하며, RMSProp은 기울기 제곱의 이동 평균으로 <mark>파라미터별 걸음</mark>을 조절한다.
- Adam은 둘을 합치고 편향 보정을 하며 첫 걸음은 대략 $\eta$ 크기이다. AdamW는 <mark>가중치 감쇠</mark>를 분리한다.
- 어떤 최적화기도 <mark>전역 최소</mark>를 보장하지 않고, 학습률은 여전히 가장 민감한 하이퍼파라미터다.

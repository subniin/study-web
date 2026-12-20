---
title: BPTT와 LSTM
subject: deep-learning
order: 14
summary: 시간 방향으로 펼친 역전파(BPTT)와 기울기 소실과 폭발, 게이트를 가진 LSTM과 GRU의 구조와 파라미터를 계산한다.
coverage: mixed
sources:
  - { id: dl-14, pages: "1-20" }
  - { id: dl-13, pages: "1-24" }
---

## 이 단원에서 배울 것

- RNN을 <mark>시간</mark> 방향으로 펼쳐 BPTT로 기울기를 구하는 과정을 스칼라 예제로 직접 전개할 수 있다.
- <mark>바닐라</mark> RNN에서 기울기가 소실되거나 폭발하는 이유와 기울기 클리핑, 절단 BPTT를 설명할 수 있다.
- LSTM의 세 게이트와 셀 <mark>상태 갱신식</mark>을 쓰고, 덧셈 경로가 장기 의존성에 유리한 이유를 말할 수 있다.

## 핵심 개념: 시간을 거슬러 기울기 흘리기

### BPTT

기울기가 사라지는 현상은 "전달 게임"과 같다. 열 명이 줄을 서서 귓속말로 메시지를 전달하는데 각자 내용을 90%만 정확히 전달한다면 열 번째 사람에게는 $0.9^{10} \approx 35\%$만 남는다. 역전파에서 먼 과거로 가는 기울기도 매 시점 야코비안이 곱해지며 조금씩 깎이는 구조다.

반대로 매 단계 110%로 부풀리면 $1.1^{50} \approx 117$배로 폭발한다. 경계가 되는 값 1 근처에서 조금만 벗어나도 지수적 차이가 난다는 점이 어려움의 핵심이다.

<div class="callout callout--key" data-label="공식">

펼친 RNN은 같은 가중치를 공유하는 $T$층 망이므로 일반 역전파를 그대로 적용한다. 공유 가중치의 기울기는 각 시점이 만든 기울기의 합이다. 전체 손실이 시점별 합일 때 시점 $t$의 손실은 그 이전 모든 시점으로 기울기를 보낸다. 은닉 상태 사이의 기울기는 연쇄 법칙으로

$$
\frac{\partial \mathbf{h}_t}{\partial \mathbf{h}_k} = \prod_{j=k+1}^{t} \frac{\partial \mathbf{h}_j}{\partial \mathbf{h}_{j-1}} = \prod_{j=k+1}^{t} \operatorname{diag}\left(1 - \mathbf{h}_j^2\right)\mathbf{W}_{hh}
$$

</div>

이다(tanh 도함수는 $1 - \tanh^2$). 거리가 $t-k$인 두 시점 사이에 야코비안이 $t-k$번 곱해진다. 곱해지는 값의 크기가 1보다 작으면 지수적으로 소실하고, 크면 폭발한다. $\tanh$ 도함수는 최대 1이므로 스칼라에서는 $|w|<1$이면 소실, $|w|>1$이면 폭발하기 쉽다.

- <dfn>폭발</dfn>: 손실이 발산한다. 기울기 크기가 임계값을 넘으면 방향은 유지하고 크기만 줄이는 기울기 클리핑 $\mathbf{g} \leftarrow \mathbf{g}\cdot\min(1, c/\|\mathbf{g}\|)$으로 막는다.
- <dfn>소실</dfn>: 먼 과거의 영향이 학습되지 않아 멀리 있는 문맥을 잊는다. 구조 자체를 바꿔야 한다.
- <dfn>절단 BPTT</dfn>: 은닉 상태는 계속 이어 가되 역전파는 최근 $K$ 시점까지만 한다. 메모리와 계산을 줄이지만 $K$보다 먼 의존성은 학습하지 못한다.

<p class="source">근거: dl-14, BPTT와 바닐라 RNN의 기울기 흐름과 클리핑 구간</p>

### LSTM

LSTM 비유로는 강의 노트가 좋다. 셀 상태 $\mathbf{c}$는 노트 필기장이고 은닉 상태 $\mathbf{h}$는 지금 말로 하는 설명이다. <mark>망각 게이트</mark>는 오래된 필기를 지우개로 얼마나 지울지, 입력 게이트는 새로 들은 내용 중 무엇을 받아 적을지, 출력 게이트는 필기 중 어느 부분을 지금 말할지를 정한다.

노트에 쓰고 지우는 것이 덧셈과 곱셈 한 번이므로 필기장에 적힌 내용이 매번 통째로 바뀌지 않고 필요할 때까지 유지된다.

바닐라 RNN은 매 시점 상태 전체를 새로 쓴다. LSTM은 장기 기억용 셀 상태 $\mathbf{c}_t$를 따로 두고 게이트로 지우고 쓰고 읽는다. 입력 $\mathbf{x}_t$와 이전 은닉 상태 $\mathbf{h}_{t-1}$을 이어 붙인 벡터에 대해

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. LSTM의 셀 상태와 세 게이트</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">망각 게이트</th><th scope="col">입력 게이트</th><th scope="col">출력 게이트</th><th scope="col">셀 상태</th></tr></thead><tbody><tr><td>이전 셀 상태를 얼마나 지울지</td><td>새 정보를 얼마나 쓸지</td><td>셀 상태를 얼마나 내보낼지</td><td>덧셈으로 갱신해 기울기가 먼 과거까지 흐른다</td></tr></tbody></table></div>
</div>
<figcaption>BPTT는 시간 축으로 (W_hh)ᵏ를 곱하므로 |W_hh| < 1이면 기울기 소실, > 1이면 폭발이 일어난다. LSTM은 이를 셀 상태의 덧셈 경로로 줄인다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
\mathbf{f}_t = \sigma(\mathbf{W}_f[\mathbf{h}_{t-1};\mathbf{x}_t] + \mathbf{b}_f), \quad
\mathbf{i}_t = \sigma(\mathbf{W}_i[\cdot] + \mathbf{b}_i)
$$

</div>

<div class="callout callout--key" data-label="공식">

$$
\mathbf{o}_t = \sigma(\mathbf{W}_o[\cdot] + \mathbf{b}_o), \quad
\mathbf{g}_t = \tanh(\mathbf{W}_g[\cdot] + \mathbf{b}_g)
$$

</div>

$$
\mathbf{c}_t = \mathbf{f}_t\odot\mathbf{c}_{t-1} + \mathbf{i}_t\odot\mathbf{g}_t, \qquad \mathbf{h}_t = \mathbf{o}_t\odot\tanh(\mathbf{c}_t)
$$

망각 게이트 $\mathbf{f}$는 옛 기억을 얼마나 지울지, 입력 게이트 $\mathbf{i}$와 후보 $\mathbf{g}$는 무엇을 얼마나 쓸지, 출력 게이트 $\mathbf{o}$는 셀의 내용을 얼마나 드러낼지 정한다. <mark>핵심</mark>은 셀 상태가 곱이 아니라 덧셈으로 갱신된다는 점이다.

$\partial\mathbf{c}_t/\partial\mathbf{c}_{t-1} = \mathbf{f}_t$이므로(직접 경로만 보면) 매 시점 가중치 행렬과 tanh 도함수를 거치지 않고 게이트 값만 곱해진다. $\mathbf{f}\approx1$이면 기울기가 거의 줄지 않고 먼 과거까지 전달된다. 기울기 소실이 완전히 사라지는 것은 아니지만 크게 완화된다.

GRU는 셀 상태를 없애고 갱신 게이트와 리셋 게이트 두 개로 줄인 변형이다.

| 모델 | 상태 | 게이트 수 | 파라미터(입력 $D_x$, 은닉 $D_h$, 편향 1벌) | 특징 |
|---|---|---|---|---|
| 바닐라 RNN | $\mathbf{h}$ | 0 | $D_h(D_h + D_x) + D_h$ | 단순, 장기 기억 약함 |
| LSTM | $\mathbf{h}, \mathbf{c}$ | 3 | $4[D_h(D_h + D_x) + D_h]$ | 장기 기억 강함, 무거움 |
| GRU | $\mathbf{h}$ | 2 | $3[D_h(D_h + D_x) + D_h]$ | LSTM과 비슷한 성능, 가벼움 |

게이트가 극단값일 때의 동작을 알아 두면 식을 읽기 쉽다.

| 게이트 값 | 의미 |
|---|---|
| $\mathbf{f}=1$, $\mathbf{i}=0$ | 이전 기억을 그대로 유지, 새 입력 무시 |
| $\mathbf{f}=0$, $\mathbf{i}=1$ | 이전 기억을 지우고 새 후보로 덮어 씀 |
| $\mathbf{f}=0$, $\mathbf{i}=0$ | 기억 비움 |
| $\mathbf{o}=0$ | 셀 내용을 밖으로 내보내지 않음(기억은 유지) |

<p class="source">근거: dl-14, 게이트를 가진 RNN과 LSTM 구간</p>

### 코드

```python
import torch

lstm = torch.nn.LSTM(input_size=5, hidden_size=8, batch_first=True)
x = torch.randn(2, 10, 5)
out, (h_n, c_n) = lstm(x)          # out: (2, 10, 8), h_n/c_n: (1, 2, 8)

# 기울기 클리핑은 optimizer.step() 직전에 적용한다
loss = out.pow(2).mean()
loss.backward()
torch.nn.utils.clip_grad_norm_(lstm.parameters(), max_norm=2.0)
```

<aside class="supplement">

**보충 설명.** 게이트 식은 문헌마다 문자와 순서가 다르다. 위 식은 교안의 $i,f,o,g$ 표기를 따른다. LSTM의 파라미터 수 $4\,[D_h(D_h + D_x) + D_h]$는 편향이 하나일 때이며 PyTorch는 편향을 두 벌 두어 $4\,[D_h(D_h + D_x) + 2D_h]$이다.

</aside>

## 풀이 예제

### 예제 1: 3<mark>시점 스칼라</mark> RNN의 BPTT

<div class="callout callout--ex" data-label="풀이">

$h_t = \tanh(w\,h_{t-1} + x_t)$, $w = 0.5$, $h_0 = 0$, $x = (1, -1, 2)$, 손실을 $L = h_3$으로 둔다(식을 보이기 위한 단순화).

순전파는 $h_1 \approx 0.7616$, $h_2 \approx -0.5506$, $h_3 \approx 0.9384$이고 $1 - h_t^2$는 각각 $0.4200$, $0.6969$, $0.1194$이다.

1. 직접 항과 이전 상태를 통한 항으로 나눈다. $\dfrac{dh_t}{dw} = (1 - h_t^2)\left(h_{t-1} + w\,\dfrac{dh_{t-1}}{dw}\right)$.
2. $\dfrac{dh_1}{dw} = 0.4200\,(h_0 + 0) = 0$. 첫 시점은 $h_0 = 0$이라 $w$의 영향이 없다.
3. $\dfrac{dh_2}{dw} = 0.6969\,(0.7616 + 0) \approx 0.5307$.
4. $\dfrac{dh_3}{dw} = 0.1194\,(-0.5506 + 0.5\cdot0.5307) \approx 0.1194\cdot(-0.2853) \approx -0.0340$.
5. 경로로 해석하면 시점 3의 직접 기여 $0.1194\cdot(-0.5506) = -0.0657$과, 시점 2를 거친 기여 $\dfrac{\partial h_3}{\partial h_2}\cdot\dfrac{\partial h_2}{\partial w}^{\text{직접}} = (0.1194\cdot0.5)(0.6969\cdot0.7616) \approx 0.0317$의 합이 $-0.0340$이다. 공유 가중치의 기울기가 시점별 기여의 합이라는 뜻이다.
6. $\partial h_3/\partial h_1 = (0.1194\cdot0.5)(0.6969\cdot0.5) \approx 0.0208$로, 두 시점만 떨어져도 영향이 약 $2\%$ 수준으로 줄었다.

</div>

### 예제 2: <mark>소실</mark>과 <mark>폭발</mark>, <mark>클리핑</mark>

<div class="callout callout--ex" data-label="풀이">

1. 단순화한 선형 RNN $h_t = w\,h_{t-1}$에서 $\partial h_T/\partial h_0 = w^T$이다. $w = 0.9$이면 $T=50$에서 $0.9^{50}\approx 0.0052$로 소실하고, $w = 1.1$이면 $1.1^{50} \approx 117$로 폭발한다.
2. 기울기 벡터가 $(6, 8)$이고 임계값이 $c = 2$이면 노름은 $10$이므로 $0.2$배를 해 $(1.2, 1.6)$이 된다. 방향은 그대로다.

</div>

### 예제 3: LSTM 한 시점과 파라미터 수

<div class="callout callout--ex" data-label="풀이">

1. 게이트 값이 $f = 0.8$, $i = 0.5$, $o = 0.9$, 후보가 $g = 0.6$, 이전 셀이 $c_{t-1} = 1.0$인 스칼라 셀이다.
2. $c_t = 0.8\cdot1.0 + 0.5\cdot0.6 = 1.1$.
3. $h_t = 0.9\cdot\tanh(1.1) \approx 0.9\cdot0.8005 \approx 0.7204$.
4. 입력 5, 은닉 8인 LSTM의 파라미터는 게이트 4개이므로 $4\cdot[8\cdot(8+5) + 8] = 448$이다. 같은 크기의 바닐라 RNN은 $8\cdot13+8 = 112$개로 정확히 4분의 1이다. GRU는 $3\cdot112 = 336$개다.
5. 망각 게이트가 계속 $0.9$이면 셀 기울기는 10 시점 뒤 $0.9^{10}\approx 0.35$로 남는다. 위 예제의 $0.9^{50}$과 달리 지수적 소실이 매우 느리다는 점에 유의한다. 다만 이는 직접 경로만 본 것이다.

</div>

### 예제 4: 선형 RNN의 야코비안 곱

<div class="callout callout--ex" data-label="풀이">

은닉 상태가 2차원이고 $\mathbf{h}_t = \mathbf{W}\mathbf{h}_{t-1}$, $\mathbf{W} = \begin{pmatrix}0.9 & 0\\0 & 1.1\end{pmatrix}$이다. 초기 기울기 벡터 $\mathbf{g}_T = (1, 1)^\top$를 거꾸로 전파한다.

1. $k$단계 전파하면 $\mathbf{g} = (\mathbf{W}^\top)^k\mathbf{g}_T = (0.9^k,\ 1.1^k)^\top$.
2. $k = 10$: $(0.349,\ 2.594)$. 한 방향은 줄고 다른 방향은 늘었다.
3. $k = 50$: $(0.0052,\ 117.4)$. 같은 행렬에서 한 방향은 소실, 다른 방향은 폭발이 동시에 일어난다.
4. 일반적으로 행렬의 가장 큰 고윳값 절댓값(스펙트럼 반지름)이 1보다 크면 폭발, 모든 고윳값이 1보다 작으면 소실이다. 그래서 순환 가중치의 초기화와 정규화가 중요하다.

</div>

### 예제 5: 절단 BPTT의 메모리

<div class="callout callout--ex" data-label="풀이">

길이 $T = 1000$인 시퀀스를 학습한다. 시점당 활성값을 저장하는 데 메모리 1 단위가 든다고 하자.

1. 전체 BPTT: 1000 시점의 활성값을 모두 저장해 메모리 1000 단위.
2. 절단 BPTT($K = 50$): 50 시점마다 역전파하고 은닉 상태는 다음 조각으로 이어 간다. 저장해야 하는 활성값은 50 시점분으로 50 단위(20분의 1).
3. 한 시퀀스에서 갱신 횟수는 $1000/50 = 20$번으로 늘어 더 자주 갱신한다.
4. 단점은 50 시점보다 먼 의존성(예: 100 단어 전의 주어)의 기울기가 전달되지 않아 학습되지 않는다는 점이다.

</div>

### 예제 6: LSTM에서 정보가 유지되는 정도

<div class="callout callout--ex" data-label="풀이">

셀 상태에 시점 0에서 값 $c_0 = 1$이 기록되었고 이후 입력 게이트는 $i = 0$(새 입력 무시)이다. 망각 게이트가 $f = 0.95$로 일정하다.

1. $c_t = f\,c_{t-1} + 0 = 0.95\,c_{t-1}$이므로 $c_t = 0.95^t$.
2. $t = 10$: $0.95^{10} \approx 0.599$, $t = 20$: $0.358$, $t = 50$: $0.077$.
3. 같은 길이를 바닐라 RNN에서 곱해지는 값(예: $|w\cdot\tanh'| \approx 0.5$)으로 계산하면 $0.5^{10} \approx 0.001$이다. 같은 10 시점에서 LSTM 기울기가 약 600배 남는다.
4. $f = 0.99$면 $0.99^{50} \approx 0.605$이므로 50 시점 뒤에도 절반 이상 유지된다. 학습은 필요한 정보에 대해 $f$를 1에 가깝게 만든다.

</div>

<p class="source">근거: dl-14, BPTT와 LSTM 셀 갱신 구간. 값은 모두 새로 구성한 예제</p>

<aside class="supplement">

보충 설명. BPTT 예제의 $L = h_3$은 식을 단순하게 보이기 위해 정한 손실이다. 실제로는 손실이 $h_3$의 함수이므로 $\partial L/\partial h_3$가 전체에 곱해질 뿐 구조는 같다. 연습 포인트: 펼친 그림을 그리고 $\partial L/\partial \mathbf{W}_{hh}$의 시점별 합 항을 직접 써 본다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>기울기 클리핑의 목적</mark>**: 폭발을 막는다. 소실은 클리핑으로 해결되지 않는다.
- **<mark>LSTM의 해결 범위</mark>**: LSTM은 기울기 소실을 완화하지만 없애지는 않는다. 곱해지는 게이트 값이 0에 가까우면 여전히 소실한다.
- **<mark>셀 상태와 은닉 상태 혼동</mark>**: 외부로 나가는 것은 $\mathbf{h}_t$이고 $\mathbf{c}_t$는 내부 기억이다.
- **<mark>게이트 활성화</mark>**: 게이트는 시그모이드(0~1)이고 후보와 셀 출력은 tanh이다.
- **절단 BPTT 오해**: 은닉 상태의 전달까지 끊는 것이 아니라 기울기만 $K$ 시점으로 제한한다.
- **클리핑과 정규화의 혼동**: 기울기 클리핑은 기울기 벡터의 크기를 제한하는 것이고 가중치 감쇠와는 다르다. 갱신 직전에 적용한다.
- **게이트 개수 세기**: LSTM은 망각, 입력, 출력 세 게이트와 후보 계산이 합쳐 네 묶음의 가중치를 가진다. 파라미터가 네 배인 이유다.

</div>

<aside class="supplement">

**보충 설명.** 망각 게이트의 편향을 1 정도로 초기화하면 처음에는 기억을 유지하는 쪽으로 시작해 학습이 안정되는 경우가 많다는 것이 경험적 관행이다.

</aside>

## 핵심 요약

- BPTT는 <mark>펼친</mark> 망에 역전파를 적용하며 공유 가중치의 기울기는 시점별 기울기의 합이다.
- 먼 <mark>시점</mark> 사이에 야코비안이 반복해 곱해져 기울기가 소실하거나 폭발하고, 폭발은 클리핑, 긴 의존성은 구조 변경으로 다룬다.
- LSTM은 $\mathbf{c}_t = \mathbf{f}\odot\mathbf{c}_{t-1} + \mathbf{i}\odot\mathbf{g}$의 <mark>덧셈</mark> 경로와 게이트로 장기 정보를 보존한다.

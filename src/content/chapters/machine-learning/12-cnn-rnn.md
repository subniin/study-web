---
title: CNN과 RNN
subject: machine-learning
order: 12
summary: 합성곱 신경망(CNN)의 출력 크기와 파라미터 수, 풀링, Dropout과 Batch Normalization, 순환 신경망(RNN)의 BPTT와 LSTM 구조를 이해한다.
coverage: mixed
sources:
  - { id: ml-12, pages: "1-36" }
  - { id: ml-36 }
  - { id: ml-37 }
---

## 이 단원에서 배울 것

- <mark>합성곱</mark> 층의 출력 특징 맵 크기와 파라미터 수(필터 크기, 채널 수, 패딩, 스트라이드, 필터 수)를 정확히 계산할 수 있다.
- Max Pooling, Flatten + FC 층, Dropout, Batch Normalization의 역할과 AlexNet, VGG-16의 <mark>특징</mark>을 설명할 수 있다.
- RNN의 시간 축 전개와 BPTT 기울기 소실 문제, 그리고 이를 해결하는 LSTM의 셀 상태와 <mark>게이트 역할</mark>을 이해한다.

## 핵심 개념

### 왜 이미지에 일반 MLP 대신 CNN을 쓰는가: 공간 구조와 가중치 공유

$224 \times 224 \times 3$ 크기 컬러 사진 1장을 일반 MLP에 넣으려고 1차원으로 쭉 펼치면 입력 차원만 $150{,}528$개다. 첫 은닉층 유닛을 1,000개만 두어도 첫 층 가중치가 무려 <dfn>1억 5천만 개</dfn>로 폭발한다.

더 치명적인 문제는 1차원으로 펼치는 순간 위아래로 맞붙어 있던 픽셀들의 <dfn>2차원 공간적 인접성</dfn>이 완전히 망가지고, 고양이가 왼쪽에서 오른쪽으로 조금만 이동해도 전혀 다른 픽셀 위치가 되어 처음부터 다시 배워야 한다는 점이다.

**CNN(Convolutional Neural Network, 합성곱 신경망)**은 시각 피질의 작동 원리에서 영감을 얻어 두 가지 핵심 원리로 이 문제를 돌파한다.

1. <dfn>국소 수용장(Local Receptive Field)</dfn>: 뉴런 하나가 이미지 전체가 아니라 $3 \times 3$ 같은 <mark>작은 국소 영역</mark>만 들여다보며 모서리, 질감, 눈·귀 같은 지역 패턴을 계층적으로 추출한다.
2. <mark>가중치 공유(Weight Sharing)</mark>: <mark>똑같은 필터(커널) 하나</mark>를 이미지의 왼쪽 위에서 오른쪽 아래로 미끄러뜨리며(합성곱) 재사용한다. 덕분에 파라미터 수가 수천 분의 1로 줄어들고, 고양이가 화면 어디에 나타나든 같은 필터가 반응하는 <dfn>이동 등변성(Translation Equivariance)</dfn>을 얻는다.

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. CNN과 RNN/LSTM</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">CNN (이미지, 공간)</th><th scope="col">RNN/LSTM (시계열, 순서)</th></tr></thead><tbody><tr><td>국소 필터를 밀며 가중치 공유</td><td>은닉 상태로 이전 문맥을 전달</td></tr><tr><td>출력 크기 ⌊(N + 2P − K)/S⌋ + 1</td><td>시점마다 같은 가중치 공유</td></tr><tr><td>Conv 파라미터 F × (K×K×C_in + 1)</td><td>긴 의존성은 기울기 소실</td></tr><tr><td>풀링으로 공간을 줄인다</td><td>LSTM의 게이트로 완화</td></tr></tbody></table></div>
</div>
<figcaption>공간 패턴은 CNN, 순서 패턴은 RNN 계열이 맞다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

<mark>합성곱 층의 출력 크기와 파라미터 수 핵심 공식</mark>
입력 크기 $H \times W$, 입력 채널 $C_{\text{in}}$, 필터 크기 $K \times K$, 제로 패딩 $P$, 스트라이드(보폭) $S$, 출력 필터(채널) 수 $C_{\text{out}}$일 때:

$$
\begin{aligned}
H_{\text{out}} &= \left\lfloor \frac{H + 2P - K}{S} \right\rfloor + 1, \qquad
W_{\text{out}} = \left\lfloor \frac{W + 2P - K}{S} \right\rfloor + 1 \\
\text{파라미터 수} &= \bigl(K \times K \times C_{\text{in}} + 1\bigr) \times C_{\text{out}}
\end{aligned}
$$

</div>

- <dfn>패딩(`padding`)의 역할</dfn>: `"valid"`($P=0$)는 테두리 패딩 없이 계산해 층을 지날수록 이미지 크기가 줄고 가장자리 픽셀이 덜 반영된다. `"same"`은 스트라이드 $S=1$일 때 출력 크기가 입력과 똑같이 유지되도록 $P = (K - 1)/2$만큼 테두리에 `0`을 둘러 준다.
- <dfn>필터 1개의 깊이</dfn>: 입력이 RGB 3채널이면 필터 1개는 $K \times K$ 평면이 아니라 입력 채널 전체를 관통하는 <dfn>$K \times K \times C_{\text{in}}$ 입체 블록</dfn>이며, 필터마다 편향 `+1`이 붙어 출력 채널 1장(2D 특징 맵)을 만든다. 이런 필터가 $C_{\text{out}}$개 있으므로 출력 채널 수가 $C_{\text{out}}$이 된다.

<dfn>CNN 파이프라인의 핵심 블록과 정규화</dfn>

- <dfn>Max Pooling</dfn>: 보통 $2 \times 2$, 스트라이드 `2` 창에서 최댓값만 추출해 공간 해상도($H, W$)를 절반으로 줄인다. 연산량과 과적합을 줄이고 미세한 위치 흔들림에 둔감한 불변성을 주며, <dfn>학습 파라미터가 0개</dfn>다.
- <dfn>분류기 헤드</dfn>: 합성곱·풀링으로 추출된 3D 특징 맵을 `Flatten()`으로 1차원 벡터화한 뒤 `Dense` 완전 연결 층 + `softmax`로 최종 클래스를 판별한다.
- <dfn>역사적 대표 구조</dfn>: 2012년 ImageNet 우승으로 딥러닝 시대를 연 <dfn>AlexNet</dfn>(ReLU 도입, Dropout, GPU 병렬 학습)과, 큰 필터 대신 작은 <dfn>$3 \times 3$ 필터만 깊게 쌓아</dfn> 같은 수용장을 더 적은 파라미터와 더 많은 ReLU 비선형성으로 달성한 <dfn>VGG-16(2014)</dfn>.
- <dfn>과적합 억제 및 학습 안정화</dfn>:
  - <dfn>Dropout</dfn>: 훈련 스텝마다 은닉 뉴런을 확률 $p$로 무작위 꺼서 특정 뉴런 조합에 과도하게 의존하는 공동 적응(Co-adaptation)을 막고 수많은 부분 신경망의 <dfn>앙상블 효과</dfn>를 낸다(추론 시에는 끄고 모든 뉴런 사용).
  - <dfn>Batch Normalization (BN)</dfn>: 각 미니배치의 채널별 활성값을 평균 `0`, 분산 `1`로 정규화한 뒤 학습 가능한 스케일 $\gamma$와 이동 $\beta$를 적용($\gamma \hat{x} + \beta$)해 내부 공변량 변화를 줄이고, 더 큰 학습률을 쓰고 더 빨리 수렴하게 한다.

<p class="source">근거: ml-12, 2-23쪽. ml-36, 13주차 CNN 이미지 분류 실습</p>

### 왜 시퀀스 데이터에 RNN과 LSTM을 쓰는가: BPTT와 셀 상태 고속도로

문장(`"나는 어제 본 영화가 정말 ... 재밌었다"`), 음성 신호, 주가 같은 <dfn>시퀀스(Sequence) 데이터</dfn>는 길이가 가변적이고 앞선 문맥의 <dfn>순서</dfn>가 현재 해석을 결정한다.

<div class="callout callout--key" data-label="공식">

<dfn>RNN(Recurrent Neural Network, 순환 신경망)</dfn>은 이전 시점까지의 요약 기억인 <dfn>은닉 상태(Hidden State) $\mathbf{h}_{t-1}$</dfn>를 현재 입력 $\mathbf{x}_t$와 함께 받아 새 은닉 상태 $\mathbf{h}_t$로 갱신하는 순환 구조를 가진다.

$$
\mathbf{h}_t = \tanh\bigl(\mathbf{W}_{xh}\mathbf{x}_t + \mathbf{W}_{hh}\mathbf{h}_{t-1} + \mathbf{b}_h\bigr)
$$

</div>

시간 축으로 펼치면(Unrolling) 모든 시점이 **완전히 동일한 가중치 $\mathbf{W}_{xh}, \mathbf{W}_{hh}, \mathbf{b}_h$를 공유**하므로 입력 문장이 10단어든 500단어든 <dfn>모델 파라미터 수가 변하지 않는다!</dfn>

<dfn>BPTT와 기울기 소실/폭발 문제</dfn>:
RNN의 학습은 시간 역순으로 연쇄 법칙을 전파하는 <dfn>BPTT(Backpropagation Through Time)</dfn>로 이루어진다.

시점 $T$의 손실 기울기를 시점 $1$까지 거꾸로 보낼 때, 매 시점마다 순환 가중치 행렬 $\mathbf{W}_{hh}^\top$와 $\tanh'(z) \in (0, 1]$이 반복적으로 곱해진다.

- $\mathbf{W}_{hh}$의 특잇값이 1보다 작거나 $\tanh'$가 작으면, $T$가 길어질수록 기울기가 지수적으로 `0`으로 사라지는 <dfn>기울기 소실(Vanishing Gradient)</dfn>이 발생해 문장 앞쪽의 중요한 단어를 기억하지 못한다(<dfn>장기 의존성 학습 실패</dfn>).
- 반대로 1보다 크면 기울기가 무한대로 치솟는 <dfn>기울기 폭발(Exploding Gradient)</dfn>이 난다(기울기 클리핑 Gradient Clipping으로 완화).

<dfn>LSTM (Long Short-Term Memory)의 해결 원리</dfn>:

기울기가 곱셈 사슬을 지나며 깎여 나가는 문제를 깨뜨리기 위해, LSTM은 은닉 상태 $\mathbf{h}_t$ 옆에 <dfn>정보가 주로 덧셈(`+`) 경로로 변질 없이 길게 흐르는 컨베이어 벨트</dfn>, 즉 <dfn>셀 상태(Cell State) $\mathbf{c}_t$</dfn>를 신설하고 세 개의 시그모이드 게이트(`0~1` 밸브)로 정보 흐름을 정교하게 제어한다.

| LSTM 구성 요소 | 기호 및 활성화 | 역할 (직관적 비유) |
|---|---|---|
| <dfn>셀 상태 (Cell State)</dfn> | $\mathbf{c}_t$ (덧셈 고속도로) | 장기 기억을 저장·전달하는 메인 컨베이어 벨트. 덧셈 경로 덕분에 역전파 기울기가 소실 없이 먼 과거까지 전달됨 |
| <dfn>Forget Gate (망각 게이트)</dfn> | $\mathbf{f}_t = \sigma(\dots)$ | 이전 셀 상태 $\mathbf{c}_{t-1}$ 중 <dfn>얼마나 잊고 얼마나 유지할지</dfn> 결정 (`0`=완전 삭제, `1`=완전 보존) |
| <dfn>Input Gate (입력 게이트)</dfn> | $\mathbf{i}_t = \sigma(\dots)$ + 후보 $\tilde{\mathbf{c}}_t = \tanh(\dots)$ | 현재 입력에서 만든 새 후보 정보 $\tilde{\mathbf{c}}_t$ 중 <dfn>얼마나 셀 상태에 새로 기록할지</dfn> 결정 ($\mathbf{c}_t = \mathbf{f}_t \odot \mathbf{c}_{t-1} + \mathbf{i}_t \odot \tilde{\mathbf{c}}_t$) |
| <dfn>Output Gate (출력 게이트)</dfn> | $\mathbf{o}_t = \sigma(\dots)$ | 갱신된 셀 상태 $\mathbf{c}_t$에서 **현재 시점의 외부 은닉 상태 $\mathbf{h}_t = \mathbf{o}_t \odot \tanh(\mathbf{c}_t)$로 무엇을 꺼내 쓸지** 결정 |

RNN/LSTM은 과제에 따라 <dfn>Many-to-One</dfn>(영화 리뷰 $\to$ 긍정/부정 1개), <dfn>One-to-Many</dfn>(이미지 1장 $\to$ 설명 문장 생성), <dfn>Many-to-Many</dfn>(문장 $\to$ 단어별 품사 태깅 또는 기계 번역)로 유연하게 구성한다.

<p class="source">근거: ml-12, 24-36쪽. ml-37, 13주차 RNN 감성 분석 실습</p>

<aside class="supplement">

**보충 설명 (딥러닝입문 연계).** 이 단원의 CNN, Batch Normalization, RNN과 LSTM의 수학적 세부 전개는 `딥러닝입문` 탭에서 더 깊이 다룬다.

심화 학습은 [딥러닝입문 10장 Batch Normalization과 이미지 네트워크](../../deep-learning/10-bn-image-networks/), [딥러닝입문 11장 CNN](../../deep-learning/11-cnn/), [딥러닝입문 13장 RNN](../../deep-learning/13-rnn/), [딥러닝입문 14장 BPTT와 LSTM](../../deep-learning/14-bptt-lstm/)에서 이어서 확인할 수 있다.

</aside>

## 풀이 예제

### 예제 1: 2층 CNN의 출력 형태와 파라미터 수 완전 손계산

<div class="callout callout--ex" data-label="풀이">

입력 RGB 이미지 `(32, 32, 3)`이 아래 Keras 순차 모델을 통과한다.

1. `Conv2D(filters=16, kernel_size=3, strides=1, padding="valid", activation="relu")` ($P=0, S=1, K=3$)
2. `MaxPooling2D(pool_size=2, strides=2)`
3. `Conv2D(filters=32, kernel_size=3, strides=1, padding="same", activation="relu")` ($P=1, S=1, K=3$)
4. `MaxPooling2D(pool_size=2, strides=2)`
5. `Flatten()` $\to$ `Dense(10, activation="softmax")`

| 층 | 출력 형태 `(H, W, C)` 계산 과정 | 학습 파라미터 수 계산 |
|---|---|---|
| 입력 | `(32, 32, 3)` | `0` |
| Conv2D #1 (`valid`) | $\lfloor(32+0-3)/1\rfloor+1 = 30 \to$ `(30, 30, 16)` | $(3 \times 3 \times 3 + 1) \times 16 = 28 \times 16 = \mathbf{448}$ |
| MaxPool #1 (`2x2, S=2`) | $30/2 = 15 \to$ `(15, 15, 16)` | `0` (풀링은 파라미터 없음!) |
| Conv2D #2 (`same`) | 크기 유지 $\to$ `(15, 15, 32)` | $(3 \times 3 \times 16 + 1) \times 32 = 145 \times 32 = \mathbf{4{,}640}$ |
| MaxPool #2 (`2x2, S=2`) | $\lfloor 15/2 \rfloor = 7 \to$ `(7, 7, 32)` | `0` |
| Flatten | $7 \times 7 \times 32 = \mathbf{1{,}568}$ | `0` |
| Dense(10) | `(10,)` | $(1568 + 1) \times 10 = \mathbf{15{,}690}$ |

- <mark>총 파라미터 수</mark>: $448 + 4{,}640 + 15{,}690 = \mathbf{20{,}778\text{개}}$.
- <mark>핵심 관찰</mark>: 공간 특징을 뽑는 두 합성곱 층은 가중치 공유 덕분에 합쳐서 `5,088개`밖에 안 되지만, 마지막 완전 연결 `Dense(10)` 층 혼자 전체 파라미터의 75.5%를 차지한다. (현대 CNN이 `Flatten` 대신 `GlobalAveragePooling2D`를 선호하는 이유다.)

</div>

### 예제 2: 단순 RNN vs LSTM 파라미터 수 비교 및 시퀀스 길이 독립성

<div class="callout callout--ex" data-label="풀이">

단어 임베딩 차원 $d = 50$, 은닉 상태 차원 $h = 64$, 이진 감성 분류 출력 `Dense(1, activation="sigmoid")` (Many-to-One).

1. <mark>단순 RNN 층 파라미터 수</mark>:
   - 입력 가중치 $\mathbf{W}_{xh}$: $d \times h = 50 \times 64 = 3{,}200$
   - 순환 가중치 $\mathbf{W}_{hh}$: $h \times h = 64 \times 64 = 4{,}096$
   - 은닉 편향 $\mathbf{b}_h$: $h = 64$
   - RNN 층 소계: $(50 + 64 + 1) \times 64 = 115 \times 64 = \mathbf{7{,}360\text{개}}$.
   - 출력 `Dense(1)`: $(64 + 1) \times 1 = 65\text{개}$ $\implies$ 전체 `7,425개`.
2. 시퀀스 길이 변화: 문장 길이가 `20`단어에서 `200`단어로 10배 길어져도 모든 시점이 같은 $\mathbf{W}_{xh}, \mathbf{W}_{hh}$를 공유하므로 파라미터 수는 여전히 `7,425개`로 불변이다.
3. LSTM 층으로 교체 시: LSTM은 Forget, Input, Candidate, Output의 4개 게이트 변환을 각각 가지므로 같은 $(d=50, h=64)$에서 정확히 단순 RNN의 4배: $4 \times 7{,}360 = \mathbf{29{,}440\text{개}}$다.

</div>

<p class="source">근거: ml-12, 6-15쪽 및 24-35쪽. 네트워크 크기와 채널 수는 기말 연습용으로 새로 구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: 기말 범위 CNN/RNN 문제에서 가장 자주 나오는 계산은 (1) `padding="valid"` vs `"same"`에 따른 Conv2D 출력 크기, (2) 입력 채널 $C_{\text{in}}$과 편향 `+1`을 포함한 Conv2D 파라미터 수, (3) RNN과 LSTM 파라미터 수(4배 관계) 및 시퀀스 길이와 파라미터 수의 무관성이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **Conv2D <mark>파라미터</mark> 수에서 입력 채널 $C_{\text{in}}$ 또는 편향 `+1` 누락**: `Conv2D(32, 3)`이 앞 층의 16채널 출력을 받을 때 필터 1개는 $3 \times 3$이 아니라 $3 \times 3 \times \mathbf{16}$ 입체 커널이며 편향 `+1`까지 더해 $(3 \times 3 \times 16 + 1) \times 32$로 계산해야 한다.
- **MaxPooling 층에 파라미터가 있다고 <mark>착각</mark>**: 풀링은 정해진 창에서 최댓값(또는 평균)만 고르는 고정 연산이므로 학습 파라미터가 **0개**다.
- **<mark>문장 길이</mark> $T$가 늘어나면 RNN 파라미터도 $T$배 늘어난다고 오해**: 시간 축 가중치 공유가 RNN의 본질이므로 파라미터 수는 $T$와 무관하다(단, BPTT 실행 시간과 중간 활성값 메모리는 $T$에 비례해 늘어난다).
- **Dropout을 <mark>테스트</mark>(추론) 시점에도 무작위로 켠다고 착각**: Dropout은 훈련 때만 뉴런을 끄며, 추론 시에는 모든 뉴런을 켠다(Inverted Dropout 구현이 훈련 시 살아남은 뉴런을 $1/(1-p)$배 키워 두므로 추론 시 추가 스케일링이 필요 없다).

</div>

<aside class="supplement">

**보충 설명.** VGG-16이 $5 \times 5$ 필터 1개 대신 $3 \times 3$ 필터를 2층 쌓는 이유는, 유효 수용장 크기는 $5 \times 5$로 같으면서도 파라미터 수가 $25 C^2$에서 $2 \times 9 C^2 = 18 C^2$로 줄고 비선형 ReLU 활성화가 한 번 더 들어가 표현력이 높아지기 때문이다.

</aside>

## 핵심 요약

- CNN은 국소 수용장과 가중치 공유로 2D <mark>공간 특징</mark>을 효율적으로 추출하며, 출력 크기는 $\lfloor(H+2P-K)/S\rfloor+1$, 파라미터 수는 $(K^2 C_{\text{in}}+1)C_{\text{out}}$이다.
- Max Pooling은 <mark>파라미터</mark> 없이 공간 크기를 줄이고, Dropout(앙상블 효과)과 Batch Normalization(분포 안정화)은 일반화와 수렴 속도를 크게 높인다.
- RNN은 은닉 상태를 순환 전달하고 시간 축 가중치를 공유해 가변 <mark>길이 시퀀스</mark>를 처리하지만, 긴 시퀀스에서 BPTT 기울기 소실/폭발이 발생한다.
- LSTM은 <mark>덧셈</mark> 경로의 셀 상태 $\mathbf{c}_t$와 Forget/Input/Output 세 게이트로 장기 의존성을 보존하며, CNN/RNN 심화 내용은 `딥러닝입문` 탭 10~14장과 연계된다.

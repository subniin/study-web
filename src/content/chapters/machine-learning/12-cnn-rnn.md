---
title: 13 CNN과 RNN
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

- 합성곱 층의 출력 특징 맵 크기와 파라미터 수(필터 크기, 채널 수, 패딩, 스트라이드, 필터 수)를 정확히 계산할 수 있다.
- Max Pooling, Flatten + FC 층, Dropout, Batch Normalization의 역할과 AlexNet, VGG-16의 특징을 설명할 수 있다.
- RNN의 시간 축 전개와 BPTT 기울기 소실 문제, 그리고 이를 해결하는 LSTM의 셀 상태와 게이트 역할을 이해한다.

## 핵심 개념

### 합성곱 신경망(CNN)의 구성 요소와 정규화

이미지를 1차원 벡터로 펼쳐 일반 MLP에 넣으면 픽셀 간 2차원 공간 구조가 깨지고 파라미터 수가 폭발한다. **CNN(Convolutional Neural Network)**은 작은 커널(필터)을 이미지 위로 미끄러뜨리는 **국소 수용장(Local Receptive Field)**과 **가중치 공유(Weight Sharing)**로 공간적 특징을 효율적으로 추출한다.

![CNN 공간 특징 추출(Conv+Pool)과 RNN/LSTM 시간 시퀀스 처리(은닉 상태 순환) 구조 비교](../../../assets/chapters/machine-learning/12-cnn-rnn.svg)

입력 크기 $H \times W$, 입력 채널 $C_{\text{in}}$, 커널 크기 $K \times K$, 패딩 $P$, 스트라이드 $S$, 필터(출력 채널) 수 $C_{\text{out}}$일 때:

$$
\begin{aligned}
H_{\text{out}} &= \left\lfloor \frac{H + 2P - K}{S} \right\rfloor + 1, \qquad
W_{\text{out}} = \left\lfloor \frac{W + 2P - K}{S} \right\rfloor + 1 \\
\text{파라미터 수} &= \bigl(K \times K \times C_{\text{in}} + 1\bigr) \times C_{\text{out}}
\end{aligned}
$$

- **Pooling Layer (Max Pooling)**: 보통 $2 \times 2$, 스트라이드 `2`로 영역 최댓값만 남겨 공간 해상도를 절반으로 줄이고, 계산량 감소와 작은 위치 이동에 대한 불변성을 얻는다. 풀링 층에는 **학습 파라미터가 없다**.
- **분류기 헤드**: 특징 맵을 `Flatten()`으로 1차원화한 뒤 `Dense` 완전 연결 층과 `softmax`로 최종 클래스를 분류한다.
- **대표 구조**: ImageNet에서 딥러닝 시대를 연 **AlexNet(2012)**(ReLU, Dropout, GPU 학습)과 작은 $3 \times 3$ 필터만 깊게 쌓아 수용장을 넓히면서 파라미터를 줄인 **VGG-16(2014)**.
- **과적합 방지와 학습 안정화**:
  - **Dropout**: 학습 시 은닉 뉴런을 확률 $p$로 무작위 비활성화해 특정 뉴런 의존을 막고 앙상블 효과를 낸다(추론 시에는 끄고 스케일 유지).
  - **Batch Normalization**: 각 미니배치의 채널별 활성값을 평균 0, 분산 1로 정규화한 뒤 학습 가능한 스케일 $\gamma$와 이동 $\beta$를 적용해 학습 속도와 안정성을 높인다.

<p class="source">근거: ml-12, 2-23쪽. ml-36, 13주차 CNN 이미지 분류 실습</p>

### 순환 신경망(RNN), BPTT, 그리고 LSTM

문장, 음성, 주가처럼 **순서가 중요한 시퀀스 데이터**를 처리하기 위해 은닉 상태 $\mathbf{h}_t$를 다음 시점으로 되먹이는 구조가 **RNN(Recurrent Neural Network)**이다.

$$
\mathbf{h}_t = \tanh\bigl(\mathbf{W}_{xh}\mathbf{x}_t + \mathbf{W}_{hh}\mathbf{h}_{t-1} + \mathbf{b}_h\bigr)
$$

시간 축으로 펼친 계산 그래프에서 모든 시점이 **동일한 가중치 $\mathbf{W}_{xh}, \mathbf{W}_{hh}$를 공유**한다. 학습에는 시간 역순으로 기울기를 전파하는 **BPTT(Backpropagation Through Time)**를 쓴다. 이때 매 시점마다 $\mathbf{W}_{hh}^\top$와 $\tanh'$가 거듭 곱해지므로, 시퀀스가 길어지면 기울기가 0으로 사라지는 **기울기 소실(Vanishing Gradient)**(장기 의존성 학습 불가) 또는 무한대로 커지는 **기울기 폭발(Exploding Gradient)**이 발생한다.

**LSTM(Long Short-Term Memory)**은 은닉 상태 $\mathbf{h}_t$ 외에 정보가 덧셈 경로로 길게 흐르는 고속도로인 **셀 상태(Cell State) $\mathbf{c}_t$**와 세 개의 게이트를 도입해 장기 기억을 보존한다.

- **Forget Gate ($\mathbf{f}_t$)**: 이전 셀 상태 $\mathbf{c}_{t-1}$ 중 얼마나 버릴지(0~1) 결정한다.
- **Input Gate ($\mathbf{i}_t$)**: 새 후보 정보를 셀 상태에 얼마나 쓸지 결정한다.
- **Output Gate ($\mathbf{o}_t$)**: 갱신된 셀 상태 $\mathbf{c}_t$에서 현재 은닉 출력 $\mathbf{h}_t$로 무엇을 내보낼지 결정한다.

RNN은 입출력 형태에 따라 **Many-to-One**(영화 리뷰 감성 분류), **One-to-Many**(이미지 캡셔닝), **Many-to-Many**(품사 태깅, 기계 번역)로 다양하게 응용된다.

<p class="source">근거: ml-12, 24-36쪽. ml-37, 13주차 RNN 감성 분석 실습</p>

<aside class="supplement">

**보충 설명 (딥러닝입문 연계).** 이 단원의 CNN, Batch Normalization, RNN과 LSTM의 수학적 세부 전개는 `딥러닝입문` 탭에서 더 깊이 다룬다. 심화 학습은 [딥러닝입문 L10 Batch Normalization과 이미지 네트워크](../../deep-learning/10-bn-image-networks/), [딥러닝입문 L11 CNN](../../deep-learning/11-cnn/), [딥러닝입문 L13 RNN](../../deep-learning/13-rnn/), [딥러닝입문 L14 BPTT와 LSTM](../../deep-learning/14-bptt-lstm/)에서 이어서 확인할 수 있다.

</aside>

## 풀이 예제

### 예제 1: 2층 CNN의 출력 형태와 파라미터 수 손계산

입력 RGB 이미지가 $32 \times 32 \times 3$이고 다음 Keras 순차 모델을 통과한다.

1. `Conv2D(filters=16, kernel_size=3, strides=1, padding="valid", activation="relu")` ($P=0, S=1, K=3$)
2. `MaxPooling2D(pool_size=2, strides=2)`
3. `Conv2D(filters=32, kernel_size=3, strides=1, padding="same", activation="relu")` ($P=1, S=1, K=3$)
4. `MaxPooling2D(pool_size=2, strides=2)`
5. `Flatten()` -> `Dense(10, activation="softmax")`

각 층의 출력 shape과 파라미터 수를 단계별로 계산하자.

| 층 | 출력 형태 `(H, W, C)` | 파라미터 수 계산 |
|---|---|---|
| 입력 | `(32, 32, 3)` | `0` |
| Conv2D #1 (`valid`) | `((32-3)/1+1) = 30` -> `(30, 30, 16)` | `(3 * 3 * 3 + 1) * 16 = 28 * 16 = 448` |
| MaxPool #1 (`2x2, S=2`) | `(15, 15, 16)` | `0` |
| Conv2D #2 (`same`) | `(15, 15, 32)` (크기 유지) | `(3 * 3 * 16 + 1) * 32 = 145 * 32 = 4,640` |
| MaxPool #2 (`2x2, S=2`) | `floor(15/2) = 7` -> `(7, 7, 32)` | `0` |
| Flatten | `7 * 7 * 32 = 1,568` | `0` |
| Dense(10) | `(10,)` | `(1568 + 1) * 10 = 15,690` |

총 파라미터 수는 $448 + 4{,}640 + 15{,}690 = 20{,}778$개이며, 합성곱 층보다 마지막 `Dense` 층이 파라미터의 약 75%를 차지함을 확인할 수 있다.

### 예제 2: 단순 RNN의 파라미터 수와 시퀀스 길이 독립성

단어 임베딩 차원이 $d = 50$, RNN 은닉 상태 크기가 $h = 64$, 이진 감성 분류 출력 유닛이 $1$개(`Dense(1, activation="sigmoid")`)인 Many-to-One 모델을 구성했다.

1. **RNN 층 파라미터 수**:
   - 입력 가중치 $\mathbf{W}_{xh}$: $50 \times 64 = 3{,}200$
   - 순환 가중치 $\mathbf{W}_{hh}$: $64 \times 64 = 4{,}096$
   - 편향 $\mathbf{b}_h$: $64$
   - RNN 층 합계: $3{,}200 + 4{,}096 + 64 = 7{,}360$개.
2. **출력층 파라미터 수**: $(64 + 1) \times 1 = 65$개. 총 $7{,}425$개다.
3. 만약 입력 문장 길이가 `20`단어에서 `200`단어로 10배 길어져도 모든 시점이 같은 $\mathbf{W}_{xh}, \mathbf{W}_{hh}$를 공유하므로 **파라미터 수는 여전히 `7,425`개로 변하지 않는다**. 단, LSTM은 게이트 4개(forget, input, candidate, output)를 쓰므로 같은 차원에서 RNN의 정확히 4배($4 \times 7{,}360 = 29{,}440$개) 파라미터를 갖는다.

<p class="source">근거: ml-12, 6-15쪽 및 24-35쪽. 네트워크 크기와 채널 수는 기말 연습용으로 새로 구성</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: 기말 범위 CNN/RNN 문제에서 가장 자주 나오는 계산은 (1) `padding="valid"` vs `"same"`에 따른 Conv2D 출력 크기, (2) 입력 채널 $C_{\text{in}}$과 편향 `+1`을 포함한 Conv2D 파라미터 수, (3) RNN과 LSTM 파라미터 수(4배 관계) 및 시퀀스 길이와 파라미터 수의 무관성이다.

</aside>

## 자주 틀리는 부분

- **Conv2D 파라미터 수에서 입력 채널 $C_{\text{in}}$ 누락**: 필터 1개는 2차원 $K \times K$가 아니라 입력 채널 전체를 관통하는 3차원 $K \times K \times C_{\text{in}}$ 텐서다.
- **MaxPooling 층에 파라미터가 있다고 착각**: 풀링은 정해진 창 안에서 최댓값이나 평균만 고르므로 학습 파라미터가 **0개**다.
- **시퀀스 길이 $T$가 늘어나면 RNN 파라미터 수도 $T$배 된다고 오해**: RNN은 시간 축 가중치 공유가 핵심이므로 파라미터 수는 $T$와 무관하다(단, BPTT 계산량과 메모리는 $T$에 비례한다).
- **Dropout을 테스트(추론) 시점에도 무작위로 켠다고 착각**: Dropout은 훈련 시에만 뉴런을 끄며, 추론 시에는 모든 뉴런을 사용한다(Inverted Dropout 구현 덕분에 추론 시 추가 곱셈이 필요 없다).

<aside class="supplement">

**보충 설명.** VGG-16이 $5 \times 5$ 필터 1개 대신 $3 \times 3$ 필터를 2층 쌓는 이유는, 유효 수용장 크기는 $5 \times 5$로 같으면서도 파라미터 수가 $25 C^2$에서 $2 \times 9 C^2 = 18 C^2$로 줄고 비선형 ReLU 활성화가 한 번 더 들어가 표현력이 높아지기 때문이다.

</aside>

## 핵심 요약

- CNN은 국소 수용장과 가중치 공유를 활용해 공간 특징을 추출하며, 출력 크기는 $\lfloor(H+2P-K)/S\rfloor+1$, 파라미터 수는 $(K^2 C_{\text{in}}+1)C_{\text{out}}$이다.
- Max Pooling은 파라미터 없이 공간 크기를 줄이고, Dropout과 Batch Normalization은 과적합 억제와 학습 안정화를 돕는다.
- RNN은 은닉 상태를 순환 전달해 시퀀스를 처리하지만 긴 문장에서 BPTT 기울기 소실이 발생한다.
- LSTM은 셀 상태와 Forget/Input/Output 게이트로 장기 의존성을 보존하며, CNN/RNN 심화 내용은 `딥러닝입문` 탭 L10~L14와 연계된다.


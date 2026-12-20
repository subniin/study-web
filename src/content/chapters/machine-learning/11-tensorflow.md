---
title: TensorFlow
subject: machine-learning
order: 11
summary: 계산 그래프와 자동 미분(GradientTape), TensorFlow 텐서와 변수, Keras Sequential 및 Functional API 모델 구축, SGD/Momentum/AdaGrad/Adam 최적화 기법을 이해한다.
coverage: mixed
sources:
  - { id: ml-11, pages: "1-46" }
  - { id: ml-35 }
---

## 이 단원에서 배울 것

- 계산 그래프(Computational Graph)의 순전파와 <mark>연쇄</mark> 법칙 기반 자동 미분(Automatic Differentiation)을 손으로 추적할 수 있다.
- TensorFlow의 `tf.constant`, `tf.Variable`, `tf.GradientTape`의 역할과 차이를 <mark>구분할</mark> 수 있다.
- Keras의 `Sequential` API와 `Functional` API로 모델을 구축하고 `compile`, `fit`, `evaluate`, 저장/<mark>로드</mark>를 작성할 수 있다.
- SGD, Momentum, AdaGrad, Adam 옵티마이저의 <mark>갱신</mark> 원리와 특징을 비교할 수 있다.

## 핵심 개념

### 왜 계산 그래프와 자동 미분이 딥러닝 학습의 전제가 되었는가 (`tf.GradientTape`)

10장에서 겨우 2층짜리 MLP의 역전파를 손으로 유도하는 데도 행렬 전치와 연쇄 법칙을 꼼꼼히 따져야 했다. 만약 50층 ResNet이나 수억 파라미터의 Transformer를 매번 손으로 미분해 코드를 짜야 한다면 구조 하나를 바꿀 때마다 며칠씩 걸리고 버그가 쏟아질 것이다.

TensorFlow, PyTorch 같은 현대 딥러닝 프레임워크의 핵심 엔진은 <mark>계산 그래프(Computational Graph)</mark>와 **역방향 자동 미분(Reverse-Mode Automatic Differentiation)**이다.

- <mark>계산 그래프</mark>: 복잡한 신경망 수식을 덧셈(`+`), 곱셈(`*`), 행렬 곱(`@`), `ReLU`, `exp` 같은 아주 단순한 기본 연산 노드들의 방향 비순환 그래프(DAG)로 분해해 기록한다.
- <mark>자동 미분</mark>: 순전파를 실행할 때 각 노드의 중간 출력을 기록해 두었다가, 역전파 요청이 오면 출력 손실 노드부터 거꾸로 각 기본 연산의 국소 미분(Local Gradient)에 상류 기울기를 곱해(연쇄 법칙) **모든 파라미터의 정확한 해석적 기울기를 단 한 번의 역방향 탐색으로 자동 계산**한다. (근사 오차가 생기는 수치 미분과 다르며, 식이 폭발하는 기호 미분과도 다르다!)

TensorFlow의 기본 데이터 단위는 GPU 가속을 지원하는 다차원 배열 <mark>텐서(Tensor)</mark>다.

- <dfn>`tf.constant`</dfn>: 값이 변하지 않는 불변 상수 텐서(입력 데이터 $\mathbf{x}$, 정답 $\mathbf{y}$ 등).
- <dfn>`tf.Variable`</dfn>: 학습 도중 `.assign()`이나 `.assign_sub()`으로 값이 지속적으로 갱신되는 가변 텐서(가중치 $\mathbf{W}$, 편향 $\mathbf{b}$).
- <dfn>`tf.GradientTape`</dfn>: `with tf.GradientTape() as tape:` 컨텍스트 안에서 일어나는 모든 `tf.Variable` 관련 연산을 카세트테이프처럼 녹화했다가, `tape.gradient(loss, [w, b])`를 부르면 즉시 편미분을 되감아 계산해 돌려준다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. GradientTape 학습 한 걸음</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>순전파 기록</b><span>Tape 기록</span></li>
<li><b>손실</b><span>loss_fn(y, ŷ)</span></li>
<li><b>기울기</b><span>tape.gradient</span></li>
<li><b>갱신</b><span>apply</span></li>
</ol>
</div>
<figcaption>Tape가 순전파 연산을 기록해 두었다가 자동 미분으로 기울기를 계산한다. Tape 기록로 기록하고 apply로 갱신한다. Tape 기록로 기록하고 apply로 갱신한다. with GradientTape()로 기록하고 optimizer.apply_gradients로 갱신한다.</figcaption>
</figure>

```python
import tensorflow as tf

w = tf.Variable(2.0)
b = tf.Variable(1.0)
x = tf.constant(3.0)
y_true = tf.constant(10.0)

with tf.GradientTape() as tape:
    y_pred = w * x + b                    # 2*3 + 1 = 7.0
    loss = 0.5 * tf.square(y_pred - y_true)  # 0.5 * (-3)^2 = 4.5

dw, db = tape.gradient(loss, [w, b])      # dw = -9.0, db = -3.0
```

<p class="source">근거: ml-11, 5-19쪽</p>

### Keras API (`Sequential` vs `Functional`)와 표준 학습 파이프라인

저수준 `GradientTape`로 매번 루프를 짜는 대신, TensorFlow 공식 고수준 API인 <dfn>`tensorflow.keras`</dfn>를 쓰면 몇 줄만으로 모델을 구축·학습·저장할 수 있다. 모델 구조의 복잡도에 따라 두 API를 선택한다.

| 비교 항목 | `Sequential` API | `Functional` API |
|---|---|---|
| 모델 구조 | 입력 1개 $\to$ 층들이 <dfn>일직선으로 순차 적층</dfn> $\to$ 출력 1개 | 텐서를 함수처럼 호출해 연결하는 <dfn>임의의 비선형 DAG 그래프</dfn> |
| 지원 토폴로지 | 단순 MLP, 직선형 CNN | **다중 입력, 다중 출력, 잔차 연결(Skip Connection), 층 공유** |
| 대표 코드 패턴 | `keras.Sequential([Flatten(), Dense(128, "relu"), Dense(10, "softmax")])` | `inp = Input((28,28)); h = Dense(128)(Flatten()(inp)); out = Dense(10)(h); Model(inp, out)` |

<div class="callout callout--key" data-label="절차">

Keras 표준 4단계 워크플로:

1. <dfn>컴파일(`model.compile`)</dfn>: 옵티마이저(`optimizer="adam"`), 손실 함수(`loss=...`), 평가지표(`metrics=["accuracy"]`) 지정.
   - 다중 분류 손실 구분: 타깃 $y$가 정수(`0, 1, ..., 9`)이면 <dfn>`sparse_categorical_crossentropy`</dfn>, 원-핫 행렬(`(M, 10)`)이면 <dfn>`categorical_crossentropy`</dfn>를 선택한다. 이진 분류는 `binary_crossentropy`, 회귀는 `mse`.
2. <dfn>학습(`history = model.fit`)</dfn>: `X_train, y_train, epochs=..., batch_size=..., validation_split=0.2` 지정. 반환된 `history.history` 딕셔너리(`"loss"`, `"val_loss"`, `"accuracy"`, `"val_accuracy"`)로 학습 곡선을 그려 과적합 시점을 진단한다.
3. <dfn>평가 및 예측</dfn>: `model.evaluate(X_test, y_test)`와 `model.predict(X_new)`.
4. <dfn>저장 및 로드</dfn>: `model.save("my_model.keras")` / `keras.models.load_model("my_model.keras")`로 구조·가중치·옵티마이저 상태를 통째로 보관한다.

</div>

<p class="source">근거: ml-11, 20-40쪽. ml-35, 12주차 TensorFlow/Keras 실습</p>

### 경사하강법 최적화 기법의 진화: SGD $\to$ Momentum $\to$ AdaGrad $\to$ Adam

기본 미니배치 SGD($\boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} - \alpha \mathbf{g}_t$)는 두 가지 어려움이 있다.

(1) 골짜기가 좁고 길쭉한(비등방성) 지형에서 양쪽 벽을 치며 지그재그로 진동하느라 전진이 느리고, (2) 자주 등장하는 특성과 드물게 등장하는 특성에 똑같은 고정 학습률 $\alpha$를 적용한다.

이를 개선하는 두 갈래 핵심 아이디어(<dfn>방향 관성</dfn> + <dfn>파라미터별 적응 학습률</dfn>)가 합쳐져 현대 딥러닝의 표준 옵티마이저 <dfn>Adam</dfn>이 완성된다.

| 옵티마이저 | 핵심 아이디어와 갱신 원리 | 장점 | 한계 |
|---|---|---|---|
| <dfn>SGD</dfn> | $\boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} - \alpha \mathbf{g}_t$ | 단순, 메모리 최소 | 지그재그 진동, 안장점 정체, 학습률 민감 |
| <dfn>Momentum</dfn> | 이전 속도(관성) 누적: $\mathbf{v}_t = \beta \mathbf{v}_{t-1} - \alpha \mathbf{g}_t$, $\boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} + \mathbf{v}_t$ | 좌우 진동 상쇄, 일관된 내리막 방향 가속, 작은 지역 최솟값 돌파 | 모든 파라미터에 동일 학습률 |
| <dfn>AdaGrad</dfn> | 과거 기울기 제곱 <dfn>단순 누적</dfn> $G_t = \sum_{\tau=1}^t g_\tau^2$로 나눔: $\frac{\alpha}{\sqrt{G_t + \epsilon}} g_t$ | 드문 특성(희소 데이터)은 큰 보폭, 자주 변한 특성은 작은 보폭 자동 조절 | $G_t$가 끝없이 커져 학습 후반에 <dfn>학습률이 0으로 소멸</dfn>해 멈춤 |
| <dfn>Adam</dfn> | <dfn>1차 모멘트</dfn>(기울기 EMA = Momentum) + <dfn>2차 모멘트</dfn>(기울기 제곱 EMA = RMSProp) + <dfn>초기 편향 보정</dfn>($\hat{m}_t, \hat{v}_t$) | 진동 억제 + 적응 학습률 + 후반 학습률 소멸 방지 (<dfn>딥러닝 기본 표준</dfn>) | 일부 비전 작업에서 SGD+Momentum 대비 일반화가 미세하게 떨어질 때가 있음 |

<p class="source">근거: ml-11, 41-46쪽</p>

<aside class="supplement">

**보충 설명 (딥러닝입문 연계).** Momentum, RMSProp, Adam의 편향 보정 수식과 안장점 탈출 메커니즘에 대한 더 상세한 유도와 손계산은 [딥러닝입문 9장 Optimizer](../../deep-learning/09-optimizer/)에서 이어서 확인할 수 있다.

</aside>

## 풀이 예제

### 예제 1: 계산 그래프 순전파와 역방향 자동 미분(게이트 규칙) 추적

<div class="callout callout--ex" data-label="풀이">

함수 $f(x, y, z) = (x + y) \cdot z$, 입력 $x = -2, y = 5, z = -4$. 중간 노드 $q = x + y$.

1. 순전파 (왼쪽 $\to$ 오른쪽):
   - 덧셈 노드: $q = x + y = -2 + 5 = \mathbf{3}$.
   - 곱셈 노드: $f = q \cdot z = 3 \cdot (-4) = \mathbf{-12}$.
2. 역방향 자동 미분 (오른쪽 $\to$ 왼쪽, 상류 기울기 $\times$ 국소 기울기):
   - 시작: $\frac{\partial f}{\partial f} = 1$.
   - 곱셈 게이트 ($f = q \cdot z$, 스위치 규칙: 상류 기울기에 '상대방 입력값'을 곱함):
     - $\frac{\partial f}{\partial q} = 1 \cdot z = \mathbf{-4}$.
     - $\frac{\partial f}{\partial z} = 1 \cdot q = \mathbf{3}$.
   - 덧셈 게이트 ($q = x + y$, 분배 규칙: 상류 기울기를 양쪽 입력에 그대로 복사):
     - $\frac{\partial f}{\partial x} = \frac{\partial f}{\partial q} \cdot 1 = \mathbf{-4}$.
     - $\frac{\partial f}{\partial y} = \frac{\partial f}{\partial q} \cdot 1 = \mathbf{-4}$.
3. <mark>해석적 검산</mark>: $f = xz + yz \implies \frac{\partial f}{\partial x} = z = -4$, $\frac{\partial f}{\partial y} = z = -4$, $\frac{\partial f}{\partial z} = x + y = 3$. 완벽히 일치.

</div>

### 예제 2: Keras 손실 함수 매칭과 Momentum 2스텝 손계산

<div class="callout callout--ex" data-label="풀이">

1. <mark>손실 함수 선택</mark>: Fashion-MNIST(10클래스)에서 `y_train.shape == (60000,)` (값 `0~9` 정수), 출력층 `Dense(10, activation="softmax")`.
   - 정답: `sparse_categorical_crossentropy`.
   - 만약 `to_categorical(y_train)`으로 `(60000, 10)` 원-핫 행렬로 변환했다면 `categorical_crossentropy`로 바꾼다.
2. <mark>Momentum 2스텝 추적</mark>: $\theta_0 = 5.0$, 초기 속도 $v_0 = 0.0$, 모멘텀 계수 $\beta = 0.9$, 학습률 $\alpha = 0.1$, 기울기 $g_1 = 4.0$, $g_2 = 2.0$.
   - 스텝 1: $v_1 = 0.9(0.0) - 0.1(4.0) = -0.40 \implies \theta_1 = 5.0 + (-0.40) = \mathbf{4.60}$.
   - 스텝 2: $v_2 = 0.9(-0.40) - 0.1(2.0) = -0.36 - 0.20 = -0.56 \implies \theta_2 = 4.60 + (-0.56) = \mathbf{4.04}$.
   - SGD와 비교: 일반 SGD였다면 스텝 2에서 `4.60 - 0.20 = 4.40`만큼만 갔을 것을, 1스텝의 관성 `-0.36`이 실려 `4.04`까지 훨씬 빠르게 가속했다.

</div>

<p class="source">근거: ml-11, 9-10쪽, 29-39쪽, 41-44쪽. 모든 수치는 기말 연습용으로 새로 구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: 계산 그래프 역전파에서 덧셈 게이트는 상류 기울기를 두 입력으로 그대로 복사해 보내고, 곱셈 게이트는 상류 기울기에 상대방 입력 값을 곱해 보낸다는 규칙을 기억하면 복잡한 식도 빠르게 미분할 수 있다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **`GradientTape`에서 `tf.constant`에 대해 바로 `tape.gradient` <mark>호출</mark>**: `GradientTape`는 메모리 절약을 위해 기본적으로 **<mark>`tf.Variable`만 자동 감시</mark>**한다. 상수 텐서(예: 입력 이미지 $\mathbf{x}$)에 대한 기울기를 구하려면 블록 안에서 **`tape.watch(x)`**를 명시적으로 호출해야 `None`이 반환되지 않는다.
- **`categorical_crossentropy`와 `sparse_categorical_crossentropy` <mark>혼동</mark>**: 정수 레이블(`0..9`)에 `categorical_crossentropy`를 넣으면 shape 불일치 오류가 터진다. "정수 = `sparse_`"로 기억한다.
- **`Sequential` API로 분기·<mark>잔차 연결</mark>(Skip Connection) 구현 시도**: 층이 갈라지거나 합쳐지는 모델은 `Sequential`로 절대 만들 수 없으며 **Functional API**나 `Model` 서브클래싱을 써야 한다.
- **AdaGrad와 Adam의 2차 모멘트 누적 방식 혼동**: AdaGrad는 과거 기울기 제곱을 단순 합산해 $G_t \to \infty$로 커지며 학습이 멈추는 단점이 있고, Adam은 **지수이동평균(EMA)**으로 과거 가중치를 서서히 감쇠시켜 학습 후반에도 학습률이 유지된다.

</div>

<aside class="supplement">

**보충 설명.** 출력층에 `softmax`를 빼고 원시 로짓(logit)을 그대로 내보내는 경우, 손실 함수에 `from_logits=True` 옵션을 주면 TensorFlow가 내부적으로 수치 안정화된 log-softmax를 사용해 오버플로/언더플로를 줄여 준다.

</aside>

## 핵심 요약

- <mark>자동</mark> 미분은 연산을 계산 그래프로 기록한 뒤 역방향 연쇄 법칙(덧셈=분배, 곱셈=상대 입력 곱)으로 정확한 기울기를 구하며, TensorFlow에서는 `tf.Variable`과 `tf.GradientTape`로 구현한다.
- Keras는 <mark>순차 적층용</mark> `Sequential` API와 다중 입출력·잔차 연결용 `Functional` API를 제공하며 `compile -> fit -> evaluate -> save` 파이프라인으로 학습한다.
- <mark>다중</mark> 분류에서 정수 레이블은 `sparse_categorical_crossentropy`, 원-핫 레이블은 `categorical_crossentropy`를 사용한다.
- Momentum은 관성으로 진동을 억제하고, AdaGrad는 적응 학습률을 주되 후반 소멸 단점이 있으며, Adam은 1차/2차 지수이동평균 모멘트와 <mark>편향 보정</mark>을 결합해 안정적으로 수렴한다.

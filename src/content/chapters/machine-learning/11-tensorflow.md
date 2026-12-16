---
title: 12 TensorFlow
subject: machine-learning
order: 11
summary: 계산 그래프와 자동 미분(GradientTape), TensorFlow 텐서와 변수, Keras Sequential 및 Functional API 모델 구축, SGD/Momentum/AdaGrad/Adam 최적화 기법을 이해한다.
coverage: mixed
sources:
  - { id: ml-11, pages: "1-46" }
  - { id: ml-35 }
---

## 이 단원에서 배울 것

- 계산 그래프(Computational Graph)의 순전파와 연쇄 법칙 기반 자동 미분(Automatic Differentiation)을 손으로 추적할 수 있다.
- TensorFlow의 `tf.constant`, `tf.Variable`, `tf.GradientTape`의 역할과 차이를 구분할 수 있다.
- Keras의 `Sequential` API와 `Functional` API로 모델을 구축하고 `compile`, `fit`, `evaluate`, 저장/로드를 작성할 수 있다.
- SGD, Momentum, AdaGrad, Adam 옵티마이저의 갱신 원리와 특징을 비교할 수 있다.

## 핵심 개념

### 계산 그래프와 자동 미분 (`tf.GradientTape`)

깊은 신경망의 기울기를 매번 손으로 미분할 수는 없다. 현대 딥러닝 프레임워크는 연산을 **계산 그래프(Computational Graph)**로 기록하고 역방향 연쇄 법칙을 자동 적용하는 **자동 미분(Automatic Differentiation)**을 제공한다.

![TensorFlow 계산 그래프 순전파/GradientTape 자동 미분과 Keras Sequential vs Functional API 비교](../../../assets/chapters/machine-learning/11-tensorflow.svg)

TensorFlow의 핵심 데이터 단위는 다차원 배열인 **텐서(Tensor)**다.
- **`tf.constant`**: 값이 변하지 않는 상수 텐서(입력 데이터 등).
- **`tf.Variable`**: 학습 중 `.assign()`이나 옵티마이저에 의해 값이 갱신되는 가변 텐서(가중치, 편향).
- **`tf.GradientTape`**: `with tf.GradientTape() as tape:` 블록 안에서 일어나는 연산을 테이프에 기록했다가 `tape.gradient(loss, variables)`로 모든 `Variable`에 대한 편미분을 한 번에 계산한다.

```python
import tensorflow as tf

w = tf.Variable(2.0)
b = tf.Variable(1.0)
x = tf.constant(3.0)
y_true = tf.constant(10.0)

with tf.GradientTape() as tape:
    y_pred = w * x + b
    loss = 0.5 * tf.square(y_pred - y_true)

dw, db = tape.gradient(loss, [w, b])   # dw = -9.0, db = -3.0
```

<p class="source">근거: ml-11, 5-19쪽</p>

### Keras API (`Sequential` vs `Functional`)와 학습 파이프라인

`tensorflow.keras`는 TensorFlow의 고수준 API로, 두 가지 방식의 모델 정의를 지원한다.

- **Sequential API**: 층이 일직선으로 차례대로 쌓이는 단순 구조(`keras.Sequential([Flatten(), Dense(128, activation="relu"), Dense(10, activation="softmax")])`)에 적합하다.
- **Functional API**: `inputs = keras.Input(shape=...)`부터 텐서 흐름을 함수 호출처럼 연결한다. 다중 입력, 다중 출력, 잔차 연결(skip connection) 같은 **분기/병합(비선형 토폴로지) 그래프**를 자유롭게 표현할 수 있다.

모델 학습은 `model.compile(optimizer=..., loss=..., metrics=...)` -> `history = model.fit(X_train, y_train, epochs=..., batch_size=..., validation_split=...)` -> `model.evaluate(X_test, y_test)` 순서로 진행하며, `history.history["loss"]`로 학습 곡선을 그린다. 다중 분류에서 정수 레이블(`0..9`)을 그대로 쓰면 `sparse_categorical_crossentropy`, 원-핫 벡터를 쓰면 `categorical_crossentropy`를 지정한다.

<p class="source">근거: ml-11, 20-40쪽. ml-35, 12주차 TensorFlow/Keras 실습</p>

### 경사하강법 최적화 변형: Momentum, AdaGrad, Adam

기본 미니배치 SGD는 모든 파라미터에 같은 학습률을 적용하고 좁은 계곡에서 진동하기 쉽다. 이를 개선한 대표 옵티마이저는 다음과 같다.

1. **Momentum SGD**: 이전 스텝의 이동 속도(관성) $\mathbf{v}$를 누적해 진동을 상쇄하고 일관된 방향으로 가속한다.
   $$
   \mathbf{v}_t = \beta \mathbf{v}_{t-1} - \alpha \mathbf{g}_t, \qquad \boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} + \mathbf{v}_t
   $$
2. **AdaGrad**: 각 파라미터별로 과거 기울기 제곱의 누적합 $G_t = \sum_{\tau=1}^t g_\tau^2$을 기록해, 자주 크게 변한 파라미터는 학습률을 줄이고 드물게 변한 파라미터는 크게 유지한다($\alpha / \sqrt{G_t + \epsilon}$). 단, $G_t$가 계속 커져 학습 후반에 학습률이 0에 가깝게 소멸할 수 있다.
3. **Adam (Adaptive Moment Estimation)**: **1차 모멘트(기울기의 지수이동평균, Momentum 효과)**와 **2차 모멘트(기울기 제곱의 지수이동평균, RMSProp/적응적 학습률 효과)**를 결합하고, 초기 0 편향을 보정한 $\hat{m}_t, \hat{v}_t$로 갱신한다. 딥러닝에서 가장 널리 쓰이는 기본 옵티마이저다.

<p class="source">근거: ml-11, 41-46쪽</p>

<aside class="supplement">

**보충 설명 (딥러닝입문 연계).** Momentum, RMSProp, Adam의 편향 보정 수식과 안장점 탈출 메커니즘에 대한 더 상세한 유도와 손계산은 [딥러닝입문 L09 Optimizer](../../deep-learning/09-optimizer/)에서 이어서 확인할 수 있다.

</aside>

## 풀이 예제

### 예제 1: 계산 그래프의 순전파와 역방향 자동 미분 추적

함수 $f(x, y, z) = (x + y) \cdot z$에서 $x = -2$, $y = 5$, $z = -4$일 때 중간 노드 $q = x + y$를 두고 모든 편미분을 구하자.

1. **순전파**:
   - $q = x + y = -2 + 5 = 3$.
   - $f = q \cdot z = 3 \cdot (-4) = -12$.
2. **역방향 자동 미분 (연쇄 법칙)**:
   - 출력 노드: $\frac{\partial f}{\partial f} = 1$.
   - 곱셈 게이트 $f = q \cdot z$:
     - $\frac{\partial f}{\partial q} = z = -4$.
     - $\frac{\partial f}{\partial z} = q = 3$.
   - 덧셈 게이트 $q = x + y$ (상류 기울기를 양쪽 입력으로 그대로 분배):
     - $\frac{\partial f}{\partial x} = \frac{\partial f}{\partial q}\cdot\frac{\partial q}{\partial x} = (-4) \cdot 1 = -4$.
     - $\frac{\partial f}{\partial y} = \frac{\partial f}{\partial q}\cdot\frac{\partial q}{\partial y} = (-4) \cdot 1 = -4$.
3. **검산**: $f = xz + yz$이므로 $\frac{\partial f}{\partial x} = z = -4$, $\frac{\partial f}{\partial y} = z = -4$, $\frac{\partial f}{\partial z} = x + y = 3$으로 정확히 일치한다.

### 예제 2: Keras 손실 함수 선택과 Momentum 1스텝 계산

1. **손실 함수 선택**: Fashion-MNIST(10클래스)에서 레이블 `y_train`의 형태가 `(60000,)`이고 값이 `0..9` 정수이며 모델 출력층이 `Dense(10, activation="softmax")`다. 이때 올바른 손실은 `sparse_categorical_crossentropy`다. 만약 `y_train`을 `to_categorical()`로 `(60000, 10)` 원-핫 행렬로 바꿨다면 `categorical_crossentropy`를 쓴다.
2. **Momentum 갱신**: $\theta_0 = 5.0$, 초기 속도 $v_0 = 0.0$, $\beta = 0.9$, $\alpha = 0.1$이고 1단계 기울기 $g_1 = 4.0$, 2단계 기울기 $g_2 = 2.0$일 때:
   - 스텝 1: $v_1 = 0.9(0) - 0.1(4.0) = -0.4 \implies \theta_1 = 5.0 - 0.4 = 4.6$.
   - 스텝 2: $v_2 = 0.9(-0.4) - 0.1(2.0) = -0.36 - 0.20 = -0.56 \implies \theta_2 = 4.6 - 0.56 = 4.04$.
   (일반 SGD였다면 2단계에서 $4.6 - 0.2 = 4.4$였을 텐데, 이전 관성 `-0.36`이 더해져 더 빠르게 이동했다.)

<p class="source">근거: ml-11, 9-10쪽, 29-39쪽, 41-44쪽. 모든 수치는 기말 연습용으로 새로 구성</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: 계산 그래프 역전파에서 **덧셈 게이트**는 상류 기울기를 두 입력으로 그대로 복사해 보내고, **곱셈 게이트**는 상류 기울기에 **상대방 입력 값**을 곱해 보낸다는 규칙을 기억하면 복잡한 식도 빠르게 미분할 수 있다.

</aside>

## 자주 틀리는 부분

- **`tf.GradientTape`에서 `tf.constant`에 대한 기울기를 바로 요청**: `GradientTape`는 기본적으로 `tf.Variable`만 자동 추적한다. 상수 텐서 `x`에 대해 미분하려면 `tape.watch(x)`를 명시적으로 호출해야 `None`이 나오지 않는다.
- **`categorical_crossentropy`와 `sparse_categorical_crossentropy` 혼동**: 정수 레이블(`0, 1, ..., 9`)에 `categorical_crossentropy`를 넣으면 shape 불일치 오류가 난다. 정수 레이블은 `sparse_` 접두사를 쓴다.
- **Sequential API로 다중 입력/잔차 연결을 만들려 시도**: 분기나 스킵 연결이 있는 모델은 반드시 **Functional API**(또는 `Model` 서브클래싱)를 사용해야 한다.
- **AdaGrad와 Adam의 누적 방식 혼동**: AdaGrad는 기울기 제곱을 처음부터 끝까지 단순 합산해 학습률이 점차 0으로 줄어드는 단점이 있고, Adam은 지수이동평균(EMA)을 써서 최근 기울기 크기를 반영하므로 학습률이 영구 소멸하지 않는다.

<aside class="supplement">

**보충 설명.** 출력층에 `softmax`를 빼고 원시 로짓(logit)을 그대로 내보내는 경우, 손실 함수에 `from_logits=True` 옵션을 주면 TensorFlow가 내부적으로 수치 안정화된 log-softmax를 사용해 오버플로/언더플로를 줄여 준다.

</aside>

## 핵심 요약

- 자동 미분은 계산 그래프의 연산을 기록한 뒤 역방향 연쇄 법칙으로 기울기를 구하며, TensorFlow에서는 `tf.Variable`과 `tf.GradientTape`로 구현한다.
- Keras는 순차 적층용 `Sequential` API와 다중 입출력/잔차 연결용 `Functional` API를 제공하며 `compile -> fit -> evaluate` 흐름으로 학습한다.
- Momentum은 관성으로 진동을 줄이고, AdaGrad는 파라미터별 적응 학습률을 주며, Adam은 1차/2차 지수이동평균 모멘트를 결합해 안정적으로 수렴한다.


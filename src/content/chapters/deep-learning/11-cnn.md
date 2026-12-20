---
title: CNN
subject: deep-learning
order: 11
summary: 합성곱의 국소 연결과 가중치 공유, 패딩과 보폭과 팽창, 수용 영역, 다채널 합성곱의 출력 크기와 파라미터 수를 계산한다.
coverage: mixed
sources:
  - { id: dl-11, pages: "1-38" }
  - { id: dl-29 }
---

## 이 단원에서 배울 것

- <mark>합성곱 층이</mark> 완전 연결 층과 무엇이 다른지(국소 연결, 가중치 공유) 설명할 수 있다.
- <mark>커널</mark> 크기, 패딩, 보폭, 팽창이 주어질 때 출력 크기와 파라미터 수를 계산할 수 있다.
- 1D와 2D 합성곱, <mark>풀링</mark>을 손으로 계산하고 수용 영역의 성장을 구할 수 있다.

## 핵심 개념: 같은 필터로 이미지를 훑기

### 1D 합성곱의 구조

돋보기를 들고 사진 위를 왼쪽에서 오른쪽으로 훑으며 "이 작은 영역에 세로 줄무늬가 있는가"를 확인하는 장면을 상상하자. 돋보기의 크기가 커널 크기이고, 같은 돋보기를 위치만 바꿔 계속 쓰는 것이 가중치 공유다. 사진 어디에 있든 줄무늬는 같은 줄무늬이므로 위치마다 따로 감정사를 두는 것은 낭비다.

<div class="callout callout--def" data-label="정의">

<mark>**합성곱**</mark>은 이 "한 가지 패턴 탐지기를 모든 위치에 복사해서 쓰는" 발상을 계산으로 옮긴 것이다.

</div>

길이 $W$ 입력에 크기 $k$인 커널을 겹쳐 놓고 원소별 곱의 합을 하나씩 구해 간다. 딥러닝 라이브러리가 말하는 합성곱은 커널을 뒤집지 않는 상호상관이다. 출력 하나는 입력의 $k$개 위치에만 연결되고(희소 연결), 모든 출력이 같은 커널 가중치를 공유한다.

길이 $W$의 입력과 출력을 완전 연결하면 $W^2$개의 가중치가 필요하지만 합성곱은 $k$개면 된다. 이 구조에는 이웃 값이 비슷한 역할을 한다는 지역성과, 물체가 어디 있어도 같은 패턴이면 같은 반응을 내는 이동 등변성이라는 귀납적 편향이 들어 있다.

<dfn>패딩</dfn> $p$는 가장자리 밖을 0으로 채워 크기를 지킨다. 패딩이 없으면(valid) 출력이 $k-1$만큼 줄고, 크기를 유지하는 same 합성곱은 $k=3$, $s=1$에서 $p=1$이다. <dfn>보폭</dfn> $s$는 한 번에 움직이는 칸 수로, 크면 출력이 작아진다.

<div class="callout callout--key" data-label="공식">

<dfn>팽창</dfn> $d$는 커널 원소 사이 간격으로, 같은 파라미터 수로 더 넓은 범위를 본다. 팽창 커널이 실제로 덮는 폭은 $d(k-1)+1$이다. 출력 크기는 다음과 같다.

$$
W_{\text{out}} = \left\lfloor \frac{W + 2p - d(k-1) - 1}{s} \right\rfloor + 1
$$

</div>

| 항목 | 완전 연결 | 합성곱 |
|---|---|---|
| 연결 | 모든 입력과 모든 출력 | 국소 영역만 |
| 가중치 | 연결마다 독립 | 위치 간 공유 |
| 길이 $W$ 입출력의 파라미터 | $W^2$ | $k$ |
| 위치 이동 | 새로 학습해야 함 | 같은 반응(등변) |
| 입력 크기 | 고정 | 가변 가능 |

<p class="source">근거: dl-11, 합성곱 층의 패딩과 보폭과 팽창, 출력 크기 구간</p>

### 수용 영역

수용 영역 갱신식의 뜻을 예로 보자. 첫 층(커널 3, 보폭 1)의 한 유닛은 입력 3칸을 본다($r = 3$). 두 번째 층이 커널 3, 보폭 1이면 이 유닛들 3개를 보는데, 이웃한 유닛들의 시야가 한 칸씩 어긋나 있으므로 합쳐서 5칸이 된다($r = 3 + 2\cdot1 = 5$).

보폭이 2인 층을 지난 뒤에는 유닛 하나가 입력 2칸에 해당하는 간격을 갖게 되어($j = 2$) 이후 층에서 같은 커널 3이 입력 기준으로 더 넓은 범위를 덮는다. 그래서 풀링이나 보폭을 쓰면 수용 영역이 빨리 넓어진다.

한 은닉 유닛의 값에 영향을 주는 입력 영역이 수용 영역이다. 층을 쌓으면 넓어지며 앞쪽 층은 모서리와 질감을, 뒤쪽 층은 부품과 물체를 본다. 보폭이 있을 때는 층마다 수용 영역 $r$과 간격 $j$를 $r \leftarrow r + (k-1)j$, $j \leftarrow j\cdot s$로 갱신한다(초기 $r=1$, $j=1$).

$3\times3$ 층 둘은 $5\times5$ 층 하나와 수용 영역이 같지만 파라미터는 $2\cdot 9 = 18$ 대 $25$로 적고 ReLU도 두 번 들어가 비선형성이 더 크다.

### 2D와 다채널

채널 연산을 단계로 풀어 쓰면 다음과 같다. 입력이 $C_{\text{in}} = 3$(RGB)인 경우 필터 하나는 $3\times3\times3$ 상자다. 이 상자를 입력의 한 위치에 올려 27개의 곱을 모두 더하고 편향 하나를 더하면 출력 지도의 한 칸이 된다. 필터가 16개이면 출력 지도가 16장이 되어 다음 층의 입력 채널이 16이 된다.

<div class="callout callout--def" data-label="정의">

<mark>**입력 채널**</mark>은 이렇게 필터 안에서 합쳐지고, 출력 채널은 필터 수만큼 늘어난다. 1x1 합성곱은 $1\times1\times C_{\text{in}}$ 상자라서 같은 위치의 채널들을 가중합하는, 즉 채널 방향의 완전 연결이다.

</div>

2D 합성곱은 $k\times k$ 커널이 높이와 너비 방향으로 모두 이동한다. 입력이 $C_{\text{in}}$ 채널이면 필터 하나는 $k\times k\times C_{\text{in}}$ 크기이고 하나의 출력 지도를 만든다. 필터를 $C_{\text{out}}$개 병렬로 쓰고 채널로 쌓으면 다음 층의 입력이 된다. 필터 하나는 한 종류의 패턴(예: 수직 모서리)을 찾는다.

<figure class="viz viz-volume" data-viz="volume" data-rx="-16" data-ry="-34">
<p class="viz-title">그림. 필터 K개가 만드는 출력 볼륨</p>
<div class="viz-stage">
<div class="vol-scene" role="group" aria-label="3차원 그림. 입력 H×W×3, 필터 3×3×3, 출력 H′×W′×K. 끌어서 돌리거나 방향키를 누른다." aria-describedby="vol-desc">
<div class="vol-world">
<div class="vol-stack vol-in"><i class="pl"></i><i class="pl"></i><i class="pl"></i></div>
<div class="vol-stack vol-f"><i class="pl"></i><i class="pl"></i><i class="pl"></i></div>
<div class="vol-stack vol-out" style="--n:16"><i class="pl" style="--i:0"></i><i class="pl" style="--i:1"></i><i class="pl" style="--i:2"></i><i class="pl" style="--i:3"></i><i class="pl" style="--i:4"></i><i class="pl" style="--i:5"></i><i class="pl" style="--i:6"></i><i class="pl" style="--i:7"></i><i class="pl" style="--i:8"></i><i class="pl" style="--i:9"></i><i class="pl" style="--i:10"></i><i class="pl" style="--i:11"></i><i class="pl" style="--i:12"></i><i class="pl" style="--i:13"></i><i class="pl" style="--i:14"></i><i class="pl" style="--i:15"></i></div>
</div>
</div>
<ul class="vol-labels">
<li><b>입력</b><span>H × W × 3</span></li>
<li><b>필터 1개</b><span>3 × 3 × 3</span></li>
<li><b>출력</b><span>H′ × W′ × <span data-k-label>16</span></span></li>
</ul>
<div class="viz-controls js-only"><label>필터 개수 K <input type="range" min="1" max="16" value="16"> <span data-k-label>16</span></label></div>
<p class="vol-hint js-only">그림을 끌어서 돌려 본다. 방향키도 쓸 수 있다.</p>
</div>
<figcaption id="vol-desc">입력의 세 채널(빨강, 초록, 파랑 판)을 필터의 세 판이 한 번에 훑어 지도 한 장을 만든다. 필터가 K개면 지도 K장이 깊이 방향으로 쌓인다. 필터 깊이 3은 입력 깊이와 같아야 한다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
\text{파라미터 수} = (k\cdot k\cdot C_{\text{in}} + 1)\cdot C_{\text{out}}
$$

</div>

<div class="callout callout--def" data-label="정의">

<mark>**풀링**</mark>은 일정 영역(보통 $2\times2$)을 최댓값이나 평균으로 요약해 크기를 줄이고 작은 이동에 둔감하게 만든다. 학습되는 파라미터는 없다.

</div>

```python
import torch

conv = torch.nn.Conv2d(in_channels=3, out_channels=16, kernel_size=3,
                       stride=2, padding=1)
x = torch.randn(1, 3, 28, 28)
print(conv(x).shape)                          # torch.Size([1, 16, 14, 14])
print(sum(p.numel() for p in conv.parameters()))  # 448
```

<p class="source">근거: dl-11, 2D 합성곱과 다채널 합성곱 구간. dl-29, 합성곱과 CNN 실습 코드의 형태</p>

<aside class="supplement">

**보충 설명.** 교안의 식은 라이브러리의 구현에 맞춰 상호상관으로 쓴다. 수학 교재의 합성곱은 커널을 뒤집는다는 차이가 있지만 학습되는 커널이라 결과의 표현력은 같다. 1x1 합성곱은 공간은 그대로 두고 채널만 섞는 층으로 쓰인다.

</aside>

## 풀이 예제

### 예제 1: 1D <mark>합성곱 손계산</mark>

<div class="callout callout--ex" data-label="풀이">

입력 $x = [1, 2, 0, 3, 1]$, 커널 $[1, 0, -1]$이다.

1. 패딩 없음, 보폭 1: 출력 크기는 $\lfloor(5-3)/1\rfloor + 1 = 3$. 값은 $1\cdot1 + 2\cdot0 + 0\cdot(-1) = 1$, $2 + 0 - 3 = -1$, $0 + 0 - 1 = -1$이다. 결과 $[1, -1, -1]$.
2. 패딩 1, 보폭 2: 입력을 $[0,1,2,0,3,1,0]$으로 늘리고 두 칸씩 이동한다. 출력 크기는 $\lfloor(5+2-3)/2\rfloor + 1 = 3$이고 값은 $0+0-2 = -2$, $2+0-3 = -1$, $3+0-0 = 3$이다. 결과 $[-2, -1, 3]$.

</div>

### 예제 2: 2D <mark>합성곱</mark>과 <mark>풀링</mark>

<div class="callout callout--ex" data-label="풀이">

$4\times4$ 입력과 $2\times2$ 커널, 패딩 없음, 보폭 1이다.

$$
X = \begin{pmatrix}1&2&0&1\\0&1&3&1\\2&1&0&2\\1&0&1&3\end{pmatrix}, \quad K = \begin{pmatrix}1&0\\0&-1\end{pmatrix}
$$

1. 출력은 $3\times3$이다. 각 값은 겹친 창의 왼쪽 위 원소에서 오른쪽 아래 원소를 뺀 값이다.
2. 첫 행: $1-1 = 0$, $2-3 = -1$, $0-1 = -1$. 둘째 행: $0-1 = -1$, $1-0 = 1$, $3-2 = 1$. 셋째 행: $2-0 = 2$, $1-1 = 0$, $0-3 = -3$.
3. 결과는 $\begin{pmatrix}0&-1&-1\\-1&1&1\\2&0&-3\end{pmatrix}$이다.
4. $2\times2$ 최대 풀링(보폭 2)을 $\begin{pmatrix}3&1&2&4\\5&6&1&0\\7&2&9&8\\1&3&4&5\end{pmatrix}$에 적용하면 $\begin{pmatrix}6&4\\7&9\end{pmatrix}$이고 평균 풀링이면 $\begin{pmatrix}3.75&1.75\\3.25&6.5\end{pmatrix}$이다.

</div>

### 예제 3: 크기, <mark>파라미터</mark>, 수용 영역

<div class="callout callout--ex" data-label="풀이">

1. $28\times28$ 입력에 커널 3, 패딩 1, 보폭 2를 적용하면 $\lfloor(28+2-2-1)/2\rfloor + 1 = 13+1 = 14$로 $14\times14$이다.
2. 입력 3채널, 출력 16채널, $3\times3$이면 $(3\cdot3\cdot3+1)\cdot16 = 448$개다.
3. 커널 3에 팽창 2이면 덮는 폭은 $2\cdot2+1 = 5$이다.
4. 수용 영역: 커널 3(보폭 1), 커널 3(보폭 2), 커널 3(보폭 1)을 차례로 쌓으면 $r = 3$, $j = 1$ $\to$ $r = 3 + 2\cdot1 = 5$, $j=2$ $\to$ $r = 5 + 2\cdot2 = 9$. 최종 수용 영역은 $9$이다.

</div>

### 예제 4: 층을 쌓으며 크기 추적하기

<div class="callout callout--ex" data-label="풀이">

$224\times224\times3$ 입력에 다음 층들을 차례로 적용한다.

1. 합성곱 7x7, 보폭 2, 패딩 3, 필터 64개: $\lfloor(224 + 6 - 6 - 1)/2\rfloor + 1 = \lfloor223/2\rfloor + 1 = 111 + 1 = 112$. 출력 $112\times112\times64$. 파라미터 $(7\cdot7\cdot3 + 1)\cdot64 = 148\cdot64 = 9{,}472$.
2. 최대 풀링 3x3, 보폭 2, 패딩 1: $\lfloor(112 + 2 - 3)/2\rfloor + 1 = \lfloor111/2\rfloor + 1 = 56$. 출력 $56\times56\times64$.
3. 합성곱 3x3, 보폭 1, 패딩 1, 필터 128개: 크기는 56으로 같다. 출력 $56\times56\times128$, 파라미터 $(9\cdot64 + 1)\cdot128 = 577\cdot128 = 73{,}856$.
4. 공간 크기는 줄고 채널 수는 늘어나는 것이 CNN의 일반적인 흐름이다. 공간 정보를 채널 정보로 바꿔 가며 압축한다.

</div>

### 예제 5: 1x1 합성곱으로 채널 줄이기

<div class="callout callout--ex" data-label="풀이">

$28\times28\times256$ 입력에 $1\times1$ 합성곱으로 채널을 64로 줄인다.

1. 파라미터: $(1\cdot1\cdot256 + 1)\cdot64 = 257\cdot64 = 16{,}448$.
2. 출력 모양은 $28\times28\times64$로 공간 크기는 그대로다.
3. 곱셈 횟수: 출력 위치 $28\cdot28 = 784$개 각각에서 $256\cdot64 = 16{,}384$번이므로 약 $1.28\times10^7$번이다.
4. 같은 입력에 $3\times3$ 합성곱을 256개 필터로 쓰면 파라미터가 $(9\cdot256 + 1)\cdot256 = 590{,}080$으로 36배 가깝다. 1x1로 채널을 먼저 줄이고 3x3을 쓰면 계산량이 크게 준다.

</div>

<p class="source">근거: dl-11, 출력 크기와 수용 영역과 다채널 구간. 숫자와 입력 배열은 모두 이 사이트용으로 새로 구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: "입력, 커널, 보폭, 패딩이 이렇게 주어졌을 때 출력 모양과 파라미터 수"를 구하는 계산을 반복한다. 식을 쓰고 정수 내림을 명시해 두면 안전하다. 이 단원의 출제 여부를 확인할 수 있는 기출 자료는 없다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>편향 수</mark>**: 필터 하나당 편향이 1개다. $(k^2C_{\text{in}} + 1)C_{\text{out}}$에서 $+1$을 빼먹기 쉽다.
- **<mark>입력 채널과 필터 깊이</mark>**: 필터의 깊이는 입력 채널 수와 같다. 출력 채널 수와 헷갈리지 않는다.
- **<mark>풀링 파라미터</mark>**: 풀링은 학습 파라미터가 없다.
- **<mark>내림 처리</mark>**: 출력 크기 식은 내림이다. 나누어떨어지지 않으면 가장자리 일부가 쓰이지 않는다.
- **same 패딩 가정**: $p = (k-1)/2$는 보폭 1일 때만 크기를 유지한다.
- **합성곱과 크기 변화**: 보폭 1과 same 패딩이면 크기가 유지되고, 크기를 줄이는 것은 보폭, 풀링, 패딩 없음이다.
- **채널 수와 공간 크기의 혼동**: 필터 수를 늘려도 공간 크기는 변하지 않는다. 공간 크기는 보폭과 패딩이 정한다.

</div>

<aside class="supplement">

**보충 설명.** 합성곱이 이동에 불변이라는 말은 정확히는 등변이다. 입력을 옮기면 특징 지도도 같이 옮겨진다. 풀링이 더해져 부분적으로 불변성이 생긴다.

</aside>

## 핵심 요약

- <mark>합성곱</mark>은 국소 연결과 가중치 공유로 파라미터를 크게 줄이고 이동 등변성이 있다.
- <mark>출력</mark> 크기는 $\lfloor (W+2p-d(k-1)-1)/s \rfloor + 1$, 파라미터 수는 $(k^2C_{\text{in}}+1)C_{\text{out}}$이다.
- 층을 <mark>쌓으면</mark> 수용 영역이 커지고, 작은 커널을 여러 번 쌓는 편이 파라미터와 비선형성 면에서 유리하다.

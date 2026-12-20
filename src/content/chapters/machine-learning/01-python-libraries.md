---
title: Python과 라이브러리
subject: machine-learning
order: 1
summary: Python 기본 컨테이너와 문법, NumPy 배열 연산과 축(axis), Pandas DataFrame 인덱싱, Matplotlib 시각화 기초를 정리한다.
coverage: source
sources:
  - { id: ml-01, pages: "1-66" }
  - { id: ml-15, pages: "1-36" }
  - { id: ml-16 }
  - { id: ml-23 }
---

## 이 단원에서 배울 것

- Python의 list, tuple, dict, set 차이와 슬라이싱, <mark>리스트 컴프리헨션</mark>을 활용할 수 있다.
- NumPy 배열의 `shape`, `ndim`, 행렬 곱(`dot`/`@`), `axis=0`과 `axis=1` <mark>연산 방향</mark>을 정확히 구분할 수 있다.
- Pandas의 `Series`와 `DataFrame`에서 `loc`, `iloc`, 불리언 인덱싱과 `.to_numpy()` <mark>변환</mark>을 사용할 수 있다.
- Matplotlib의 Figure와 Axes 기반 시각화(`plot`, `scatter`, `subplots`) <mark>흐름</mark>을 작성할 수 있다.

## 핵심 개념

### 왜 머신러닝 생태계의 표준이 Python + NumPy/Pandas/Matplotlib인가

머신러닝 모델을 학습하려면 수만~수백만 행의 데이터를 불러와 결측치를 정제하고, 행렬 곱셈과 미분을 수천 번 반복한 뒤, 손실 곡선과 결정 경계를 눈으로 확인해야 한다. C++로 이 모든 실험 파이프라인을 매번 짜는 것은 너무 느리고, 반대로 순수 Python `for` 루프만으로 행렬 곱을 돌리면 인터프리터 오버헤드 때문에 수백 배 느리다.

Python 머신러닝 생태계는 이 두 마리 토끼를 <mark>역할 분담(계층화)</mark>으로 잡는다.

- <dfn>Python</dfn>: 직관적 문법으로 전체 실험 흐름을 빠르게 조립하는 "접착 언어".
- <dfn>NumPy</dfn>: 내부가 C/Fortran으로 컴파일된 연속 메모리 다차원 배열(`ndarray`)로 고속 벡터·행렬 연산 수행.
- <dfn>Pandas</dfn>: NumPy 위에 행·열 이름(라벨)과 다양한 자료형을 얹어 CSV/엑셀 표 데이터를 자유롭게 가공.
- <dfn>Matplotlib</dfn>: 데이터 분포, 이상치, 학습 곡선, 결정 경계를 그래프로 시각화.

### Python 기초와 4대 내장 컨테이너

실습은 패키지 충돌을 막아 주는 Anaconda, 코드와 결과를 셀 단위로 확인하는 Jupyter Notebook, 또는 무료 GPU를 제공하는 Google Colab 환경에서 진행한다. 머신러닝 코드를 읽고 쓰려면 먼저 Python의 <dfn>4대 내장 컨테이너</dfn>를 <dfn>순서 유지, 변경 가능성(Mutability), 중복 허용 여부</dfn> 세 축으로 정확히 구분해야 한다.

<div class="callout callout--key" data-label="핵심">

| 컨테이너 | 표기 예시 | 순서 유지 | 변경 가능 | 중복 허용 | 조회 속도 및 대표 용도 |
|---|---|---|---|---|---|
| <dfn>`list`</dfn> | `[1, 2, 3]` | O | O | O | 인덱스 $O(1)$ 접근, 슬라이싱 `a[n:m]` (`n`부터 `m-1`), 에폭별 손실 기록 목록 |
| <dfn>`tuple`</dfn> | `(1, 2, 3)` | O | <mark>X (불변)</mark> | O | 수정되면 안 되는 고정 쌍(예: 배열 `shape = (28, 28)`), 함수 다중 반환값, `dict` 키 |
| <dfn>`dict`</dfn> | `{"lr": 0.01}` | O (3.7+) | O | <mark>키 중복 X</mark> | 해시 기반 평균 $O(1)$ 키 조회, 하이퍼파라미터 설정, 단어-인덱스 사전 |
| <dfn>`set`</dfn> | `{1, 2, 3}` | **X** | O | **X** | 해시 기반 $O(1)$ 포함 검사(`x in s`), 중복 제거, 교집합(`&`)·합집합(`union`) |

</div>

실습 코드에서 특히 자주 마주치는 문법 두 가지를 짚어 두자.

1. <mark>슬라이싱과 리스트 컴프리헨션</mark>: `a[start:stop:step]`은 `start` 포함, `stop` <dfn>제외</dfn>이며 음수 인덱스 `a[-1]`은 마지막 원소, `a[::-1]`은 역순이다. 리스트 컴프리헨션 `[x * 2 for x in nums if x > 0]`은 빈 리스트 생성 + `for` + `if` + `append` 4줄을 읽기 쉬운 한 줄로 압축하며 속도도 더 빠르다.
2. <dfn>클래스와 객체지향 패턴</dfn>: 클래스는 데이터(<dfn>속성, attribute</dfn>, 예: 학습된 가중치 `model.coef_`)와 동작(<dfn>메서드, method</dfn>, 예: `model.fit(X, y)`, `model.predict(X)`)을 하나로 묶는 틀이다. Scikit-learn과 TensorFlow의 모든 모델과 전처리기가 클래스 인스턴스로 설계되어 있어, 이 구조를 알면 새 모델 API도 즉시 읽힌다.

<p class="source">근거: ml-01, 2-26쪽. ml-15, 실습 환경 소개</p>

### NumPy 다차원 배열, 벡터화, 그리고 축(`axis`)의 정확한 직관

Python 기본 `list`는 각 원소가 메모리의 흩어진 곳에 놓인 객체 포인터를 가리키므로, `[1, 2, 3] + [4, 5, 6]`을 하면 덧셈이 아니라 리스트 이어 붙이기(`[1, 2, 3, 4, 5, 6]`)가 된다.

반면 <dfn>NumPy의 `ndarray`</dfn>는 동일한 자료형(예: `float64`)의 숫자들을 <dfn>물리적으로 연속된 메모리 블록</dfn>에 촘촘히 배치한다. 덕분에 CPU의 SIMD 벡터 명령어를 활용해 `for` 루프 없이 배열 전체를 한 번에 계산(<dfn>벡터화, Vectorization</dfn>)할 수 있어 순수 Python 루프보다 수십~수백 배 빠르다.

<figure class="viz" data-viz="table">
<p class="viz-title">그림. NumPy 축(axis)별 합: [[1, 2, 3], [4, 5, 6]]</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th></th><th>col 0</th><th>col 1</th><th>col 2</th><th>axis=1 합</th></tr></thead><tbody><tr><td>row 0</td><td>1</td><td>2</td><td class="ok">3</td><td>6</td></tr><tr><td>row 1</td><td>4</td><td>5</td><td class="ok">6</td><td>15</td></tr><tr><td class="ok">axis=0 합</td><td class="ok">5</td><td class="ok">7</td><td>9</td><td>21</td></tr></tbody></table></div>
</div>
<figcaption>axis=0은 행 방향(세로)으로 합쳐 열마다 하나를, axis=1은 열 방향(가로)으로 합쳐 행마다 하나를 얻는다.</figcaption>
</figure>

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. 라이브러리의 역할</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">NumPy</th><th scope="col">Pandas</th><th scope="col">Matplotlib</th></tr></thead><tbody><tr><td>배열 연산, 벡터화</td><td>표 형태 데이터</td><td>그래프로 시각화</td></tr><tr><td>브로드캐스팅</td><td>결측치, 그룹별 집계</td><td></td></tr></tbody></table></div>
</div>
<figcaption>파이썬 루프 대신 벡터화된 배열 연산을 쓰면 훨씬 빠르다.</figcaption>
</figure>

- <dfn>배열 생성과 형태 확인</dfn>:
  - `np.array(...)`, `np.arange(start, stop, step)`, `np.linspace(start, stop, num)`.
  - `np.zeros((2, 3))`, `np.ones((2, 3))`, `np.eye(3)`(단위행렬).
  - 난수: `np.random.rand(m, n)`(균일 분포 $[0, 1)$), `np.random.randn(m, n)`(표준정규분포 $\mathcal{N}(0, 1)$).
  - 메타 정보 및 변형: `arr.ndim`(차원 수), `arr.shape`(각 축의 길이 튜플), `arr.dtype`(자료형), `arr.reshape(m, -1)`(`-1`은 나머지 원소 수로 자동 계산).
- <dfn>원소별 연산 vs 선형대수 행렬 곱</dfn>:
  - `A + B`, `A * B`, `A / B`는 모두 <dfn>같은 위치 원소끼리 계산(element-wise / 아다마르 곱)</dfn>이다.
  - 선형대수의 <dfn>행렬 곱(내적)</dfn>은 반드시 <dfn>`np.dot(A, B)`</dfn> 또는 파이썬 연산자 <dfn>`A @ B`</dfn>를 써야 한다. `(M, K) @ (K, N) -> (M, N)`으로 안쪽 차원 `K`가 반드시 일치해야 한다. 전치는 `A.T`다.
- <dfn>배열 결합</dfn>: `np.vstack([A, B])`는 수직(세로, 행 늘림, 열 수 같아야 함)으로 쌓고, `np.hstack([A, B])`는 수평(가로, 열 늘림, 행 수 같아야 함)으로 붙인다.
- <dfn>축(`axis`) 규칙을 절대 안 헷갈리는 멘탈 모델</dfn>:
  **"지정한 `axis` 번호의 차원이 집계로 찌그러져(collapse) 사라진다!"**
  2차원 행렬의 `shape`이 `(M, N)`(0번 축 = 행 $M$개, 1번 축 = 열 $N$개)이라고 하자.
  - <dfn>`axis=0`</dfn>: 0번 축(행 인덱스: 위 $\to$ 아래)을 따라 이동하며 합치므로 `M`이 사라지고 <dfn>`shape = (N,)`</dfn>, 즉 <dfn>각 열마다 1개 값(열별 합계/평균)</dfn>이 나온다. 머신러닝에서 특성(열)별 평균·표준편차를 구할 때 `X.mean(axis=0)`을 쓰는 이유다.
  - <dfn>`axis=1`</dfn>: 1번 축(열 인덱스: 왼쪽 $\to$ 오른쪽)을 따라 이동하며 합치므로 `N`이 사라지고 <dfn>`shape = (M,)`</dfn>, 즉 <dfn>각 행마다 1개 값(샘플별 합계/평균)</dfn>이 나온다. 소프트맥스 확률 행렬에서 샘플별 합이 1인지 확인할 때 `probs.sum(axis=1)`을 쓴다.

<p class="source">근거: ml-01, 27-36쪽. ml-16, 1주차 NumPy 실습</p>

### Pandas DataFrame과 Matplotlib 시각화

NumPy 배열은 모든 원소가 같은 숫자 타입이어야 하고 열 이름이 없어 `"고객나이"`, `"구매지역"`, `"결제금액"`이 섞인 현실 CSV 표를 다루기 불편하다. <dfn>Pandas</dfn>는 1차원 라벨 배열 <dfn>`Series`</dfn>와, 여러 `Series`를 열로 묶은 2차원 표 <dfn>`DataFrame`</dfn>을 제공한다.

- <dfn>탐색</dfn>: `pd.read_csv("data.csv")`로 읽은 뒤 `df.head()`(앞 5행), `df.info()`(열 타입과 결측치 개수), `df.describe()`(수치 열의 개수·평균·표준편차·사분위수 요약)로 데이터 상태를 가장 먼저 점검한다.
- <dfn>`loc` vs `iloc` 핵심 비교</dfn>:
  | 인덱서 | 기준 | 슬라이싱 끝점 포함 여부 | 예시 |
  |---|---|---|---|
  | <dfn>`df.loc[행, 열]`</dfn> | 인덱스·열 <dfn>라벨(이름)</dfn> | <dfn>끝점 포함(Inclusive)</dfn> | `df.loc["s1":"s3", "math"]` $\to$ `s1, s2, s3` 3행 |
  | <dfn>`df.iloc[행, 열]`</dfn> | 0부터 시작하는 <dfn>정수 위치</dfn> | <dfn>끝점 제외(Exclusive)</dfn> | `df.iloc[0:2, 1]` $\to$ `0, 1`번 행(2행) |
- <dfn>불리언 인덱싱</dfn>: `df[(df["score"] >= 80) & (df["grade"] == "A")]`처럼 조건 마스크(True/False Series)로 원하는 행만 걸러 낸다.
- <dfn>머신러닝 모델 연동</dfn>: Scikit-learn·TensorFlow로 넘기기 위해 수치 배열만 뽑을 때 `df.to_numpy()`(또는 `df.values`)를 사용한다.

<dfn>Matplotlib</dfn>은 두 가지 인터페이스를 제공한다. 빠른 확인용 상태 기반 인터페이스(`plt.plot(x, y); plt.show()`)와, 여러 서브플롯을 깔끔하게 제어하는 객체지향 인터페이스(`fig, axes = plt.subplots(1, 2, figsize=(10, 4))`)다.

여기서 <dfn>`Figure`</dfn>는 그림 전체가 놓이는 도화지이고, <dfn>`Axes`</dfn>는 실제 좌표축·제목·범례·그래프(`plot` 선 그래프, `scatter` 산점도, `hist` 히스토그램)가 그려지는 개별 그래프 영역이다.

<p class="source">근거: ml-01, 37-66쪽. ml-23, 1주차 Pandas 및 Matplotlib 실습</p>

<aside class="supplement">

**보충 설명.** NumPy의 <dfn>브로드캐스팅(Broadcasting)</dfn>은 두 배열의 크기가 달라도 뒤쪽 축부터 크기가 같거나 한쪽이 1이면 자동으로 차원을 확장해 연산하는 규칙이다. 예를 들어 형태 `(4, 3)` 행렬에서 열별 평균 벡터 `(3,)`을 빼면 각 행에서 자동으로 열별 평균이 빠져 표준화 코드가 한 줄로 끝난다.

</aside>

## 풀이 예제

### 예제 1: NumPy `axis=0` vs `axis=1`, 브로드캐스팅, 행렬 곱 손계산

<div class="callout callout--ex" data-label="풀이">

```python
import numpy as np

A = np.array([[2, 4, 6],
              [1, 3, 5]])   # shape: (2, 3)
B = np.array([[1, 0],
              [2, 1],
              [0, 3]])      # shape: (3, 2)
```

1. `A.sum(axis=0)`: 0번 축(길이 2)이 사라지고 `(3,)`이 남는다(열별 합계).
   - `[2+1, 4+3, 6+5]` = `[3, 7, 11]`, `shape = (3,)`.
2. `A.mean(axis=1)`: 1번 축(길이 3)이 사라지고 `(2,)`가 남는다(행별 평균).
   - `[(2+4+6)/3, (1+3+5)/3]` = `[4.0, 3.0]`, `shape = (2,)`.
3. 브로드캐스팅으로 행별 중심화(`A - A.mean(axis=1, keepdims=True)`):
   - `keepdims=True`를 주면 shape이 `(2, 1)`이 되어 `(2, 3)`에서 각 행의 평균이 정확히 빠진다: `[[-2, 0, 2], [-2, 0, 2]]`. (만약 `keepdims=False`로 `(2,)`를 빼면 뒤쪽 축 `3 != 2`라 `ValueError`가 난다!)
4. 행렬 곱 `A @ B` (`(2, 3) @ (3, 2) -> (2, 2)`):
   - `(0, 0)`: $2\cdot 1 + 4\cdot 2 + 6\cdot 0 = 10$
   - `(0, 1)`: $2\cdot 0 + 4\cdot 1 + 6\cdot 3 = 22$
   - `(1, 0)`: $1\cdot 1 + 3\cdot 2 + 5\cdot 0 = 7$
   - `(1, 1)`: $1\cdot 0 + 3\cdot 1 + 5\cdot 3 = 18$
   - 최종 결과: `[[10, 22], [7, 18]]`.

</div>

### 예제 2: Pandas `loc` vs `iloc`과 복합 불리언 필터링

<div class="callout callout--ex" data-label="풀이">

학생 점수표 `df`: 인덱스 `["s1", "s2", "s3", "s4"]`, 열 `["math", "eng"]`, 값:

- `s1`: `(90, 80)`, `s2`: `(70, 85)`, `s3`: `(85, 95)`, `s4`: `(60, 75)`.

1. `df.loc["s1":"s3", "math"]`: 라벨 슬라이싱은 끝점 `"s3"`을 <mark>포함</mark>하므로 `s1: 90, s2: 70, s3: 85` (3개 원소 Series).
2. `df.iloc[0:2, 1]`: 정수 위치 슬라이싱은 끝점 `2`를 <mark>제외</mark>하므로 0번(`s1`), 1번(`s2`) 행의 1번 열(`eng`)인 `80, 85` (2개 원소 Series).
3. `df[(df["math"] >= 80) & (df["eng"] >= 90)]`:
   - 조건 1 (`math >= 80`): `[True, False, True, False]` (`s1, s3`)
   - 조건 2 (`eng >= 90`): `[False, False, True, False]` (`s3`)
   - 원소별 AND(`&`): `[False, False, True, False]` $\implies$ `"s3"` 행 (`85, 95`)만 추출.
   - <mark>주의</mark>: Python 논리 연산자 `and`는 Series 전체의 참/거짓을 한 값으로 판정하려다 `ValueError`를 내며, 비트 연산자 `&`는 `>=`보다 연산자 우선순위가 높으므로 각 조건을 반드시 소괄호 `(...)`로 묶어야 한다.

</div>

<p class="source">근거: ml-01, 32-36쪽 및 42-45쪽. 배열과 데이터 표는 새로 구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: NumPy 슬라이싱(`sub = arr[0:2]`)은 복사본이 아니라 원본 메모리를 공유하는 뷰(view)를 반환한다. `sub[0] = 99`로 바꾸면 원본 `arr`도 바뀌므로, 독립 복사본이 필요하면 반드시 `.copy()`를 호출한다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **NumPy `*`와 `@`/`np.dot` 혼동**: 2차원 배열에서 `A * B`는 행렬 곱이 아니라 같은 위치 원소끼리 곱하는 아다마르 곱이다. 형태가 `(2, 3)`과 `(3, 2)`인 배열에 `A * B`를 쓰면 브로드캐스팅 실패 오류가 난다.
- **`axis=0`을 '<mark>행별 합계</mark>(가로)'로 거꾸로 암기**: `axis=0`은 **<mark>0번 축(행 방향)을 따라 찌그러뜨리므로</mark>** 결과는 **<mark>각 열의 합계</mark>**가 된다. "사라지는 축 번호 = `axis`" 규칙으로 확인하면 절대 틀리지 않는다.
- **Pandas `loc`과 `iloc`의 <mark>끝점 포함</mark> 여부 혼동**: `loc["a":"c"]`는 `"c"` 포함, `iloc[0:2]`는 `2` 제외다. 특히 행 인덱스가 정수 `0, 1, 2`일 때 `df.loc[0:2]`는 3행, `df.iloc[0:2]`는 2행을 돌려주므로 각별히 주의한다.
- **Pandas 조건 결합에 `and`/`or` 사용 또는 괄호 누락**: `df[df["a"] > 1 & df["b"] > 2]`처럼 괄호를 빼먹으면 `1 & df["b"]`가 먼저 계산되어 오류가 난다. 항상 `(조건1) & (조건2)` 형태로 쓴다.
- **NumPy 슬라이스 뷰(View) 수정으로 원본 오염**: `sub = arr[:, 0]`을 수정하면 원본 `arr`도 함께 바뀐다. 훈련 데이터 일부를 가공할 때는 `.copy()`로 명시적 복사를 습관화한다.

</div>

<aside class="supplement">

**보충 설명.** 1차원 NumPy 배열 `v`의 shape은 `(N,)`이며 전치 `v.T`를 해도 여전히 `(N,)`이다. 열 벡터 `(N, 1)`이나 행 벡터 `(1, N)`가 필요하면 `v.reshape(-1, 1)`이나 `v[:, np.newaxis]`로 명시적으로 2차원화해야 한다.

</aside>

## 핵심 요약

- Python 4대 컨테이너는 `list`(순서 O, <mark>가변</mark>), `tuple`(순서 O, 불변), `dict`(키-값 매핑), `set`(중복 없는 집합)이며, 리스트 컴프리헨션과 클래스 구조가 ML 코드의 바탕을 이룬다.
- NumPy는 연속 메모리 `ndarray`로 고속 <mark>벡터 연산</mark>을 하며, `*`는 원소별 곱, `@`/`np.dot`은 행렬 곱이고 `(M, N)`에서 `axis=0`은 열별 집계 `(N,)`, `axis=1`은 행별 집계 `(M,)`다.
- Pandas `DataFrame`에서 `loc`은 <mark>라벨 기반</mark>(끝점 포함), `iloc`은 정수 위치 기반(끝점 제외) 선택이며, 복합 조건은 괄호와 `&`, `|`, `~`를 사용한다.
- Matplotlib은 `Figure`(도화지)와 `Axes`(<mark>좌표축</mark>) 구조(`fig, ax = plt.subplots()`)로 분포와 학습 결과를 시각화한다.

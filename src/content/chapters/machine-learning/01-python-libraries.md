---
title: 1 Python과 라이브러리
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

- Python의 list, tuple, dict, set 차이와 슬라이싱, 리스트 컴프리헨션을 활용할 수 있다.
- NumPy 배열의 `shape`, `ndim`, 행렬 곱(`dot`/`@`), `axis=0`과 `axis=1` 연산 방향을 정확히 구분할 수 있다.
- Pandas의 `Series`와 `DataFrame`에서 `loc`, `iloc`, 불리언 인덱싱과 `.to_numpy()` 변환을 사용할 수 있다.
- Matplotlib의 Figure와 Axes 기반 시각화(`plot`, `scatter`, `subplots`) 흐름을 작성할 수 있다.

## 핵심 개념

### Python 기초와 자료구조

머신러닝 실습은 Anaconda, Jupyter Notebook, 또는 GPU를 지원하는 Google Colab 환경에서 Python으로 진행한다. Python의 4대 내장 컨테이너는 순서 유지, 변경 가능성(mutability), 중복 허용 여부로 구분된다.

| 컨테이너 | 표기 예시 | 순서 | 변경 가능 | 중복 허용 | 주요 용도 |
|---|---|---|---|---|---|
| `list` | `[1, 2, 3]` | O | O | O | 순서 있는 데이터 목록, 슬라이싱 `a[n:m]` (`n`부터 `m-1`) |
| `tuple` | `(1, 2, 3)` | O | X | O | 수정되면 안 되는 고정 쌍(예: 배열 `shape`) |
| `dict` | `{"k": 1}` | O (3.7+) | O | 키 중복 X | `<key: value>` 매핑, 하이퍼파라미터 설정 |
| `set` | `{1, 2, 3}` | X | O | X | 중복 제거, 집합 연산(교집합/합집합) |

리스트 컴프리헨션(`[x * 2 for x in nums if x > 0]`)을 쓰면 반복문과 조건문을 한 줄로 간결하게 표현할 수 있다. 또한 클래스는 속성(attribute)과 메서드(method)를 묶는 추상화 도구이며, Scikit-learn과 TensorFlow의 모델 객체가 모두 클래스 인스턴스로 동작한다.

<p class="source">근거: ml-01, 2-26쪽. ml-15, 실습 환경 소개</p>

### NumPy 다차원 배열과 축(Axis)

Python 기본 리스트는 원소별 벡터 연산을 직접 지원하지 않고 반복문 속도가 느리다. **NumPy**는 연속 메모리에 같은 타입의 수치를 저장하는 `ndarray`를 제공해 고속 선형대수 연산을 수행한다.

![NumPy 2차원 배열 axis=0(열 방향) vs axis=1(행 방향) 집계와 브로드캐스팅·Pandas/Matplotlib 생태계](../../../assets/chapters/machine-learning/01-python-libraries.svg)

- **생성 및 형태**: `np.array()`, `np.arange()`, `np.zeros()`, `np.ones()`, `np.random.rand()`(균일 분포 $[0,1)$), `np.random.randn()`(표준정규분포), `reshape()`, `ndim`, `shape`.
- **연산 구분**: `*`는 **원소별 곱(element-wise)**이고, 행렬 곱(내적)은 `np.dot(A, B)` 또는 `A @ B`다. 전치는 `A.T`다.
- **결합**: `np.vstack()`(수직으로 행 쌓기), `np.hstack()`(수평으로 열 붙이기).
- **축(`axis`) 규칙**: 2차원 행렬 형태 `(M, N)`(행 $M$개, 열 $N$개)에서
  - **`axis=0`**: 행 방향(위에서 아래로)을 따라 집계하므로 **열마다 1개 값**(길이 $N$)이 나온다.
  - **`axis=1`**: 열 방향(왼쪽에서 오른쪽으로)을 따라 집계하므로 **행마다 1개 값**(길이 $M$)이 나온다.

<p class="source">근거: ml-01, 27-36쪽. ml-16, 1주차 NumPy 실습</p>

### Pandas DataFrame과 Matplotlib 시각화

**Pandas**는 표 형식 데이터 처리를 위해 1차원 `Series`와 2차원 `DataFrame`을 제공한다. `pd.read_csv()`로 데이터를 읽고 `head()`, `describe()`로 요약 통계를 확인한다.

- **`loc[행_라벨, 열_라벨]`**: 이름(라벨) 기반 선택. 슬라이싱 끝점을 **포함**한다.
- **`iloc[행_번호, 열_번호]`**: 0부터 시작하는 정수 위치 기반 선택. Python 리스트처럼 슬라이싱 끝점을 **제외**한다.
- **불리언 인덱싱**: `df[df["score"] >= 80]`처럼 조건식으로 행을 필터링한다.
- **NumPy 변환**: 머신러닝 모델 입력으로 넘길 때 `df.values` 또는 `df.to_numpy()`를 사용한다.

**Matplotlib**은 `plt.plot(x, y)` 같은 pyplot 인터페이스와 `fig, ax = plt.subplots()` 같은 명시적 객체 지향 인터페이스를 통해 선 그래프, 산점도(`scatter`), 히스토그램(`hist`), 다중 서브플롯을 그린다.

<p class="source">근거: ml-01, 37-66쪽. ml-23, 1주차 Pandas 및 Matplotlib 실습</p>

<aside class="supplement">

**보충 설명.** NumPy의 **브로드캐스팅(Broadcasting)**은 두 배열의 크기가 달라도 뒤쪽 축부터 크기가 같거나 한쪽이 1이면 자동으로 차원을 확장해 연산하는 규칙이다. 예를 들어 형태 `(4, 3)` 행렬에서 열별 평균 벡터 `(3,)`을 빼면 각 행에서 자동으로 열별 평균이 빠져 표준화 코드가 한 줄로 끝난다.

</aside>

## 풀이 예제

### 예제 1: NumPy `axis=0` vs `axis=1` 및 행렬 곱 계산

행렬 $A$와 $B$가 다음과 같이 주어졌을 때 연산 결과를 구하자.

```python
import numpy as np

A = np.array([[2, 4, 6],
              [1, 3, 5]])   # shape: (2, 3)
B = np.array([[1, 0],
              [2, 1],
              [0, 3]])      # shape: (3, 2)
```

1. `A.sum(axis=0)`: 행 방향(세로)으로 합산 -> `[2+1, 4+3, 6+5] = [3, 7, 11]`, shape `(3,)`.
2. `A.mean(axis=1)`: 열 방향(가로)으로 평균 -> `[(2+4+6)/3, (1+3+5)/3] = [4.0, 3.0]`, shape `(2,)`.
3. `A @ B` (행렬 곱, `(2, 3) @ (3, 2) -> (2, 2)`):
   - `(0, 0)`: $2\cdot 1 + 4\cdot 2 + 6\cdot 0 = 10$
   - `(0, 1)`: $2\cdot 0 + 4\cdot 1 + 6\cdot 3 = 22$
   - `(1, 0)`: $1\cdot 1 + 3\cdot 2 + 5\cdot 0 = 7$
   - `(1, 1)`: $1\cdot 0 + 3\cdot 1 + 5\cdot 3 = 18$
   - 결과: `[[10, 22], [7, 18]]`.

### 예제 2: Pandas `loc` vs `iloc`과 불리언 필터링

학생 점수표 `df`의 인덱스가 `["s1", "s2", "s3", "s4"]`, 열이 `["math", "eng"]`이고 값이 각각 `(90, 80)`, `(70, 85)`, `(85, 95)`, `(60, 75)`이다.

1. `df.loc["s1":"s3", "math"]`: 라벨 슬라이싱은 끝점 `"s3"`을 **포함**하므로 `90, 70, 85` (3개)를 반환한다.
2. `df.iloc[0:2, 1]`: 위치 슬라이싱은 끝점 `2`를 **제외**하므로 0번, 1번 행의 1번 열(`eng`)인 `80, 85` (2개)를 반환한다.
3. `df[(df["math"] >= 80) & (df["eng"] >= 90)]`: 두 조건을 모두 만족하는 `"s3"` 행만 추출된다. Pandas 조건 결합에서는 `and`가 아니라 비트 연산자 `&`와 괄호를 써야 한다.

<p class="source">근거: ml-01, 32-36쪽 및 42-45쪽. 배열과 데이터 표는 새로 구성</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: NumPy 슬라이싱(`sub = arr[0:2]`)은 복사본이 아니라 원본 메모리를 공유하는 **뷰(view)**를 반환한다. `sub[0] = 99`로 바꾸면 원본 `arr`도 바뀌므로, 독립 복사본이 필요하면 반드시 `.copy()`를 호출한다.

</aside>

## 자주 틀리는 부분

- **NumPy `*`와 `@`/`dot` 혼동**: 2차원 배열에서 `A * B`는 행렬 곱이 아니라 같은 위치 원소끼리 곱하는 아다마르 곱이다.
- **`axis=0`을 가로(행) 합계로 착각**: `axis=0`은 0번 축(행 인덱스)을 따라 내려가며 축소(collapse)하므로 결과는 **각 열의 합계**다.
- **Pandas `loc`과 `iloc`의 끝점 포함 여부 혼동**: `loc["a":"c"]`는 `"c"`를 포함하지만, `iloc[0:2]`는 `2`를 포함하지 않는다.
- **Pandas 불리언 결합에 `and`/`or` 사용**: Series끼리 논리 연산할 때 Python의 `and`/`or`를 쓰면 `ValueError`가 난다. 각 조건을 괄호로 감싸고 `&`, `|`, `~`를 써야 한다.

<aside class="supplement">

**보충 설명.** 1차원 NumPy 배열 `v`의 shape은 `(N,)`이며 전치 `v.T`를 해도 여전히 `(N,)`이다. 열 벡터 `(N, 1)`이나 행 벡터 `(1, N)`가 필요하면 `v.reshape(-1, 1)`이나 `v[:, np.newaxis]`로 명시적으로 2차원화해야 한다.

</aside>

## 핵심 요약

- Python 기본 컨테이너 중 `list`는 가변 시퀀스, `tuple`은 불변 시퀀스, `dict`는 키-값 매핑, `set`은 중복 없는 집합이다.
- NumPy는 `*`로 원소별 곱, `@`/`np.dot`으로 행렬 곱을 수행하며, `(M, N)` 배열에서 `axis=0`은 열별 집계, `axis=1`은 행별 집계다.
- Pandas `DataFrame`에서 `loc`은 라벨 기반(끝점 포함), `iloc`은 정수 위치 기반(끝점 제외) 선택이다.
- Matplotlib의 `fig, ax = plt.subplots()` 구조로 데이터를 시각화해 분포와 모델 경계를 점검한다.


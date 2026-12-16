---
title: "코딩 테스트: 이진 탐색"
subject: extras
order: 6
summary: 정렬된 배열의 이진 탐색, bisect 모듈, 값을 이진 탐색으로 정하는 파라메트릭 서치를 정리한다.
coverage: mixed
sources:
  - { id: ext-01 }
---

## 이 단원에서 배울 것

- 정렬된 배열에서 이진 탐색을 반복문과 재귀로 구현하고 `O(log N)`의 이유를 설명할 수 있다.
- `bisect_left`, `bisect_right`로 값의 위치와 개수를 구할 수 있다.
- 답의 범위를 이진 탐색하는 파라메트릭 서치로 최적화 문제를 결정 문제로 바꿔 풀 수 있다.

## 핵심 개념

### 이진 탐색

정렬된 배열에서 찾는 값과 중간 값을 비교해 탐색 범위를 절반으로 줄여 간다. 탐색 범위가 `N`에서 1이 될 때까지 걸리는 횟수가 `log2 N`이므로 `O(log N)`이다. `N = 10^9`이어도 약 30번이다. 배열이 정렬되어 있어야 한다.

```python
def binary_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        elif a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

종료 조건과 경계 갱신(`mid ± 1`)을 틀리면 무한 루프가 되거나 값을 놓친다. 범위가 매우 커서 `lo + hi`가 넘칠 수 있는 언어에서는 `lo + (hi - lo) // 2`를 쓴다(파이썬은 정수가 커져도 문제없다).

<p class="source">근거: ext-01, 이진 탐색 알고리즘의 동작과 시간 복잡도 설명</p>

### bisect 모듈

`bisect_left(a, x)`는 `x`를 넣을 수 있는 가장 왼쪽 위치, `bisect_right(a, x)`는 가장 오른쪽 위치를 돌려준다. 값 `x`의 개수는 두 값의 차이이다.

```python
from bisect import bisect_left, bisect_right
a = [1, 2, 2, 2, 5, 8]
print(bisect_left(a, 2), bisect_right(a, 2))     # 1 4
print(bisect_right(a, 2) - bisect_left(a, 2))    # 3 (2의 개수)
print(bisect_right(a, 6) - bisect_left(a, 3))    # [3, 6] 범위 원소 수 = 5 - 4 = 1
```

값이 구간 `[lo, hi]`에 속하는 원소의 개수는 `bisect_right(a, hi) - bisect_left(a, lo)`이다.

<p class="source">근거: ext-01, 정렬된 배열에서 특정 값의 개수 구하기 유형과 bisect 활용</p>

### 파라메트릭 서치

"조건을 만족하는 최댓값(최솟값)"을 구하는 문제를 "이 값이 조건을 만족하는가"라는 결정 문제로 바꿔 이진 탐색한다. 조건이 한 방향으로만 바뀔 때(단조성) 적용된다.

![이진 탐색 구간 축소(O(log N)), bisect_left/right 개수 계산 및 파라메트릭 서치(결정 문제 변환) 구조](../../../assets/chapters/extras/06-ct-binary-search.svg)

예: 길이가 다른 `N`개의 끈을 같은 길이 `L`로 잘라 최소 `K`개를 만들 때 가능한 최대 `L`.

```python
def max_len(ropes, k):
    lo, hi = 1, max(ropes)
    best = 0
    while lo <= hi:
        mid = (lo + hi) // 2
        pieces = sum(r // mid for r in ropes)
        if pieces >= k:           # 가능: 더 길게 시도
            best = mid
            lo = mid + 1
        else:                     # 불가능: 더 짧게
            hi = mid - 1
    return best
```

`L`이 길어질수록 조각 수는 줄어드는 단조성이 있으므로 이진 탐색이 가능하다. 총 시간은 `O(N log(max))`이다.

<p class="source">근거: ext-01, 파라메트릭 서치 개념과 최댓값 탐색 유형 접근 방식</p>

<aside class="supplement">

**보충 설명.** 아래 예제의 숫자는 모두 새로 만들었다. 파라메트릭 서치 문제는 탐색 범위의 양 끝과 정답 갱신 방향을 먼저 정하면 구현이 쉬워진다.

</aside>

## 풀이 예제

### 예제 1: 이진 탐색 추적

`a = [2, 5, 8, 12, 16, 23, 38]`에서 `23`을 찾는다.

1. `lo=0, hi=6`, `mid=3`, `a[3]=12 < 23`이므로 `lo=4`.
2. `mid=5`, `a[5]=23`이므로 인덱스 5를 반환한다. 비교 횟수는 2번이다.

### 예제 2: 개수 세기

`a = [1, 3, 3, 3, 3, 7, 9]`에서 `3`의 개수는 `bisect_right(a,3) - bisect_left(a,3) = 5 - 1 = 4`이다. `[2, 7]` 범위 원소는 `bisect_right(a,7) - bisect_left(a,2) = 6 - 1 = 5`개이다.

### 예제 3: 끈 자르기

끈 길이 `[7, 11, 9]`, 최소 `K = 7`조각이 필요하다.

1. `L = 3`이면 `2 + 3 + 3 = 8`조각으로 가능.
2. `L = 4`이면 `1 + 2 + 2 = 5`조각으로 불가능.
3. `L = 3`보다 커서 가능한 값이 없으므로 최대 길이는 `3`이다.

<aside class="supplement">

**보충 설명.** 위 예제의 수치와 문장은 모두 새로 만든 것이다.

</aside>

## 자주 틀리는 부분

- **정렬 전제**: 정렬되지 않은 배열에 이진 탐색을 쓰면 틀린다.
- **경계 갱신**: `lo = mid`, `hi = mid`처럼 `±1` 없이 갱신하면 무한 루프가 날 수 있다.
- **`bisect_left`와 `right` 혼동**: 같은 값이 여럿일 때 위치가 다르다.
- **단조성 확인**: 결정 문제가 한 방향으로만 바뀌지 않으면 파라메트릭 서치를 쓸 수 없다.
- **정답 저장**: 가능한 경우마다 `best`를 갱신해야 마지막 `mid`가 정답이라고 착각하지 않는다.

<aside class="supplement">

**보충 설명.** 정렬된 배열에서 "합이 K인 두 수" 같은 문제는 이진 탐색 대신 투 포인터로 `O(N)`에 풀 수도 있다.

</aside>

## 핵심 요약

- 이진 탐색은 정렬된 배열에서 범위를 절반씩 줄여 `O(log N)`에 값을 찾는다.
- `bisect_left`, `bisect_right`로 위치와 개수를 간단히 구한다.
- 파라메트릭 서치는 최적화 문제를 단조성이 있는 결정 문제로 바꿔 이진 탐색으로 푼다.


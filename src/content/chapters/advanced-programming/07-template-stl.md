---
title: Template과 STL
subject: advanced-programming
order: 7
summary: 함수와 클래스 템플릿, STL의 vector, map, set과 반복자, 알고리즘 함수를 새 예제로 정리한다.
coverage: supplement
sources: []
---

## 이 단원에서 배울 것

- 함수 템플릿과 클래스 템플릿을 정의하고 사용할 수 있다.
- `vector`, `map`, `set`, `pair`의 특징과 시간 복잡도를 구별할 수 있다.
- 반복자와 `sort`, `find`, 람다 비교자를 써서 컨테이너를 처리할 수 있다.

## 핵심 개념

### 템플릿

템플릿은 자료형을 매개변수로 받는 코드 틀이다. 컴파일러가 사용되는 자료형마다 실제 함수를 만들어 낸다.

```cpp
template <typename T>
T maxOf(T a, T b) { return a > b ? a : b; }

template <typename T>
class Box {
    T v;
public:
    Box(T v) : v(v) {}
    T get() const { return v; }
};

maxOf(3, 7);            // T = int
maxOf(2.5, 1.0);        // T = double
Box<string> b("hi");    // 클래스 템플릿은 자료형을 명시
```

`maxOf(3, 2.5)`는 `T`를 하나로 정할 수 없어 오류다. 템플릿 코드는 헤더에 정의를 두어야 컴파일러가 인스턴스를 만들 수 있다.

<aside class="supplement">

**보충 설명.** 이 단원은 제공된 과제 범위 밖이라 교과 순서에 따라 새로 작성했다.

</aside>

### 주요 컨테이너

| 컨테이너 | 특징 | 주요 비용 |
|---|---|---|
| `vector<T>` | 동적 배열, 연속 메모리 | 끝 삽입 평균 `O(1)`, 임의 접근 `O(1)`, 중간 삽입 `O(n)` |
| `map<K,V>` | 키 정렬, 균형 트리 | 탐색, 삽입 `O(log n)` |
| `set<T>` | 중복 없는 정렬 집합 | `O(log n)` |
| `unordered_map` | 해시 테이블 | 평균 `O(1)` |
| `pair<A,B>` | 두 값 묶음 | `first`, `second` |

```cpp
vector<int> v = {5, 2, 9};
v.push_back(1);
map<string, int> score;
score["kim"] = 80;            // 없는 키는 0으로 만들어진다
for (auto &kv : score) cout << kv.first << kv.second;
```

`map`의 `operator[]`는 없는 키를 새로 만든다. 존재만 확인하려면 `count`나 `find`를 쓴다.

![C++ 템플릿 일반화와 STL 3대 축(컨테이너, 반복자, 알고리즘) 구조 및 복잡도 비교](../../../assets/chapters/advanced-programming/07-template-stl.svg)

<aside class="supplement">

**보충 설명.** `vector`가 용량을 넘으면 더 큰 메모리를 새로 잡고 복사하므로 그때 기존 반복자와 참조가 무효가 된다.

</aside>

### 반복자와 알고리즘

반복자는 컨테이너의 위치를 가리키는 포인터 비슷한 객체다. `begin()`은 첫 원소, `end()`는 마지막 다음 위치다. `<algorithm>`의 함수는 반복자 구간 `[first, last)`에서 동작한다.

```cpp
#include <algorithm>
vector<int> v = {5, 2, 9, 1};
sort(v.begin(), v.end());                          // 1 2 5 9
sort(v.begin(), v.end(), [](int a, int b){ return a > b; });  // 내림차순
auto it = find(v.begin(), v.end(), 5);
if (it != v.end()) cout << (it - v.begin());       // 위치
int c = count_if(v.begin(), v.end(), [](int x){ return x > 3; });
```

`sort`는 평균 `O(n log n)`이고 임의 접근 반복자가 필요하다. 이진 탐색 `binary_search`, `lower_bound`는 정렬된 구간에서 `O(log n)`이다.

<aside class="supplement">

**보충 설명.** 범위 기반 `for (auto x : v)`는 복사본을, `for (auto &x : v)`는 원본을 다룬다.

</aside>

## 풀이 예제

### 예제 1: 단어 빈도

```cpp
vector<string> w = {"a","b","a","c","a","b"};
map<string,int> f;
for (auto &s : w) f[s]++;
```

`f`는 `a:3, b:2, c:1` 순으로 키 사전순 정렬되어 있다. 가장 많이 나온 단어는 `a`이다.

### 예제 2: 사용자 정의 정렬

`pair<string,int>` 목록을 점수 내림차순, 같으면 이름 오름차순으로 정렬한다.

```cpp
sort(p.begin(), p.end(), [](auto &a, auto &b){
    if (a.second != b.second) return a.second > b.second;
    return a.first < b.first;
});
```

`{("lee",70),("kim",90),("park",70)}`은 `kim 90, lee 70, park 70` 순이 된다.

### 예제 3: 템플릿 함수 추정

`template<typename T> T add(T a, T b)`에서 `add(1, 2)`는 `T=int`로 3, `add(1.5, 2.0)`는 `T=double`로 3.5이다. `add(1, 2.0)`은 `T`가 충돌해 오류다. `add<double>(1, 2.0)`처럼 명시하면 통과한다.

<aside class="supplement">

**보충 설명.** 세 예제 모두 새로 만든 값이다.

</aside>

## 자주 틀리는 부분

- **`end()`의 의미**: 마지막 원소가 아니라 그 다음 위치라 역참조하면 안 된다.
- **반복자 무효화**: 순회 중 `vector`에 `push_back`을 하면 반복자가 무효가 될 수 있다.
- **`map[]` 부작용**: 읽기만 하려 해도 없는 키가 추가된다.
- **`sort`와 `list`**: `list`는 임의 접근이 안 되므로 `list::sort`를 쓴다.
- **람다 비교자의 엄격한 약순서**: `<=` 같은 비교는 정의되지 않은 동작을 부를 수 있다. `<` 또는 `>`를 쓴다.

<aside class="supplement">

**보충 설명.** C++20의 `std::ranges::sort(v)`처럼 구간 전체를 넘기는 방식도 있다.

</aside>

## 핵심 요약

- 템플릿은 자료형에 독립적인 함수와 클래스를 만들어 컴파일러가 인스턴스를 생성한다.
- `vector`, `map`, `set`, `unordered_map`은 용도에 따라 비용이 다르므로 알맞게 고른다.
- 반복자 구간과 알고리즘, 람다를 조합해 정렬과 탐색을 간결하게 쓴다.


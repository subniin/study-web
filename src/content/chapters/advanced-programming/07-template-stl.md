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

두 값 중 큰 값을 돌려주는 함수가 필요할 때 함수 오버로딩만 쓰면 `maxOf(int, int)`, `maxOf(double, double)`, `maxOf(string, string)`처럼 논리는 100% 똑같은 코드를 자료형마다 복붙해야 한다.

<div class="callout callout--def" data-label="정의">

<mark>**템플릿(template)**</mark>은 알고리즘이나 자료구조의 논리를 한 번만 적고, 자료형 `T`를 매개변수로 열어 두는 <mark>일반화 프로그래밍(generic programming)</mark> 도구다.

</div>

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

maxOf(3, 7);            // T = int 자동 추론 -> 컴파일러가 int 버전 생성
maxOf(2.5, 1.0);        // T = double 자동 추론 -> double 버전 생성
maxOf<double>(3, 2.5);  // 서로 다른 타입일 때는 <double> 명시 필요
Box<string> b("hi");    // 클래스 템플릿은 자료형을 명시 (C++17부터는 CTAD로 생략 가능)
```

템플릿이 도는 원리는 <mark>컴파일 시점 인스턴스화(instantiation)</mark>다. 템플릿 자체는 실행 코드가 아니라 "코드를 찍어 내는 설계도"다. 소스 코드에서 `maxOf(3, 7)`을 만나면 컴파일러가 그때 비로소 `int maxOf(int, int)` 함수를 실제 기계어로 찍어 낸다. 이 원리 때문에 다음 두 가지 규칙이 자연스럽게 따라온다.

1. <dfn>타입 추론 충돌</dfn>: `maxOf(3, 2.5)`는 첫 인자에서 `T = int`, 둘째 인자에서 `T = double`로 추론되어 모순이 생긴다. 템플릿은 일반 함수와 달리 암시적 형 변환을 먼저 시도하지 않으므로, `maxOf<double>(3, 2.5)`처럼 타입을 명시하거나 템플릿 매개변수를 둘(`template <typename T, typename U>`)로 분리해야 한다.
2. <dfn>헤더 정의 원칙</dfn>: 컴파일러가 호출 지점에서 구체 코드를 생성하려면 템플릿의 선언뿐 아니라 <dfn>전체 본문(정의)</dfn>까지 볼 수 있어야 한다. 따라서 일반 함수와 달리 템플릿 구현은 `.cpp`로 분리하지 않고 헤더 파일(`.h`/`.hpp`) 안에 함께 둔다.

<aside class="supplement">

**보충 설명.** 이 단원은 제공된 과제 범위 밖이라 교과 순서에 따라 새로 작성했다.

</aside>

### 주요 컨테이너

<div class="callout callout--def" data-label="정의">

<mark>**STL(Standard Template Library)**</mark>은 템플릿으로 만든 C++ 표준 자료구조와 알고리즘 모음이다. <mark>컨테이너, 반복자, 알고리즘</mark> 세 축으로 나뉜다.

</div>

컨테이너와 알고리즘이 직접 결합되지 않고 반복자라는 공통 인터페이스를 사이에 두기 때문에, 컨테이너 $M$종과 알고리즘 $N$종을 $M \times N$개가 아니라 $M + N$개의 코드만으로 자유롭게 조합할 수 있다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. STL의 세 축</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>Container</b><span>vector, list</span></li>
<li><b>Iterator</b><span>순회</span></li>
<li><b>Algorithm</b><span>sort, find</span></li>
</ol>
</div>
<figcaption>template <typename T>로 만든 제네릭 코드를 컴파일할 때 타입별로 만든다. 반복자가 컨테이너와 알고리즘을 이어 준다. end()는 마지막 원소 다음을 가리키는 반열린 구간이다. 컨테이너에는 map, set도 있다. 반복자는 [first, last) 구간을 순회한다.</figcaption>
</figure>

실전에서 가장 자주 쓰는 컨테이너의 내부 구조와 시간 복잡도를 비교하면 다음과 같다.

<div class="callout callout--key" data-label="핵심">

| 컨테이너 | 내부 자료구조 | 정렬 여부 / 중복 | 탐색 | 삽입 / 삭제 | 주 용도 |
|---|---|---|---|---|---|
| `vector<T>` | 연속 동적 배열 | 삽입 순 / 중복 허용 | 임의 접근 $O(1)$, 선형 탐색 $O(n)$ | 끝 분할상환 $O(1)$, 중간 $O(n)$ | 기본 배열 대체(90% 상황) |
| `map<K, V>` | 레드-블랙 트리 (균형 BST) | 키 오름차순 / 키 중복 불가 | $O(\log n)$ | $O(\log n)$ | 정렬된 키-값 사전, 범위 검색 |
| `set<T>` | 레드-블랙 트리 | 오름차순 / 중복 불가 | $O(\log n)$ | $O(\log n)$ | 중복 제거, 정렬 집합 유지 |
| `unordered_map<K, V>` | 해시 테이블 | 순서 없음 / 키 중복 불가 | 평균 $O(1)$, 최악 $O(n)$ | 평균 $O(1)$ | 정렬 불필요한 고속 조회 |
| `pair<A, B>` | 두 값 묶음 구조체 | 사전순 비교 지원 | `first`, `second` $O(1)$ | 해당 없음 | 좌표, `(이름, 점수)` 쌍 표현 |

</div>

```cpp
vector<int> v = {5, 2, 9};
v.push_back(1);                          // 끝 추가: {5, 2, 9, 1}
cout << v.size() << ' ' << v.capacity(); // 실제 원소 수 vs 확보된 용량

map<string, int> score;
score["kim"] = 80;                       // 키 "kim"이 없으면 0으로 생성 후 80 대입
if (score.count("lee") > 0) {            // 존재 확인만 할 때는 [] 대신 count/find 사용
    cout << score.at("lee");
}
for (const auto &kv : score) {           // kv는 pair<const string, int>
    cout << kv.first << ": " << kv.second << '\n';
}
```

- <dfn>`vector`의 재할당 원리</dfn>: `vector`는 원소를 연속 메모리에 저장한다. `size() == capacity()`인 상태에서 `push_back`이 호출되면 현재 용량의 약 1.5~2배 크기 메모리를 힙에 새로 잡고 기존 원소를 모두 옮긴 뒤 옛 메모리를 해제한다. 덕분에 가끔 $O(n)$ 복사가 일어나더라도 전체 평균(분할상환) 끝 삽입 비용은 $O(1)$이다. 미리 개수를 안다면 `v.reserve(n)`으로 재할당을 원천 방지할 수 있다.
- <dfn>`map::operator[]` 주의</dfn>: `if (score["lee"] == 0)`처럼 조회 목적으로 `[]`를 쓰면 `"lee"`가 없을 때 `{"lee", 0}` 엔트리를 <dfn>맵에 새로 삽입</dfn>해 버린다. 단순 존재 확인은 `score.find("lee") != score.end()` 또는 `score.count("lee")`를 써야 한다.

<aside class="supplement">

**보충 설명.** `vector`가 용량을 넘으면 더 큰 메모리를 새로 잡고 복사하므로 그때 기존 반복자와 참조가 무효가 된다.

</aside>

### 반복자와 알고리즘

<dfn>반복자(iterator)</dfn>는 컨테이너 내부의 원소를 가리키고 이동하는 포인터의 일반화다. STL 알고리즘은 모두 <mark>반열린 구간 [first, last)</mark>를 받는다.

즉 `begin()`은 첫 번째 원소를 가리키고, `end()`는 마지막 원소가 아니라 <mark>past-the-end</mark>, 곧 마지막 바로 다음의 빈 자리를 가리킨다.

반열린 구간을 쓰면 빈 컨테이너가 `begin() == end()`로 깔끔하게 표현되고, 구간 길이가 `end() - begin()`으로 딱 떨어지며, 탐색 실패 시 반환할 표준 신호(`end()`)가 자동으로 확보된다.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

vector<int> v = {5, 2, 9, 1};
sort(v.begin(), v.end());                                     // 오름차순: 1 2 5 9
sort(v.begin(), v.end(), [](int a, int b) { return a > b; }); // 내림차순: 9 5 2 1

auto it = find(v.begin(), v.end(), 5);
if (it != v.end()) cout << (it - v.begin()) << '\n';          // 인덱스 1 출력

int c = count_if(v.begin(), v.end(), [](int x) { return x > 3; }); // 9, 5 -> 2
```

- <dfn>람다 표현식(`[캡처](매개변수) { 본문 }`)</dfn>: 정렬 기준이나 필터 조건처럼 한 번만 쓰고 버릴 작은 함수를 제자리에서 정의하는 익명 함수다. `[&]`는 바깥 변수를 참조로, `[=]`는 값으로 캡처한다.
- <dfn>반복자 범주와 알고리즘 제약</dfn>: `vector`와 `deque`는 `it + 5`처럼 임의 점프가 가능한 <dfn>임의 접근 반복자</dfn>를 제공하므로 `std::sort`($O(n \log n)$)를 쓸 수 있다. 반면 연결 리스트인 `std::list`는 앞뒤로 한 칸씩만 가는 양방향 반복자뿐이므로 `std::sort`에 넘기면 컴파일 오류가 나며 전용 멤버 함수 `lst.sort()`를 써야 한다.
- <dfn>이진 탐색 계열</dfn>: 정렬된 구간에서는 `binary_search(first, last, val)`로 있는지 확인한다. `lower_bound`는 <mark>val 이상인 첫 위치</mark>를, `upper_bound`는 val보다 큰 첫 위치를 $O(\log n)$에 찾는다. 정렬된 배열에서 값 `x`의 개수는 `upper_bound(...) - lower_bound(...)`로 구한다.

<aside class="supplement">

**보충 설명.** 범위 기반 `for (auto x : v)`는 복사본을, `for (auto &x : v)`는 원본을 다룬다.

</aside>

## 풀이 예제

### 예제 1: `map`을 이용한 단어 빈도 계산과 최빈값 찾기

<div class="callout callout--ex" data-label="풀이">

```cpp
vector<string> words = {"apple", "banana", "apple", "cherry", "apple", "banana"};
map<string, int> freq;
for (const auto &w : words) freq[w]++;

string bestWord;
int bestCnt = 0;
for (const auto &[word, cnt] : freq) {
    cout << word << ": " << cnt << '\n';
    if (cnt > bestCnt) {
        bestCnt = cnt;
        bestWord = word;
    }
}
cout << "최빈 단어: " << bestWord << " (" << bestCnt << "회)\n";
```

1. `freq["apple"]++`가 처음 불리면 `{"apple", 0}`이 생성된 뒤 `1`로 증가한다.
2. 순회가 끝나면 `map`은 키를 사전순으로 유지하므로 `apple: 3`, `banana: 2`, `cherry: 1` 순으로 저장된다.
3. 최빈 단어는 `apple (3회)`이다. 만약 동점일 때 사전순으로 앞선 단어를 고르고 싶다면 `map`이 이미 오름차순이므로 `cnt > bestCnt`(엄격 부등호)만 써도 자동으로 해결된다.

</div>

### 예제 2: 다중 기준 사용자 정의 정렬 (`pair` + 람다)

<div class="callout callout--ex" data-label="풀이">

`pair<string, int>` 목록 `(이름, 점수)`를 점수 내림차순, 점수가 같으면 이름 오름차순으로 정렬해 보자.

```cpp
vector<pair<string, int>> p = {{"lee", 70}, {"kim", 90}, {"park", 70}};
sort(p.begin(), p.end(), [](const auto &a, const auto &b) {
    if (a.second != b.second) return a.second > b.second; // 점수 내림차순
    return a.first < b.first;                             // 동점 시 이름 오름차순
});
```

- 비교자 `comp(a, b)`는 "`a`가 `b`보다 앞에 와야 하면 `true`"를 반환하도록 설계한다.
- `kim(90)`은 `lee(70)`, `park(70)`보다 점수가 크므로 맨 앞으로 간다.
- `lee(70)`과 `park(70)`은 점수가 같으므로 `a.first < b.first`를 비교해 `"lee" < "park"`가 참이 되어 `lee`가 `park`보다 앞에 온다.
- 최종 순서: `("kim", 90)`, `("lee", 70)`, `("park", 70)`.

</div>

### 예제 3: 함수 템플릿의 타입 추론과 명시적 지정

<div class="callout callout--ex" data-label="풀이">

```cpp
template <typename T>
T add(T a, T b) { return a + b; }
```

- `add(1, 2)`: 두 인자가 모두 `int` → `T = int` 추론 → 반환 `3`.
- `add(1.5, 2.0)`: 두 인자가 모두 `double` → `T = double` 추론 → 반환 `3.5`.
- `add(1, 2.0)`: 첫 인자 `int`, 둘째 인자 `double`로 `T` 추론 충돌 → 컴파일 오류.
- `add<double>(1, 2.0)`: `T`를 `double`로 명시하면 추론 단계를 건너뛰고 첫 인자 `1`이 `1.0`으로 표준 변환되어 `3.0`을 반환한다.

</div>

<aside class="supplement">

보충 설명. 세 예제 모두 새로 만든 값이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **`end()` 역참조**: `v.end()`는 마지막 원소가 아니라 그 다음 빈 자리다. `*v.end()`를 읽거나 쓰면 즉시 미정의 동작이다. 마지막 원소는 `v.back()` 또는 `*(v.end() - 1)`로 접근한다(빈 벡터 검사 선행).
- **순회 중 반복자 무효화**: `for (auto it = v.begin(); it != v.end(); ++it)` 도중에 `v.push_back(...)`을 호출해 재할당이 일어나면 `it`와 `v.end()`가 옛 메모리를 가리키게 되어 프로그램이 망가진다. 원소를 지울 때는 `it = v.erase(it);`처럼 `erase`가 돌려주는 새 유효 반복자를 받아야 한다.
- **`map::operator[]`의 암묵적 삽입**: `const map`에서는 `m[key]` 자체가 컴파일 오류이며, 일반 `map`에서도 없는 키를 조회만 하려다 `0` 값이 끼어들어 `m.size()`가 늘어난다. 조회는 `find`/`count`/`at`을 쓴다.
- **<mark>엄격한 약순서(Strict Weak Ordering)</mark> 위반**: `sort` 비교자에서 `return a <= b;`처럼 등호를 넣으면 같은 원소끼리 `comp(x, x)`가 `true`가 되어 비반사성을 깬다. 이 경우 `std::sort` 내부 퀵정렬 파티션이 배열 경계를 넘어 크래시가 날 수 있다. 비교자는 반드시 `<` 또는 `>`만 쓴다.
- **범위 기반 `for`의 불필요한 복사**: `vector<string>`을 `for (auto s : v)`로 순회하면 매 반복마다 문자열이 통째로 복사된다. 읽기 전용이면 `for (const auto &s : v)`, 수정이 필요하면 `for (auto &s : v)`를 습관화한다.

</div>

<aside class="supplement">

**보충 설명.** C++20의 `std::ranges::sort(v)`처럼 구간 전체를 넘기는 방식도 있다.

</aside>

## 핵심 요약

- 템플릿은 자료형을 매개변수화해 컴파일 시점에 필요한 타입별 코드를 생성하며, 정의를 헤더에 두어야 한다.
- STL 컨테이너는 연속 배열(`vector`), 정렬 균형 트리(`map`/`set`), 해시(`unordered_map`)의 시간 복잡도와 특성을 구분해 선택한다.
- 반복자의 <mark>반열린 구간</mark> `[begin(), end())`와 `<algorithm>`, 람다(등호 없는 `<` 또는 `>`)를 묶어 짧고 빠른 코드를 쓴다.

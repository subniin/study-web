---
title: 동적 메모리
subject: advanced-programming
order: 5
summary: new와 delete, 배열 할당, 메모리 누수, 얕은 복사와 깊은 복사, 소멸자와 대입 연산자 정의를 정리한다.
coverage: supplement
sources: []
---

## 이 단원에서 배울 것

- `new`, `delete`, `new[]`, `delete[]`를 짝지어 쓰고 `malloc`과 차이를 설명할 수 있다.
- 메모리 누수, 해제 후 사용, 이중 해제의 원인을 구별할 수 있다.
- 포인터 멤버를 가진 클래스에서 소멸자, 복사 생성자, 대입 연산자를 정의해야 하는 이유를 설명할 수 있다.

## 핵심 개념

### new와 delete

지역 변수(`int arr[100];`)는 함수가 호출될 때 <dfn>스택(stack)</dfn> 영역에 놓였다가 함수가 끝나면 자동으로 사라진다. 스택은 빠르고 편리하지만 두 가지 한계가 있다. 첫째, 배열 크기를 컴파일 시점에 미리 확정해야 하므로 실행 중에 사용자가 입력한 크기 `n`만큼 배열을 잡기 어렵다.

둘째, 스택 용량은 보통 수 MB로 제한되어 큰 데이터를 담으면 스택 오버플로가 나고, 함수가 반환된 뒤에도 데이터를 계속 살려 둘 수 없다.

그래서 실행 중에 필요한 만큼 빌려 쓰고 다 쓰면 돌려주는 <mark>힙(heap, free store)</mark>이 있다. C++에서는 `new` 연산자로 힙 메모리를 할당하고, 사용이 끝나면 `delete` 연산자로 반납한다.

```cpp
int *p = new int(7);                    // 단일 int 할당 후 7로 초기화
int *a = new int[5]{1, 2, 3, 4, 5};     // 5칸 배열 할당 및 초기화
int *z = new int[5]();                  // 5칸 배열 할당 후 모두 0으로 초기화

delete p;                               // 단일 객체 해제
delete[] a;                             // 배열 해제 ([] 필수)
delete[] z;
p = nullptr; a = nullptr; z = nullptr;  // 댕글링 포인터 방지
```

`new`가 하는 일은 두 단계다. 힙에서 객체 크기만큼 메모리를 잡고, 클래스 타입이면 <mark>생성자를 자동 호출</mark>한다. `delete`는 먼저 <mark>소멸자를 자동 호출</mark>해 객체가 가진 자원을 정리한 뒤, 힙 메모리를 할당자에게 돌려준다.

`new[]`는 배열 길이 정보를 어딘가에 함께 기록해 두었다가 `delete[]` 시점에 모든 원소의 소멸자를 역순으로 호출한다.

C 언어의 `malloc`/`free`와 비교하면 차이가 분명하다.

| 비교 항목 | C (`malloc` / `free`) | C++ (`new` / `delete`) |
|---|---|---|
| 정체 | 라이브러리 함수 (`<cstdlib>`) | 언어 내장 연산자 |
| 크기 계산 | `sizeof(T) * n` 직접 계산 | 자료형 `T`를 보고 컴파일러가 자동 계산 |
| 반환형 | `void*` (명시적 캐스팅 필요) | 정확한 `T*` 반환 |
| 생성자 / 소멸자 | <dfn>호출하지 않음</dfn> (단순 바이트 대여) | <dfn>자동 호출</dfn> (객체 수명 주기 보장) |
| 할당 실패 시 | `NULL` 포인터 반환 | 기본적으로 `std::bad_alloc` 예외 발생 |
| 짝짓기 규칙 | `malloc` <-> `free` | `new` <-> `delete`, `new[]` <-> `delete[]` |

할당자와 해제자는 반드시 같은 계열과 형태를 짝지어야 한다. `new`로 잡은 메모리를 `free`로 풀거나, `new[]`로 잡은 배열을 `[]` 없이 `delete`하는 것은 모두 <mark>미정의 동작(Undefined Behavior)</mark>이다. 힙 메타데이터가 깨지거나 소멸자가 빠진다.

<aside class="supplement">

**보충 설명.** 이 단원은 제공된 과제 범위 밖이라 교과 순서에 따라 새로 작성했다. 현대 C++에서는 `unique_ptr`, `vector`가 해제를 대신해 주므로 직접 `new`를 쓰는 일이 줄었다.

</aside>

### 동적 메모리 오류

스택 변수와 달리 힙 메모리는 컴파일러가 자동으로 회수해 주지 않는다. 포인터 관리를 조금만 실수해도 치명적인 런타임 버그가 발생하며, 대표적인 네 가지 오류 유형은 다음과 같다.

| 오류 유형 | 발생 원인 | 결과 및 증상 | 예방 원칙 |
|---|---|---|---|
| <mark>메모리 누수(Memory Leak)</mark> | `delete` 없이 포인터 변수가 스코프를 벗어나거나 다른 주소로 덮임 | 회수 불가능한 힙 메모리가 계속 쌓여 장시간 실행 시 프로그램 강제 종료 | 모든 반환·예외 경로에서 해제 보장, 가급적 RAII(`vector`, `unique_ptr`) 사용 |
| <dfn>해제 후 사용(Use-After-Free)</dfn> | `delete p;` 뒤에도 `p`가 옛 주소를 가리키는 <mark>댕글링 포인터</mark>를 역참조 | 이미 다른 객체가 재사용 중인 메모리를 읽거나 망가뜨림(보안 취약점) | `delete` 직후 즉시 `p = nullptr;` 대입 |
| <mark>이중 해제(Double Free)</mark> | 같은 힙 주소를 두 번 이상 `delete` | 힙 관리 리스트가 파괴되어 즉시 크래시 | 소유권을 한 곳으로 제한, `delete` 후 `nullptr` 초기화(`delete nullptr`은 안전) |
| <dfn>범위 밖 접근 (Heap Buffer Overflow)</dfn> | `new int[5]`에서 `a[5]`나 `a[-1]` 접근 | 힙 청크 헤더나 인접 동적 객체 손상 | 인덱스 `0 <= i < n` 경계 검증 |

C++ 표준은 `nullptr`에 `delete`나 `delete[]`를 호출해도 아무 일도 일어나지 않는다고 보장한다. 따라서 해제 직후 포인터에 `nullptr`을 대입해 두는 습관만으로 이중 해제와 해제 후 역참조의 상당수를 즉시 잡아낼 수 있다.

<aside class="supplement">

**보충 설명.** 해제한 직후 포인터를 `nullptr`로 만들어 두면 이중 해제와 해제 후 사용 중 일부를 막는다.

</aside>

### 깊은 복사와 세 가지 규칙 (Rule of Three)

<div class="callout callout--key" data-label="절차">

클래스 안에 동적 메모리를 가리키는 포인터 멤버(`int *d;`)가 있을 때 가장 위험한 함정이 <mark>얕은 복사(shallow copy)</mark>다. 프로그래머가 복사 생성자나 복사 대입 연산자를 따로 만들지 않으면, 컴파일러는 모든 멤버의 비트 값을 그대로 베끼는 기본 버전을 자동 생성한다. 이때 `Buf b = a;`를 실행하면 다음과 같은 사태가 벌어진다.

1. `a.d`가 힙 주소 `0x1000`을 가리키고 있다.
2. 기본 복사 생성자는 `b.d = a.d;`만 하므로, `b.d`도 같은 힙 주소 `0x1000`을 가리킨다.
3. 이제 `b`의 원소를 수정하면 `a`의 데이터도 같이 바뀌어 객체 독립성이 깨진다.
4. 더 치명적인 문제는 스코프 종료 시점이다. 먼저 `b`가 소멸하면서 `delete[] 0x1000`을 실행해 메모리를 반납한다. 직후 `a`가 소멸하면서 이미 해제된 `0x1000`에 또다시 `delete[]`를 실행해 <dfn>이중 해제 크래시</dfn>가 터진다.

</div>

막으려면 새 객체가 자기 힙 메모리를 따로 잡고, 원본 배열의 값을 하나씩 복사하는 <mark>깊은 복사(deep copy)</mark>를 구현한다.

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. 얕은 복사와 깊은 복사</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">얕은 복사 (기본 복사 생성자)</th><th scope="col">깊은 복사</th></tr></thead><tbody><tr><td>포인터 주소값만 복사</td><td>새 힙 공간을 할당</td></tr><tr><td>A와 B가 같은 힙 배열을 가리킨다</td><td>내용을 복사해 넣는다</td></tr><tr><td>A를 고치면 B도 바뀐다</td><td>A와 B가 서로 독립</td></tr><tr><td>A와 B가 차례로 소멸하면 이중 해제(Double Free)</td><td>각자 한 번씩만 해제</td></tr></tbody></table></div>
</div>
<figcaption>동적 메모리를 가진 클래스는 소멸자, 복사 생성자, 복사 대입 연산자를 함께 직접 정의한다(Rule of 3).</figcaption>
</figure>

```cpp
class Buf {
    int *d;
    int n;
public:
    // 1. 일반 생성자: 자원 획득
    Buf(int n) : d(new int[n]()), n(n) {}

    // 2. 복사 생성자: 새 메모리 확보 후 내용 복제 (깊은 복사)
    Buf(const Buf &o) : d(new int[o.n]), n(o.n) {
        for (int i = 0; i < n; i++) d[i] = o.d[i];
    }

    // 3. 복사 대입 연산자: 자기 대입 방어 + 강한 예외 안전성 보장
    Buf &operator=(const Buf &o) {
        if (this == &o) return *this;       // (a) 자기 대입(a = a) 방지
        int *nd = new int[o.n];             // (b) 새 메모리를 먼저 할당
        for (int i = 0; i < o.n; i++) nd[i] = o.d[i];
        delete[] d;                         // (c) 복사가 안전히 끝난 뒤 기존 메모리 해제
        d = nd;
        n = o.n;
        return *this;                       // (d) a = b = c 연쇄 대입 지원
    }

    // 4. 소멸자: 자원 반납
    ~Buf() { delete[] d; }
};
```

위 `operator=`의 순서 `(a) -> (b) -> (c)`는 매우 중요하다. 만약 `(c) delete[] d;`를 먼저 하고 `(b) new int[o.n]`을 시도했다가 메모리가 부족해 `bad_alloc` 예외가 터지면, `this->d`는 이미 해제된 쓰레기 주소를 품은 채 망가져 버린다.

반대로 새 메모리를 먼저 확보하고 복사까지 마친 뒤 옛 메모리를 지우면, 설령 `new[]`가 실패해도 원래 객체 `this`의 상태가 완벽하게 보존된다.

이처럼 포인터 같은 자원을 직접 소유하는 클래스에서 <dfn>소멸자, 복사 생성자, 복사 대입 연산자</dfn> 중 어느 하나라도 직접 작성해야 한다면 거의 예외 없이 세 가지를 모두 직접 정의해야 한다. 이를 C++의 <mark>세 가지 규칙(Rule of Three)</mark>이라고 부른다.

(C++11 이후 이동 생성자·이동 대입 연산자까지 포함하면 Rule of Five, 반대로 `vector`나 스마트 포인터를 멤버로 써서 직접 아무것도 정의하지 않으면 Rule of Zero가 된다.)

<aside class="supplement">

**보충 설명.** 새 배열을 먼저 만든 뒤 기존 것을 해제하면 `new`가 실패해도 원본이 보존된다.

</aside>

## 풀이 예제

### 예제 1: 2차원 동적 배열의 할당과 역순 해제

<div class="callout callout--ex" data-label="풀이">

행 수 `R`과 열 수 `C`가 실행 시점에 결정될 때, 이중 포인터 `int**`로 2차원 배열을 할당하고 해제하는 표준 패턴이다.

```cpp
int R = 3, C = 4;
// 1단계: 행 포인터를 담을 배열 1개 할당
int **m = new int*[R];
// 2단계: 각 행마다 길이 C인 int 배열 할당 (총 R번)
for (int i = 0; i < R; i++) m[i] = new int[C]();

m[1][2] = 9;   // 1행 2열 원소에 9 기록

// 3단계: 해제는 반드시 할당의 역순 (각 행 먼저 해제 -> 포인터 배열 해제)
for (int i = 0; i < R; i++) delete[] m[i];
delete[] m;
m = nullptr;
```

- 메모리 구조 추적: `m`은 3개의 `int*` 포인터가 들어 있는 힙 배열을 가리키고, `m[0]`, `m[1]`, `m[2]` 각각이 길이 4인 별도의 `int` 배열을 가리킨다.
- 왜 역순 해제인가?: 만약 `delete[] m;`을 먼저 실행해 버리면 `m[0]`, `m[1]`, `m[2]`에 저장되어 있던 각 행의 주소 자체가 사라져, 3개의 행 배열을 영원히 해제할 수 없는 메모리 누수가 발생한다.
- 할당 횟수 `1 + R = 4`번, 해제 횟수 `R + 1 = 4`번으로 정확히 1:1 짝이 맞는다.

</div>

### 예제 2: 얕은 복사 문제 추적

<div class="callout callout--ex" data-label="풀이">

`Buf` 클래스에 소멸자만 있고 복사 생성자가 없다고 가정하고 다음 코드를 실행해 보자.

```cpp
void test() {
    Buf a(3);       // a.d = 0x2000 (힙에 3칸 할당)
    Buf b = a;      // 기본 복사 생성자: b.d = 0x2000 (같은 주소 복사!)
    // b가 먼저 소멸 -> delete[] 0x2000 (정상 해제)
    // a가 다음 소멸 -> delete[] 0x2000 (이미 해제된 주소 이중 해제 -> 크래시!)
}
```

값 전달 함수 `void printBuf(Buf x)`에 `printBuf(a)`를 호출할 때도 똑같은 문제가 일어난다. 매개변수 `x`가 얕은 복사로 `a.d`를 공유했다가 `printBuf`가 끝날 때 `x`의 소멸자가 `a.d`를 해제해 버린다. 그 결과 호출자 쪽에 남아 있던 `a`는 이미 해제된 메모리를 가리키는 댕글링 포인터를 갖게 된다.

</div>

### 예제 3: 조기 반환(Early Return)이 만드는 누수와 RAII

<div class="callout callout--ex" data-label="풀이">

```cpp
void f(bool cond) {
    int *p = new int[100];  // 힙에 400바이트(4B * 100) 할당
    if (cond) return;       // cond == true면 아래 delete[]를 건너뜀 -> 400B 누수!
    delete[] p;
}
```

- `cond`가 `true`일 때 함수가 일찍 반환되면서 지역 포인터 `p`는 스택에서 사라지지만, 힙에 잡힌 400바이트는 아무도 해제하지 못한다.
- 수동으로 고치려면 `if (cond) { delete[] p; return; }`처럼 모든 분기마다 해제를 넣어야 하지만, 함수 중간에 예외가 던져지면 여전히 샌다.
- 확실한 해법은 스택 객체의 소멸자에게 해제를 맡기는 <mark>RAII</mark>다. `vector<int> v(100);`이나 `unique_ptr<int[]> p(new int[100]);`으로 바꾸면 어떤 경로로 함수를 빠져나가든 소멸자가 자동 호출되어 누수가 원천 차단된다.

</div>

<aside class="supplement">

보충 설명. 세 예제 모두 새로 만든 값이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **`delete`와 `delete[]` 혼용**: `new T[n]`으로 잡은 배열을 `delete p;`로 지우면 첫 번째 원소만 정리되거나 힙 구조가 깨진다. 배열은 반드시 `delete[]`를 쓴다.
- **얕은 복사 방치**: 포인터 멤버가 있는 클래스에 소멸자만 만들고 복사 생성자·복사 대입 연산자를 빠뜨리면 값 전달이나 객체 대입 한 번에 이중 해제가 터진다. 복사가 필요 없는 클래스라면 `Buf(const Buf&) = delete;`로 복사를 아예 금지하는 것도 좋은 방법이다.
- **자기 대입(`a = a;`) 미처리**: `operator=`에서 `if (this == &o) return *this;` 검사 없이 `delete[] d;`를 먼저 실행하면, 자기 자신의 데이터를 지워 버린 뒤 지워진 쓰레기 값을 복사하는 치명적 버그가 생긴다.
- **`new`/`free` 또는 `malloc`/`delete` 혼용**: 할당자와 해제자는 반드시 같은 계열을 써야 한다. 특히 `malloc`으로 만든 클래스 객체는 생성자가 호출되지 않아 내부 `string`이나 `vector` 멤버가 깨진 상태가 된다.
- **초기화 없는 `new int[n]`**: `new int[n]`은 쓰레기 값으로 채워져 있다. 0으로 초기화하려면 `new int[n]()`처럼 끝에 빈 괄호를 붙여야 한다.

</div>

<aside class="supplement">

**보충 설명.** `new int[n]()`처럼 괄호를 붙이면 0으로 초기화되고 `new int[n]`은 초기화되지 않은 값이다.

</aside>

## 핵심 요약

- `new`/`delete`와 `new[]`/`delete[]`는 힙 메모리를 할당·해제하며 생성자와 소멸자를 자동 호출한다. 반드시 짝을 맞추고 모든 종료 경로에서 해제한다.
- 메모리 누수, 해제 후 사용, 이중 해제를 막으려면 해제한 직후 `nullptr`을 넣는다. 포인터를 소유하는 클래스는 <mark>세 가지 규칙</mark>(소멸자, 복사 생성자, 복사 대입 연산자)으로 깊게 복사한다.
- 실무와 현대 C++에서는 `std::vector`나 `std::unique_ptr` 같은 RAII 도구를 우선 사용해 수동 메모리 관리 실수를 근본적으로 없앤다.

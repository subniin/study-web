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

`new`는 힙에 객체를 만들고 포인터를 돌려주며 클래스 객체면 생성자를 호출한다. `delete`는 소멸자를 호출하고 메모리를 돌려준다. 배열은 `new[]`와 `delete[]`를 짝으로 쓴다.

```cpp
int *p = new int(7);
int *a = new int[5]{1, 2, 3, 4, 5};
delete p;
delete[] a;
p = nullptr; a = nullptr;
```

`malloc`은 바이트만 빌리고 생성자를 호출하지 않으며 실패 시 `NULL`을 돌려준다. `new`는 실패 시 기본적으로 `std::bad_alloc` 예외를 던진다. 하나의 할당은 하나의 해제와 짝지어야 하며 `new`로 만든 것을 `free`로, `new[]`로 만든 것을 `delete`로 해제하면 안 된다.

<aside class="supplement">

**보충 설명.** 이 단원은 제공된 과제 범위 밖이라 교과 순서에 따라 새로 작성했다. 현대 C++에서는 `unique_ptr`, `vector`가 해제를 대신해 주므로 직접 `new`를 쓰는 일이 줄었다.

</aside>

### 동적 메모리 오류

- 누수: 해제하지 않고 포인터를 잃는다. 실행이 길수록 메모리가 쌓인다.
- 해제 후 사용: `delete` 뒤에 그 포인터로 읽기나 쓰기를 한다.
- 이중 해제: 같은 주소를 두 번 `delete`한다. `nullptr`에 `delete`하는 것은 안전하다.
- 범위 밖 접근: `new int[5]`의 `a[5]`를 쓴다.

<aside class="supplement">

**보충 설명.** 해제한 직후 포인터를 `nullptr`로 만들어 두면 이중 해제와 해제 후 사용 중 일부를 막는다.

</aside>

### 깊은 복사와 세 가지 규칙

포인터 멤버를 가진 클래스는 기본 복사 생성자가 포인터 값(주소)만 복사한다. 두 객체가 같은 메모리를 가리키다가 소멸자에서 같은 곳을 두 번 해제하게 된다. 이를 얕은 복사 문제라 하고, 새 메모리를 만들어 내용을 복사하는 깊은 복사로 해결한다.

![동적 메모리 얕은 복사(Dangling Pointer/이중 해제) vs 깊은 복사(Rule of Three) 메모리 비교](../../../assets/chapters/advanced-programming/05-dynamic-memory.svg)

```cpp
class Buf {
    int *d; int n;
public:
    Buf(int n) : d(new int[n]()), n(n) {}
    Buf(const Buf &o) : d(new int[o.n]), n(o.n) {
        for (int i = 0; i < n; i++) d[i] = o.d[i];
    }
    Buf &operator=(const Buf &o) {
        if (this == &o) return *this;       // 자기 대입 방지
        int *nd = new int[o.n];
        for (int i = 0; i < o.n; i++) nd[i] = o.d[i];
        delete[] d;
        d = nd; n = o.n;
        return *this;
    }
    ~Buf() { delete[] d; }
};
```

소멸자, 복사 생성자, 복사 대입 연산자 중 하나를 직접 정의해야 한다면 대개 셋 모두 필요하다(세 가지 규칙).

<aside class="supplement">

**보충 설명.** 새 배열을 먼저 만든 뒤 기존 것을 해제하면 `new`가 실패해도 원본이 보존된다.

</aside>

## 풀이 예제

### 예제 1: 2차원 동적 배열

```cpp
int R = 3, C = 4;
int **m = new int*[R];
for (int i = 0; i < R; i++) m[i] = new int[C]();
m[1][2] = 9;
for (int i = 0; i < R; i++) delete[] m[i];
delete[] m;
```

해제는 할당의 역순이다. 행을 먼저 모두 해제하고 행 포인터 배열을 해제한다. 할당 `1 + R`번, 해제 `R + 1`번으로 짝이 맞는다.

### 예제 2: 얕은 복사 문제 찾기

`Buf a(3); Buf b = a;` 에서 복사 생성자가 없다면 `b.d == a.d`이다. 함수가 끝나 `b`가 소멸하며 `delete[] d`를 하고, 이어 `a`도 같은 주소를 해제해 이중 해제가 일어난다.

### 예제 3: 누수 판별

```cpp
void f() { int *p = new int[100]; if (cond) return; delete[] p; }
```

`cond`가 참이면 `delete[]` 없이 반환하므로 400바이트(환경에 따라)가 샌다. 모든 반환 경로에서 해제해야 하며 `vector<int>`로 바꾸면 자동 해제된다.

<aside class="supplement">

**보충 설명.** 세 예제 모두 새로 만든 값이다.

</aside>

## 자주 틀리는 부분

- **`delete`와 `delete[]` 혼용**: 배열은 `delete[]`로 해제해야 모든 원소의 소멸자가 호출된다.
- **얕은 복사 방치**: 포인터 멤버가 있는데 복사 생성자를 정의하지 않는다.
- **자기 대입**: `a = a;`에서 먼저 `delete[] d`를 하면 자신의 데이터를 잃는다.
- **`new`/`free` 혼용**: 할당자와 해제자는 같은 계열을 쓴다.
- **해제 후 포인터 방치**: 댕글링 포인터가 된다.

<aside class="supplement">

**보충 설명.** `new int[n]()`처럼 괄호를 붙이면 0으로 초기화되고 `new int[n]`은 초기화되지 않은 값이다.

</aside>

## 핵심 요약

- `new`/`delete`, `new[]`/`delete[]`는 짝으로 쓰고 모든 경로에서 해제한다.
- 포인터 멤버를 가진 클래스는 깊은 복사를 위해 소멸자, 복사 생성자, 복사 대입 연산자를 정의한다.
- 가능하면 `vector`와 스마트 포인터로 수명을 자동 관리한다.


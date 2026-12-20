---
title: C++ 입출력과 제어문
subject: advanced-programming
order: 1
summary: cin과 cout을 이용한 표준 입출력, C 문자열 비교, 조건문과 반복문을 새 예제로 정리한다.
coverage: mixed
sources:
  - { id: ap-08 }
---

## 이 단원에서 배울 것

- `cout`, `cin`, `endl`과 `using namespace std;`의 의미를 설명할 수 있다.
- `if`, `switch`, `for`, `while`, `do-while`과 `break`, `continue`를 상황에 맞게 고를 수 있다.
- C 문자열(`char` 배열)을 `strcmp`로 비교하고 입력 오류를 처리하는 반복 입력 프로그램을 작성할 수 있다.

## 핵심 개념

### 표준 입출력

C 언어의 `printf`/`scanf`는 `%d`, `%s` 같은 형식 지정자를 프로그래머가 직접 맞춰야 한다. 변수 타입을 바꿨는데 형식 지정자를 깜빡하면 컴파일러가 놓치거나 실행 중에 메모리를 잘못 읽는 심각한 버그로 이어진다.

C++은 자료형을 컴파일할 때 자동으로 가려 내는 <mark>스트림(stream) 기반 입출력</mark>으로 이 문제를 풀었다. 스트림은 프로그램과 키보드·화면 사이에 바이트가 이어져 흐르는 통로다. `<iostream>` 헤더를 포함하면 표준 출력 스트림 `cout`(콘솔 출력)과 표준 입력 스트림 `cin`(키보드 입력) 객체를 사용할 수 있다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. C++ 입출력 스트림</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>cin</b><span>&gt;&gt; 추출</span></li>
<li><b>변수</b><span>프로그램이 처리</span></li>
<li><b>cout</b><span>&lt;&lt; 삽입</span></li>
</ol>
</div>
<figcaption>입력이 끝날 때까지 읽는 관용구는 while (cin >> x)다. EOF에서 cin >> x는 false가 된다. C 문자열은 strcmp(a, b) == 0으로 비교한다(== 는 주소를 비교한다). cin은 공백과 개행으로 값을 나눠 읽고, cout은 &lt;&lt; 를 이어 써서 출력한다.</figcaption>
</figure>

```cpp
#include <iostream>
using namespace std;

int main() {
    int age;
    cout << "나이를 입력하세요: ";
    cin >> age;
    cout << "내년에는 " << age + 1 << "살입니다." << endl;
    return 0;
}
```

<div class="callout callout--key" data-label="절차">

위 코드가 내부적으로 어떻게 동작하는지 단계별로 살펴보자.

1. <dfn>연산자 연쇄(chaining)</dfn>: `<<`는 데이터를 출력 스트림으로 밀어 넣는 <mark>삽입(insertion) 연산자</mark>이고, `>>`는 입력 스트림에서 데이터를 꺼내 변수에 채우는 <mark>추출(extraction) 연산자</mark>다. `cout << "내년에는 " << age + 1`이 한 줄로 이어지는 이유는 `<<`가 끝난 뒤 자기 자신(`cout` 참조)을 돌려주기 때문이다. 평가는 `((cout << "내년에는 ") << (age + 1))`처럼 왼쪽에서 오른쪽으로 진행된다.
2. <dfn>출력 버퍼와 `endl` 대 `'\n'`</dfn>: `cout <<`를 호출할 때마다 운영체제에 화면 출력을 바로 요청하면 비용이 크다. 그래서 스트림은 데이터를 메모리의 <mark>출력 버퍼(buffer)</mark>에 모아 두었다가, 버퍼가 차거나 프로그램이 끝날 때 한꺼번에 내보낸다. `endl`은 줄 바꿈 `'\n'`을 넣은 뒤 버퍼를 비운다(`flush`). `'\n'`은 줄 바꿈만 버퍼에 넣으므로, 반복문에서 수만 줄을 찍을 때는 `'\n'`이 훨씬 빠르다.
3. <dfn>입력 버퍼와 스트림 상태</dfn>: 키보드로 `25`와 엔터를 치면 `'2'`, `'5'`, `'\n'`이 입력 버퍼에 쌓인다. `cin >> age`는 앞쪽 공백(스페이스, 탭, 줄 바꿈)을 건너뛴 뒤 숫자만 읽어 `25`로 바꾸고, 남은 `'\n'`은 버퍼에 둔다. 숫자 자리에 `"abc"`가 들어오면 변환이 실패하고 `cin`의 <mark>failbit</mark>가 켜진다. 이 상태의 `cin`은 `cin.clear()`로 상태를 되돌리고 `cin.ignore(...)`로 잘못된 문자를 비우기 전까지, 이후 `>>`를 모두 무시한다.
4. <dfn>네임스페이스(`namespace`)</dfn>: `cout`, `cin`, `endl`은 모두 표준 라이브러리 이름 공간 `std` 안에 정의되어 있다. 원래는 `std::cout`처럼 소속을 밝혀야 하지만, `using namespace std;`를 선언하면 `std::`를 생략할 수 있다. 작은 예제에서는 편리하지만 여러 라이브러리를 함께 쓰는 대형 프로젝트나 헤더 파일(`.h`)에서는 내가 만든 함수·변수 이름과 표준 이름이 충돌할 수 있으므로 헤더 파일 안에는 `using namespace std;`를 쓰지 않는 것이 원칙이다.

</div>

| 구분 | C 스타일 (`<cstdio>`) | C++ 스트림 (`<iostream>`) | 실무/학습 시 주의점 |
|---|---|---|---|
| 출력 도구 | `printf("%d\n", x)` | `cout << x << '\n'` | `cout`은 자료형을 자동 인식하며 연쇄 호출 가능 |
| 입력 도구 | `scanf("%d", &x)` | `cin >> x` | `cin`은 `&` 주소 연산자가 필요 없고 공백 단위 분리 |
| 줄 바꿈 | `'\n'` | `endl` 또는 `'\n'` | 대량 출력에서는 `flush` 비용이 없는 `'\n'` 선호 |
| 오류 확인 | 반환값(읽은 항목 수) 검사 | `if (!cin)` 또는 `cin.fail()` | 실패 후에는 `cin.clear()`와 `cin.ignore()` 필수 |

<p class="source">근거: ap-08, 표준 입출력 연습 과제의 출제 의도</p>

### 제어문

프로그램은 기본적으로 위에서 아래로 한 줄씩 순차 실행된다. 하지만 입력 값에 따라 다른 동작을 하거나(분기), 조건을 만족하는 동안 같은 계산을 되풀이하려면(반복) 실행 흐름을 제어하는 구문이 필요하다.

- <dfn>조건문 (`if / else if / else`, `switch`)</dfn>:
  - `if` 계열은 범위 비교(`score >= 90`), 복합 논리 조건(`x > 0 && y < 10`), 실수나 문자열 비교 등 모든 조건식에 쓸 수 있다. 위에서부터 차례로 조건을 검사해 처음으로 참인 분기 하나만 실행한다.
  - `switch`는 하나의 정수형(`int`, `char`, `enum`) 표현식이 특정 상수 값과 일치하는지 분기할 때 쓴다. 컴파일러가 점프 테이블로 최적화할 수 있어 메뉴 번호나 문자 명령 처리에 깔끔하다. 각 `case` 끝에는 반드시 `break;`를 넣어, 다음 `case`로 미끄러지는 <mark>fall-through</mark>를 막는다. 어느 `case`에도 해당하지 않을 때의 처리는 `default:`에 둔다.
- <dfn>반복문 (`for`, `while`, `do-while`)</dfn>:
  - `for (초기식; 조건식; 증감식)`은 반복 횟수나 인덱스 범위가 명확할 때 쓴다. 실행 순서는 `초기식(1회) -> 조건식 검사 -> 본문 실행 -> 증감식 -> 조건식 재검사`다.
  - `while (조건식)`은 종료 조건은 알지만 몇 번 반복될지 미리 알 수 없을 때(예: 특정 단어가 들어올 때까지 입력받기) 적합하다. 처음부터 조건이 거짓이면 본문이 한 번도 실행되지 않는다.
  - `do { ... } while (조건식);`은 본문을 먼저 실행한 뒤 조건을 검사하므로, 메뉴를 보여주고 입력을 검사할 때처럼 <mark>최소 1회 실행</mark>이 필요할 때 쓴다. 끝의 세미콜론(`;`)을 빼면 안 된다.
- <dfn>흐름 이탈 (`break`, `continue`)</dfn>:
  - `break`는 자신을 감싸는 <dfn>가장 안쪽</dfn> 반복문이나 `switch`를 즉시 종료한다.
  - `continue`는 이번 회차의 남은 본문만 건너뛰고 다음 회차로 간다. `for`에서는 증감식으로 바로 이동하지만, `while`에서는 조건식으로 바로 가므로 증감 코드가 `continue` 뒤에 있으면 <mark>무한 루프</mark>가 된다.

| 제어문 | 적합한 상황 | 최소 실행 횟수 | 주의할 점 |
|---|---|---|---|
| `if / else if` | 범위 비교, 복잡한 논리식 | 0회 | 조건 순서가 겹치면 좁은 조건을 먼저 배치 |
| `switch` | 정수/문자 상수 값별 다중 분기 | 0회 | 각 `case` 끝 `break` 누락 시 fall-through 발생 |
| `for` | 횟수가 정해진 반복, 배열 순회 | 0회 | 루프 변수 범위(`i < n` 대 `i <= n`) 확인 |
| `while` | 종료 조건(센티넬 값 등) 기반 반복 | 0회 | 루프 내부에서 조건을 바꾸는 갱신 필수 |
| `do-while` | 입력 검증 등 최소 1회 실행 보장 | 1회 | `while (조건);` 끝에 세미콜론 필수 |

```cpp
int n, sum = 0;
cin >> n;
for (int i = 1; i <= n; i++) {
    if (i % 3 == 0) continue;   // 3의 배수는 아래 덧셈을 건너뛰고 i++로 이동
    sum += i;
}
```

예를 들어 `n = 5`일 때 실행을 추적하면 다음과 같다: `i = 1`(sum=1) → `i = 2`(sum=3) → `i = 3`(`continue`로 덧셈 생략, sum=3) → `i = 4`(sum=7) → `i = 5`(sum=12). 최종 `sum`은 12가 된다.

<p class="source">근거: ap-08, 조건문과 반복문 사용 평가 기준</p>

### C 문자열 비교

C++에는 `std::string`이 있지만, C 호환 코드나 기초 과제에서는 여전히 문자 배열(`char` 배열)인 <mark>C 문자열(null-terminated string)</mark>을 다룬다. 문자를 메모리에 이어 두고, 끝을 알리려고 마지막 칸에 널 문자 `'\0'`(아스키 코드 0)을 붙인다.

4글자 `"stop"`은 `'s'`, `'t'`, `'o'`, `'p'`, `'\0'`까지 합쳐 <mark>5바이트</mark>다.

여기서 가장 중요한 메모리 원리가 등장한다. C/C++에서 배열 이름은 식 안에서 <dfn>배열의 첫 번째 원소가 놓인 메모리 주소(포인터)</dfn>로 변환된다. 그래서 `cmd == "stop"`은 글자가 아니라, 스택의 `cmd`와 읽기 전용 영역에 있는 리터럴 `"stop"`의 <mark>시작 주소</mark>를 비교한다.

두 주소는 서로 다른 메모리 공간이므로 내용이 똑같이 `"stop"`이라도 결과는 항상 `false`다.

따라서 내용 비교에는 `<cstring>` 헤더의 `strcmp(a, b)` 함수를 써야 한다. `strcmp`는 두 문자열을 인덱스 0부터 한 글자씩 아스키 코드 값으로 비교하다가 다른 문자를 만나거나 `'\0'`에 도달하면 멈춘다.

| `strcmp(a, b)` 반환값 | 의미 | 예시 |
|---|---|---|
| `0` | 두 문자열의 내용이 완전히 같음 | `strcmp("stop", "stop") == 0` |
| 음수 (`< 0`) | 사전순으로 `a`가 `b`보다 앞섬 | `strcmp("apple", "banana") < 0` |
| 양수 (`> 0`) | 사전순으로 `a`가 `b`보다 뒤섬 | `strcmp("zebra", "ant") > 0` |

```cpp
#include <cstring>
#include <iomanip>
char cmd[50];
cin >> setw(50) >> cmd;
if (strcmp(cmd, "stop") == 0) { /* 같은 문자열 */ }
```

주의할 점은 `strcmp(cmd, "stop")`을 `if (strcmp(cmd, "stop"))`처럼 쓰면 반대로 동작한다는 것이다. C++에서 `0`은 `false`, 0이 아닌 값은 `true`로 평가되므로, 두 문자열이 같을 때 반환되는 `0`이 거짓으로 판정된다. 반드시 `== 0`을 명시해야 한다.

또한 `char cmd[50]`에는 최대 49글자 + `'\0'`만 담을 수 있으므로, 50글자 이상이 입력되면 인접 메모리를 덮어쓰는 <mark>버퍼 오버런(buffer overrun)</mark>이 난다.

`<iomanip>`의 `setw(50)`으로 읽을 최대 폭을 제한하거나(널 문자 포함 최대 49글자만 읽음), 길이를 자동 관리하는 `string` 클래스를 쓰는 편이 안전하다(다음 단원).

<p class="source">근거: ap-08, strcmp 사용 평가 기준</p>

<aside class="supplement">

**보충 설명.** 아래 예제는 새로 만든 문제다. 과제는 특정 문자열을 입력할 때까지 반복하는 구조를 평가하며, 여기서는 그 구조만 다른 주제로 옮겼다.

</aside>

## 풀이 예제

### 예제 1: 입력이 올 때까지 반복 (센티넬 루프)

<div class="callout callout--ex" data-label="풀이">

`"quit"`을 입력하면 반복을 끝내고, 그 전까지 입력한 유효 단어의 개수를 출력하는 프로그램을 작성해 보자.

```cpp
#include <iostream>
#include <cstring>
#include <iomanip>
using namespace std;

int main() {
    char word[50];
    int count = 0;
    while (true) {
        cout << "단어: ";
        if (!(cin >> setw(50) >> word)) break;  // EOF(입력 종료) 방어
        if (strcmp(word, "quit") == 0) break;   // 센티넬 문자열 검사
        count++;
    }
    cout << "입력한 단어는 " << count << "개" << endl;
    return 0;
}
```

단계별 실행 추적 (입력이 `apple`, `kiwi`, `quit`인 경우):

1. 1회차: `word`에 `"apple"`이 저장된다. `strcmp("apple", "quit")`은 음수(`!= 0`)이므로 `break`하지 않고 `count`가 0에서 1로 증가한다.
2. 2회차: `word`에 `"kiwi"`가 저장된다. `strcmp("kiwi", "quit")`은 음수(`!= 0`)이므로 `count`가 1에서 2로 증가한다.
3. 3회차: `word`에 `"quit"`이 저장된다. `strcmp("quit", "quit") == 0`이 참이므로 즉시 `break`하여 `count++`를 실행하지 않고 `while`문을 빠져나온다.
4. 출력: 마지막 종료 신호 `"quit"`은 세지 않고 `입력한 단어는 2개`가 출력된다.

`if (!(cin >> ...)) break;`를 함께 두면 표준 입력이 파일 끝(EOF)에 도달했을 때 무한 루프에 빠지는 것도 막을 수 있다.

</div>

### 예제 2: 구구단 일부 (`continue` 동작 추적)

<div class="callout callout--ex" data-label="풀이">

7단 구구단을 출력하되 `i == 5`인 줄만 생략하는 코드다.

```cpp
for (int i = 1; i <= 9; i++) {
    if (i == 5) continue;
    cout << 7 << " x " << i << " = " << 7 * i << '\n';
}
```

- `i = 1, 2, 3, 4`: `i == 5`가 거짓이므로 `7 x 1 = 7`부터 `7 x 4 = 28`까지 4줄이 출력된다.
- `i = 5`: `if (i == 5)`가 참이 되어 `continue`가 실행된다. `cout` 문장은 건너뛰고 즉시 `for`문의 증감식 `i++`로 이동하여 `i`가 6이 된다.
- `i = 6, 7, 8, 9`: `7 x 6 = 42`부터 `7 x 9 = 63`까지 4줄이 출력된다.
- 결과적으로 `7 x 5 = 35` 줄만 빠진 총 8줄이 출력된다. 만약 이 코드를 `while`문으로 옮길 때 `i++`를 `continue` 아래에 두면 `i`가 영원히 5에 머물러 무한 루프가 되므로 주의한다.

</div>

### 예제 3: 입력 범위 검사와 스트림 오류 복구

<div class="callout callout--ex" data-label="풀이">

1 이상 10 이하의 정수를 입력받을 때, 범위를 벗어나거나 숫자가 아닌 문자가 들어오는 상황까지 안전하게 처리해 보자.

```cpp
#include <iostream>
#include <limits>
using namespace std;

int main() {
    int n;
    cout << "1~10 사이의 정수 입력: ";
    if (!(cin >> n)) {
        cout << "숫자 형식이 아닙니다." << endl;
        cin.clear();  // failbit 해제
        cin.ignore(numeric_limits<streamsize>::max(), '\n');  // 버퍼 비우기
        return 1;
    }
    if (n < 1 || n > 10) {
        cout << "입력 오류 (허용 범위: 1~10)" << endl;
        return 1;
    }
    cout << "유효한 입력: " << n << endl;
    return 0;
}
```

- `n`에 `0`, `11`, `-3`을 넣으면 첫 번째 `if`는 통과하지만 `n < 1 || n > 10`이 참이 되어 `입력 오류`를 출력하고 비정상 종료 코드 `1`을 반환한다.
- `"hello"`를 넣으면 `cin >> n` 자체가 실패하므로 첫 번째 `if`에 걸려 스트림을 정리하고 종료한다.
- `5`를 넣으면 두 검사를 모두 통과해 `유효한 입력: 5`를 출력하고 `0`을 반환한다.

</div>

<p class="source">근거: ap-08, 입력 조건 검사와 반복 입력 유형</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **`switch`의 `break` 누락**: `case 1:` 끝에 `break;`가 없으면 조건이 맞지 않는 `case 2:`와 `default:`까지 연달아 실행된다. 이것이 <mark>fall-through</mark>다. 의도적으로 여러 `case`를 묶는 경우(`case 'y': case 'Y':`)가 아니라면 매 `case` 끝에 `break;`를 습관화한다.
- **`=`와 `==` 혼동**: `if (x = 3)`은 비교가 아니라 `x`에 3을 대입한 뒤 대입 결과(3, 즉 0이 아니므로 `true`)를 조건으로 판정한다. 반대로 `if (x = 0)`은 항상 거짓이 된다. 상수를 비교할 때 주의 깊게 확인하고 컴파일러 경고(`-Wall`)를 켜 두면 잡기 쉽다.
- **`char` 배열 `==` 비교와 `strcmp`의 반환값 반전**: `cmd == "stop"`은 주소 비교라 내용이 같아도 거짓이다. `strcmp(cmd, "stop")`을 쓰되 같을 때 **0**을 돌려주므로 반드시 `strcmp(cmd, "stop") == 0`으로 써야 한다.
- **`cin` 실패 후 재사용**: 숫자 자리에 문자를 입력하면 `cin`이 실패 상태(`failbit`)가 되고, 잘못된 문자가 입력 버퍼 맨 앞에 그대로 남는다. `cin.clear()`만 호출하고 `cin.ignore()`를 빠뜨리면 다음 반복에서도 똑같은 문자를 다시 읽다가 무한 루프에 빠진다. 두 함수를 반드시 짝지어 호출한다.
- **정수 나눗셈 절삭**: C++에서 `int / int`의 결과는 소수점 이하를 버린 `int`다. 예를 들어 `7 / 2`는 `3.5`가 아니라 `3`이며, 이를 `double r = 7 / 2;`에 대입해도 이미 계산된 `3`이 `3.0`으로 변환될 뿐이다. 실수 결과를 얻으려면 `7.0 / 2` 또는 `static_cast<double>(a) / b`처럼 피연산자 중 하나 이상을 `double`로 만든다.
- **<mark>경계값 오류(off-by-one)</mark>**: 1부터 `n`까지 합을 구할 때 `i < n`으로 쓰면 `n`이 빠지고, 크기가 `n`인 배열을 `i <= n`으로 돌면 끝을 한 칸 넘어 <mark>미정의 동작(UB)</mark>이 난다.

</div>

<aside class="supplement">

**보충 설명.** `cin >> n` 직후 `getline(cin, s)`을 쓰면 `cin >> n`이 버퍼에 남겨 둔 줄 바꿈 문자 `'\n'`을 `getline`이 즉시 읽어 빈 문자열이 들어간다. 두 입력 사이에 `cin.ignore()`를 넣어 남은 줄 바꿈을 비워야 한다.

</aside>

## 핵심 요약

- `cout <<`와 `cin >>`는 자료형을 컴파일러가 판별하는 <mark>스트림 입출력</mark>이다. 출력이 많을 때는 `endl` 대신 `'\n'`을 쓰고, 입력에 실패하면 `cin.clear()`와 `cin.ignore()`로 되돌린다.
- 범위·논리 비교는 `if/else if`, 정수 상수 분기는 `switch`(`break` 필수)를 쓴다. 횟수가 정해지면 `for`, 조건만 알면 `while`, 최소 1회는 `do-while`이다.
- C 문자열은 끝의 `'\0'` 칸까지 크기에 넣고, 내용이 같은지는 `==`가 아니라 <mark>strcmp가 0을 돌려줄 때</mark>로 본다.

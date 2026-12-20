---
title: 문자열
subject: advanced-programming
order: 2
summary: C++ string 클래스의 입력과 연산, 부분 문자열 찾기, stoi 변환, 문자열 배열 사용법을 정리한다.
coverage: mixed
sources:
  - { id: ap-04 }
  - { id: ap-05, pages: "1-3" }
---

## 이 단원에서 배울 것

- `string` 클래스의 선언, 연결, 비교, 길이, 부분 문자열 연산을 쓸 수 있다.
- `getline`으로 공백이 포함된 한 줄을 읽고 `stoi`로 숫자 문자열을 정수로 바꿀 수 있다.
- 문자열 배열을 선언하고 각 줄을 순회하며 숫자 구간을 추출하는 프로그램을 작성할 수 있다.

## 핵심 개념

### string 클래스

C 문자열(`char` 배열)은 배열 크기를 미리 고정해야 하고, 복사에는 `strcpy`, 연결에는 `strcat`, 비교에는 `strcmp`를 따로 호출해야 하는 불편함이 있다. 게다가 배열 크기를 한 글자라도 넘기면 메모리 침범(버퍼 오버플로)이 일어난다.

<div class="callout callout--def" data-label="정의">

C++ 표준 라이브러리 `<string>`의 <mark>**std::string**</mark>은 힙(heap) 메모리를 필요에 따라 늘리고, 길이도 함께 기억해서 이 문제를 넘긴다. 프로그래머는 마치 `int`나 `double` 같은 기본 자료형처럼 값으로 복사하고, `+`로 이어 붙이고, `==`나 `<`로 직관적으로 비교할 수 있다.

</div>

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. cin &gt;&gt; n 다음에 getline을 쓸 때</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>숫자를 읽은 뒤</h4>
<div class="viz-cellrow"><span>버퍼</span><ul class="viz-cells"><li class="hi">⏎</li><li>h</li><li>e</li><li>l</li><li>l</li><li>o</li><li>⏎</li></ul></div>
<p>cin >> n은 숫자만 가져가고 개행(⏎)을 버퍼에 남긴다.</p>
</li>
<li>
<h4>개행을 지운다</h4>
<div class="viz-cellrow"><span>버퍼</span><ul class="viz-cells"><li>h</li><li>e</li><li>l</li><li>l</li><li>o</li><li>⏎</li></ul></div>
<p>cin.ignore()로 남은 개행을 버린다.</p>
</li>
<li>
<h4>한 줄을 읽는다</h4>
<div class="viz-cellrow"><span>s</span><ul class="viz-cells"><li class="hi">hello</li></ul></div>
<p>getline(cin, s)는 공백을 포함해 개행까지 읽는다. 개행을 안 지우면 빈 줄을 읽는다.</p>
</li>
</ol>
</div>
<figcaption>문자열 처리는 find와 substr로 찾아 자르고, stoi와 to_string으로 숫자와 문자열을 바꾼다.</figcaption>
</figure>

```cpp
#include <string>
string s = "hello";
s += " world";                   // 연결 -> "hello world"
cout << s.size() << endl;        // 11 (널 문자를 제외한 실제 글자 수)
cout << s.substr(0, 5) << endl;  // hello (인덱스 0부터 길이 5)
cout << s.find("wor") << endl;   // 6 (못 찾으면 string::npos 반환)
s[0] = 'H';                      // 문자 접근과 수정 -> "Hello world"
```

주요 멤버 함수와 연산자의 동작을 표로 정리하면 다음과 같다.

| 연산 / 멤버 함수 | 역할 및 시그니처 | 반환값 및 주의점 |
|---|---|---|
| `s1 + s2`, `s1 += s2` | 문자열 연결 | 새 `string` 생성 또는 제자리 이어 붙이기(`+=`가 복사 비용이 적어 빠름) |
| `==`, `!=`, `<`, `>` | 내용의 사전순(아스키 코드순) 비교 | C 문자열과 달리 주소가 아닌 실제 문자 내용을 비교 |
| `s.size()`, `s.length()` | 문자열 길이 조회 | 둘은 완전히 동일하며 반환형은 부호 없는 정수 `size_t` |
| `s[i]` vs `s.at(i)` | `i`번째 문자 참조 | `s[i]`는 범위 검사 없음(빠름), `s.at(i)`는 범위 초과 시 `out_of_range` 예외 발생 |
| `s.substr(pos, len)` | `pos`부터 `len`글자 추출 | `len`을 생략하면 `pos`부터 끝까지 추출; `len`은 끝 인덱스가 아니라 <dfn>길이</dfn> |
| `s.find(target, pos)` | `pos`(기본 0)부터 `target` 검색 | 처음 등장하는 시작 인덱스. 없으면 <mark>string::npos</mark> |
| `s.replace(pos, len, str)` | `pos`부터 `len`글자를 `str`로 치환 | 원래 문자열 `s` 자체를 직접 수정 |
| `s.c_str()` | C 스타일 `const char*` 반환 | `printf`나 C API처럼 널 종료 문자 포인터가 필요한 함수에 넘길 때 사용 |

`size()`의 반환형은 `size_t`(보통 `unsigned long long`)다. 빈 문자열에서 `s.size() - 1`을 계산하면 `-1`이 아니라 부호 없는 정수의 최댓값, 곧 <mark>언더플로</mark>가 되어 반복문이 폭주할 수 있다. 따라서 `i + 1 < s.size()`처럼 뺄셈을 피하거나 `static_cast<int>(s.size())`로 안전하게 다룬다.

<p class="source">근거: ap-04, string 클래스 활용 출제 의도</p>

### 한 줄 입력과 변환

`cin >> s`는 공백, 탭, 줄 바꿈을 만나면 읽기를 멈추므로 `"New York"`처럼 공백이 들어 있는 문장을 한 번에 읽지 못한다. 공백까지 포함한 한 줄은 <mark>getline</mark>으로 읽는다.

`getline(cin, s)`은 줄 바꿈 `'\n'` 직전까지 모든 문자를 `s`에 넣고, `'\n'` 자체는 버퍼에서 빼 버리며 `s`에는 넣지 않는다. 실전에서 가장 자주 만나는 함정은 `cin >> n` 뒤에 `getline`을 바로 쓸 때의 <mark>입력 버퍼</mark>다.

사용자가 줄 수 `3`을 입력하고 엔터를 누르면 입력 버퍼에는 `'3'`, `'\n'`이 들어 있다. `cin >> n`은 `'3'`만 꺼내 `n`에 저장하고 `'\n'`은 버퍼에 그대로 남겨 둔다.

바로 이어서 `getline(cin, lines[0])`을 호출하면 버퍼 맨 앞에 남아 있던 `'\n'`을 즉시 만나 빈 문자열 `""`을 첫 번째 줄로 읽어 버린다.

```cpp
#include <iostream>
#include <string>
#include <limits>
using namespace std;

int n;
cin >> n;
// 버퍼에 남아 있는 '\n'까지 모두 비운다 (단순 cin.ignore()보다 안전)
cin.ignore(numeric_limits<streamsize>::max(), '\n');

string lines[10];
for (int i = 0; i < n; i++) {
    getline(cin, lines[i]);
}
```

- `cin.ignore()`만 써도 바로 뒤의 한 글자(`'\n'`)는 지워지지만, 사용자가 숫자 뒤에 공백을 몇 칸 치고 엔터를 누른 경우까지 대비하려면 `cin.ignore(numeric_limits<streamsize>::max(), '\n')`으로 줄 끝까지 비우는 것이 가장 안전하다.
- `getline`을 연속해서 여러 번 호출할 때는 앞선 `getline`이 이미 `'\n'`을 소비했으므로 중간에 `cin.ignore()`를 넣으면 안 된다. 넣으면 다음 줄의 첫 글자가 잘려 나간다.

문자열을 숫자로 바꿀 때는 `<string>`의 변환 함수를 쓴다.

| 함수 | 변환 대상 | 예시 | 비고 |
|---|---|---|---|
| `stoi(str)` | `int` | `stoi("42")` → `42` | 선행 공백 무시, 숫자 뒤 문자는 중단 |
| `stol(str)` / `stoll(str)` | `long` / `long long` | `stoll("3000000000")` | `int` 범위(약 21억) 초과 시 필수 |
| `stod(str)` | `double` | `stod("3.14")` → `3.14` | 실수 문자열 변환 |
| `to_string(num)` | 숫자 → `string` | `to_string(123)` → `"123"` | 정수와 실수를 문자열로 역변환 |

`stoi`는 문자열이 숫자로 시작하지 않으면 <mark>invalid_argument</mark> 예외를, `int` 범위를 넘으면 `out_of_range` 예외를 던진다. 예를 들어 `stoi("12abc")`는 앞부분 `12`까지 읽고 멈추지만, `stoi("abc12")`는 예외를 발생시킨다.

<p class="source">근거: ap-04, 여러 줄 입력과 stoi 사용 평가 기준. ap-05, 실행 결과 예시</p>

### 숫자 부분 문자열 추출

텍스트 한 줄 안에 알파벳과 숫자가 섞여 있을 때(`"abc12de345f"`), 연속된 숫자 덩어리(`12`, `345`)를 모두 찾아 정수로 추출하는 패턴은 문자열 파싱의 기본기다. 핵심은 <mark>투 포인터</mark>(시작 인덱스 `i`와 끝 인덱스 `j`)로 숫자 구간 `[i, j)`를 잡는 것이다.

```cpp
#include <cctype>
#include <iostream>
#include <string>
using namespace std;

string line = "abc12de345f";
for (size_t i = 0; i < line.size(); ) {
    if (isdigit(static_cast<unsigned char>(line[i]))) {
        size_t j = i;
        while (j < line.size() && isdigit(static_cast<unsigned char>(line[j]))) {
            j++;
        }
        // 구간 [i, j)의 길이는 (j - i)
        cout << stoi(line.substr(i, j - i)) << ' ';
        i = j;   // 이미 검사한 숫자 구간을 통째로 건너뜀
    } else {
        i++;
    }
}
```

<div class="callout callout--key" data-label="절차">

위 코드가 `"abc12de345f"`를 처리하는 과정을 추적해 보자.

1. `i = 0, 1, 2`: `'a'`, `'b'`, `'c'`는 숫자가 아니므로 `else` 분기로 `i`가 3까지 이동한다.
2. `i = 3`: `line[3]`은 `'1'`(숫자). `j = 3`에서 출발해 `line[3]='1'`, `line[4]='2'`를 지나 `line[5]='d'`에서 `while`이 멈춘다(`j = 5`).
3. `line.substr(3, 5 - 3)`은 `"12"`를 만들고 `stoi("12")`로 `12`를 출력한다. 그 뒤 `i = j`로 `i`가 5로 점프한다.
4. `i = 5, 6`: `'d'`, `'e'`는 숫자가 아니므로 `i`가 7이 된다.
5. `i = 7`: `line[7]`은 `'3'`. `j`가 `7 -> 8 -> 9 -> 10`까지 진행해 `line[10]='f'`에서 멈춘다. `line.substr(7, 3)`은 `"345"`가 되어 `345`를 출력하고 `i = 10`이 된다.
6. `i = 10`: `'f'`는 숫자가 아니므로 `i = 11`이 되어 루프가 종료된다.

</div>

만약 `line`이 `"abc99"`처럼 숫자로 끝나는 경우에도 `while (j < line.size() && ...)` 조건이 먼저 길이를 검사하므로 배열 범위를 넘지 않고 `j = line.size()`에서 안전하게 멈춘다. 최종 출력은 `12 345 `다.

<p class="source">근거: ap-04, 숫자 부분 문자열 탐색 문제 유형</p>

<aside class="supplement">

**보충 설명.** 과제는 입력 줄 수의 범위를 검사하고 문자열 배열에 저장한 뒤 숫자 구간을 모두 찾아 더하는 구조다. 위 코드는 같은 기법을 다른 입력으로 보인 새 예제이다.

</aside>

## 풀이 예제

### 예제 1: 문자열 연산 추적

<div class="callout callout--ex" data-label="풀이">

다음 코드의 출력 결과를 단계별로 추적해 보자.

```cpp
string a = "data", b = "base";
string c = a + b;          // "database"
c.replace(0, 4, "my");     // "mybase"
cout << c.find("se") << " " << c.size();
```

1. `c = a + b` 실행 후 `c`는 `"database"`(인덱스 0~7, 길이 8)가 된다.
2. `c.replace(0, 4, "my")`는 인덱스 0부터 4글자(`"data"`)를 지우고 그 자리에 `"my"`(2글자)를 끼워 넣는다. 치환할 문자열 길이가 원래 길이와 달라도 `string`이 자동으로 크기를 줄여 `c`는 `"mybase"`(길이 6)가 된다.
3. `"mybase"`의 인덱스는 `0:'m', 1:'y', 2:'b', 3:'a', 4:'s', 5:'e'`다. 따라서 `c.find("se")`는 `4`, `c.size()`는 `6`을 반환한다.
4. 최종 출력은 `4 6`이다.

</div>

### 예제 2: 여러 줄 문자열 배열에서 숫자 합 구하기

<div class="callout callout--ex" data-label="풀이">

문자열 배열 `string lines[10]`에 저장된 여러 줄에서 모든 연속 숫자 구간을 찾아 총합을 구하는 완성 코드다.

```cpp
#include <iostream>
#include <string>
#include <cctype>
#include <limits>
using namespace std;

int main() {
    int n;
    cin >> n;
    if (n < 1 || n > 10) {
        cout << "줄 수는 1~10 사이여야 합니다.\n";
        return 1;
    }
    cin.ignore(numeric_limits<streamsize>::max(), '\n');

    string lines[10];
    for (int r = 0; r < n; r++) getline(cin, lines[r]);

    long long total = 0;
    for (int r = 0; r < n; r++) {
        const string &s = lines[r];
        for (size_t i = 0; i < s.size(); ) {
            if (isdigit(static_cast<unsigned char>(s[i]))) {
                size_t j = i;
                while (j < s.size() && isdigit(static_cast<unsigned char>(s[j]))) j++;
                total += stoll(s.substr(i, j - i));
                i = j;
            } else {
                i++;
            }
        }
    }
    cout << "총합: " << total << '\n';
    return 0;
}
```

예를 들어 `n = 2`이고 첫 줄이 `a7b15c100`, 둘째 줄이 `x004y8`이면 첫 줄에서 `7 + 15 + 100 = 122`, 둘째 줄에서 `4 + 8 = 12`(`stoll("004")`는 4)가 추출되어 최종 `total`은 `134`가 된다. 합이 커질 수 있으므로 `long long`과 `stoll`을 쓰면 오버플로에 안전하다.

</div>

### 예제 3: 상태 변수를 이용한 단어 개수 세기

<div class="callout callout--ex" data-label="풀이">

공백이 연속으로 여러 개 들어 있거나 문자열 앞뒤에 공백이 붙어 있어도 정확하게 단어 수를 세는 상태 전이(state machine) 패턴이다.

```cpp
string s = "  to   be or not ";
int cnt = 0;
bool inWord = false;
for (char ch : s) {
    if (ch != ' ' && !inWord) {
        cnt++;
        inWord = true;
    } else if (ch == ' ') {
        inWord = false;
    }
}
```

- 공백 밖(`inWord == false`)에서 공백이 아닌 문자를 만나는 진입 순간에만 `cnt`를 1 증가시키고 `inWord = true`로 바꾼다.
- 단어 내부 문자(`ch != ' '`이고 `inWord == true`)에서는 아무 일도 하지 않는다.
- 공백을 만나면 다시 `inWord = false`로 돌아간다.
- 입력이 `"to be or not"`이든 앞뒤·중간 공백이 많은 `"  to   be or not "`이든 정확히 `cnt = 4`를 얻는다.

</div>

<p class="source">근거: ap-04, 문자열 배열과 string 연습 문제 유형</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **`getline` 앞 버퍼 찌꺼기**: `cin >> n` 뒤에 `cin.ignore(...)` 없이 `getline`을 쓰면 버퍼에 남은 `'\n'` 때문에 첫 줄이 빈 문자열 `""`로 읽히고 마지막 줄은 입력받지 못한다. 반대로 `getline` 사이에 불필요한 `cin.ignore()`를 넣으면 다음 줄의 첫 글자가 사라진다.
- **`find` 반환값 오용**: `s.find("xyz")`가 문자열을 못 찾으면 `-1`이 아니라 <mark>string::npos</mark>(부호 없는 최댓값)를 반환한다. `if (s.find("xyz") >= 0)`처럼 쓰면 부호 없는 정수는 항상 0 이상이므로 무조건 참이 된다. 반드시 `if (s.find("xyz") == string::npos)` 또는 `!= string::npos`로 비교한다.
- **`substr`의 두 번째 인자 혼동**: Python 슬라이싱 `s[start:end]`와 달리 `s.substr(pos, len)`의 두 번째 인자는 <mark>끝 인덱스가 아니라 길이</mark>다. 인덱스 `i`부터 `j - 1`까지 자르려면 `s.substr(i, j - i)`라고 써야 한다.
- **`stoi` 예외 미처리**: 빈 문자열이나 `"abc"`처럼 숫자가 아닌 문자열을 `stoi`에 넘기면 `invalid_argument` 예외가 발생해 프로그램이 강제 종료된다. 미리 `isdigit`으로 숫자 구간만 잘라 넘기거나 `try / catch`로 예외를 잡아야 한다.
- **범위 검사 없는 배열 접근**: 입력받은 줄 수 `n`이 `lines[10]`의 크기인 10을 넘거나 음수일 때 검사 없이 반복문을 돌리면 스택 메모리를 덮어쓴다. 항상 `1 <= n && n <= 10`을 먼저 확인하거나 동적 크기의 `vector<string>`을 사용한다.

</div>

<aside class="supplement">

**보충 설명.** `isdigit`는 인자를 `unsigned char` 범위로 넘기는 것이 안전하다. 한글처럼 값이 음수가 되는 `char`를 그대로 넘기면 정의되지 않은 동작이 될 수 있다.

</aside>

## 핵심 요약

- <mark>std::string</mark>은 크기를 스스로 관리하고, `+`, `==`, `<`, `substr(pos, len)`, `find` 같은 값 연산을 제공한다.
- 공백이 있는 줄은 `getline(cin, s)`으로 읽는다. 앞선 `cin >>` 뒤에는 `cin.ignore()`로 남은 줄 바꿈을 비우고, 숫자로 바꿀 때는 `stoi`, `stoll`, `stod`를 쓴다.
- 글자와 숫자가 섞인 문자열에서는 <mark>투 포인터</mark>로 연속 숫자 구간 `[i, j)`를 잡고 `substr(i, j - i)`로 잘라 변환한다.

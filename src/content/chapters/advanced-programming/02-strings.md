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

`<string>`의 `string`은 길이가 자동으로 관리되는 문자열 클래스다.

![C++ std::string 주요 멤버 함수(find, substr, replace)와 cin >> 후 getline() 버퍼 처리 흐름](../../../assets/chapters/advanced-programming/02-strings.svg)

```cpp
#include <string>
string s = "hello";
s += " world";                   // 연결
cout << s.size() << endl;        // 11
cout << s.substr(0, 5) << endl;  // hello  (시작, 길이)
cout << s.find("wor") << endl;   // 6 (못 찾으면 string::npos)
s[0] = 'H';                      // 문자 접근과 수정
```

- `==`, `<` 같은 연산자로 내용을 사전순 비교한다(C 문자열과 다르다).
- `s.size()`와 `s.length()`는 같다. `s.at(i)`는 범위를 벗어나면 예외를 던진다.
- `s.c_str()`은 C 문자열 포인터가 필요한 함수에 넘길 때 쓴다.

<p class="source">근거: ap-04, string 클래스 활용 출제 의도</p>

### 한 줄 입력과 변환

`cin >> s`는 공백 앞에서 멈춘다. 공백을 포함한 줄은 `getline(cin, s)`로 읽는다. 앞선 `cin >> n` 뒤에는 줄 바꿈이 남아 있으므로 `cin.ignore()`로 버린다.

```cpp
int n;
cin >> n;
cin.ignore();                    // 남은 '\n' 제거
string lines[10];
for (int i = 0; i < n; i++) getline(cin, lines[i]);
```

`stoi(str)`은 문자열 앞부분의 정수를 읽어 `int`로 바꾼다. 숫자로 시작하지 않으면 `invalid_argument` 예외를 던진다. `stod`, `stol`도 같은 방식이다.

<p class="source">근거: ap-04, 여러 줄 입력과 stoi 사용 평가 기준. ap-05, 실행 결과 예시</p>

### 숫자 부분 문자열 추출

문자열에서 숫자로 이루어진 연속 구간을 모두 찾으려면 문자를 하나씩 보며 숫자가 시작되는 위치와 끝나는 위치를 기록한다.

```cpp
#include <cctype>
string line = "abc12de345f";
for (size_t i = 0; i < line.size(); ) {
    if (isdigit(line[i])) {
        size_t j = i;
        while (j < line.size() && isdigit(line[j])) j++;
        cout << stoi(line.substr(i, j - i)) << ' ';
        i = j;
    } else i++;
}
```

위 코드는 `12 345`를 출력한다.

<p class="source">근거: ap-04, 숫자 부분 문자열 탐색 문제 유형</p>

<aside class="supplement">

**보충 설명.** 과제는 입력 줄 수의 범위를 검사하고 문자열 배열에 저장한 뒤 숫자 구간을 모두 찾아 더하는 구조다. 위 코드는 같은 기법을 다른 입력으로 보인 새 예제이다.

</aside>

## 풀이 예제

### 예제 1: 문자열 연산 추적

```cpp
string a = "data", b = "base";
string c = a + b;          // "database"
c.replace(0, 4, "my");     // "mybase"
cout << c.find("se") << " " << c.size();
```

`replace(0,4,"my")`는 앞 4글자를 "my"로 바꿔 `mybase`가 된다. `find("se")`는 인덱스 4, 크기는 6이므로 `4 6`이 출력된다.

### 예제 2: 숫자 합 구하기

입력 줄 `a7b15c100`에서 숫자 구간은 `7`, `15`, `100`이고 합은 `122`이다. 앞 코드의 출력 대신 `sum += stoi(...)`를 쓰면 된다.

### 예제 3: 단어 개수 세기

```cpp
string s = "to be or not";
int cnt = 0;
bool in = false;
for (char ch : s) {
    if (ch != ' ' && !in) { cnt++; in = true; }
    else if (ch == ' ') in = false;
}
```

공백에서 단어로 바뀌는 순간만 센다. 결과는 `cnt = 4`이다.

<p class="source">근거: ap-04, 문자열 배열과 string 연습 문제 유형</p>

## 자주 틀리는 부분

- **`getline` 앞 버퍼 찌꺼기**: `cin >> n` 뒤에 `getline`을 쓰면 첫 줄이 빈 문자열로 읽힌다.
- **`find` 반환값**: 못 찾으면 -1이 아니라 `string::npos`(매우 큰 부호 없는 수)이다. 비교는 `== string::npos`로 한다.
- **`substr`의 두 번째 인자**: 끝 위치가 아니라 길이이다.
- **`stoi` 예외**: 숫자가 아닌 문자열을 넘기면 프로그램이 종료된다. 입력 검증이나 `try/catch`가 필요하다.
- **범위 검사 없는 배열**: 줄 수가 배열 크기를 넘지 않도록 먼저 검사한다.

<aside class="supplement">

**보충 설명.** `isdigit`는 인자를 `unsigned char` 범위로 넘기는 것이 안전하다. 한글처럼 값이 음수가 되는 `char`를 그대로 넘기면 정의되지 않은 동작이 될 수 있다.

</aside>

## 핵심 요약

- `string`은 연결, 비교, `substr`, `find`를 제공하는 값처럼 쓰는 클래스다.
- 한 줄은 `getline`으로, 정수 변환은 `stoi`로 하며 입력 후 `cin.ignore()`를 챙긴다.
- 숫자 구간 추출은 숫자가 시작되는 위치부터 끝나는 위치까지 `substr`로 잘라 변환한다.


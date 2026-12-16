---
title: Linked List
subject: data-structures
order: 3
summary: 단일, 원형, 이중 연결 리스트의 구조와 삽입, 삭제, 역순, 탐색을 C 코드로 정리한다.
coverage: supplement
sources: []
---

## 이 단원에서 배울 것

- 노드와 포인터로 이루어진 연결 리스트의 구조를 그림과 코드로 표현할 수 있다.
- 머리, 중간, 꼬리 위치의 삽입과 삭제를 포인터 갱신 순서까지 맞게 작성할 수 있다.
- 배열과 연결 리스트의 연산 비용을 비교하고 원형, 이중 리스트가 필요한 상황을 설명할 수 있다.

## 핵심 개념

### 노드와 단일 연결 리스트

노드는 데이터와 다음 노드를 가리키는 포인터를 묶은 구조체다. 리스트는 첫 노드를 가리키는 `head` 포인터 하나로 접근한다.

![단일 연결 리스트 노드 구조(data, next), 삽입/삭제 포인터 재배선 및 이중/원형 리스트 비교](../../../assets/chapters/data-structures/03-linked-list.svg)

```c
typedef struct Node {
    int data;
    struct Node *next;
} Node;

Node *push_front(Node *head, int v) {
    Node *n = malloc(sizeof(Node));
    n->data = v;
    n->next = head;     /* 먼저 기존 머리를 잇고 */
    return n;           /* 새 노드가 새 머리 */
}
```

배열과 달리 메모리가 흩어져 있어 `i`번째 노드를 찾으려면 `head`부터 `i`번 따라가야 하므로 `O(i)`이다. 반대로 위치를 알고 있으면 삽입과 삭제는 포인터만 바꾸면 되므로 `O(1)`이다.

<aside class="supplement">

**보충 설명.** 이 단원의 자료는 제공된 과제에 없으므로 일반 교과 순서에 따라 새로 작성했다. 코드는 표준 C로 직접 작성한 예시다.

</aside>

### 삽입, 삭제, 역순

중간 삽입은 `prev` 노드 뒤에 넣는다. 반드시 새 노드의 `next`를 먼저 설정한 뒤 `prev->next`를 바꿔야 뒤 노드를 잃지 않는다.

```c
void insert_after(Node *prev, int v) {
    Node *n = malloc(sizeof(Node));
    n->data = v;
    n->next = prev->next;
    prev->next = n;
}

Node *remove_first(Node *head, int key) {
    Node dummy = { 0, head };          /* 더미 머리로 예외 제거 */
    Node *p = &dummy;
    while (p->next && p->next->data != key) p = p->next;
    if (p->next) {
        Node *dead = p->next;
        p->next = dead->next;
        free(dead);
    }
    return dummy.next;
}

Node *reverse(Node *head) {
    Node *prev = NULL;
    while (head) {
        Node *nx = head->next;
        head->next = prev;
        prev = head;
        head = nx;
    }
    return prev;
}
```

더미 노드를 앞에 두면 "머리 노드를 지우는 경우"를 따로 처리하지 않아도 된다. 역순은 노드를 하나씩 떼어 반대로 연결하며 `O(n)` 시간, `O(1)` 추가 공간이다.

<aside class="supplement">

**보충 설명.** 삭제할 때 `free` 전에 `next`를 미리 저장해 두지 않으면 다음 노드 주소를 잃는다.

</aside>

### 원형과 이중 연결 리스트

- 원형 리스트: 마지막 노드의 `next`가 첫 노드를 가리킨다. 꼬리 포인터 하나만 가지고 있어도 머리(`tail->next`)와 꼬리에 모두 `O(1)`로 접근하므로 큐 구현이나 순환 스케줄링에 적합하다.
- 이중 연결 리스트: 노드에 `prev` 포인터를 더해 양방향으로 이동한다. 특정 노드를 알면 앞 노드를 따로 찾지 않고 `O(1)`에 삭제할 수 있지만 노드당 포인터가 하나 더 든다.

<aside class="supplement">

**보충 설명.** 연산 비용 비교: 배열은 접근 `O(1)`, 중간 삽입 `O(n)`이고 연결 리스트는 접근 `O(n)`, 위치를 안 상태의 삽입 `O(1)`이다.

</aside>

## 풀이 예제

### 예제 1: 삽입 추적

리스트 `1 -> 3 -> 5`에서 값 3 뒤에 4를 넣는다.

1. 새 노드 `n(4)`를 만든다.
2. `n->next = 3의 next` (5를 가리킴).
3. `3의 next = n`. 결과 `1 -> 3 -> 4 -> 5`. 2번과 3번 순서를 바꾸면 5 이후가 끊긴다.

### 예제 2: 역순 추적

`1 -> 2 -> 3`에 `reverse`를 적용한다.

1. `prev=NULL, head=1`: `1->next=NULL`, `prev=1`, `head=2`.
2. `2->next=1`, `prev=2`, `head=3`.
3. `3->next=2`, `prev=3`, `head=NULL`. 반환 `3 -> 2 -> 1`.

### 예제 3: 순환 판별

두 포인터를 쓰는 방법이다. `slow`는 한 칸, `fast`는 두 칸씩 간다. 리스트에 고리가 있으면 `fast`가 `slow`를 따라잡아 두 포인터가 만나고, 없으면 `fast`가 `NULL`에 도달한다. 시간 `O(n)`, 공간 `O(1)`이다.

<aside class="supplement">

**보충 설명.** 세 예제 모두 새로 만든 값이다. 예제 3은 플로이드의 토끼와 거북이 방법으로 알려진 기법이다.

</aside>

## 자주 틀리는 부분

- **연결 순서 실수**: 삽입에서 `prev->next`를 먼저 바꾸면 뒤쪽 리스트를 잃는다.
- **빈 리스트와 머리 삭제**: `head == NULL`이거나 머리를 지우는 경우를 빼먹는다. 더미 노드 또는 `head` 이중 포인터로 해결한다.
- **메모리 누수**: 삭제한 노드를 `free`하지 않는다. 반대로 `free` 뒤에 그 노드를 읽는 것도 오류다.
- **원형 리스트 순회 종료**: `NULL` 검사가 아니라 시작 노드로 돌아왔는지 검사해야 한다.

<aside class="supplement">

**보충 설명.** 함수가 머리를 바꿀 수 있으면 새 머리를 반환하거나 `Node **head`를 받는 방식 중 하나로 일관되게 처리한다.

</aside>

## 핵심 요약

- 연결 리스트는 노드와 `next` 포인터로 구성되며 접근은 `O(n)`, 위치를 안 삽입과 삭제는 `O(1)`이다.
- 포인터 갱신 순서와 머리, 빈 리스트 예외가 정확성의 핵심이다.
- 원형은 꼬리 포인터로 양끝 접근을 빠르게 하고, 이중 리스트는 노드 삭제와 역방향 이동을 쉽게 한다.


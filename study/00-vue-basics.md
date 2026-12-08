# 00. Vue 3 개념 사전

이 프로젝트에서 쓰는 Vue 기능을 한 곳에 모았습니다. 각 페이지 노트를 읽다가 모르는 단어가 나오면 여기로 돌아오세요.

---

## 1. `.vue` 파일 (SFC, Single File Component)

`.vue` 파일 하나 = 컴포넌트 하나. 세 칸으로 나뉩니다.

```vue
<script setup>
// 데이터와 동작 (JS)
</script>

<template>
  <!-- 화면 마크업 (HTML) -->
</template>

<style scoped>
/* 이 컴포넌트에만 적용되는 CSS */
</style>
```

| 영역 | 필수? | 설명 |
|---|---|---|
| `<script setup>` | 선택 | 여기서 만든 변수·함수는 template에서 **바로** 쓸 수 있음 |
| `<template>` | 필수 | 화면. 예전 Vue 2와 달리 최상위 태그가 여러 개여도 됨 |
| `<style scoped>` | 선택 | `scoped`가 있으면 이 컴포넌트 안에만 적용됨 |

> **예시:** [AppFooter.vue](../src/components/AppFooter.vue)는 template만 있는 가장 단순한 컴포넌트입니다.
> [MenuCard.vue](../src/components/MenuCard.vue)는 세 칸이 모두 있습니다.

---

## 2. 반응형 데이터 — "값이 바뀌면 화면이 자동으로 바뀐다"

일반 변수는 값이 바뀌어도 화면이 그대로입니다. Vue가 **지켜보는** 변수를 만들어야 화면이 따라 바뀝니다.

### `ref` — 값 하나

```js
import { ref } from "vue";

const isOpen = ref(false);   // 불리언
const keyword = ref("");     // 문자열
const cart = ref([]);        // 배열
const current = ref(null);   // 나중에 객체가 들어올 자리
```

| 어디서 | 쓰는 법 |
|---|---|
| `<script>` 안 | `isOpen.value = true` ← **`.value` 필수** |
| `<template>` 안 | `{{ isOpen }}` ← `.value` 없이 |

> 가장 많이 하는 실수: script에서 `.value`를 빼먹는 것.
> `isOpen = true`라고 쓰면 반응형 상자 자체를 덮어써 버려서 화면이 안 바뀝니다.

### `reactive` — 여러 값을 객체로 묶음

```js
import { reactive } from "vue";

const form = reactive({ name: "", email: "" });
form.name = "홍길동";   // .value 없이 바로
```

### ref vs reactive, 무엇을 쓸까?

| | `ref` | `reactive` |
|---|---|---|
| 넣을 수 있는 값 | 아무거나 (숫자, 문자, 배열, 객체…) | 객체·배열만 |
| script에서 | `.value` 필요 | `.value` 불필요 |
| 통째로 바꾸기 | `cart.value = []` 가능 | `form = {...}` **불가** → `Object.assign` 사용 |
| 언제 | **기본값으로 이걸 쓰세요** | 폼처럼 관련 값이 여러 개 묶일 때 |

> 예시: [ContactView.vue](../src/views/ContactView.vue)는 폼 값 4개를 `reactive`로, 상태 값은 `ref`로 만들었습니다.

### 반응형이 필요 없는 데이터

**절대 안 바뀌는 값**은 그냥 `const`로 둡니다.

```js
const categories = ["전체", "커피", "음료", "디저트"]; // MenuView
const history = [ { year: 2019, ... } ];               // AboutView
```

---

## 3. `computed` — 다른 값으로 자동 계산되는 값

```js
import { computed } from "vue";

const newMenus = computed(() => MENUS.filter((m) => m.isNew));
```

- 안에서 쓰는 반응형 값이 바뀌면 **자동으로 다시 계산**됩니다.
- 값이 안 바뀌면 이전 결과를 **재사용**합니다 (캐시). 그래서 함수보다 효율적입니다.
- script에서 읽을 때는 `newMenus.value`, template에서는 `newMenus`.
- **읽기 전용**입니다. `newMenus.value = [...]`처럼 직접 넣지 않습니다.

> **함수와 차이:** template에서 `{{ getNewMenus() }}`처럼 함수를 부르면 화면이 다시 그려질 때마다 매번 실행됩니다.
> `computed`는 필요할 때만 계산합니다. "값을 만들어 내는 것"은 computed, "무언가를 실행하는 것"은 함수로 생각하세요.

---

## 4. `watch` — 값이 바뀔 때 "어떤 일을 실행"

```js
import { watch } from "vue";

watch(
  () => route.path,        // ① 지켜볼 값
  () => {                   // ② 바뀌면 실행할 일
    isOpen.value = false;
  },
);
```

| | `computed` | `watch` |
|---|---|---|
| 목적 | **값**을 만든다 | **동작**을 실행한다 |
| 결과 | 새 값이 나옴 | 결과 없음 (이벤트 등록, 포커스 이동, API 호출 등) |
| 예시 | 필터된 목록, 에러 메시지 | 페이지 이동 시 메뉴 닫기, 모달 열릴 때 스크롤 잠금 |

### watch 옵션

```js
watch(() => props.show, (isOpen) => { ... }, { immediate: true });
```

| 옵션 | 의미 |
|---|---|
| `immediate: true` | 처음 만들어질 때도 한 번 실행 (기본은 **바뀔 때만**) |
| `deep: true` | 객체 안쪽 값이 바뀌어도 감지 |

콜백은 `(새값, 이전값)`을 받습니다: `(newVal, oldVal) => { ... }`

---

## 5. 라이프사이클 훅 — 컴포넌트의 "생애 주기"

컴포넌트는 **만들어지고 → 화면에 붙고 → 바뀌고 → 사라집니다.** 각 시점에 코드를 실행할 수 있습니다.

```
setup 실행 (script setup 코드)
   ↓
onMounted     ← 화면에 붙은 직후. DOM 요소에 접근 가능
   ↓
(데이터 변경 → 다시 그리기 → onUpdated)
   ↓
onUnmounted   ← 화면에서 사라진 직후. 정리(clean-up)
```

### `onMounted` — 화면에 처음 그려진 뒤

```js
import { ref, onMounted } from "vue";

const searchInput = ref(null);

onMounted(() => {
  searchInput.value.focus();   // DOM이 있어야 가능한 일
});
```

이럴 때 씁니다.
- 처음 들어왔을 때 입력칸에 포커스 주기
- 서버에서 데이터 불러오기 (`fetch`)
- `localStorage`에서 저장된 값 읽어오기
- 외부 라이브러리(슬라이더, 차트 등) 초기화 — **퍼블리싱에서 Swiper 붙일 때 바로 이 자리**

> 이 프로젝트에는 아직 `onMounted`가 없습니다. [05-MenuView-MenuCard.md](05-MenuView-MenuCard.md)의 연습 문제에서 직접 써 보세요.

### `onUnmounted` — 화면에서 사라진 뒤

```js
onUnmounted(() => {
  window.removeEventListener("keydown", onKey);
});
```

`window`나 `document`에 붙인 이벤트, `setInterval` 타이머는 컴포넌트가 사라져도 **자동으로 안 없어집니다.** 여기서 직접 정리해야 합니다.
> 예시: [BaseModal.vue](../src/components/BaseModal.vue)

### 짝으로 기억하기

| 시작할 때 | 끝날 때 |
|---|---|
| `addEventListener` | `removeEventListener` |
| `setInterval` | `clearInterval` |
| `document.body.style.overflow = "hidden"` | `= ""` |

---

## 6. `nextTick` — 화면이 다시 그려질 때까지 기다리기

Vue는 데이터를 바꿔도 화면을 **즉시** 다시 그리지 않고, 모아서 한 번에 그립니다.
그래서 "보이게 만든 요소"에 바로 접근하면 아직 없습니다.

```js
sent.value = true;           // 완료 화면을 보이게 함 (아직 안 그려짐)
await nextTick();            // 다 그려질 때까지 기다림
doneTitle.value.focus();     // 이제 요소가 있음
```

`await`를 쓰려면 함수 앞에 `async`가 있어야 합니다.
> 예시: [ContactView.vue](../src/views/ContactView.vue)의 `submit()`, [BaseModal.vue](../src/components/BaseModal.vue)의 `open()`

---

## 7. template ref — HTML 요소를 변수로 잡기

`document.querySelector` 대신 쓰는 Vue 방식입니다.

```vue
<script setup>
const nameInput = ref(null);         // ① 같은 이름의 ref를 만들고
// ...
nameInput.value.focus();             // ③ .value가 실제 <input> 요소
</script>

<template>
  <input ref="nameInput" />          <!-- ② template에서 ref="같은 이름" -->
</template>
```

- 화면에 그려진 **뒤에야** 값이 들어옵니다 (그 전엔 `null`).
- `v-if`로 숨겨진 요소는 보일 때까지 `null` → 그래서 `nextTick`이 필요할 때가 있습니다.

---

## 8. 템플릿 문법

| 문법 | 줄임 | 의미 | 예시 |
|---|---|---|---|
| `{{ }}` | | 텍스트 출력 | `{{ menu.name }}` |
| `v-bind:속성` | `:속성` | 속성에 JS 값 넣기 | `:aria-expanded="isOpen"` |
| `v-on:이벤트` | `@이벤트` | 이벤트 연결 | `@click="goMenu"` |
| `v-model` | | 입력값 ↔ 데이터 양방향 | `v-model="keyword"` |
| `v-if` / `v-else-if` / `v-else` | | 조건부로 **만들기/없애기** | `v-if="sent"` |
| `v-show` | | 조건부로 **보이기/숨기기** (`display:none`) | (이 프로젝트엔 없음) |
| `v-for` | | 반복 | `v-for="m in filtered" :key="m.id"` |
| `v-slot:이름` | `#이름` | 이름 있는 slot에 내용 넣기 | `<template #footer>` |

### `:class` — 조건부 클래스

```vue
<nav class="gnb" :class="{ 'is-open': isOpen }">
<!-- isOpen이 true면 → class="gnb is-open" -->
```

### 이벤트 수식어

| 수식어 | 의미 | 예시 |
|---|---|---|
| `.prevent` | `e.preventDefault()` | `@submit.prevent="submit"` (새로고침 방지) |
| `.self` | 그 요소 자체를 클릭했을 때만 | `@click.self="close"` (모달 배경) |
| `.stop` | `e.stopPropagation()` | |

### `v-model` 수식어

| 수식어 | 의미 |
|---|---|
| `.trim` | 앞뒤 공백 제거 |
| `.number` | 숫자로 변환 |
| `.lazy` | 입력할 때마다가 아니라 `change` 시점에 반영 |

### `v-if` vs `v-show`

| | `v-if` | `v-show` |
|---|---|---|
| 방식 | 요소를 **만들고 없앰** | `display: none` 토글 |
| 자주 바뀌면 | 불리함 | 유리 (탭, 아코디언) |
| 처음에 안 보이면 | 아예 안 만들어서 유리 | 일단 만들어 둠 |

### `v-for`와 `:key`

```vue
<li v-for="h in history" :key="h.year">
```
`key`는 각 항목을 구분하는 **고유값**입니다. id가 있으면 id를 쓰고, 배열 순서(index)는 가능하면 피하세요.

---

## 9. 컴포넌트끼리 대화하기 — props / emit / slot

```
       부모 (MenuView)
        │        ▲
 props  │        │  emit
 (데이터)│        │  (이벤트)
        ▼        │
       자식 (MenuCard)
```

### props — 부모 → 자식, 데이터 내려주기

```js
// 자식 (MenuCard.vue)
defineProps({
  menu: { type: Object, required: true },
});
```
```vue
<!-- 부모 (MenuView.vue) -->
<MenuCard :menu="m" />
```
자식은 props를 **읽기만** 합니다. 직접 바꾸면 안 됩니다.

### emit — 자식 → 부모, "이런 일이 있었어요" 알리기

```js
// 자식
const emit = defineEmits(["select"]);
emit("select", menu);           // 이벤트 이름, 같이 보낼 값
```
```vue
<!-- 부모 -->
<MenuCard @select="openModal" />   <!-- openModal(menu) 로 받음 -->
```

### slot — 부모가 자식 안에 **마크업**을 끼워 넣기

```vue
<!-- 자식 (BaseModal.vue) -->
<div class="modal">
  <slot />                         <!-- 기본 자리 -->
  <slot name="footer" />           <!-- 이름 있는 자리 -->
</div>
```
```vue
<!-- 부모 (MenuView.vue) -->
<BaseModal>
  <h2>아메리카노</h2>              <!-- 기본 자리로 -->
  <template #footer>              <!-- footer 자리로 -->
    <button>닫기</button>
  </template>
</BaseModal>
```

> **퍼블리셔 관점:** props는 "옵션 값", slot은 "안에 들어갈 HTML"입니다.
> 버튼 색 같은 설정은 props로, 모달 본문처럼 자유로운 마크업은 slot으로 받습니다.

---

## 10. Vue Router

| 기능 | 쓰는 곳 | 의미 |
|---|---|---|
| `createRouter` | router/index.js | 주소 ↔ 페이지 연결표 만들기 |
| `<RouterView />` | App.vue | 현재 주소의 페이지가 그려지는 자리 |
| `<RouterLink to="/menu">` | AppHeader | `<a>` 대신 쓰는 링크 (새로고침 없이 이동) |
| `useRouter()` | HomeView | 이동시키는 도구 → `router.push("/menu")` |
| `useRoute()` | AppHeader | 현재 주소 정보 → `route.path`, `route.meta` |

> `useRouter`(r**er**) = 운전기사(이동), `useRoute`(r**e**) = 현재 위치 정보.
> 한 글자 차이라 자주 헷갈립니다.

`RouterLink`는 현재 주소와 같으면 `router-link-active`, `router-link-exact-active` 클래스를 **자동으로** 붙여 줍니다. 현재 메뉴 표시 스타일은 이 클래스로 만들면 됩니다.

---

## 11. 내장 컴포넌트

| 컴포넌트 | 하는 일 | 예시 |
|---|---|---|
| `<Transition name="fade">` | 나타나고 사라질 때 `fade-enter-from` 등의 클래스를 자동으로 붙임 | BaseModal |
| `<Teleport to="body">` | 안의 내용을 다른 위치(body)에 그림 | BaseModal |

`Transition`이 붙이는 클래스 (name이 `fade`일 때):

```
나타날 때: fade-enter-from → fade-enter-active → fade-enter-to
사라질 때: fade-leave-from → fade-leave-active → fade-leave-to
```
CSS는 [main.css](../src/assets/main.css)의 "페이드 트랜지션" 부분을 보세요.

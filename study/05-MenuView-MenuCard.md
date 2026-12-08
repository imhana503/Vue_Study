# 05. MenuView · MenuCard — v-model, 필터, props / emit / slot

> 관련 파일: [MenuView.vue](../src/views/MenuView.vue) · [MenuCard.vue](../src/components/MenuCard.vue) · [BaseModal.vue](../src/components/BaseModal.vue)
> 주소: `/menu`

이 프로젝트에서 **가장 많은 Vue 기능**이 모여 있는 페이지입니다.

## 사용된 Vue 기능

| 기능 | 어디서 | 개념 사전 |
|---|---|---|
| `ref` (문자열, 배열, 불리언, null) | 탭, 검색어, 장바구니, 모달 | [2. 반응형](00-vue-basics.md#2-반응형-데이터--값이-바뀌면-화면이-자동으로-바뀐다) |
| `computed` | 탭 + 검색어로 목록 걸러내기 | [3. computed](00-vue-basics.md#3-computed--다른-값으로-자동-계산되는-값) |
| `v-model` | 검색창 | [8. 템플릿 문법](00-vue-basics.md#8-템플릿-문법) |
| `v-for`, `v-if` / `v-else`, `:class` | 탭, 카드 목록, 빈 결과 | [8. 템플릿 문법](00-vue-basics.md#8-템플릿-문법) |
| `defineProps`, `defineEmits` | MenuCard | [9. props / emit](00-vue-basics.md#9-컴포넌트끼리-대화하기--props--emit--slot) |
| 이름 있는 slot `#footer` | BaseModal에 버튼 넣기 | [9. slot](00-vue-basics.md#9-컴포넌트끼리-대화하기--props--emit--slot) |
| `<style scoped>` | MenuCard | [1. .vue 파일](00-vue-basics.md#1-vue-파일-sfc-single-file-component) |

---

## MenuView.vue — script

```js
const categories = ["전체", "커피", "음료", "디저트"]; // 안 바뀜 → 일반 const
const selected = ref("전체"); // 선택된 탭
const keyword = ref("");      // 검색어
const cart = ref([]);         // 장바구니

const isOpen = ref(false);    // 모달 열림 여부
const current = ref(null);    // 모달에 띄울 메뉴
```

**바뀌는 것만 `ref`**로 만들었습니다. `categories`는 고정값이라 일반 배열입니다.

### 상태를 나눠서 관리하는 이유 (`isOpen` / `current`)

처음에는 `current` 하나로 "열림 여부"와 "보여줄 메뉴"를 같이 관리했습니다 (`null`이면 닫힘).
그런데 닫을 때 `current = null`로 만들면 **내용이 먼저 사라지고 빈 상자만 페이드아웃**되는 버그가 있었습니다.
→ 닫을 때는 `isOpen`만 `false`로 바꾸고, `current`는 남겨 두어서 해결했습니다.

> 교훈: **"하나의 값에 두 가지 의미를 담지 말자."**

### 필터 — computed

```js
const filtered = computed(() =>
  MENUS.filter(
    (m) =>
      (selected.value === "전체" || m.cat === selected.value) &&
      m.name.includes(keyword.value.trim()),
  ),
);
```

읽는 법: "메뉴 중에서 **(탭이 전체이거나, 카테고리가 같고)** **그리고** 이름에 검색어가 들어간 것만"

| 부분 | 의미 |
|---|---|
| `A \|\| B` | A 또는 B (둘 중 하나만 참이어도 참) |
| `A && B` | A 그리고 B (둘 다 참이어야 참) |
| `"아메리카노".includes("")` | 빈 문자열은 **항상 true** → 검색어가 없으면 전부 통과 |
| `.trim()` | 스페이스만 입력한 경우 대비 |

`selected`나 `keyword` 중 **하나만 바뀌어도** 자동으로 다시 계산됩니다. jQuery였다면 탭 클릭 이벤트와 검색 입력 이벤트 **둘 다에서** 목록을 다시 그리는 코드를 불렀어야 합니다.

### 모달 열기 · 닫기 · 담기

```js
function openModal(menu) {   // MenuCard가 emit으로 보낸 menu를 받음
  current.value = menu;
  isOpen.value = true;
}

function closeModal() {
  isOpen.value = false;
}

function addCart() {
  cart.value.push(current.value);   // ref 배열은 .value에 push
  closeModal();
}
```

---

## MenuView.vue — template

### 검색창 — `v-model`

```vue
<input v-model="keyword" type="search" class="search" aria-label="메뉴 검색" />
```

`v-model`은 아래 두 줄을 합친 것입니다.
```vue
<input :value="keyword" @input="keyword = $event.target.value" />
```
입력하면 `keyword`가 바뀌고 → `filtered`가 다시 계산되고 → 목록이 바뀝니다.

### 탭 — `v-for` + `:class` + 클릭

```vue
<button
  v-for="c in categories"
  :key="c"
  type="button"
  :class="{ 'is-active': selected === c }"
  :aria-pressed="selected === c"
  @click="selected = c"
>
  {{ c }}
</button>
```
- 같은 조건(`selected === c`)으로 **보이는 상태**(`is-active`)와 **스크린리더 상태**(`aria-pressed`)를 함께 바꿉니다.
- `categories`는 문자열 배열이라 문자열 자체를 key로 씁니다.

### 결과 있음 / 없음 — `v-if` / `v-else`

```vue
<div v-if="filtered.length" class="grid">
  <MenuCard v-for="m in filtered" :key="m.id" :menu="m" @select="openModal" />
</div>
<p v-else class="empty">검색 결과가 없어요.</p>
```
`filtered.length`가 0이면 false로 취급됩니다. `v-else`는 **바로 앞 형제**에 `v-if`가 있어야 합니다.

### 모달 — props + slot

```vue
<BaseModal :show="isOpen" labelledby="menu-modal-title" @close="closeModal">
  <template v-if="current">                       <!-- 기본 slot -->
    <h2 id="menu-modal-title">{{ current.name }}</h2>
    <p>{{ current.desc }}</p>
  </template>

  <template #footer>                              <!-- 이름 있는 slot -->
    <button type="button" class="btn btn--line" @click="closeModal">닫기</button>
    <button type="button" class="btn" @click="addCart">장바구니 담기</button>
  </template>
</BaseModal>
```

| 코드 | 종류 | 의미 |
|---|---|---|
| `:show="isOpen"` | props | 열지 말지 (반응형 값이라 `:`) |
| `labelledby="menu-modal-title"` | props | 고정 문자열이라 `:` 없이 |
| `@close="closeModal"` | emit | 모달이 "닫아 주세요" 하면 실행 |
| `<template v-if="current">` | 기본 slot | 처음엔 `current`가 null이라 에러 방지 |
| `<template #footer>` | 이름 있는 slot | 모달 아래 버튼 영역 |

> **`:` 붙일까 말까?**
> `labelledby="menu-modal-title"` → 문자열 `"menu-modal-title"`
> `:labelledby="menu-modal-title"` → JS로 해석 → `menu - modal - title` 빼기 계산 → 에러
> 고정 문자열은 `:` 없이, 변수나 JS 표현식은 `:`를 붙입니다.

---

## MenuCard.vue — 자식 컴포넌트

```vue
<script setup>
const props = defineProps({
  menu: { type: Object, required: true },
});
const emit = defineEmits(["select"]);
</script>

<template>
  <article class="card">
    <button type="button" class="card__btn" @click="emit('select', menu)">
      <div class="card__thumb" aria-hidden="true">{{ menu.emoji }}</div>
      <div class="card__body">
        <h3 class="card__title">{{ menu.name }}</h3>
        <p class="card__price">{{ menu.price.toLocaleString() }}원</p>
      </div>
    </button>
  </article>
</template>

<style scoped>
.card { ... }
</style>
```

| 코드 | 의미 |
|---|---|
| `defineProps({ menu: { type: Object, required: true } })` | `menu`라는 객체를 **반드시** 받음. 안 넘기면 콘솔 경고 |
| template의 `menu` | props는 template에서 이름만으로 사용 (`props.menu` 아님) |
| `emit('select', menu)` | 부모에게 "이 메뉴가 선택됐어요" + 메뉴 값 전달 |
| `toLocaleString()` | `4500` → `"4,500"` 천 단위 콤마 |
| `defineProps` / `defineEmits` | **import 없이** 쓰는 특별한 함수 (컴파일러 매크로) |

### 카드 전체를 `<button>`으로 감싼 이유

`<article @click>`처럼 div류에 클릭을 걸면 **키보드로 접근할 수 없습니다.** `<button>`으로 감싸면 Tab 이동, Enter/Space 실행이 저절로 됩니다.
`.card__btn { all: unset; }`으로 버튼 기본 스타일을 지우고, `:focus-visible`로 키보드 포커스만 표시했습니다.

### `<style scoped>`

```css
.card { ... }
```
→ 실제로는 `.card[data-v-1a2b3c]`처럼 바뀌어서, 다른 파일의 `.card`와 **충돌하지 않습니다.**
개발자 도구 Elements 탭에서 `data-v-` 속성을 직접 확인해 보세요.

---

## 데이터 흐름 한눈에

```
MenuView
 ├─ keyword ◀──v-model── <input>
 ├─ selected ◀──@click── 탭 버튼
 │
 ├─ filtered (computed: MENUS + selected + keyword)
 │     │ v-for, :menu="m"
 │     ▼
 │   MenuCard ──emit('select', menu)──▶ openModal(menu)
 │                                         ├─ current = menu
 │                                         └─ isOpen = true
 │                                                │ :show
 │                                                ▼
 └──────────────────────────────────────────▶ BaseModal
                         closeModal() ◀──emit('close')──┘
```

---

## ✏️ 연습 문제

1. 카드에 신메뉴면 `NEW` 배지를 보여 주세요. (힌트: MenuCard의 CSS에 `.card__badge`가 이미 있습니다)
2. 장바구니 **총 금액**을 `장바구니 2개 · 9,500원`처럼 보여 주세요.
3. 탭 버튼에 메뉴 개수를 같이 보여 주세요. 예: `커피 (3)`
4. **onMounted 연습:** 메뉴 페이지에 들어오면 검색창에 자동으로 포커스가 가게 해 보세요.
5. **onMounted + watch 연습:** 새로고침해도 장바구니가 유지되게 `localStorage`에 저장해 보세요.

<details>
<summary>정답 보기</summary>

1. MenuCard.vue template:
   ```vue
   <div class="card__body">
     <span v-if="menu.isNew" class="card__badge">NEW</span>
     <h3 class="card__title">{{ menu.name }}</h3>
   ```

2. ```js
   const total = computed(() =>
     cart.value.reduce((sum, m) => sum + m.price, 0),
   );
   ```
   ```vue
   <p class="page-desc" aria-live="polite">
     장바구니 {{ cart.length }}개 · {{ total.toLocaleString() }}원
   </p>
   ```
   `reduce`는 배열을 하나의 값으로 합칩니다. `0`부터 시작해서 가격을 하나씩 더합니다.

3. ```js
   const countOf = (c) =>
     c === "전체" ? MENUS.length : MENUS.filter((m) => m.cat === c).length;
   ```
   ```vue
   {{ c }} ({{ countOf(c) }})
   ```

4. ```js
   import { ref, computed, onMounted } from "vue";
   const searchInput = ref(null);
   onMounted(() => {
     searchInput.value.focus();
   });
   ```
   ```vue
   <input ref="searchInput" v-model="keyword" ... />
   ```
   `onMounted` 전에는 `<input>`이 아직 화면에 없어서 `searchInput.value`가 `null`입니다.

5. ```js
   import { ref, computed, watch, onMounted } from "vue";

   const cart = ref([]);

   // 처음 들어왔을 때 저장된 값 불러오기
   onMounted(() => {
     const saved = localStorage.getItem("cart");
     if (saved) cart.value = JSON.parse(saved);
   });

   // 장바구니가 바뀔 때마다 저장
   watch(
     cart,
     (val) => localStorage.setItem("cart", JSON.stringify(val)),
     { deep: true },
   );
   ```
   - `localStorage`에는 문자열만 저장할 수 있어서 `JSON.stringify`(배열 → 문자열), `JSON.parse`(문자열 → 배열)를 씁니다.
   - `push`는 배열 **안쪽**을 바꾸는 것이라 `deep: true`가 있어야 감지됩니다.

</details>

# 03. HomeView — computed와 페이지 이동

> 관련 파일: [HomeView.vue](../src/views/HomeView.vue) · [data/menus.js](../src/data/menus.js) · [MenuCard.vue](../src/components/MenuCard.vue)
> 주소: `/`

## 사용된 Vue 기능

| 기능 | 어디서 | 개념 사전 |
|---|---|---|
| `computed` | 신메뉴만 골라내기 | [3. computed](00-vue-basics.md#3-computed--다른-값으로-자동-계산되는-값) |
| `useRouter` | 버튼 클릭 → 메뉴 페이지로 이동 | [10. Router](00-vue-basics.md#10-vue-router) |
| 컴포넌트 재사용 | `MenuCard` | [9. props / emit](00-vue-basics.md#9-컴포넌트끼리-대화하기--props--emit--slot) |
| `v-for` + `:key` | 카드 반복 | [8. 템플릿 문법](00-vue-basics.md#8-템플릿-문법) |

---

## script

```js
import { computed } from "vue";
import { useRouter } from "vue-router";
import MenuCard from "@/components/MenuCard.vue";
import { MENUS } from "@/data/menus";

const router = useRouter();
const newMenus = computed(() => MENUS.filter((m) => m.isNew));

const goMenu = () => {
  router.push("/menu"); // JS로 페이지 이동
};
```

### 데이터를 별도 파일로 분리

```js
// data/menus.js
export const MENUS = [ { id: 1, name: "아메리카노", isNew: false, ... }, ... ];
```
```js
// HomeView.vue
import { MENUS } from "@/data/menus";
```
- `export const`로 내보낸 것은 `import { 이름 }`처럼 **중괄호**로 가져옵니다.
- `export default`로 내보낸 것은 중괄호 없이 가져옵니다 (`import router from './router'`).
- 같은 메뉴 데이터를 HomeView와 MenuView가 **함께** 씁니다. 실무에서는 이 자리가 서버 API 호출로 바뀝니다.

### `computed`로 신메뉴만 골라내기

```js
const newMenus = computed(() => MENUS.filter((m) => m.isNew));
```
| 부분 | 의미 |
|---|---|
| `MENUS.filter(...)` | 조건에 맞는 것만 모은 **새 배열** |
| `(m) => m.isNew` | 메뉴 하나(`m`)를 받아서 `isNew`가 true인지 |
| `computed(() => ...)` | 결과를 자동 계산되는 값으로 만듦 |

> 사실 `MENUS`는 반응형이 아니라서 지금은 `const newMenus = MENUS.filter(...)`로 써도 결과가 같습니다.
> 하지만 나중에 메뉴를 서버에서 받아오게 되면(=값이 바뀌면) `computed`여야 화면이 따라 바뀝니다. 미리 습관을 들이는 것도 좋습니다.

### `useRouter`로 페이지 이동

```js
const router = useRouter();
router.push("/menu");
```

| 방법 | 언제 |
|---|---|
| `<RouterLink to="/menu">` | **링크**처럼 생긴 것 (메뉴, 텍스트 링크) |
| `router.push("/menu")` | 버튼 클릭 후 처리, 폼 전송 완료 후 이동 등 **JS에서** 이동할 때 |

> `useRouter()`는 반드시 `<script setup>`의 **맨 위 레벨**에서 호출합니다. 함수 안에서 부르면 동작하지 않습니다.
> 처음에 `router is not defined` 에러가 났던 이유가 `const router = useRouter()` 줄이 없어서였습니다.

---

## template

```vue
<section class="visual">
  <div class="inner">
    <h1>오늘도 초록하게 ☘️</h1>
    <button class="btn" @click="goMenu">메뉴 보러가기</button>
  </div>
</section>

<section class="section">
  <div class="inner">
    <h2>이번 시즌 신메뉴</h2>
    <div class="grid">
      <MenuCard
        v-for="m in newMenus"
        :key="m.id"
        :menu="m"
        @select="goMenu"
      />
    </div>
  </div>
</section>
```

- 최상위에 `<section>`이 **두 개**입니다. Vue 3에서는 최상위 태그가 여러 개여도 됩니다.
- `MenuCard`는 MenuView에서도 쓰는 **같은 컴포넌트**입니다. 카드 디자인을 바꾸면 두 페이지에 동시에 반영됩니다.
- `@select="goMenu"`: 카드가 `emit('select', menu)`로 메뉴를 보내지만, 여기서는 메뉴 값은 무시하고 메뉴 페이지로 이동만 합니다.

### 데이터 흐름

```
data/menus.js (MENUS 8개)
   ↓ import
HomeView: computed → newMenus (isNew인 2개)
   ↓ v-for, :menu="m"
MenuCard × 2  ──(클릭)──▶ emit('select') ──▶ goMenu() ──▶ /menu
```

---

## ✏️ 연습 문제

1. 신메뉴가 하나도 없을 때 "준비 중인 신메뉴가 있어요" 문구가 나오게 해 보세요.
2. 신메뉴 섹션 제목을 `이번 시즌 신메뉴 (2)`처럼 개수와 함께 보여 주세요.
3. 커피 메뉴 중 가장 비싼 메뉴 하나를 보여 주는 `computed`를 만들어 보세요.
4. **onMounted 연습:** 홈에 들어올 때마다 콘솔에 `"홈 도착!"`을 찍어 보세요. 다른 페이지에 갔다가 돌아오면 다시 찍히는지 확인하세요.

<details>
<summary>정답 보기</summary>

1. ```vue
   <div v-if="newMenus.length" class="grid"> ... </div>
   <p v-else class="empty">준비 중인 신메뉴가 있어요</p>
   ```
2. `<h2>이번 시즌 신메뉴 ({{ newMenus.length }})</h2>`
3. ```js
   const topCoffee = computed(() =>
     MENUS.filter((m) => m.cat === "커피")
          .sort((a, b) => b.price - a.price)[0],
   );
   ```
   `sort`는 원래 배열을 바꾸지만, `filter`가 먼저 새 배열을 만들기 때문에 MENUS는 안전합니다.
4. ```js
   import { computed, onMounted } from "vue";
   onMounted(() => console.log("홈 도착!"));
   ```
   다시 찍힙니다. 다른 페이지로 가면 HomeView가 **사라지고(unmount)**, 돌아오면 **새로 만들어지기(mount)** 때문입니다.

</details>

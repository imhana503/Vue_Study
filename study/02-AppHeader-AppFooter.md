# 02. AppHeader · AppFooter — 첫 컴포넌트

> 관련 파일: [AppHeader.vue](../src/components/AppHeader.vue) · [AppFooter.vue](../src/components/AppFooter.vue)

## 사용된 Vue 기능

| 기능 | 어디서 | 개념 사전 |
|---|---|---|
| template만 있는 컴포넌트 | AppFooter | [1. .vue 파일](00-vue-basics.md#1-vue-파일-sfc-single-file-component) |
| `ref` | AppHeader `isOpen` | [2. 반응형](00-vue-basics.md#2-반응형-데이터--값이-바뀌면-화면이-자동으로-바뀐다) |
| `watch` | 페이지 이동 시 메뉴 닫기 | [4. watch](00-vue-basics.md#4-watch--값이-바뀔-때-어떤-일을-실행) |
| `useRoute` | 현재 주소 읽기 | [10. Router](00-vue-basics.md#10-vue-router) |
| `RouterLink` | 메뉴 링크 | [10. Router](00-vue-basics.md#10-vue-router) |
| `:class`, `:aria-*`, `@click` | 모바일 메뉴 버튼 | [8. 템플릿 문법](00-vue-basics.md#8-템플릿-문법) |

---

## AppFooter.vue — 가장 단순한 컴포넌트

```vue
<template>
  <footer class="footer">
    <div class="inner">
      <p>초록 카페 · 서울시 어딘가 123 · 매일 08:00 – 21:00</p>
      <p>© 2026 Vue 연습용 사이트</p>
    </div>
  </footer>
</template>
```

데이터도 동작도 없이 마크업만 있습니다. **공통 HTML 조각을 컴포넌트로 빼는 것**, 이게 컴포넌트의 출발점입니다.
퍼블리싱에서 `footer.html`을 include하던 것과 같습니다.

---

## AppHeader.vue — 모바일 메뉴 토글

### script

```js
import { ref, watch } from "vue";
import { useRoute } from "vue-router";

const isOpen = ref(false);   // 모바일 메뉴 열림 여부

const route = useRoute();    // 현재 주소 정보

// 페이지가 바뀌면 모바일 메뉴 닫기
watch(
  () => route.path,
  () => {
    isOpen.value = false;
  },
);
```

**왜 `watch`가 필요할까?**
모바일에서 메뉴를 열고 "메뉴" 링크를 누르면, 페이지는 바뀌지만 헤더는 그대로 남아 있습니다 (App.vue에서 RouterView **밖**에 있으니까요). 그래서 메뉴가 열린 채로 남습니다.
→ 주소(`route.path`)가 바뀌는 걸 **지켜보다가** 메뉴를 닫습니다.

**`() => route.path`처럼 함수로 감싸는 이유**
`route.path`는 그냥 문자열이라 그대로 넘기면 Vue가 변화를 추적할 수 없습니다. 함수로 감싸면 "이 함수가 돌려주는 값이 바뀌는지 봐 줘"라는 뜻이 됩니다.

### template

```vue
<button
  class="btn-menu"
  :aria-label="isOpen ? '메뉴 닫기' : '메뉴 열기'"
  :aria-expanded="isOpen"
  @click="isOpen = !isOpen"
>
  {{ isOpen ? "✕" : "☰" }}
</button>

<nav class="gnb" :class="{ 'is-open': isOpen }">
  <RouterLink to="/">홈</RouterLink>
  <RouterLink to="/menu">메뉴</RouterLink>
  ...
</nav>
```

| 코드 | 의미 |
|---|---|
| `@click="isOpen = !isOpen"` | 클릭할 때마다 true ↔ false 뒤집기. template에서는 `.value` 없이 |
| `:aria-expanded="isOpen"` | 스크린리더에 "펼쳐짐/접힘" 상태 전달 |
| `:aria-label="조건 ? A : B"` | 상태에 따라 버튼 이름 변경 |
| `:class="{ 'is-open': isOpen }"` | 열렸을 때만 `is-open` 클래스 추가 → CSS로 메뉴 보이기 |
| `<RouterLink to="/">` | 실제로는 `<a href="/">`로 그려지지만, 클릭하면 새로고침 없이 이동 |

> **jQuery와 비교**
> ```js
> // jQuery: 직접 DOM을 찾아서 클래스를 바꿈
> $('.btn-menu').on('click', () => $('.gnb').toggleClass('is-open'));
> ```
> Vue는 **상태(`isOpen`)만 바꾸면** 클래스, aria, 아이콘이 알아서 따라 바뀝니다.
> "DOM을 조작한다"에서 "상태를 바꾼다"로 생각을 바꾸는 게 Vue의 핵심입니다.

---

## ✏️ 연습 문제

1. 현재 페이지 메뉴를 굵게 표시해 보세요. (힌트: RouterLink가 자동으로 붙여 주는 클래스)
2. 모바일 메뉴가 열려 있을 때 `ESC` 키로 닫히게 해 보세요. (힌트: [06-BaseModal.md](06-BaseModal.md)의 키보드 이벤트)
3. 푸터의 연도 `2026`을 JS로 자동 표시되게 바꿔 보세요.

<details>
<summary>정답 보기</summary>

1. main.css에 추가합니다.
   ```css
   .gnb .router-link-exact-active { font-weight: 700; }
   ```
   `router-link-active`는 하위 주소까지 포함, `router-link-exact-active`는 정확히 같은 주소만입니다. 홈(`/`)은 모든 주소의 상위라서 `exact`를 써야 합니다.

2. ```js
   import { ref, watch, onMounted, onUnmounted } from "vue";

   const onKey = (e) => {
     if (e.key === "Escape") isOpen.value = false;
   };
   onMounted(() => window.addEventListener("keydown", onKey));
   onUnmounted(() => window.removeEventListener("keydown", onKey));
   ```

3. ```vue
   <script setup>
   const year = new Date().getFullYear();
   </script>
   <template>
     ... <p>© {{ year }} Vue 연습용 사이트</p>
   </template>
   ```
   연도는 화면을 보는 동안 바뀌지 않으니 `ref`가 필요 없습니다.

</details>

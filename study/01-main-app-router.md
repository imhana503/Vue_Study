# 01. 앱이 시작되는 흐름 — main.js · App.vue · router

> 관련 파일: [main.js](../src/main.js) · [App.vue](../src/App.vue) · [router/index.js](../src/router/index.js)

## 전체 흐름

```
index.html          <div id="app"></div>  ← 빈 상자
   ↓  (script로 main.js 실행)
main.js             createApp(App).use(router).mount('#app')
   ↓
App.vue             <AppHeader /> + <RouterView /> + <AppFooter />
   ↓
router/index.js     주소가 /menu면 → MenuView.vue
   ↓
<RouterView /> 자리에 MenuView가 그려짐
```

퍼블리싱과 다른 점: HTML 파일이 여러 개가 아니라 **index.html 하나**에서 JS가 내용을 바꿔 끼웁니다. 이런 사이트를 **SPA**(Single Page Application)라고 합니다.

---

## main.js — 앱 시작 버튼

```js
import './assets/main.css'          // 전역 CSS 불러오기

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'        // './router/index.js'의 줄임 (index.js는 생략 가능)

createApp(App)        // ① App.vue로 앱을 만들고
  .use(router)        // ② 라우터 기능을 붙이고
  .mount('#app')      // ③ index.html의 #app에 붙임
```

| 줄 | 하는 일 |
|---|---|
| `import './assets/main.css'` | 모든 페이지에 적용될 CSS |
| `.use(router)` | 이게 없으면 `<RouterView />`, `<RouterLink>`가 동작하지 않음 |
| `.mount('#app')` | 실제 화면에 붙이는 순간 |

> 처음에 "라우터를 등록했는데 페이지가 안 보여요" 문제가 났던 이유가 바로 `.use(router)`가 빠져서였습니다.

---

## App.vue — 모든 페이지의 공통 틀

```vue
<script setup>
import AppHeader from "@/components/AppHeader.vue";
import AppFooter from "@/components/AppFooter.vue";
</script>

<template>
  <AppHeader />
  <main>
    <RouterView />
  </main>
  <AppFooter />
</template>
```

- `import`한 컴포넌트는 `<script setup>`에서는 **등록 없이 바로** 태그로 씁니다.
- 컴포넌트 이름은 **PascalCase**(`AppHeader`)로 짓습니다. HTML 기본 태그와 구분하기 위해서입니다.
- `<RouterView />`는 "현재 주소의 페이지가 들어갈 자리"입니다. 헤더·푸터는 그대로, 이 자리만 바뀝니다.

> `@`는 `src` 폴더의 별명입니다. [vite.config.js](../vite.config.js)의 `alias`에서 설정되어 있습니다.
> `@/components/AppHeader.vue` = `src/components/AppHeader.vue`

---

## router/index.js — 주소 ↔ 페이지 연결표

```js
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/", name: "home", component: HomeView, meta: { title: "홈" } },
    {
      path: "/menu",
      name: "menu",
      component: () => import("@/views/MenuView.vue"),
      meta: { title: "메뉴" },
    },
    // ...
    {
      path: "/:pathMatch(.*)*",
      component: () => import("@/views/NotFoundView.vue"),
      meta: { title: "404" },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
});
```

### route 하나의 구성

| 키 | 의미 |
|---|---|
| `path` | 주소 |
| `name` | 이름표. `router.push({ name: "menu" })`처럼 주소 대신 쓸 수 있음 |
| `component` | 보여줄 페이지 |
| `meta` | 자유롭게 넣는 추가 정보 (여기선 탭 제목) |

### 두 가지 import 방식

```js
import HomeView from "@/views/HomeView.vue";        // ① 처음부터 불러옴
component: () => import("@/views/MenuView.vue")     // ② 그 페이지에 갈 때 불러옴 (지연 로딩)
```
첫 화면(홈)은 바로 보여야 하니 ①, 나머지는 필요할 때 받도록 ②를 씁니다. 첫 로딩이 빨라집니다.

### 404 처리

```js
path: "/:pathMatch(.*)*"
```
"위에서 아무것도 안 맞으면 전부 여기로"라는 뜻입니다. **반드시 routes 맨 마지막**에 둡니다.

### 그 외 설정

| 설정 | 의미 |
|---|---|
| `createWebHistory(...)` | `/menu`처럼 깔끔한 주소 사용 (`#/menu` 방식은 `createWebHashHistory`) |
| `import.meta.env.BASE_URL` | vite.config.js의 `base` 값. GitHub Pages 배포 때 `/my-cafe/`로 바꾸면 따라옴 |
| `scrollBehavior` | 페이지 이동 시 스크롤을 맨 위로 |

### 네비게이션 가드 `afterEach`

```js
router.afterEach((to) => {
  document.title = `${to.meta.title} | 초록 카페`;
});
```
페이지 이동이 **끝날 때마다** 실행됩니다. `to`는 도착한 페이지 정보입니다.
`` `${}` ``는 템플릿 문자열로, 문자열 안에 변수를 넣는 문법입니다.

| 가드 | 실행 시점 | 쓰임 |
|---|---|---|
| `beforeEach` | 이동하기 **전** | 로그인 확인, 이동 막기 |
| `afterEach` | 이동한 **후** | 탭 제목, 통계 기록 |

---

## ✏️ 연습 문제

1. `/event` 주소로 "이벤트" 페이지를 추가해 보세요. (`EventView.vue` 만들기 → routes에 추가 → AppHeader에 링크 추가)
2. 404 route를 routes **맨 위**로 옮기면 어떻게 될까요? 예상해 보고 직접 확인한 뒤 원래대로 돌려놓으세요.
3. HomeView의 `router.push("/menu")`를 `name`을 써서 바꿔 보세요.

<details>
<summary>정답 보기</summary>

1. routes에 다음을 추가합니다. 404 route **위에** 넣어야 합니다.
   ```js
   {
     path: "/event",
     name: "event",
     component: () => import("@/views/EventView.vue"),
     meta: { title: "이벤트" },
   },
   ```
2. 모든 주소가 404 페이지로 갑니다. 라우터는 **위에서부터** 순서대로 맞는 것을 찾기 때문입니다.
3. `router.push({ name: "menu" })`

</details>

# 04. AboutView · NotFoundView — 반응형이 필요 없는 페이지

> 관련 파일: [AboutView.vue](../src/views/AboutView.vue) · [NotFoundView.vue](../src/views/NotFoundView.vue)
> 주소: `/about`, 그 외 없는 주소 전부

## 사용된 Vue 기능

| 기능 | 어디서 | 개념 사전 |
|---|---|---|
| 일반 `const` 데이터 | 연혁 배열 | [2. 반응형이 필요 없는 데이터](00-vue-basics.md#반응형이-필요-없는-데이터) |
| `v-for` + `:key` | 연혁 목록 | [8. 템플릿 문법](00-vue-basics.md#8-템플릿-문법) |
| catch-all route | 404 | [01. router](01-main-app-router.md#404-처리) |

---

## AboutView.vue

```vue
<script setup>
const history = [
  { year: 2019, text: "작은 골목에서 첫 오픈" },
  { year: 2022, text: "직접 로스팅 시작" },
  { year: 2026, text: "베이커리 라인 오픈" },
];
</script>

<template>
  <section class="page">
    <div class="inner about">
      <div class="about__img" aria-hidden="true">🌿</div>
      <div>
        <h1 class="page-title">초록 카페 이야기</h1>
        <ul class="timeline">
          <li v-for="h in history" :key="h.year">
            <strong>{{ h.year }}</strong>
            {{ h.text }}
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
```

### 왜 `ref`를 안 썼을까?

`history`는 화면을 보는 동안 **절대 바뀌지 않습니다.** 반응형은 "바뀌면 화면을 다시 그려 줘"라는 기능이니, 안 바뀌는 데이터에는 필요 없습니다.

| 질문 | 답 | 쓸 것 |
|---|---|---|
| 사용자 행동이나 시간에 따라 값이 바뀌나? | 아니요 | 일반 `const` |
| | 예 | `ref` / `reactive` |
| 다른 값으로 계산되나? | 예 | `computed` |

### `v-for`로 HTML 반복 줄이기

퍼블리싱이라면 `<li>`를 세 번 손으로 썼을 겁니다. 데이터를 배열로 빼 두면
- 항목 추가는 **배열에 한 줄** 추가로 끝나고
- 마크업 구조를 바꿀 때 **한 곳만** 고치면 됩니다.

`:key="h.year"`: 연도가 겹치지 않으니 고유값으로 씁니다. 같은 해에 두 항목이 생기면 key가 겹치므로 `id`를 따로 두는 게 안전합니다.

### `aria-hidden="true"`

🌿 이모지는 꾸밈용이라 스크린리더가 "허브"라고 읽지 않게 숨겼습니다. 장식 이미지의 `alt=""`와 같은 역할입니다.

---

## NotFoundView.vue

```vue
<template>notfind</template>
```

router의 `path: "/:pathMatch(.*)*"`에 연결되어, 없는 주소로 들어오면 이 페이지가 보입니다.
지금은 글자만 있어서 **다음 연습 문제로 직접 꾸며 보세요.**

---

## ✏️ 연습 문제

1. **NotFoundView 완성하기:** 다음 내용을 넣어 보세요.
   - 제목 "페이지를 찾을 수 없어요" (`h1.page-title`)
   - 사용자가 입력한 주소 보여주기 (예: `/abc` 페이지는 없습니다)
   - "홈으로" 링크
2. AboutView 연혁에 `{ year: 2027, text: "2호점 오픈 예정" }`을 추가해 보세요. HTML은 건드리지 않습니다.
3. 연혁을 **최신순**으로 보여 주세요. (원본 배열 순서는 그대로 두고)

<details>
<summary>정답 보기</summary>

1. ```vue
   <script setup>
   import { useRoute } from "vue-router";
   const route = useRoute();
   </script>

   <template>
     <section class="page">
       <div class="inner">
         <h1 class="page-title">페이지를 찾을 수 없어요</h1>
         <p class="page-desc">{{ route.path }} 페이지는 없습니다.</p>
         <RouterLink to="/" class="btn">홈으로</RouterLink>
       </div>
     </section>
   </template>
   ```
2. `history` 배열 끝에 한 줄 추가하면 끝입니다.
3. ```js
   const sortedHistory = [...history].reverse();
   ```
   template에서 `v-for="h in sortedHistory"`.
   `[...history]`로 **복사한 뒤** 뒤집어야 원본이 안 바뀝니다. 데이터가 안 바뀌니 `computed`가 아니어도 됩니다.

</details>

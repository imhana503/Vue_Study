# 초록 카페로 배우는 Vue 3

`my-cafe` 프로젝트 코드를 보면서 Vue 3 문법을 공부하기 위한 노트입니다.
모든 예시는 이 프로젝트에 실제로 있는 코드입니다.

## 공부 순서

| 순서 | 파일 | 배우는 것 |
|---|---|---|
| 0 | [00-vue-basics.md](00-vue-basics.md) | **개념 사전**: ref, reactive, computed, watch, onMounted 등 전체 정리 |
| 1 | [01-main-app-router.md](01-main-app-router.md) | 앱이 시작되는 흐름, 라우터 |
| 2 | [02-AppHeader-AppFooter.md](02-AppHeader-AppFooter.md) | 첫 컴포넌트, `ref`, `watch`, `RouterLink` |
| 3 | [03-HomeView.md](03-HomeView.md) | `computed`, `useRouter`, 컴포넌트 재사용 |
| 4 | [04-AboutView-NotFoundView.md](04-AboutView-NotFoundView.md) | 반응형이 필요 없는 데이터, `v-for` |
| 5 | [05-MenuView-MenuCard.md](05-MenuView-MenuCard.md) | `v-model`, 필터, **props / emit / slot** |
| 6 | [06-BaseModal.md](06-BaseModal.md) | `watch` 옵션, `nextTick`, `onUnmounted`, `Teleport`, `Transition` |
| 7 | [07-ContactView.md](07-ContactView.md) | `reactive`, 폼 검증, template ref, 포커스 이동 |

처음이라면 **00번을 훑어본 뒤 1번부터** 순서대로 보세요.
각 페이지 파일 끝에는 직접 해 볼 수 있는 **연습 문제**가 있습니다.

## 어떤 기능이 어디에 쓰였나

| 기능 | 쓰인 파일 |
|---|---|
| `ref` | AppHeader, MenuView, BaseModal, ContactView |
| `reactive` | ContactView |
| `computed` | HomeView, MenuView, ContactView |
| `watch` | AppHeader, BaseModal |
| `onMounted` | **아직 없음** → 연습 문제에서 직접 써 보기 |
| `onUnmounted` | BaseModal |
| `nextTick` | BaseModal, ContactView |
| template ref (`ref="..."`) | BaseModal, ContactView |
| `defineProps` / `defineEmits` | MenuCard, BaseModal |
| `slot` | BaseModal (MenuView에서 사용) |
| `v-model` | MenuView, ContactView |
| `v-for` | HomeView, AboutView, MenuView, ContactView |
| `v-if` / `v-else` | MenuView, BaseModal, ContactView |
| `useRouter` / `useRoute` | HomeView / AppHeader |
| `RouterLink` / `RouterView` | AppHeader / App |
| `Teleport`, `Transition` | BaseModal |

## 프로젝트 폴더 구조

```
my-cafe/src/
├─ main.js              ← 앱 시작점
├─ App.vue              ← 모든 페이지의 틀 (헤더 + 본문 + 푸터)
├─ router/index.js      ← 주소 ↔ 페이지 연결표
├─ data/menus.js        ← 메뉴 데이터 (실무에선 서버 API)
├─ assets/main.css      ← 전역 CSS
├─ components/          ← 여러 곳에서 쓰는 부품
│  ├─ AppHeader.vue
│  ├─ AppFooter.vue
│  ├─ MenuCard.vue
│  └─ BaseModal.vue
└─ views/               ← 주소 하나에 연결되는 페이지
   ├─ HomeView.vue      (/)
   ├─ MenuView.vue      (/menu)
   ├─ AboutView.vue     (/about)
   ├─ ContactView.vue   (/contact)
   └─ NotFoundView.vue  (그 외 모든 주소)
```

> **views와 components의 차이**
> `views`는 주소 하나에 연결되는 "페이지", `components`는 페이지 안에 끼워 쓰는 "부품"입니다.
> 퍼블리싱으로 치면 views는 HTML 파일 하나, components는 include해서 쓰는 공통 조각입니다.

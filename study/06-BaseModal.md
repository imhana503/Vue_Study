# 06. BaseModal — 재사용 컴포넌트, watch, nextTick, onUnmounted

> 관련 파일: [BaseModal.vue](../src/components/BaseModal.vue) · 사용하는 곳: [MenuView.vue](../src/views/MenuView.vue)

**어느 페이지에서나 쓸 수 있는 공통 모달**입니다. 그래서 이름에 `Base`가 붙었습니다.
모달 "틀"만 담당하고, 안의 내용은 쓰는 쪽이 slot으로 넣어 줍니다.

## 사용된 Vue 기능

| 기능 | 어디서 | 개념 사전 |
|---|---|---|
| `defineProps`, `defineEmits` | `show`, `labelledby` / `close` | [9. props / emit](00-vue-basics.md#9-컴포넌트끼리-대화하기--props--emit--slot) |
| `slot`, 이름 있는 slot, `$slots` | 본문, footer | [9. slot](00-vue-basics.md#9-컴포넌트끼리-대화하기--props--emit--slot) |
| `watch` + `immediate` | 열림/닫힘 감지 | [4. watch](00-vue-basics.md#4-watch--값이-바뀔-때-어떤-일을-실행) |
| `onUnmounted` | 이벤트 정리 | [5. 라이프사이클](00-vue-basics.md#5-라이프사이클-훅--컴포넌트의-생애-주기) |
| `nextTick` | 열린 뒤 포커스 | [6. nextTick](00-vue-basics.md#6-nexttick--화면이-다시-그려질-때까지-기다리기) |
| template ref | 모달 박스, 닫기 버튼 | [7. template ref](00-vue-basics.md#7-template-ref--html-요소를-변수로-잡기) |
| `Teleport`, `Transition` | body로 이동, 페이드 | [11. 내장 컴포넌트](00-vue-basics.md#11-내장-컴포넌트) |
| `@click.self` | 배경 클릭으로 닫기 | [8. 이벤트 수식어](00-vue-basics.md#이벤트-수식어) |

---

## 1. props와 emit — "모달은 스스로 닫지 않는다"

```js
const props = defineProps({
  show: { type: Boolean, default: false },
  labelledby: { type: String, default: undefined },
});

const emit = defineEmits(["close"]);
```

모달이 열려 있는지(`show`)는 **부모(MenuView)가 가진 값**입니다. 자식은 props를 바꿀 수 없으니, 닫고 싶을 때는 부모에게 **요청**만 합니다.

```
BaseModal: × 클릭 → emit("close")
   ↓
MenuView:  @close="closeModal" → isOpen = false
   ↓
BaseModal: show가 false로 내려옴 → 닫힘
```

> 이것을 **단방향 데이터 흐름**이라고 합니다. 데이터는 위 → 아래로만 흐르고, 아래 → 위로는 이벤트만 올라갑니다.
> 그래서 "누가 이 값을 바꿨지?"를 찾기 쉬워집니다.

---

## 2. watch + immediate — 열리고 닫힐 때 할 일

```js
watch(
  () => props.show,
  (isOpen) => {
    if (isOpen) open();
    else close();
  },
  { immediate: true },
);
```

- `props.show`가 바뀔 때마다 `open()` 또는 `close()`를 실행합니다.
- `immediate: true`: 처음부터 `show`가 `true`로 들어와도 바로 `open()`이 실행됩니다. 이게 없으면 **바뀔 때만** 실행돼서, 처음부터 열린 모달은 ESC가 동작하지 않습니다.

### open() / close()

```js
async function open() {
  lastFocused = document.activeElement;           // ① 돌아올 자리 기억
  window.addEventListener("keydown", onKey);      // ② ESC, Tab 감지 시작
  document.body.style.overflow = "hidden";        // ③ 뒤 페이지 스크롤 잠금
  await nextTick();                               // ④ 모달이 그려질 때까지 대기
  closeBtn.value?.focus();                        // ⑤ 모달 안으로 포커스
}

function close() {
  window.removeEventListener("keydown", onKey);   // ② 해제
  document.body.style.overflow = "";              // ③ 해제
  lastFocused?.focus();                           // ① 원래 자리로
  lastFocused = null;
}
```

**열 때 한 일을 닫을 때 반대로 되돌립니다.** ①②③이 짝을 이룹니다.

| 문법 | 의미 |
|---|---|
| `async` / `await` | `nextTick()`이 끝날 때까지 다음 줄을 기다림 |
| `?.` (옵셔널 체이닝) | 값이 `null`이면 에러 없이 넘어감. `closeBtn.value?.focus()` |
| `let lastFocused` | 화면에 보여줄 값이 아니라 **기억만** 하면 되니 `ref`가 아닌 일반 변수 |

**④ `nextTick`이 필요한 이유**
`show`가 `true`가 된 순간에는 `v-if="show"`인 모달이 **아직 화면에 없습니다.** 그래서 `closeBtn.value`가 `null`입니다. 다 그려질 때까지 기다린 뒤 포커스를 줍니다.

---

## 3. onUnmounted — 뒷정리

```js
onUnmounted(() => {
  window.removeEventListener("keydown", onKey);
  document.body.style.overflow = "";
});
```

모달이 열린 채로 다른 페이지로 이동하면, MenuView와 함께 BaseModal도 **사라집니다(unmount).** 이때 `close()`는 실행되지 않습니다.
`window`에 붙인 이벤트와 `body` 스타일은 Vue가 자동으로 치워 주지 않으니 직접 정리합니다. 이게 없으면 다른 페이지에서 **스크롤이 안 되는** 버그가 생깁니다.

---

## 4. 키보드 처리 — ESC와 포커스 트랩

```js
const onKey = (e) => {
  if (e.key === "Escape") emit("close");
  else if (e.key === "Tab") trapFocus(e);
};
```

### 포커스 트랩

```js
function trapFocus(e) {
  const els = [...modalRef.value.querySelectorAll(FOCUSABLE)].filter(
    (el) => !el.disabled,
  );
  if (!els.length) return;

  const first = els[0];
  const last = els[els.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}
```

모달이 열려 있는 동안 Tab이 **모달 밖(뒤 페이지)으로 나가지 않게** 합니다.
- 마지막 요소에서 Tab → 첫 요소로
- 첫 요소에서 Shift+Tab → 마지막 요소로

| 코드 | 의미 |
|---|---|
| `modalRef.value.querySelectorAll(...)` | template ref로 잡은 모달 박스 **안에서만** 찾기 |
| `[...NodeList]` | NodeList를 배열로 바꿔서 `filter`를 쓸 수 있게 |
| `e.preventDefault()` | 브라우저 기본 Tab 이동을 막고 직접 포커스 |

> 웹 접근성 지침(WCAG)에서 모달은 **열릴 때 안으로 포커스 이동 → 안에서만 순환 → 닫히면 원래 자리로**를 권장합니다. 이 세 가지가 open / trapFocus / close에 들어 있습니다.

---

## 5. template

```vue
<Teleport to="body">
  <Transition name="fade">
    <div v-if="show" class="dim" @click.self="emit('close')">
      <div
        ref="modalRef"
        class="modal"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="labelledby"
      >
        <button ref="closeBtn" type="button" class="modal__close"
                aria-label="닫기" @click="emit('close')">×</button>
        <slot />
        <div v-if="$slots.footer" class="modal__foot">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Transition>
</Teleport>
```

| 코드 | 의미 |
|---|---|
| `<Teleport to="body">` | MenuView 안에서 썼지만 HTML은 `<body>` 맨 끝에 그려짐. 부모의 `overflow`, `z-index`, `transform` 영향을 피함 |
| `<Transition name="fade">` | `v-if`로 나타나고 사라질 때 `fade-*` 클래스를 붙여 줌 |
| `@click.self` | 어두운 배경(`.dim`) **자체**를 클릭할 때만 닫힘. 모달 안 클릭은 무시 |
| `role="dialog"` `aria-modal="true"` | 스크린리더에 "모달 창"이라고 알림 |
| `:aria-labelledby="labelledby"` | 부모가 넘겨준 제목 id로 모달 이름 연결 |
| `aria-label="닫기"` | `×` 기호 대신 "닫기"라고 읽음 |
| `<slot />` | 부모가 넣은 본문이 들어갈 자리 |
| `v-if="$slots.footer"` | footer를 넣어 줬을 때만 영역을 그림 (빈 div 방지) |

> **확인해 보기:** 모달을 연 상태에서 개발자 도구 Elements 탭을 보면 `.dim`이 `<div id="app">` **밖**, `<body>`의 마지막에 있습니다. 이게 Teleport입니다.

---

## ✏️ 연습 문제

1. ContactView에서 "보내기"를 누르면 BaseModal로 **"문의를 보낼까요?"** 확인 창을 띄워 보세요. (확인 → 전송, 취소 → 닫기)
2. `onUnmounted`를 주석 처리한 뒤, 모달을 연 상태에서 **브라우저 뒤로 가기**를 눌러 보세요. 다른 페이지에서 스크롤이 되나요? 확인한 뒤 원래대로 돌려 놓으세요.
3. props에 `size`(`"sm"` / `"lg"`)를 추가해서 모달 너비를 바꿀 수 있게 해 보세요.

<details>
<summary>정답 보기</summary>

1. ContactView.vue:
   ```js
   import BaseModal from "@/components/BaseModal.vue";
   const confirmOpen = ref(false);

   function submit() {
     touched.value = true;
     if (!isValid.value) { /* 기존 포커스 이동 */ return; }
     confirmOpen.value = true;          // 바로 보내지 않고 확인 창
   }

   async function confirmSend() {
     confirmOpen.value = false;
     sent.value = true;
     await nextTick();
     doneTitle.value.focus();
   }
   ```
   ```vue
   <BaseModal :show="confirmOpen" labelledby="confirm-title" @close="confirmOpen = false">
     <h2 id="confirm-title">문의를 보낼까요?</h2>
     <template #footer>
       <button type="button" class="btn btn--line" @click="confirmOpen = false">취소</button>
       <button type="button" class="btn" @click="confirmSend">보내기</button>
     </template>
   </BaseModal>
   ```
   BaseModal을 **한 줄도 안 고치고** 다른 페이지에서 재사용할 수 있습니다. 이게 Base 컴포넌트의 장점입니다.

2. 스크롤이 안 됩니다. `body`에 `overflow: hidden`이 남아 있기 때문입니다.

3. ```js
   const props = defineProps({
     show: Boolean,
     labelledby: String,
     size: { type: String, default: "md" },
   });
   ```
   ```vue
   <div class="modal" :class="`modal--${size}`" ...>
   ```
   ```css
   .modal--sm { max-width: 320px; }
   .modal--lg { max-width: 640px; }
   ```

</details>

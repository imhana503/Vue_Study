# 07. ContactView — reactive, 폼 검증, template ref

> 관련 파일: [ContactView.vue](../src/views/ContactView.vue) · CSS: [main.css](../src/assets/main.css)의 "폼" 부분
> 주소: `/contact`

## 사용된 Vue 기능

| 기능 | 어디서 | 개념 사전 |
|---|---|---|
| `reactive` | 폼 값 4개 | [2. 반응형](00-vue-basics.md#2-반응형-데이터--값이-바뀌면-화면이-자동으로-바뀐다) |
| `ref` | 상태(`touched`, `sent`), template ref | [2. 반응형](00-vue-basics.md#2-반응형-데이터--값이-바뀌면-화면이-자동으로-바뀐다) / [7. template ref](00-vue-basics.md#7-template-ref--html-요소를-변수로-잡기) |
| `computed` | 에러 메시지, 전체 통과 여부 | [3. computed](00-vue-basics.md#3-computed--다른-값으로-자동-계산되는-값) |
| `nextTick` | 완료 화면이 그려진 뒤 포커스 | [6. nextTick](00-vue-basics.md#6-nexttick--화면이-다시-그려질-때까지-기다리기) |
| `v-model`, `.trim` | input, select, textarea | [8. 템플릿 문법](00-vue-basics.md#8-템플릿-문법) |
| `@submit.prevent` | 폼 전송 | [8. 이벤트 수식어](00-vue-basics.md#이벤트-수식어) |
| `v-if` / `v-else` | 완료 화면 ↔ 폼 | [8. 템플릿 문법](00-vue-basics.md#8-템플릿-문법) |

---

## 1. 데이터

```js
const initForm = () => ({
  name: "",
  email: "",
  type: "일반 문의",
  message: "",
});

const form = reactive(initForm());   // 폼 값 4개를 객체로
const touched = ref(false);          // 보내기를 한 번 눌렀는지
const sent = ref(false);             // 전송 완료됐는지
```

### 왜 폼은 `reactive`?

관련된 값 4개가 한 묶음이라 객체로 다루기 편합니다. `form.name`처럼 `.value` 없이 씁니다.

### 왜 초기값을 함수로?

```js
const initForm = () => ({ ... });   // 부를 때마다 새 객체를 만들어 줌

reactive(initForm());               // 처음 만들 때
Object.assign(form, initForm());    // 초기화할 때
```
초기값을 **한 곳**에서만 관리합니다. 항목을 추가해도 `initForm`만 고치면 됩니다.

> `() => ({ ... })`: 화살표 함수가 객체를 돌려줄 때는 **괄호로 감싸야** 합니다. 괄호가 없으면 `{ }`를 함수 몸통으로 읽습니다.

### 왜 `form = initForm()`이 아니라 `Object.assign`?

`reactive`로 만든 객체를 **통째로 바꾸면** Vue가 더 이상 추적하지 못합니다(반응형 연결이 끊김). 그래서 기존 객체 **안의 값들만** 덮어씁니다.

---

## 2. 검증 — computed 두 개

```js
const errors = computed(() => ({
  name: form.name.trim() ? "" : "이름을 입력해 주세요.",
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ? ""
    : "올바른 이메일을 입력해 주세요.",
  message:
    form.message.trim().length >= 10 ? "" : "내용을 10자 이상 입력해 주세요.",
}));

const isValid = computed(() => Object.values(errors.value).every((e) => !e));
```

| 부분 | 의미 |
|---|---|
| `조건 ? "" : "메시지"` | 통과면 빈 문자열, 아니면 에러 메시지 |
| `/정규식/.test(값)` | 이메일이 `글자@글자.글자` 형태인지 |
| `Object.values(obj)` | 객체의 값만 배열로 → `["", "올바른...", ""]` |
| `.every((e) => !e)` | **모두** 빈 문자열이면 true |

`errors`는 `form`이 바뀔 때마다 **자동으로** 다시 계산됩니다. 입력할 때마다 에러 메시지가 실시간으로 바뀌는 이유입니다.

### 에러를 언제 보여줄까 — `touched`

```js
const showError = (field) => touched.value && !!errors.value[field];
```

처음 들어오자마자 빨간 에러가 가득하면 불친절합니다.
→ **보내기를 한 번 누른 뒤부터**(`touched`) 에러를 보여 줍니다. 그 뒤로는 고치는 즉시 에러가 사라집니다.

| 문법 | 의미 |
|---|---|
| `errors.value[field]` | `field`가 `"name"`이면 `errors.value.name`. 변수로 키를 고를 때 `[]` |
| `!!값` | 값을 true/false로 바꿈. `"메시지"` → true, `""` → false |

---

## 3. 제출 — template ref + nextTick

```js
const nameInput = ref(null);
const emailInput = ref(null);
const messageInput = ref(null);
const doneTitle = ref(null);

async function submit() {
  touched.value = true;

  if (!isValid.value) {
    if (errors.value.name) nameInput.value.focus();
    else if (errors.value.email) emailInput.value.focus();
    else if (errors.value.message) messageInput.value.focus();
    return;                   // 여기서 함수 끝
  }

  sent.value = true;          // 완료 화면으로 (아직 안 그려짐)
  await nextTick();           // 다 그려질 때까지 대기
  doneTitle.value.focus();    // 완료 제목으로 포커스
}
```

```vue
<input id="name" ref="nameInput" ... />
<h2 ref="doneTitle" tabindex="-1">...</h2>
```

- script의 `nameInput`과 template의 `ref="nameInput"` **이름이 같아야** 연결됩니다.
- `doneTitle`은 `v-if="sent"` 안에 있어서, `sent`를 `true`로 바꾼 **직후에는 아직 없습니다.** 그래서 `nextTick`을 기다립니다.
- `tabindex="-1"`: `h2`는 원래 포커스를 못 받습니다. `-1`을 주면 Tab으로는 안 가지만 JS로는 포커스를 줄 수 있습니다.

---

## 4. template

### 폼 전송

```vue
<form v-else class="form" novalidate @submit.prevent="submit">
  ...
  <button type="submit" class="btn">보내기</button>
</form>
```

| 코드 | 의미 |
|---|---|
| `@submit.prevent` | 폼 기본 동작(페이지 새로고침)을 막고 `submit()` 실행 |
| `novalidate` | 브라우저 기본 검증 말풍선을 끄고 직접 만든 검증 사용 |
| `type="submit"` | Enter 키로도 전송됨 |

### 입력칸 하나

```vue
<div class="form__row" :class="{ 'is-error': showError('name') }">
  <label for="name">
    이름 <span class="form__required" aria-hidden="true">*</span>
  </label>
  <input
    id="name"
    ref="nameInput"
    v-model.trim="form.name"
    type="text"
    autocomplete="name"
    aria-required="true"
    :aria-invalid="showError('name')"
    :aria-describedby="showError('name') ? 'name-error' : undefined"
  />
  <p v-if="showError('name')" id="name-error" class="form__error" role="alert">
    {{ errors.name }}
  </p>
</div>
```

| 속성 | 하는 일 |
|---|---|
| `label for` ↔ `input id` | 라벨 클릭 시 입력칸 포커스, 스크린리더가 이름으로 읽음 |
| `v-model.trim` | 앞뒤 공백 자동 제거 |
| `autocomplete="name"` | 브라우저 자동완성 |
| `aria-required="true"` | 필수 항목임을 스크린리더에 알림 |
| `:aria-invalid` | 틀렸을 때 `"true"` |
| `:aria-describedby` | 에러 메시지 id와 연결. 에러가 없으면 `undefined` → **속성 자체가 안 붙음** |
| `role="alert"` | 에러가 나타나는 순간 스크린리더가 읽음 |
| `aria-hidden="true"` (별표) | `*`를 "별표"라고 읽지 않게 |

> 같은 조건 `showError('name')` 하나로 **클래스, aria-invalid, aria-describedby, 에러 문구**가 함께 바뀝니다. 상태 하나가 화면 여러 곳을 움직이는 게 Vue 방식입니다.

### select와 textarea

```vue
<select id="type" v-model="form.type">
  <option>일반 문의</option>
  ...
</select>

<textarea id="message" ref="messageInput" v-model="form.message" maxlength="300"
          :aria-describedby="showError('message') ? 'message-count message-error' : 'message-count'"></textarea>
<p id="message-count" class="form__count">{{ form.message.length }} / 300</p>
```

- `<option>`에 `value`가 없으면 **글자 자체**가 값이 됩니다.
- `{{ form.message.length }}`: 입력할 때마다 글자 수가 실시간으로 바뀝니다.
- `aria-describedby`에 id를 **공백으로 여러 개** 넣을 수 있습니다.

---

## 흐름 정리

```
입력 ──v-model──▶ form ──▶ errors (computed) ──▶ isValid (computed)
                                    │
보내기 클릭 ──▶ submit()             │
   ├─ touched = true ──▶ showError() ──▶ 에러 표시, aria-invalid
   ├─ 실패: 첫 에러 칸에 focus()
   └─ 성공: sent = true ──▶ nextTick ──▶ 완료 제목 focus()

새 문의 작성 ──▶ reset() ──▶ Object.assign(form, initForm())
```

---

## ✏️ 연습 문제

1. 전화번호 칸을 추가해 보세요. 숫자와 하이픈만 허용하고, 선택 입력으로 만드세요. (비어 있으면 통과, 입력했으면 형식 검사)
2. 내용 글자 수가 280자를 넘으면 카운터를 빨간색으로 바꿔 보세요.
3. 문의 유형을 배열 데이터로 빼고 `v-for`로 `<option>`을 그려 보세요.
4. **onMounted 연습:** 페이지에 들어오면 이름 칸에 자동 포커스가 가게 해 보세요.

<details>
<summary>정답 보기</summary>

1. ```js
   const initForm = () => ({ name: "", email: "", phone: "", type: "일반 문의", message: "" });

   const errors = computed(() => ({
     // ...기존
     phone:
       !form.phone || /^[0-9-]+$/.test(form.phone)
         ? ""
         : "숫자와 하이픈(-)만 입력해 주세요.",
   }));
   ```
   ```vue
   <input id="phone" v-model.trim="form.phone" type="tel" autocomplete="tel" ... />
   ```
   `!form.phone ||`가 "비어 있으면 통과"입니다. `type="tel"`은 모바일에서 숫자 키패드를 띄웁니다.

2. ```vue
   <p id="message-count" class="form__count"
      :class="{ 'is-over': form.message.length > 280 }">
   ```
   ```css
   .form__count.is-over { color: #d32f2f; }
   ```

3. ```js
   const types = ["일반 문의", "단체 주문", "대관 문의"];
   ```
   ```vue
   <option v-for="t in types" :key="t">{{ t }}</option>
   ```

4. ```js
   import { reactive, ref, computed, nextTick, onMounted } from "vue";
   onMounted(() => nameInput.value.focus());
   ```
   `nameInput`은 `v-else`인 폼 안에 있지만, 처음에는 `sent`가 `false`라 폼이 그려져 있어서 바로 접근할 수 있습니다.

</details>

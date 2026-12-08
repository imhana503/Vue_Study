# Vue `watch` 정리

> `watch`는 **"이 값을 지켜보다가, 바뀌면 이 일을 해 줘"** 라고 Vue에게 맡기는 기능입니다.
> 퍼블리싱의 이벤트 리스너와 비슷하지만, 클릭 같은 이벤트가 아니라 **데이터의 변화**에 반응한다는 점이 다릅니다.

---

## 1. 기본 구조

```js
watch(지켜볼 대상, 바뀌었을 때 실행할 함수, 옵션)
```

예시 (`AppHeader.vue`):

```js
import { ref, watch } from "vue";
import { useRoute } from "vue-router";

const isOpen = ref(false);
const route = useRoute();

watch(
  () => route.path, // ① 지켜볼 대상: 현재 주소
  () => {
    // ② 실행할 함수: 모바일 메뉴 닫기
    isOpen.value = false;
  },
  // ③ 옵션 (생략 가능)
);
```

**해석:** 주소(`route.path`)가 바뀔 때마다 모바일 메뉴(`isOpen`)를 닫는다.

---

## 2. 지켜볼 대상 쓰는 법

### ref는 그대로

```js
const keyword = ref("");
watch(keyword, () => {
  /* ... */
}); // ✅
```

### 객체 안의 값은 화살표 함수로 감싸기

```js
watch(
  () => route.path,
  () => {
    /* ... */
  },
); // ✅
watch(route.path, () => {
  /* ... */
}); // ❌ 동작 안 함
```

- `route.path`만 쓰면 그 순간의 값(예: `'/menu'` 문자열)이 한 번 전달되고 끝납니다. 문자열은 변하지 않으니 지켜볼 게 없어요.
- `() => route.path`처럼 **함수(getter)**로 감싸면, Vue가 이 함수를 계속 다시 실행해서 결과가 바뀌었는지 비교합니다.
- `reactive` 객체의 값(`form.name`), `props.show` 등도 같은 방식으로 씁니다.

### 여러 개를 한꺼번에

```js
watch([selected, keyword], () => {
  console.log("탭이나 검색어가 바뀜");
});
```

---

## 3. 실행 함수: 새 값 / 이전 값

```js
watch(
  () => route.path,
  (newPath, oldPath) => {
    console.log(`${oldPath} → ${newPath}`); // 예: "/ → /menu"
  },
);
```

| 인자    | 의미             |
| ------- | ---------------- |
| 첫 번째 | 바뀐 **후** 값   |
| 두 번째 | 바뀌기 **전** 값 |

값이 필요 없으면 `() => { ... }`처럼 비워 둬도 됩니다.

---

## 4. 자주 쓰는 옵션

| 옵션              | 의미                                           | 언제 쓰나                                   |
| ----------------- | ---------------------------------------------- | ------------------------------------------- |
| `immediate: true` | 처음 한 번 **바로 실행**하고, 이후 변화도 감시 | 페이지 진입 시 바로 데이터를 불러와야 할 때 |
| `deep: true`      | 객체 **안쪽 값**이 바뀌어도 감지               | 폼 객체 전체를 지켜볼 때                    |
| `once: true`      | **한 번만** 실행하고 감시 종료                 | 첫 변경 때만 처리할 때                      |

```js
// 폼 내용이 하나라도 바뀌면 임시 저장
watch(
  form,
  () => {
    localStorage.setItem("draft", JSON.stringify(form));
  },
  { deep: true },
);
```

> ⚠️ 기본적으로 `watch`는 **값이 바뀔 때만** 실행됩니다. 화면이 처음 뜰 때는 실행되지 않아요. 처음에도 실행하려면 `immediate: true`를 쓰세요.

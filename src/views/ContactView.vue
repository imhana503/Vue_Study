<script setup>
import { reactive, ref, computed, nextTick } from "vue";

// ⑥ 초기값을 함수 하나로 관리 (처음 만들 때 + 초기화할 때 같이 사용)
const initForm = () => ({
  name: "",
  email: "",
  type: "일반 문의",
  message: "",
});

// reactive: 여러 값을 객체 하나로 묶은 반응형 데이터 (.value 없이 사용)
const form = reactive(initForm());
const touched = ref(false); // 보내기를 한 번 눌렀는지
const sent = ref(false);

// ⑧ 포커스를 옮길 요소들 (template의 ref="..." 와 이름이 같아야 연결됨)
const nameInput = ref(null);
const emailInput = ref(null);
const messageInput = ref(null);
const doneTitle = ref(null);

// 입력할 때마다 에러 메시지 자동 갱신
const errors = computed(() => ({
  name: form.name.trim() ? "" : "이름을 입력해 주세요.",
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ? ""
    : "올바른 이메일을 입력해 주세요.",
  message:
    form.message.trim().length >= 10 ? "" : "내용을 10자 이상 입력해 주세요.",
}));

const isValid = computed(() => Object.values(errors.value).every((e) => !e));

// 에러를 보여줄지 여부 (template에서 반복되던 조건을 한 곳에 모음)
const showError = (field) => touched.value && !!errors.value[field];

async function submit() {
  touched.value = true;

  if (!isValid.value) {
    // ⑧ 첫 번째로 틀린 칸으로 포커스 이동
    if (errors.value.name) nameInput.value.focus();
    else if (errors.value.email) emailInput.value.focus();
    else if (errors.value.message) messageInput.value.focus();
    return;
  }

  sent.value = true;
  // ⑧ 완료 화면이 그려진 뒤(nextTick) 완료 제목으로 포커스 이동
  await nextTick();
  doneTitle.value.focus();
}

function reset() {
  Object.assign(form, initForm()); // ⑥
  touched.value = false;
  sent.value = false;
}
</script>

<template>
  <section class="page">
    <div class="inner">
      <h1 class="page-title">문의하기</h1>
      <p class="page-desc">단체 주문, 대관 등 무엇이든 물어보세요.</p>

      <div v-if="sent" class="done-box">
        <!-- tabindex="-1": 탭 키로는 안 가지만 JS로 포커스를 줄 수 있게 함 -->
        <h2 ref="doneTitle" tabindex="-1">
          {{ form.name }}님, 문의가 접수되었어요!
        </h2>
        <p>{{ form.email }} 로 답변 드릴게요.</p>
        <!-- ⑤ 폼 전송용이 아닌 버튼은 type="button" -->
        <button type="button" class="btn" @click="reset">새 문의 작성</button>
      </div>

      <form v-else class="form" novalidate @submit.prevent="submit">
        <!-- ② 필수 입력 안내 -->
        <p class="form__note">
          <span class="form__required" aria-hidden="true">*</span> 표시는 필수
          입력 항목입니다.
        </p>

        <div class="form__row" :class="{ 'is-error': showError('name') }">
          <label for="name">
            이름 <span class="form__required" aria-hidden="true">*</span>
          </label>
          <!-- ⑦ .trim: 앞뒤 공백 자동 제거 / ③ autocomplete: 브라우저 자동완성 -->
          <!-- ① aria-invalid, aria-describedby: 스크린리더에 에러 상태·메시지 전달 -->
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
          <!-- ① role="alert": 에러가 나타나면 스크린리더가 바로 읽어줌 -->
          <p
            v-if="showError('name')"
            id="name-error"
            class="form__error"
            role="alert"
          >
            {{ errors.name }}
          </p>
        </div>

        <div class="form__row" :class="{ 'is-error': showError('email') }">
          <label for="email">
            이메일 <span class="form__required" aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            ref="emailInput"
            v-model.trim="form.email"
            type="email"
            autocomplete="email"
            aria-required="true"
            :aria-invalid="showError('email')"
            :aria-describedby="showError('email') ? 'email-error' : undefined"
          />
          <p
            v-if="showError('email')"
            id="email-error"
            class="form__error"
            role="alert"
          >
            {{ errors.email }}
          </p>
        </div>

        <div class="form__row">
          <label for="type">문의 유형</label>
          <select id="type" v-model="form.type">
            <option>일반 문의</option>
            <option>단체 주문</option>
            <option>대관 문의</option>
          </select>
        </div>

        <div class="form__row" :class="{ 'is-error': showError('message') }">
          <label for="message">
            내용 <span class="form__required" aria-hidden="true">*</span>
          </label>
          <!-- ④ 글자 수 안내(message-count)도 함께 읽어주도록 연결 -->
          <textarea
            id="message"
            ref="messageInput"
            v-model="form.message"
            rows="5"
            maxlength="300"
            aria-required="true"
            :aria-invalid="showError('message')"
            :aria-describedby="
              showError('message')
                ? 'message-count message-error'
                : 'message-count'
            "
          ></textarea>
          <p id="message-count" class="form__count">
            {{ form.message.length }} / 300
          </p>
          <p
            v-if="showError('message')"
            id="message-error"
            class="form__error"
            role="alert"
          >
            {{ errors.message }}
          </p>
        </div>

        <!-- ⑤ 폼 전송 버튼은 type="submit" 명시 -->
        <button type="submit" class="btn">보내기</button>
      </form>
    </div>
  </section>
</template>

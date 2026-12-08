<script setup>
import { ref, watch, nextTick, onUnmounted } from "vue";

const props = defineProps({
  show: { type: Boolean, default: false },
  // ⑩ 모달 제목 요소의 id (스크린리더가 모달 이름으로 읽어줌)
  labelledby: { type: String, default: undefined },
});

const emit = defineEmits(["close"]);

const modalRef = ref(null); // 모달 박스 요소
const closeBtn = ref(null); // 닫기 버튼 요소
let lastFocused = null; // 모달 열기 전에 포커스가 있던 요소

// 모달 안에서 Tab으로 이동할 수 있는 요소들
const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

// ⑨ 포커스 트랩: Tab이 모달 밖으로 나가지 않고 안에서만 돌게 함
function trapFocus(e) {
  const els = [...modalRef.value.querySelectorAll(FOCUSABLE)].filter(
    (el) => !el.disabled,
  );
  if (!els.length) return;

  const first = els[0];
  const last = els[els.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    // 첫 요소에서 Shift+Tab → 마지막 요소로
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    // 마지막 요소에서 Tab → 첫 요소로
    e.preventDefault();
    first.focus();
  }
}

// 키보드 처리: ESC는 닫기, Tab은 포커스 트랩
const onKey = (e) => {
  if (e.key === "Escape") emit("close");
  else if (e.key === "Tab") trapFocus(e);
};

async function open() {
  lastFocused = document.activeElement; // ⑨ 돌아올 자리 기억
  window.addEventListener("keydown", onKey);
  document.body.style.overflow = "hidden"; // ⑫ 뒤 페이지 스크롤 잠금
  await nextTick(); // 모달이 화면에 그려질 때까지 기다림
  closeBtn.value?.focus(); // ⑨ 모달 안으로 포커스 이동
}

function close() {
  window.removeEventListener("keydown", onKey);
  document.body.style.overflow = ""; // ⑫ 스크롤 잠금 해제
  lastFocused?.focus(); // ⑨ 원래 있던 곳으로 포커스 되돌리기
  lastFocused = null;
}

// ⑧ 동작을 실행할 때는 삼항 연산자 대신 if / else
//    immediate: true → 처음부터 열린 상태여도 바로 한 번 실행
watch(
  () => props.show,
  (isOpen) => {
    if (isOpen) open();
    else close();
  },
  { immediate: true },
);

// 모달이 열린 채로 페이지를 떠나도 이벤트·스크롤 잠금이 남지 않게 정리
onUnmounted(() => {
  window.removeEventListener("keydown", onKey);
  document.body.style.overflow = "";
});
</script>

<template>
  <!-- ⑬ Teleport: 모달을 <body> 바로 아래에 그림 (부모 CSS 영향 X) -->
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
          <button
            ref="closeBtn"
            type="button"
            class="modal__close"
            aria-label="닫기"
            @click="emit('close')"
          >
            ×
          </button>
          <slot />
          <!-- ⑪ footer를 넣어줬을 때만 영역을 그림 -->
          <div v-if="$slots.footer" class="modal__foot">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

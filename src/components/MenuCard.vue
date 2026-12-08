<script setup>
// props: 부모가 내려주는 데이터 / emit: 부모에게 보내는 이벤트
const props = defineProps({
  menu: { type: Object, required: true },
});

const emit = defineEmits(["select"]);
</script>

<template>
  <article class="card">
    <button type="button" class="card__btn" @click="emit('select', menu)">
      <div class="card__thumb" aria-hidden="true">
        {{ menu.emoji }}
      </div>
      <div class="card__body">
        <h3 class="card__title">{{ menu.name }}</h3>
        <p class="card__price">{{ menu.price.toLocaleString() }}원</p>
      </div>
    </button>
  </article>
</template>

<!-- scoped: 이 컴포넌트 안에만 적용되는 CSS (다른 .card 와 충돌 X) -->
<style scoped>
.card {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  background: #fff;
  transition: box-shadow 0.2s;
}
.card:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
}
.card__btn {
  all: unset;
  display: block;
  width: 100%;
  cursor: pointer;
}
.card__btn:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: -2px;
}
.card__thumb {
  aspect-ratio: 4/3;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 56px;
  background: #f6f6f6;
}
.card__body {
  padding: 16px;
}
.card__badge {
  font-size: 12px;
  font-weight: 700;
  color: var(--green);
  background: var(--green-light);
  padding: 2px 8px;
  border-radius: 999px;
}
.card__title {
  margin: 8px 0 4px;
  font-size: 17px;
}
.card__price {
  color: var(--muted);
  margin: 0;
}
</style>

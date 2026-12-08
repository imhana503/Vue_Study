<script setup>
import { ref, watch } from "vue";
import { useRoute } from "vue-router";

const isOpen = ref(false);

const route = useRoute(); // 현재 주소 정보

// 페이지가 바뀌면 모바일 메뉴 닫기
watch(
  () => route.path,
  () => {
    isOpen.value = false;
  },
);
</script>

<template>
  <header class="header">
    <div class="inner">
      <RouterLink to="/" class="logo">초록 카페</RouterLink>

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
        <RouterLink to="/about">소개</RouterLink>
        <RouterLink to="/contact">문의</RouterLink>
      </nav>
    </div>
  </header>
</template>

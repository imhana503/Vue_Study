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

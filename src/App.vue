<script setup>
import AppHeader from "@/components/AppHeader.vue";
import AppFooter from "@/components/AppFooter.vue";
</script>

<template>
  <AppHeader />
  <main>
    <!-- 주소에 맞는 페이지(views/*.vue)가 여기에 들어옵니다 -->
    <RouterView />
  </main>
  <AppFooter />
</template>

<style scoped></style>

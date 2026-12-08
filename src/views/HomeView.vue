<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import MenuCard from "@/components/MenuCard.vue";
import { MENUS } from "@/data/menus";

const router = useRouter();
const newMenus = computed(() => MENUS.filter((m) => m.isNew));

const goMenu = () => {
  router.push("/menu"); // JS로 페이지 이동
};
</script>

<template>
  <section class="visual">
    <div class="inner">
      <h1>오늘도 초록하게 ☘️</h1>
      <p>매일 아침 굽는 빵과 정성껏 내린 커피</p>
      <button class="btn" @click="goMenu">메뉴 보러가기</button>
    </div>
  </section>

  <section class="section">
    <div class="inner">
      <h2>이번 시즌 신메뉴</h2>
      <div class="grid">
        <MenuCard
          v-for="m in newMenus"
          :key="m.id"
          :menu="m"
          @select="goMenu"
        />
      </div>
    </div>
  </section>
</template>

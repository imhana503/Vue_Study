<script setup>
const history = [
  { year: 2019, text: "작은 골목에서 첫 오픈" },
  { year: 2022, text: "직접 로스팅 시작" },
  { year: 2026, text: "베이커리 라인 오픈" },
];
</script>

<template>
  <section class="page">
    <div class="inner about">
      <div class="about__img" aria-hidden="true">🌿</div>
      <div>
        <h1 class="page-title">초록 카페 이야기</h1>
        <p class="page-desc">좋은 재료, 느린 정성, 편안한 공간을 지향합니다.</p>
        <ul class="timeline">
          <li v-for="h in history" :key="h.year">
            <strong>{{ h.year }}</strong>
            {{ h.text }}
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

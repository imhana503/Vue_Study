<script setup>
import { ref, computed } from "vue";
import MenuCard from "@/components/MenuCard.vue";
import BaseModal from "@/components/BaseModal.vue";
import { MENUS } from "@/data/menus";

const categories = ["전체", "커피", "음료", "디저트"];
const selected = ref("전체"); // 선택된 탭
const keyword = ref(""); // 검색어
const cart = ref([]);

// ① "열렸는지"와 "무엇을 보여줄지"를 따로 관리
//    닫을 때 isOpen만 false로 → current가 남아 있어서 내용이 같이 페이드아웃됨
const isOpen = ref(false); // 모달 열림 여부
const current = ref(null); // 모달에 띄울 메뉴

// 탭 + 검색어로 걸러낸 목록 (둘 중 하나만 바뀌어도 자동 재계산)
const filtered = computed(() =>
  MENUS.filter(
    (m) =>
      (selected.value === "전체" || m.cat === selected.value) &&
      m.name.includes(keyword.value.trim()),
  ),
);

// MenuCard가 emit('select', menu)로 보낸 메뉴를 받아서 모달 열기
function openModal(menu) {
  current.value = menu;
  isOpen.value = true;
}

function closeModal() {
  isOpen.value = false;
}

function addCart() {
  cart.value.push(current.value);
  closeModal();
}
</script>

<template>
  <section class="page">
    <div class="inner">
      <h1 class="page-title">메뉴</h1>
      <!-- ③ aria-live: 개수가 바뀌면 스크린리더가 읽어줌 -->
      <p class="page-desc" aria-live="polite">장바구니 {{ cart.length }}개</p>

      <!-- ⑥ type="search": 모바일 키보드에 검색 버튼 표시 -->
      <input
        v-model="keyword"
        type="search"
        class="search"
        placeholder="메뉴 이름 검색"
        aria-label="메뉴 검색"
      />

      <div class="filter">
        <!-- ② aria-pressed: 선택된 탭을 스크린리더에 알려줌 / ⑤ type="button" -->
        <button
          v-for="c in categories"
          :key="c"
          type="button"
          :class="{ 'is-active': selected === c }"
          :aria-pressed="selected === c"
          @click="selected = c"
        >
          {{ c }}
        </button>
      </div>

      <div v-if="filtered.length" class="grid">
        <MenuCard
          v-for="m in filtered"
          :key="m.id"
          :menu="m"
          @select="openModal"
        />
      </div>
      <p v-else class="empty">검색 결과가 없어요.</p>
    </div>

    <!-- ⑩ labelledby: 모달 이름을 아래 h2(id="menu-modal-title")로 연결 -->
    <BaseModal :show="isOpen" labelledby="menu-modal-title" @close="closeModal">
      <template v-if="current">
        <div class="modal__emoji" aria-hidden="true">{{ current.emoji }}</div>
        <h2 id="menu-modal-title">{{ current.name }}</h2>
        <p>{{ current.desc }}</p>
      </template>

      <!-- ④ 버튼을 한 줄씩 정리 / ⑤ type="button" -->
      <template #footer>
        <button type="button" class="btn btn--line" @click="closeModal">
          닫기
        </button>
        <button type="button" class="btn" @click="addCart">
          장바구니 담기
        </button>
      </template>
    </BaseModal>
  </section>
</template>

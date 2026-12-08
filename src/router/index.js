// 라우터: "이 주소면 이 페이지(.vue)를 보여줘" 라는 표
import { createRouter, createWebHistory } from "vue-router";
import HomeView from "@/views/HomeView.vue"; // @ 는 src 폴더를 뜻함

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/", name: "home", component: HomeView, meta: { title: "홈" } },
    // () => import(...) : 그 페이지에 들어갈 때 파일을 불러옴(지연 로딩)
    {
      path: "/menu",
      name: "menu",
      component: () => import("@/views/MenuView.vue"),
      meta: { title: "메뉴" },
    },
    {
      path: "/about",
      name: "about",
      component: () => import("@/views/AboutView.vue"),
      meta: { title: "소개" },
    },
    {
      path: "/contact",
      name: "contact",
      component: () => import("@/views/ContactView.vue"),
      meta: { title: "문의" },
    },
    {
      path: "/:pathMatch(.*)*",
      component: () => import("@/views/NotFoundView.vue"),
      meta: { title: "404" },
    },
  ],
  scrollBehavior: () => ({ top: 0 }), // 페이지 이동 시 맨 위로
});

// 페이지가 바뀔 때마다 브라우저 탭 제목 변경
router.afterEach((to) => {
  document.title = `${to.meta.title} | 초록 카페`;
});

export default router;

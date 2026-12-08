import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // 라우터 가져오기

createApp(App)
  .use(router) // 앱에 라우터 연결 (이게 없으면 <RouterView />가 아무것도 안 보여줌)
  .mount('#app')

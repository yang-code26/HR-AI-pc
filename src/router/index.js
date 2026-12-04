import { createRouter, createWebHashHistory } from 'vue-router'
const routes = [
  { path: '/', redirect: '/dashboard' },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '实验驾驶舱' }
  },
  {
    path: '/talent',
    name: 'TalentProfile',
    component: () => import('@/views/TalentProfile.vue'),
    meta: { title: '人才画像' }
  },
  {
    path: '/performance',
    name: 'Performance',
    component: () => import('@/views/Performance.vue'),
    meta: { title: '绩效预测' }
  },
  {
    path: '/bias',
    name: 'BiasDetection',
    component: () => import('@/views/BiasDetection.vue'),
    meta: { title: '偏见检测' }
  },
  {
    path: '/report',
    name: 'Report',
    component: () => import('@/views/Report.vue'),
    meta: { title: '实验报告' }
  }
]
const router = createRouter({
  history: createWebHashHistory(),   // [2026-11-14] hash 模式：file:// 双击打开不白屏
  routes
})
export default router

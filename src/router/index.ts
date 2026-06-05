import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/volunteers',
  },
  {
    path: '/volunteers',
    name: 'Volunteers',
    component: () => import('@/pages/VolunteerListPage.vue'),
    meta: { title: '志愿者档案总览', icon: 'User' },
  },
  {
    path: '/matching',
    name: 'Matching',
    component: () => import('@/pages/MatchingWorkbenchPage.vue'),
    meta: { title: '岗位匹配工作区', icon: 'Connection' },
  },
  {
    path: '/exceptions',
    name: 'Exceptions',
    component: () => import('@/pages/ExceptionQueuePage.vue'),
    meta: { title: '异常分诊队列', icon: 'Warning' },
  },
  {
    path: '/analytics',
    name: 'Analytics',
    component: () => import('@/pages/AnalyticsPage.vue'),
    meta: { title: '数据分析面板', icon: 'DataAnalysis' },
  },
  {
    path: '/activities',
    name: 'Activities',
    component: () => import('@/pages/ActivityListPage.vue'),
    meta: { title: '活动岗位管理', icon: 'Calendar' },
  },
  {
    path: '/checkins',
    name: 'Checkins',
    component: () => import('@/pages/CheckinRecordPage.vue'),
    meta: { title: '签到记录管理', icon: 'Finished' },
  },
  {
    path: '/substitutes',
    name: 'Substitutes',
    component: () => import('@/pages/SubstituteRulePage.vue'),
    meta: { title: '候补替补规则', icon: 'Switch' },
  },
  {
    path: '/import',
    name: 'Import',
    component: () => import('@/pages/ImportPreviewPage.vue'),
    meta: { title: '批量导入', icon: 'Upload' },
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/pages/SettingsPage.vue'),
    meta: { title: '系统设置', icon: 'Setting' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '工作台'} - 志愿者技能匹配工作台`
  next()
})

export default router

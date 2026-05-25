import { createRouter, createWebHistory } from 'vue-router'

import DelegationFormView from '@/views/DelegationFormView.vue'
import EmployeeManagementView from '@/views/EmployeeManagementView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/delegations',
    },
    {
      path: '/delegations',
      name: 'delegations',
      component: EmployeeManagementView,
    },
    {
      path: '/delegations/new',
      name: 'delegation-new',
      component: DelegationFormView,
      props: { mode: 'create' },
    },
    {
      path: '/delegations/:id/edit',
      name: 'delegation-edit',
      component: DelegationFormView,
      props: (route) => ({ mode: 'edit', id: Number(route.params.id) }),
    },
    {
      path: '/delegations/:id',
      name: 'delegation-detail',
      component: DelegationFormView,
      props: (route) => ({ mode: 'detail', id: Number(route.params.id) }),
    },
  ],
})

export default router

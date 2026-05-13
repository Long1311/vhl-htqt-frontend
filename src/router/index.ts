import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import OrganizationFormView from '../views/OrganizationFormView.vue'
import OrganizationListView from '../views/OrganizationListView.vue'
import OrganizationMemberFormView from '../views/OrganizationMemberFormView.vue'
import OrganizationMemberListView from '../views/OrganizationMemberListView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/organizations/internal',
      name: 'organizations-internal',
      component: OrganizationListView,
      meta: { organizationType: 'INTERNAL' },
    },
    {
      path: '/organizations/external',
      name: 'organizations-external',
      component: OrganizationListView,
      meta: { organizationType: 'EXTERNAL' },
    },
    {
      path: '/organizations/internal/new',
      name: 'organization-new',
      component: OrganizationFormView,
      meta: { organizationType: 'INTERNAL' },
    },
    {
      path: '/organizations/external/new',
      name: 'organization-new-external',
      component: OrganizationFormView,
      meta: { organizationType: 'EXTERNAL' },
    },
    {
      path: '/organizations/:organizationId/members',
      name: 'members',
      component: OrganizationMemberListView,
    },
    {
      path: '/organizations/:organizationId/members/new',
      name: 'member-new',
      component: OrganizationMemberFormView,
    },
    {
      path: '/organizations/:organizationId/members/:memberId',
      name: 'member-detail',
      component: OrganizationMemberFormView,
    },
    {
      path: '/organizations/:organizationId/members/:memberId/edit',
      name: 'member-edit',
      component: OrganizationMemberFormView,
    },
    {
      path: '/organizations/:id',
      name: 'organization-detail',
      component: OrganizationFormView,
    },
    {
      path: '/organizations/:id/edit',
      name: 'organization-edit',
      component: OrganizationFormView,
    },
  ],
})

export default router

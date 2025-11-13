export const activityList = [
  {
    path: '/dyActivity',
    name: 'DyActivity',
    component: () => import('@/pages/cx/activity/dy-store.vue'),
    meta: {
      title: '抖音双11',
      requireLogin: false,
    },
  },
  {
    path: '/dyBuyActivity',
    name: 'DyBuyActivity',
    component: () => import('@/pages/cx/activity/dy-buy-store.vue'),
    meta: {
      title: '抖音超值购',
      requireLogin: false,
    },
  },
]

export default activityList

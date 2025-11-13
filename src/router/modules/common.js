export const commonList = [
  {
    path: '/',
    name: 'Home',
    // component: () => import('@/views/home/home.vue'),
    redirect: { name: 'kJHome' },
  },
  {
    path: '/404',
    name: '404',
    component: () => import('@/pages/[...all].vue'),
  },
  {
    path: '/:catchAll(.*)', // 不识别的path自动匹配404
    redirect: '/404',
  },
]

export default commonList

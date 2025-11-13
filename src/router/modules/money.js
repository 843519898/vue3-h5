export const moneyList = [
  {
    path: '/cx/money',
    name: 'cxMoney',
    component: () => import('@/pages/cx/money/index.vue'),
    meta: {
      title: '蝉选-钱包',
      requireLogin: true,
      indexPage: true,
    },
  },
  {
    path: '/cx/account',
    name: 'cxAccount',
    component: () => import('@/pages/cx/money/account.vue'),
    meta: {
      title: '蝉选-添加提现账户',
      requireLogin: true,
      indexPage: true,
    },
  },
  {
    path: '/qp/money',
    name: 'qpMoney',
    component: () => import('@/pages/qp/money/index.vue'),
    meta: {
      title: '切片-钱包',
      requireLogin: true,
      indexPage: true,
    },
  },
  {
    path: '/cx/agreement',
    name: 'cxAgreement',
    component: () => import('@/pages/cx/money/agreement-page.vue'),
    meta: {
      title: '蝉选-经营服务合作协议',
      requireLogin: true,
      indexPage: true,
    },
  },
]
export default moneyList

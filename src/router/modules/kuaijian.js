export const agreementList = [
  {
    path: '/kj/home',
    name: 'kJHome',
    component: () => import('@/pages/kj/home/index.vue'),
    meta: {
      title: '蝉快剪-首页',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/search',
    name: 'kJSearch',
    component: () => import('@/pages/kj/search/index.vue'),
    meta: {
      title: '蝉快剪-搜索',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/goods-detail',
    name: 'kJGoodsDetail',
    component: () => import('@/pages/kj/goods-detail/index.vue'),
    meta: {
      requireLogin: true,
      indexPage: true,
    },
  },
  {
    path: '/kj/download',
    name: 'kJDownload',
    component: () => import('@/pages/kj/download/index.vue'),
    meta: {
      title: '蝉快剪-下载',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/loading',
    name: 'kJLoading',
    component: () => import('@/pages/kj/clip/loading.vue'),
    meta: {
      title: '蝉快剪-加载中',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/edit',
    name: 'kJEdit',
    component: () => import('@/pages/kj/clip/edit.vue'),
    meta: {
      title: '蝉快剪-编辑',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/digital-people',
    name: 'kJDigitalPeople',
    component: () => import('@/pages/kj/digital-people/index.vue'),
    meta: {
      title: '蝉快剪-数字人',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/digital-people/select',
    name: 'kJSelectDigitalPeople',
    component: () => import('@/pages/kj/digital-people/select.vue'),
    meta: {
      title: '蝉快剪-选择数字人',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/invite',
    name: 'kJInvite',
    component: () => import('@/pages/kj/invite/index.vue'),
    meta: {
      title: '蝉快剪-邀请',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/digital-people-task',
    name: 'kJDigitalPeopleTask',
    component: () => import('@/pages/kj/digital-people/tasks.vue'),
    meta: {
      title: '蝉快剪-创作记录',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/toolbox',
    name: 'kJToolbox',
    component: () => import('@/pages/kj/tools/toolbox.vue'),
    meta: {
      title: '蝉快剪 - 工具箱',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/user',
    name: 'kJUser',
    component: () => import('@/pages/kj/user-word/user.vue'),
    meta: {
      title: '蝉快剪-用户协议',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/text-extract',
    name: 'kJTextExtract',
    component: () => import('@/pages/kj/tools/text-extract.vue'),
    meta: {
      title: '蝉快剪 - 文案提取',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/text-extract-detail',
    name: 'kJTextExtractDetail',
    component: () => import('@/pages/kj/tools/text-extract-detail.vue'),
    meta: {
      title: '蝉快剪 - 文案详情',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/text-generate',
    name: 'kJTextGenerate',
    component: () => import('@/pages/kj/tools/text-generate.vue'),
    meta: {
      title: '蝉快剪 - AI文案',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/text-generate-detail',
    name: 'kJTextGenerateDetail',
    component: () => import('@/pages/kj/tools/text-generate-detail.vue'),
    meta: {
      title: '蝉快剪 - AI文案详情',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/remove-watermark',
    name: 'kJRemoveWatermark',
    component: () => import('@/pages/kj/tools/remove-watermark.vue'),
    meta: {
      title: '蝉快剪 - 去水印',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/remove-watermark-detail',
    name: 'kJRemoveWatermarkDetail',
    component: () => import('@/pages/kj/tools/remove-watermark-detail.vue'),
    meta: {
      title: '蝉快剪 - 去水印详情',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/remove-watermark-image',
    name: 'kJRemoveWatermarkImage',
    component: () => import('@/pages/kj/tools/remove-watermark-image.vue'),
    meta: {
      title: '蝉快剪 - 去水印图文详情',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/material',
    name: 'kJMaterial',
    component: () => import('@/pages/kj/material/index.vue'),
    meta: {
      title: '蝉快剪 - 素材',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/material-detail',
    name: 'kJMaterialDetail',
    component: () => import('@/pages/kj/material/detail.vue'),
    meta: {
      title: '蝉快剪 - 素材详情',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/privacy',
    name: 'kJPrivacy',
    component: () => import('@/pages/kj/user-word/privacy.vue'),
    meta: {
      title: '蝉快剪-隐私协议',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/cancellation',
    name: 'kJCancellation',
    component: () => import('@/pages/kj/user-word/cancellation.vue'),
    meta: {
      title: '蝉快剪-注销账号',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/cancellation-agreement',
    name: 'kJCancellationAgreement',
    component: () => import('@/pages/kj/user-word/cancellation-agreement.vue'),
    meta: {
      title: '蝉快剪-注销账号协议',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/register',
    name: 'kJRegister',
    component: () => import('@/pages/kj/login/register.vue'),
    meta: {
      title: '蝉快剪-注册',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/invitation',
    name: 'kJInvitation',
    component: () => import('@/pages/kj/login/invitation.vue'),
    meta: {
      title: '蝉快剪-邀请有礼',
      requireLogin: false,
      indexPage: true,
    },
  },
  {
    path: '/kj/invitationCode',
    name: 'kJInvitationCode',
    component: () => import('@/pages/kj/login/invitation-code.vue'),
    meta: {
      title: '蝉快剪-邀请有礼',
      requireLogin: false,
      indexPage: true,
    },
  },
]
export default agreementList

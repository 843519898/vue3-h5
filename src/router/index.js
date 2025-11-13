import { createRouter, createWebHistory } from 'vue-router'
import { agreementList } from './modules/kuaijian.js'
import { commonList } from './modules/common.js'
import { getToken } from '@/utils/js-bridge'
import { rls } from '@/utils/storage'
import { pushEvent } from '@/utils/track-event.js'
import { moneyList } from './modules/money.js'
import { activityList } from './modules/activity.js'

import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

import { useUserStore } from '../stores/index.js'

NProgress.configure({ showSpinner: true, parent: '#app' })

export const routes = [
  ...commonList,
  ...agreementList,
  ...moneyList,
  ...activityList,
]

const router = createRouter({
  history: createWebHistory('/h5'),
  routes,
})

// 将路由守卫移出热更新条件
router.beforeEach(async (to) => {
  NProgress.start()
  console.log(to, 'routes')
  rls('user') // 进来先清一遍缓存，没清导致app环境被缓存

  // const routeCacheStore = useRouteCacheStore()
  const userStore = useUserStore()
  console.log(userStore?.env, 'checkEnv')
  console.log(userStore, 'userStore')

  setTimeout(async () => {
    if (userStore?.env.platform === 'app' || userStore?.env.platform === 'flutter') {
      // await setTitle(to.meta?.title)
      const { data } = await getToken(userStore)
      try {
        if (data?.token) {
          await userStore.setToken(data?.token ?? '')
          // 设置完token 重新获取用户信息
          await userStore.info()
        }
        else {
          if (to.meta?.requireLogin) {
            console.log('执行登录逻辑')
          }
          else {
            userStore.clearToken()
          }
        }
      }
      catch (e) {
        console.log(e)
      }
      // showToast(gls('token'))
    }
  })

  // 获取蝉豆信息 - 在用户有token的情况下
  if (userStore.getH5Token()) {
    try {
      userStore.getBenefitInfo()
    }
    catch (error) {
      console.error('路由守卫中获取蝉豆信息失败:', error)
    }
  }

  // Route cache
  // routeCacheStore.addRoute(to)

  // Set page title
  if (to.meta?.title) {
    // 优先用工具函数设置标题
    try {
      const { default: setPageTitle } = await import('@/utils/set-page-title.js')
      setPageTitle(to.meta.title)
    }
    catch (e) {
      window.document.title = to.meta.title
    }
  }
  //
  // if (!userStore.userInfo?.uid)
  //   await userStore.info()
})

router.afterEach((to) => {
  NProgress.done()
  try {
    const url = to.path
    pushEvent('baidu_pv', JSON.stringify({ url }))
  }
  catch (e) {
    console.log(e)
  }
})

// 热更新相关代码
if (import.meta.hot) {
  // handleHotUpdate(router)
  console.log(routes, 'routes')
}

export default router

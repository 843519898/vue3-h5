import { getWxSdk } from '@/utils/wx-sdk'
import { useUserStore } from '@/stores/index.js'

export default {
  install: (app) => {
    // 为Vue应用提供一个全局属性$wx
    app.config.globalProperties.$wx = {}

    // 延迟初始化微信SDK
    const initWxSdkAsync = async () => {
      try {
        const userStore = useUserStore()
        // 只在微信环境下初始化SDK
        if (userStore?.env.platform === 'wxMini' || /MicroMessenger/i.test(navigator.userAgent)) {
          const wx = await getWxSdk()
          app.config.globalProperties.$wx = wx
          console.log('微信SDK初始化成功')
          return wx
        }
        else {
          console.log('非微信环境，跳过SDK初始化')
        }
      }
      catch (error) {
        console.error('初始化微信SDK失败:', error)
      }
    }

    // 添加到app实例中，方便其他地方调用
    app.config.globalProperties.$initWxSdk = initWxSdkAsync

    // 添加一个应用级的钩子函数
    app.provide('initWxSdk', initWxSdkAsync)

    // 如果是微信环境，自动初始化
    if (/MicroMessenger/i.test(navigator.userAgent)) {
      // 等待应用挂载完成后初始化
      setTimeout(() => {
        initWxSdkAsync()
      }, 500)
    }
  },
}

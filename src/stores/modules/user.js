import { defineStore } from 'pinia'
import { gls, sls } from '@/utils/storage'
import { ref } from 'vue'
import { getVipCurrent } from '@/api/kuai-jian'
import { getUserInfo } from '@/api/user.js'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref()
  const env = ref({
    isInApp: false, // 是否在APP环境中
    platform: 'web', // 平台类型：'app'或'web'
    statusBarHeight: 44,
    token: '',
  })

  // 蝉豆信息相关状态
  const benefitInfo = ref(null)
  const benefitMap = ref({})

  // 检测当前环境是否在APP内嵌
  const checkEnv = () => {
    // 从URL中获取env参数
    const urlParams = new URLSearchParams(window.location.search)
    const envParam = urlParams.get('env')
    console.log(envParam, 'envParamenvParam')
    let platform

    if (envParam) {
      console.log(envParam, 'envParam11111111')
      // 如果URL中有env参数，直接使用
      platform = envParam
      try {
        console.log(window?.webkit?.messageHandlers?.setAction?.postMessage, '1')
        console.log(window?.messageHandlers?.setAction, '2')
        if (envParam === 'app') {
          if (window?.webkit?.messageHandlers?.setAction?.postMessage || window?.messageHandlers?.setAction) {
            console.log('envParam === \'app\'')
          }
        }
      }
      catch (e) {
        console.log(e)
      }
    }
    else if (window?.webkit?.messageHandlers?.setAction?.postMessage || window?.messageHandlers?.setAction) {
      // 检测iOS或其他APP注入的对象
      platform = 'app'
    }
    else {
      // 默认为web环境
      platform = 'web'
    }

    env.value.platform = platform
    env.value.isInApp = platform === 'app'

    return env.value
  }

  const getAppStatusHeight = () => {
    let statusBarHeight = 44
    const ua = window.navigator.userAgent
    if (/iPhone|iPad|iPod/i.test(ua)) {
      // iOS 设备，iPhone X 以上机型状态栏高度约为 44px，其他为 20px
      const isIPhoneX = /iPhone/i.test(ua)
        && (window.screen.height >= 812 || window.screen.width >= 812)
      statusBarHeight = isIPhoneX ? 44 : 20
    }
    else if (/Android/i.test(ua)) {
      // Android 设备状态栏高度一般为 24dp
      statusBarHeight = 40
    }
    // env.value.statusBarHeight = env.value.platform === 'web' ? 0 : statusBarHeight
    env.value.statusBarHeight = statusBarHeight
  }

  getAppStatusHeight()

  const setInfo = (partial) => {
    userInfo.value = { ...partial }
  }

  const info = async () => {
    const { data: { code, data, errMsg } } = await getUserInfo()
    if (code === 0) {
      setInfo(data)
    }
    else {
      console.error(errMsg)
    }
  }

  info()

  checkEnv()

  const setToken = async (token) => {
    userInfo.value = {
      ...userInfo.value,
      token,
    }
    sls('token', token)
  }

  const getH5Token = () => {
    const queryToken = new URLSearchParams(window.location.search).get('token')
    if (queryToken) {
      sls('token', queryToken)
    }
    return userInfo.value?.token || gls('token') || ''
  }

  const clearToken = () => {
    userInfo.value = {
      ...userInfo.value,
      token: '',
    }
    sls('token', '')
  }

  // 获取蝉豆信息
  const getBenefitInfo = async () => {
    try {
      const { data: response } = await getVipCurrent()
      if (response && response.features) {
        benefitInfo.value = response
        // 使用reduce将features数组转换为以code为key，bean_quantity为value的map
        benefitMap.value = response.features.reduce((map, feature) => {
          map[feature.code] = feature.bean_quantity
          return map
        }, {})
      }
      return response
    }
    catch (error) {
      console.error('获取蝉豆信息失败:', error)
      throw error
    }
  }

  // 根据功能code获取所需蝉豆数量
  const getBeanQuantityByCode = (code) => {
    return benefitMap.value[code] || 0
  }

  return {
    userInfo,
    env,
    benefitInfo,
    benefitMap,
    info,
    setToken,
    checkEnv,
    getH5Token,
    clearToken,
    getBenefitInfo,
    getBeanQuantityByCode,
  }
}, {
  persist: true,
})

export default useUserStore

import wx from 'weixin-js-sdk'
import { useUserStore } from '@/stores/index.js'

/**
 * 微信SDK工具类
 * 用于处理微信小程序和微信公众号相关功能
 */

// 存储SDK是否已经初始化完成
let isWxSdkReady = false

/**
 * 初始化微信JS-SDK
 * @param {object} config - 微信JSSDK配置参数
 * @returns {Promise<boolean>} - 初始化结果
 */
export const initWxSdk = (config) => {
  return new Promise((resolve, reject) => {
    // 判断环境中是否有wx对象
    if (!wx) {
      console.error('微信JSSDK未加载')
      reject(new Error('微信JSSDK未加载'))
      return
    }

    // 如果已经初始化过，直接返回
    if (isWxSdkReady) {
      resolve(true)
      return
    }

    // 配置微信JS-SDK
    wx.config({
      // eslint-disable-next-line node/prefer-global/process
      debug: process.env.NODE_ENV === 'development', // 开发环境开启调试模式
      appId: config.appId, // 必填，公众号的唯一标识
      timestamp: config.timestamp, // 必填，生成签名的时间戳
      nonceStr: config.nonceStr, // 必填，生成签名的随机串
      signature: config.signature, // 必填，签名
      jsApiList: [
        'updateAppMessageShareData',
        'updateTimelineShareData',
        'onMenuShareAppMessage',
        'onMenuShareTimeline',
        'miniProgram.navigateTo',
        'miniProgram.navigateBack',
        'miniProgram.redirectTo',
        'miniProgram.postMessage',
        'chooseImage',
        'previewImage',
        'uploadImage',
      ], // 必填，需要使用的JS接口列表
    })

    // 通过ready接口处理成功验证
    wx.ready(() => {
      isWxSdkReady = true
      console.log('微信JSSDK初始化成功')
      resolve(true)
    })

    // 通过error接口处理验证失败
    wx.error((res) => {
      console.error('微信JSSDK初始化失败', res)
      reject(res)
    })
  })
}

/**
 * 获取微信JSSDK配置信息
 * 从服务端获取配置参数
 * @returns {Promise<object>}
 */
export const getWxSdkConfig = async () => {
  const userStore = useUserStore()
  try {
    // const currentUrl = window.location.href.split('#')[0] // 当前页面URL，不包含hash
    // const response = await getWxJssdkConfig(currentUrl)

    // if (response && response.data && response.data.code === 0) {
    //   return response.data.data
    // }
    // else
    if (userStore?.env.platform === 'wxMini') {
      // 在微信小程序环境中，可能不需要完整配置，只需wx对象存在
      if (window.wx && window.wx.miniProgram) {
        return {
          appId: 'miniprogram',
          timestamp: Date.now().toString().substring(0, 10),
          nonceStr: 'miniprogram',
          signature: 'miniprogram',
        }
      }
    }
    throw new Error('获取微信JSSDK配置失败')
  }
  catch (error) {
    console.error('获取微信JSSDK配置失败', error)
    throw error
  }
}

/**
 * 微信小程序页面跳转
 * @param {string} url - 小程序页面路径
 * @returns {Promise<boolean>}
 */
export const navigateToMiniProgram = (url) => {
  return new Promise((resolve, reject) => {
    if (!wx || !wx.miniProgram) {
      console.error('微信小程序环境不存在')
      reject(new Error('微信小程序环境不存在'))
      return
    }

    try {
      wx.miniProgram.navigateTo({
        url,
        success: () => {
          console.log('小程序跳转成功:', url)
          resolve(true)
        },
        fail: (error) => {
          console.error('小程序跳转失败:', error)
          reject(error)
        },
      })
    }
    catch (error) {
      console.error('小程序跳转异常:', error)
      reject(error)
    }
  })
}

/**
 * 微信小程序返回上一级
 * @param {number} delta - 返回的页面数，如果 delta 大于现有页面数，则返回到首页
 * @returns {Promise<boolean>}
 */
export const navigateBackMiniProgram = (delta = 1) => {
  return new Promise((resolve, reject) => {
    if (!wx || !wx.miniProgram) {
      console.error('微信小程序环境不存在')
      reject(new Error('微信小程序环境不存在'))
      return
    }

    try {
      wx.miniProgram.navigateBack({
        delta,
        success: () => {
          console.log('小程序返回成功, delta:', delta)
          resolve(true)
        },
        fail: (error) => {
          console.error('小程序返回失败:', error)
          reject(error)
        },
      })
    }
    catch (error) {
      console.error('小程序返回异常:', error)
      reject(error)
    }
  })
}

export const saveWxImage = (url) => {
  return new Promise((resolve, reject) => {
    try {
      // 通过小程序提供的接口保存base64图片
      wx.miniProgram.postMessage({
        data: {
          type: 'saveImageLocal',
          url,
        },
      })
      resolve({ code: 0, msg: '保存成功' })
    }
    catch (error) {
      // reject({ code: -1, msg: '保存失败' })
    }
  })
}

/**
 * 初始化并返回SDK的单例
 * @returns {Promise<object>}
 */
export const getWxSdk = async () => {
  if (!isWxSdkReady) {
    try {
      const config = await getWxSdkConfig()
      await initWxSdk(config)
    }
    catch (error) {
      console.error('微信SDK初始化失败:', error)
      throw error
    }
  }
  return wx
}

// 导出微信SDK原始对象，方便直接使用
export { wx }

// 默认导出工具类
export default {
  wx,
  initWxSdk,
  getWxSdkConfig,
  navigateToMiniProgram,
  navigateBackMiniProgram,
  getWxSdk,
  saveWxImage,
}

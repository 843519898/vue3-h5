import axios from 'axios'
import { showNotify, showToast } from 'vant'
import { getEnv } from '@/utils/env'
import getBrowserFingerprint from 'get-browser-fingerprint'
import { useUserStore } from '@/stores/index.js'
import { openKjBeanBuyPopup, openKjVipBuyPopup } from '@/utils/js-bridge'
// 这里是用于设定请求后端时，所用的 Token KEY
// 可以根据自己的需要修改，常见的如 Access-Token，Authorization
// 需要注意的是，请尽量保证使用中横线`-` 来作为分隔符，
// 避免被 nginx 等负载均衡器丢弃了自定义的请求头
export const REQUEST_TOKEN_KEY = 'x-authorization-cx'
console.log(import.meta.env, 'import.meta.env')

const isIOS = () => {
  const u = navigator.userAgent
  return !!u.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)
}

let fingerprint = null
try {
  getBrowserFingerprint({ hardwareOnly: true }).then((res) => {
    fingerprint = res
    console.log(fingerprint, 'fingerprint')
  })
}
catch (e) {
  console.log(e)
}

function JXURL() {
  switch (getEnv()) {
    case 'dev':
      return 'https://fastcut-dev.chanxuan.com/api'
    case 'test':
      return 'https://fastcut-dev.chanxuan.com/api'
    case 'stage':
      return 'https://fastcut-stage.chanxuan.com/api'
    case 'prod':
      return 'https://fastcut.chanxuan.com/api'
    default:
      return 'https://fastcut.chanxuan.com/api'
  }
}

const CXURL = () => {
  switch (getEnv()) {
    case 'dev':
      return 'https://cmm-jx-test-api.cds8.cn'
    case 'test':
      return 'https://cmm-jx-test-api.cds8.cn'
    case 'stage':
      return 'https://cmm-jingxuan-stage-api.cds8.cn'
    case 'prod':
      return 'https://api-service.chanxuan.com'
    default:
      return 'https://api-service.chanxuan.com'
  }
}

const SCURL = () => {
  switch (getEnv()) {
    case 'dev':
      return 'https://cz-zc-api-test.cds8.cn'
    case 'test':
      return 'https://cz-zc-api-test.cds8.cn'
    case 'stage':
      return 'https://api-service.chanxuan.com/zc'
    case 'prod':
      return 'https://api-service.chanxuan.com/zc'
    default:
      return 'https://api-service.chanxuan.com/zc'
  }
}

const CASURL = () => {
  switch (getEnv()) {
    case 'dev':
      return 'https://cmm-cas-test.cds8.cn'
    case 'test':
      return 'https://cmm-cas-test.cds8.cn'
    case 'stage':
      return 'https://cmm-cas-stage.cds8.cn'
    case 'prod':
      return 'https://passport.chanmama.com'
    default:
      return 'https://passport.chanmama.com'
  }
}

// 然后定义获取 baseURL 的函数
export function getBaseUrl(serviceType) {
  switch (serviceType) {
    case 0:
      return JXURL()
    case 1:
      return CXURL()
    case 2:
      return CASURL()
    case 4:
      return SCURL()
    default:
      return JXURL()
  }
}

const request = axios.create({
  baseURL: getBaseUrl(0),
  timeout: 10000000,
  headers: {
    'X-Client-Id': fingerprint,
    'x-platform-id': 10055,
  },
})

// 异常拦截处理器
async function errorHandler(error) {
  console.log(error, 'error')
  if (error.response) {
    const { data = {}, status, statusText } = error.response
    // 403 无权限
    if (status === 403) {
      showNotify({
        type: 'danger',
        message: (data && data.message) || statusText,
      })
    }
    // 401 未登录/未授权
    if (status === 401 && data.result && data.result.isLogin) {
      showNotify({
        type: 'danger',
        message: 'Authorization verification failed',
      })
      // 如果你需要直接跳转登录页面
      // location.replace(loginRoutePath)
    }
    else if (status === 400) {
      const userStore = useUserStore()
      const msg = error.response.data.msg || error.response.data.err_msg || error.response.data.errMsg
      showToast(msg)
      // 数字人特殊处理
      if (error.config.url.includes('/digital/tasks/') && [4001, 4002].includes(+error.response.data.code)) {
        return Promise.reject(error)
      }
      setTimeout(async () => {
        // 蝉快剪会员过期 弹窗购买会员
        if (+error.response.data.code === 4001) {
          await openKjVipBuyPopup(userStore)
        }
        else if (+error.response.data.code === 4002) {
        // 打开蝉快剪蝉豆购买弹窗
          await openKjBeanBuyPopup(userStore)
        }
      }, 2000)
    }
  }
  return Promise.reject(error)
}

// 请求拦截器
function requestHandler(config) {
  const option = {
    commonCheck: true,
    headerAuthorization: 'X-Authorization-Cx',
    serviceType: 0,
    headers: {},
    ...config.option,
  }
  config.option = option
  const { serviceType } = option
  const userStore = useUserStore()

  console.log('userStore: ', userStore)

  const savedToken = userStore.userInfo?.token ?? userStore.getH5Token()

  // 如果 token 存在
  // 让每个请求携带自定义 token, 请根据实际情况修改
  config.headers[REQUEST_TOKEN_KEY] = savedToken ?? ''

  for (const key in option.headers) {
    config.headers[key] = option.headers[key]
  }
  config.baseURL = `${getBaseUrl(serviceType)}`
  config.headers['X-Client-Id'] = fingerprint
  if (serviceType !== 2) {
    config.headers['x-channel-id'] = isIOS() ? 2 : 1
  }
  return config
}

// Add a request interceptor
request.interceptors.request.use(requestHandler, errorHandler)

// 响应拦截器
async function responseHandler(response) {
  const responseData = response.data
  if (responseData.data && response.config.option.encrypt) {
    const res = await aesDecrypt(responseData.data)
    responseData.data = JSON.parse(res)
  }
  return response
}

// Add a response interceptor
request.interceptors.response.use(responseHandler, errorHandler)

// 导出具名和默认模块
export default async function (url, config, option = {}) {
  if (option.encrypt) {
    for (const dataKey of ['data', 'params']) {
      const params = config[dataKey]
      if (params) {
        const keys = Object.keys(params)
          .map(key => `${key}=${params[key]}`)
          .join('&')
        const encryptParams = await aesEncrypt(keys)
        // const encodeParams = Base64.encode(encryptParams)
        config[dataKey] = { encode: encryptParams, encrypt: 1 }
      }
    }
  }
  return request(url, { ...config, option })
}

export async function aesEncrypt(text, keyWord = '9rDal3705V6xVMLL') {
  const CryptoJS = await import('crypto-js')
  const key = CryptoJS.enc.Utf8.parse(keyWord)
  const data = CryptoJS.enc.Utf8.parse(text)
  const encrypted = CryptoJS.AES.encrypt(data, key, {
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
    iv: key,
  })
  return encrypted.toString()
}

export async function aesDecrypt(ciphertext, keyWord = '9rDal3705V6xVMLL') {
  const CryptoJS = await import('crypto-js')
  const key = CryptoJS.enc.Latin1.parse(keyWord)
  const bytes = CryptoJS.AES.decrypt(ciphertext, key, {
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
    iv: key,
  })
  return bytes.toString(CryptoJS.enc.Utf8)
}

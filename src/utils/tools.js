import { Toast } from 'vant'
import { getAppVersion } from './js-bridge'
import dayjs from 'dayjs'
import { getEnv } from './env.js'

/**
 * 过滤字符串中的 emoji 和表情符号
 * @param {string} str
 */
export function filterEmoji(str = '') {
  // 过滤 emoji 和部分特殊符号
  return str.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]/g, '')
}

/* 判断字段值是否为空 */
export function isNotData(n) {
  if (n === undefined) {
    return true
  }
  return n === -2147483648
}

export function formatUnixTime(t, fmt = 'YYYY-MM-DD HH:mm') {
  return dayjs(t * 1000).format(fmt)
}

export function formatTime(t, fmt = 'YYYY-MM-DD HH:mm') {
  if (!t)
    return '-'
  return dayjs(t).format(fmt)
}

export function formatShowTime(t, fmt = 'YYYY/MM/DD HH:mm') {
  return dayjs(t).format(fmt)
}

export function tranformTimeNode(t, fmt = 'YYYY-MM-DD HH:mm') {
  return formatTime(dayjs().hour(t), fmt)
}

export function splitNumber(n) {
  if (n < 1000) {
    return n
  }
  else {
    return n.toLocaleString('en-US')
  }
}

/* 数字转换 */
export function getNumberShow(n) {
  if (isNotData(n)) {
    return '-'
  }
  if (n < 0) {
    return `-${getNumberShow(-n)}`
  }
  if (n < 10000) {
    return splitNumber(n)
  }
  else if (n < 100000000) {
    const w = n / 10000
    return `${splitNumber(Math.round(w * 10) / 10)}w`
  }
  else {
    const w = n / 100000000
    return `${splitNumber(Math.round(w * 100) / 100)}亿`
  }
}
/* 数字销量转换 */
export function getSalesNumberShow(n) {
  if (isNotData(n)) {
    return '-'
  }
  if (n < 0) {
    return `-${getNumberShow(-n)}`
  }
  if (n < 10000) {
    if (n >= 1000) {
      return `${(`${n}`).charAt(0)}k+`
    }
    else {
      return n
    }
  }
  else if (n < 100000000) {
    const w = n / 10000
    return `${splitNumber(Math.floor(w))}w+`
  }
  else {
    const w = n / 100000000
    return `${splitNumber(Math.floor(w))}亿+`
  }
}

/**
 * 大数字转换 将数字分段显示，每三位用逗号隔开
 * @param num 数字值
 */
export function formatNumber(num, precision, separator) {
  let parts
  // 判断是否为数字
  if (typeof num === 'number' || (typeof num === 'string' && num.trim() !== '')) {
    try {
      // 转换为数字
      num = Number(num)

      // 检查是否是有效数字
      if (Number.isFinite(num)) {
        // 处理小数点位数
        num = (typeof precision !== 'undefined' ? num.toFixed(precision) : num).toString()
        // 分离数字的小数部分和整数部分
        parts = num.split('.')
        // 整数部分加[separator]分隔, 借用一个著名的正则表达式
        parts[0] = parts[0].toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, `$1${separator || ','}`)

        return parts.join('.')
      }
    }
    catch (e) {
      // 处理可能的异常
      console.error(e)
    }
  }
  return Number.NaN
}

export function formatPenny(pennyNum, precision = 2) {
  if (!pennyNum)
    return '-'
  return formatNumber(pennyNum / 100, precision)
}

/* 保留两位小数 */
export function keepTwoFloat(t) {
  const num = Number.parseFloat(t)
  return num.toFixed(2)
}

/* 格式化百分比 */
export function formatDecimal(num, decimal) {
  num = num.toString()
  const index = num.indexOf('.')
  if (index !== -1) {
    num = num.substring(0, decimal + index + 1)
  }
  else {
    num = num.substring(0)
  }
  return Number.parseFloat(num).toFixed(decimal)
}

/* 判断是否是移动端 */
export function isMobile() {
  if (/iPhone|iPad|iPod|iOS/i.test(navigator.userAgent) || /Android/i.test(navigator.userAgent)) {
    return true
  }
  else {
    return false
  }
}

/* 小数转百分数 */
export function valueToPercent(value, fix = 2) {
  if (!value)
    return 0
  value = `${value}`
  const pointIndex = value.indexOf('.')
  if (pointIndex === -1)
    return ((value - 0) * 100).toFixed(fix)
  const powIndex = value.length - pointIndex - 1
  return ((value.replace('.', '') - 0) * 10 ** (2 - powIndex)).toFixed(fix)
}

/* 判断是否是微信浏览器 */
export function isWeixin() {
  return /micromessenger/i.test(window.navigator.userAgent.toLowerCase())
}

/* 判断是否在低音内 */
export function isDouyin() {
  return window.navigator.userAgent.toLowerCase().includes('bytedancewebview')
}

/* 判断客户端 */
export function judgeClient() {
  let client = ''
  if (/iPhone|iPad|iPod|iOS/i.test(navigator.userAgent)) {
    // 判断iPhone|iPad|iPod|iOS
    client = 'iOS'
  }
  else if (/Android/i.test(navigator.userAgent)) {
    // 判断Android
    client = 'Android'
  }
  else {
    client = 'PC'
  }
  console.log('judgeClient:', client)
  return client
}

// 是否在内嵌的ios中
export function isInlineIOS() {
  const ua = navigator.userAgent
  return !!ua.match(/\(i[^;]+;(?: U;)? CPU.+Mac OS X/)
}

/* 判断是否是苹果浏览器 */
export function isSafari() {
  // window.navigator.userAgent属性包含了浏览器类型、版本、操作系统类型、浏览器引擎类型等信息，这个属性可以用来判断浏览器类型
  const ua = window.navigator.userAgent.toLowerCase()
  // 通过正则表达式匹配ua中是否含有MicroMessenger字符串
  if (ua.includes('safari') && !ua.includes('chrome')) {
    return true
  }
  else {
    return false
  }
}
/* 判断是否是chrome浏览器 */
export function isChrome() {
  // window.navigator.userAgent属性包含了浏览器类型、版本、操作系统类型、浏览器引擎类型等信息，这个属性可以用来判断浏览器类型
  const ua = window.navigator.userAgent.toLowerCase()
  // 通过正则表达式匹配ua中是否含有MicroMessenger字符串
  if (ua.includes('chrome')) {
    return true
  }
  else {
    return false
  }
}
export function solveCdnImgUrlResize(w, url) {
  if (!url) {
    return url
  }
  let text = ''
  if (!url.includes('?')) {
    text = ('?')
  }
  else {
    text = ('&')
  }
  return `${url}${text}x-oss-process=image/resize,w_${2 * w}`
}

export function safariWebpCompatible(url) {
  if (isSafari()) {
    const compatibleUrl = url.replace(/\/pics\//g, '/pics_jpg/').replace(/\.webp/g, '.jpg')
    return compatibleUrl
  }
  else {
    return url
  }
}

export function getUrlParam(link, name) {
  const reg = new RegExp(`(?:^|&)${name}=([^&]*)(?:&|$)`)
  const s = link.split('?')[1] ?? ''
  const r = s.match(reg)
  let strValue = ''
  if (r !== null) {
    strValue = unescape(r[1])
  }
  return strValue
}

// 压缩前将file转换成img对象
export function readImg(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const reader = new FileReader()
    reader.onload = function (e) {
      img.src = e.target.result
    }
    reader.onerror = function (e) {
      reject(e)
    }
    reader.readAsDataURL(file)
    img.onload = function () {
      resolve(img)
    }
    img.onerror = function (e) {
      reject(e)
    }
  })
}
/**
 * 压缩图片
 *@param img 被压缩的img对象
 * @param type 压缩后转换的文件类型
 * @param mx 触发压缩的图片最大宽度限制
 * @param mh 触发压缩的图片最大高度限制
 */
export function compressImg(img, type, mx, mh) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    const { width: originWidth, height: originHeight } = img
    // 最大尺寸限制
    const maxWidth = mx
    const maxHeight = mh
    // 目标尺寸
    let targetWidth = originWidth
    let targetHeight = originHeight
    if (originWidth > maxWidth || originHeight > maxHeight) {
      if (originWidth / originHeight > 1) {
        //  宽图片
        targetWidth = maxWidth
        targetHeight = Math.round(maxWidth * (originHeight / originWidth))
      }
      else {
        // 高图片
        targetHeight = maxHeight
        targetWidth = Math.round(maxHeight * (originWidth / originHeight))
      }
    }
    canvas.width = targetWidth
    canvas.height = targetHeight
    context.clearRect(0, 0, targetWidth, targetHeight)
    // 图片绘制
    context.drawImage(img, 0, 0, targetWidth, targetHeight)
    canvas.toBlob((blob) => {
      resolve(blob)
    }, type || 'image/png')
  })
}

/**
 * 四舍五入
 * @param  {number} num     [待处理数字]
 * @param  {number} decimal [需要保留的小数位]
 * @return {number}
 */
export function round(num, decimal = 2) {
  if (Number.isNaN(num)) {
    console.error(`round error, '${num}' is not a number`)
    return 0
  }
  const p1 = 10 ** (decimal + 1)
  const p2 = 10 ** decimal
  return Number((Math.round((num * p1) / 10) / p2).toFixed(decimal))
}

export async function isAppVersionBig(v) {
  let f = true
  await getAppVersion().then((res) => {
    const appVersion = res ?? {}
    if (!appVersion?.version) {
      f = false
    }
    const version = Number(appVersion?.version.split('.').join(''))
    if (version < v) {
      f = false
    }
  })
  return f
}

export async function isAppVersionType() {
  let f = true
  await getAppVersion().then((res) => {
    const appVersion = res ?? {}
    if (!appVersion?.version) {
      f = false
    }
    const version = Number(appVersion?.version.split('.').join(''))
    if (version < 270) {
      f = false
    }
  })
  return f
}

// 判断scene是否是后端传值的当有两个以上返回true
export function formatScene(u) {
  if (!u)
    return false
  const arr = u.toString().split('*')
  return arr.length >= 2
}

export function getUid(length = 12) {
  return Number(Number(Math.random().toString().substr(3, length) + Date.now()).toString(8))
}

export function setHrefAdapterIframe(href) {
  const isIframe = globalThis !== globalThis.top
  if (!isIframe) {
    window.location.href = href
    return
  }
  const parent = window.parent
  parent.postMessage(
    {
      type: 'set-href',
      href,
    },
    '*',
  )
}

export async function isAppVersionToast() {
  let f = true
  await getAppVersion().then((res) => {
    const appVersion = res ?? {}
    if (!appVersion?.version) {
      Toast('版本过低，请前往升级版本')
      f = false
    }
    const version = Number(appVersion?.version.split('.').join(''))
    if (version < 230) {
      Toast('版本过低，请前往升级版本')
      f = false
    }
  })
  return f
}
export function goCxMiniPage(path = 'pages/index/index', appId = 'wxfc7a235b6fcd3577') {
  const ENV_VERSION = getEnv()
  console.log(ENV_VERSION)
  console.log(path)
  console.log(appId)
  // wx.navigateToMiniProgram({
  //   appId,
  //   path,
  //   envVersion: ENV_VERSION,
  //   extraData: {
  //     formCxWxapp: {
  //       cx_token: gls('token') ?? '',
  //     },
  //   },
  // })
}

/* 数字转换---保留1位多余舍去 */
export function getNumberFloorShow(n) {
  if (Number.isNaN(n)) {
    return '-'
  }
  if (isNotData(n)) {
    return '-'
  }
  if (n < 0) {
    return `-${getNumberShow(-n)}`
  }
  if (n < 10000) {
    return splitNumber(n)
  }
  else if (n < 100000000) {
    const w = n / 10000
    return `${splitNumber(Math.floor(w * 10) / 10)}w`
  }
  else {
    const w = n / 100000000
    return `${splitNumber(Math.floor(w * 100) / 100)}亿`
  }
}
// 去掉URL中指定参数
export function removeURLParameter(url, parameter) {
  // 解析 URL 获取参数部分
  const urlParts = url.split('?')
  if (urlParts.length >= 2) {
    const baseUrl = urlParts[0]
    const queryParams = urlParts[1].split('&')

    // 去除指定参数
    const updatedParams = queryParams.filter((param) => {
      const [key] = param.split('=')
      return key !== parameter
    })

    // 重新构建 URL 参数字符串
    const updatedUrl = `${baseUrl}?${updatedParams.join('&')}`
    return updatedUrl
  }

  return url
}

// 获取抖音版本号
export function getDyAppVersion() {
  const APP_VERSION_REGX = {
    // eslint-disable-next-line prefer-regex-literals
    android: new RegExp('app_version/', 'i'),
    // eslint-disable-next-line prefer-regex-literals
    ios: new RegExp('aweme_', 'i'),
  }
  const ua = navigator.userAgent
  const os = /Android/i.test(ua) ? 'android' : 'ios'
  const version = Number.parseFloat(ua.split(APP_VERSION_REGX[os])[1])
  return version
}

// 如果 version1 > version2 返回 1，如果 version1 < version2 返回 -1， 除此之外返回 0
export function compareVersion(version1, version2) {
  const arr1 = version1.split('.')
  const arr2 = version2.split('.')
  const length1 = arr1.length
  const length2 = arr2.length
  const minlength = Math.min(length1, length2)
  let i = 0
  for (i; i < minlength; i++) {
    const a = Number.parseInt(arr1[i])
    const b = Number.parseInt(arr2[i])
    if (a > b) {
      return 1
    }
    else if (a < b) {
      return -1
    }
  }
  if (length1 > length2) {
    for (let j = i; j < length1; j++) {
      if (Number.parseInt(arr1[j]) !== 0) {
        return 1
      }
    }
    return 0
  }
  else if (length1 < length2) {
    for (let j = i; j < length2; j++) {
      if (Number.parseInt(arr2[j]) !== 0) {
        return -1
      }
    }
    return 0
  }
  return 0
}

export function getCXH5Url() {
  switch (getEnv()) {
    case 'dev':
      return 'https://cx-h5app-test.cds8.cn'
    case 'test':
      return 'https://cx-h5app-test.cds8.cn'
    case 'stage':
      return 'https://cx-h5app-stage.cds8.cn'
    case 'prod':
      return 'https://h5app.chanxuan.com'
    default:
      return 'https://h5app.chanxuan.com'
  }
}

const cdnRegex = /~?@cdn\?(\w)(\w)(\w+)/g
export const resolveCDN = (source, baseUrl = 'https://cdn-static.chanmama.com/sub-module/static-file', log = false) => {
  try {
    const replaced = source.replace(cdnRegex, `${baseUrl}/$1/$2/$3`)

    if (replaced) {
      if (log && cdnRegex.test(source)) {
        console.log(`original value:${source}`)
        console.log(`\x1B[32mreplaced @cdn value:${replaced}\x1B[0m`)
      }
    }

    return replaced
  }
  catch (e) {
    console.log(e)
    return source
  }
}

// 抖音价格显示
export const isJxPrice = (item, isHas100 = true) => {
  if (item.jx_status === 2) {
    return isHas100 ? formatPenny(item.activity_price) : getNumberFloorShow(item.activity_price)
  }
  return isHas100 ? formatPenny(item.price) : getNumberFloorShow(item.price)
}

// 抖音佣金率显示
export const isJxRatio = (item, isHas100 = true) => {
  if (item.jx_status === 2) {
    return isHas100 ? formatPenny(item.activity_cos_ratio) : getNumberFloorShow(item.activity_cos_ratio.toFixed(0))
  }
  return isHas100 ? formatPenny(item.cos_ratio) : getNumberFloorShow(item.cos_ratio.toFixed(0))
}

// 抖音赚多少显示
export const isJxFee = (item, isHas100 = true) => {
  if (item.jx_status === 2) {
    return getNumberFloorShow(isHas100 ? item.activity_cos_fee / 100 : item.activity_cos_fee)
  }
  return getNumberFloorShow(isHas100 ? item.cos_fee / 100 : item.cos_fee)
}

/* 修改title */
export function changeTitle(t) {
  document.getElementsByTagName('title')[0].innerText = t
}

/* 修改description */
export function changeDescription(t) {
  document.querySelector('meta[name="description"]').setAttribute('content', t)
}

/* 修改keywords */
export function changeKeyWords(t) {
  document.querySelector('meta[name="keywords"]').setAttribute('content', t)
}

// 节流函数
export function throttle(fn, delay) {
  let lastCall = 0
  return function (...args) {
    const now = new Date().getTime()
    if (now - lastCall < delay) {
      return
    }
    lastCall = now
    return fn(...args)
  }
}

// 处理特殊字符串编译问题
export function checkfilename(filename) {
  filename = String(filename)
  if (filename.search('%') !== -1) {
    return filename.split('%').join('%25')
  }
  else if (filename.search('?') !== -1) {
    return filename.split('?').join('%3F')
  }
  else if (filename.search('#') !== -1) {
    return filename.split('#').join('%23')
  }
  else if (filename.search('&') !== -1) {
    return filename.split('&').join('%26')
  }
  else if (filename.search('=') !== -1) {
    return filename.split('=').join('%3D')
  }
  return filename
}

/**
 * 防抖函数
 */
export function debounce(fn, wait) {
  let timeout = null
  return function (...args) {
    if (timeout !== null)
      clearTimeout(timeout)
    timeout = window.setTimeout(() => {
      fn.apply(this, args)
    }, wait)
  }
}

export function timeout(t) {
  return new Promise((resolve) => {
    setTimeout(resolve, t)
  })
}

// 秒针换算时间
export function sec2Time(s) {
  if (!s) {
    return '--'
  }
  let h
  h = Math.floor(s / 60)
  s = s % 60
  h += ''
  s += ''
  const sf = +s < 10 ? `0${s.split('.')[0]}` : s.split('.')[0]
  if (h !== 0) {
    if (h < 10) {
      return `0${h}:${sf}`
    }
    return `${h}:${sf}`
  }
  else {
    return `00:${sf}`
  }
}

export function getfilesize(size) {
  // 把字节转换成正常文件大小
  if (!size)
    return ''
  const num = 1024.0 // byte
  if (size < num) {
    return `${size}B`
  }
  if (size < num ** 2) {
    return `${(size / num).toFixed(2)}KB`
  } // kb
  if (size < num ** 3) {
    return `${(size / num ** 2).toFixed(2)}MB`
  } // M
  if (size < num ** 4) {
    return `${(size / num ** 3).toFixed(2)}G`
  } // G
  return `${(size / num ** 4).toFixed(2)}T` // T
}

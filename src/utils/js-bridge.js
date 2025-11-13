import eventBus from './global-event-bus'
import { showToast } from 'vant'
import { saveWxImage } from '@/utils/wx-sdk.js'

let s = 1
const m = {}
const sessionCallbacks = {}

function getSessionId() {
  return s++
}

export function jsBridge(cmdid, sessionid, params) {
  const data = {
    cmdid,
    sessionid,
    params,
  }
  if (params && params.callback) {
    sessionCallbacks[sessionid] = params.callback
  }
  console.log('发送数据', data)
  // if (userStore?.env.platform === 'flutter') {
  //
  //   window.messageHandlers.setData({ key: 'value' })
  //
  //   window.flutterCall = async (data) => {
  //     console.log('来自Flutter:', data)
  //     return { status: 'success' }
  //   }
  // }
  // else {
  //
  // }
  window.messageHandlers && window.messageHandlers.setAction(JSON.stringify(data))
  window.webkit && window.webkit.messageHandlers.setAction.postMessage(JSON.stringify(data))
}

function WebViewJavascriptBridgeReturn(responseData) {
  try {
    console.log('接受数据', responseData)
    const obj = JSON.parse(responseData.replace(/\n/g, '\\n'))
    console.log('sessionid', obj?.sessionid)
    console.log('sessionidCB', m?.[obj?.sessionid]?.toString())

    const { sessionid, err_code } = obj
    if (err_code === 404) {
      showToast('版本太低，请升级版本后重试')
      return
    }
    if (sessionid > 0) {
      if (m[sessionid]) {
        console.log('执行m[sessionid]回调')
        m[sessionid](obj)

        if (sessionCallbacks[sessionid]) {
          console.log('触发自定义回调事件:', sessionCallbacks[sessionid])
          eventBus.emit(sessionCallbacks[sessionid], obj)
          delete sessionCallbacks[sessionid]
        }

        delete m[sessionid]
      }
    }
    else {
      const { cmdid, params } = obj
      eventBus.emit(cmdid, params)
    }
  }
  catch (e) {
    console.log(e)
  }
}

window.WebViewJavascriptBridgeReturn = WebViewJavascriptBridgeReturn

export function appCall(cmdid, params, callback) {
  const sessionid = getSessionId().toString()
  console.log('app call:')
  console.log(cmdid)
  console.log(params)
  m[sessionid] = callback
  jsBridge(cmdid, sessionid, params)
  return sessionid
}

export function appCallByPromise(cmdid, params = {}) {
  return new Promise((resolve) => {
    appCall(cmdid, params, resolve)
  })
}

/**
 * @desc 获取token
 *
 */
export async function getToken(userStore) {
  if (userStore?.env.platform === 'flutter') {
    const response = await window.flutter_inappwebview.callHandler('getUserToken')
    console.log(response, 'response')
    return {
      ...JSON.parse(response),
    }
  }
  else {
    return appCallByPromise('get-user-token')
  }
}

/**
 * @desc 关闭webview
 *
 */
export function onClose() {
  return appCallByPromise('close')
}

/**
 * @desc 返回app上一级
 *
 */
export function backPages(userStore) {
  if (userStore?.env.platform === 'flutter') {
    window.flutter_inappwebview.callHandler('naviBack')
  }
  else if (userStore?.env.platform === 'web') {
    window.history.back()
  }
  else {
    return appCallByPromise('navi-back')
  }
}

/**
 * @desc 跳转登录页
 * @param {object} params - 参数对象
 * @param {number} params.sessionid - 会话ID，可选，如不传则自动生成
 * @param {string} [params.callback] - 回调事件名称
 */
export function userLogin(params = {}) {
  const finalParams = typeof params === 'object' ? { ...params } : {}

  if (!finalParams.callback) {
    finalParams.callback = 'userLoginCallback'
  }

  return appCallByPromise('user-login', { ...params, ...finalParams })
}

/**
 * @desc 设置页面标题
 * @param {string} title - 页面标题
 *
 */
export function setTitle(title) {
  return appCallByPromise('set-title', {
    title,
  })
}

/**
 * @desc 复制到粘贴板
 * @param {string} content - 复制内容
 * @param {boolean} is_open_dy - 是否打开抖音
 *
 */
export async function copy2ClipboardDy(content = '', is_open_dy = false, match_id = '') {
  // await appCallByPromise('copy-product-link', { content, is_open_dy, match_id })
  return appCallByPromise('set-copy-content', { content, is_open_dy, match_id })
}

/**
 * @desc 复制到粘贴板
 * @param {string} content - 复制内容
 * @param {boolean} is_open_dy - 是否打开抖音
 *
 */
export async function copy2Clipboard(content = '', isInApp = false, userStore) {
  console.log(isInApp)
  if (isInApp) {
    if (userStore?.env.platform === 'flutter') {
      console.log('正在发起setCopyContentFlutter请求')
      const response = await window.flutter_inappwebview.callHandler('setCopyContentFlutter', content)
      return {
        ...JSON.parse(response),
      }
    }
    else {
      return appCallByPromise('set-copy-content', { content })
    }
  }
  else {
    const textString = content.toString()
    let input = document.querySelector('#copy-input')
    if (!input) {
      input = document.createElement('input')
      input.id = 'copy-input'
      input.readOnly = 'readOnly' // 防止ios聚焦触发键盘事件
      input.style.position = 'absolute'
      input.style.left = '-1000px'
      input.style.zIndex = '-1000'
      document.body.appendChild(input)
    }

    input.value = textString
    // ios必须先选中文字且不支持 input.select();
    selectText(input, 0, textString.length)
    console.log(document.execCommand('copy'), 'execCommand')
    if (document.execCommand('copy')) {
      document.execCommand('copy')
    }
    input.blur()

    // input自带的select()方法在苹果端无法进行选择，所以需要自己去写一个类似的方法
    // 选择文本。createTextRange(setSelectionRange)是input方法
    function selectText(textbox, startIndex, stopIndex) {
      if (textbox.createTextRange) { // ie
        const range = textbox.createTextRange()
        range.collapse(true)
        range.moveStart('character', startIndex)// 起始光标
        range.moveEnd('character', stopIndex - startIndex)// 结束光标
        range.select()// 不兼容苹果
      }
      else { // firefox/chrome
        textbox.setSelectionRange(startIndex, stopIndex)
        textbox.focus()
      }
    }
  }
}

/**
 * @desc 打开抖音
 * @param  {number} type - 1是视频，2是直播，3是个人页, 4是抖音商城某个商品
 * @param {number} content - id
 *
 */
export function openDouYin(content = '', type = 1) {
  return appCallByPromise('open_dy_direct', { content, type })
}

/**
 * @desc 跳转flutter路由
 */
export async function openFlutterRouteLink(userStore, url = '') {
  if (!window.flutter_inappwebview) {
    return
  }
  const response = await window.flutter_inappwebview.callHandler('routeLinkFlutter', url)
  console.log(response, 'response')
  return {
    ...JSON.parse(response),
  }
}

/**
 * @desc 跳转小程序url
 */
export async function openRouteLink(userStore, url = '') {
  if (userStore?.env.platform === 'flutter') {
    const response = await window.flutter_inappwebview.callHandler('routeLinkFlutter', url)
    console.log(response, 'response')
    return {
      ...JSON.parse(response),
    }
  }
  else {
    return appCallByPromise('route-link', { url })
  }
}

/**
 * @desc 触发app分享
 */
export async function onShareLink(userStore, url = '') {
  if (userStore?.env.platform === 'flutter') {
    const response = await window.flutter_inappwebview.callHandler('onShareLink', url)
    console.log(response, 'response')
    return {
      ...JSON.parse(response),
    }
  }
}

/**
 * @desc 打开橱窗pop
 * @param {number} productid - 商品id
 * @param {string} from_index - 资源位 后端配置
 * @param {string} add_source - 出单位置 后端配置
 *
 */
export function addShoppingCart(productid, from_index, add_source, product_url, match_id) {
  return appCallByPromise('web-add-store', { productid, from_index, add_source, product_url, match_id })
}

/**
 * @desc 修改商品收藏状态通知
 * @param {boolean} is_favorite - 收藏状态
 * @param {string} type - 收藏类型 good是收藏商品
 *
 */
export function onFavoriteState(is_favorite, type, id) {
  return appCallByPromise('set-favorite-state', { is_favorite, type, id })
}

/**
 * @desc 注销成功回调
 *
 */
export function onCancellationSuccess() {
  return appCallByPromise('set-account-cancellation')
}

/**
 * @desc 刷新我的橱窗
 * @param {number} type - 0 置顶 1删除 2换高佣
 *
 */
export function updateGoodsAnalyse(type) {
  return appCallByPromise('edit-good-analyse', {
    type,
  })
}

// 设置分享状态
// type: 1 分享 2 规则 不传清掉
export function setShareState(type = undefined) {
  return appCallByPromise('web-navigation-event', {
    type,
  })
}

// 提供分享参数
export function setShareContent(product_id, title, subtitle, image) {
  return appCallByPromise('set-share-content', {
    userName: 'gh_31dc613661b0',
    path: `/pagesA/goods/detail?product_id=${product_id}`,
    title,
    subtitle,
    image,
  })
}
// 提供分享参数
export function setShareContentNeedPath(path, title, subtitle, image) {
  return appCallByPromise('set-share-content', {
    userName: 'gh_31dc613661b0',
    path,
    title,
    subtitle,
    image,
  })
}

// 保存图片 save-image-local
export async function saveImageLocal(userStore, url) {
  if (userStore?.env.platform === 'flutter') {
    const response = await window.flutter_inappwebview.callHandler('saveImageLocal', url)
    console.log(response, 'response')
    return {
      ...JSON.parse(response),
    }
  }
  else if (userStore?.env.platform === 'wxMini') {
    // 微信小程序环境，url为base64格式
    await saveWxImage(url)
  }
  else {
    return appCallByPromise('save-image-local', {
      url,
    })
  }
}

// 打开新页面 open-web-page
export function openWebPage(url) {
  return appCallByPromise('open-web-page', {
    url,
  })
}

export function getReportData() {
  return appCallByPromise('get-report-data')
}

// 用于埋点传给APP
export function goodsReportEvent(event_id) {
  return appCallByPromise('goods-report-event', {
    event_id,
  })
}

// 免费素材模块跳转
export function freeMaterialGo(product_id) {
  return appCallByPromise('free-material-go', {
    product_id,
  })
}

// 获取APP的版本号
export function getAppVersion() {
  return appCallByPromise('get-app-version')
}

// 获取是否有调取摄像头的权限
export function getCameraAuth() {
  return appCallByPromise('get-camera-auth')
}
// 上报app事件
export function reportAppEvent(event_id, action, data) {
  return appCallByPromise('report-app-event', {
    event_id,
    action,
    data,
  })
}

// 生成视频到剪辑器
export function editVideo(params = {}) {
  const finalParams = typeof params === 'object' ? { ...params } : {}

  if (!finalParams.callback) {
    finalParams.callback = 'editVideoCallback'
  }

  return appCallByPromise('edit-video', { ...params, ...finalParams })
}

// 获取剪贴板
export function getClipboardData(data) {
  return appCallByPromise('get-clipboard-data', data)
}

// 获取app选择素材的事件
export function getAppMaterials(data) {
  return appCallByPromise('get-materials', data)
}

// 生成视频时app保持数据
export function saveGenerateVideo(data) {
  return appCallByPromise('save-generate-video', data)
}

// 生成视频
export function generateVideo(data) {
  return appCallByPromise('app-generate-video', data)
}

// 跳转APP外链
// export function openOutLink(url = '') {
//   return appCallByPromise('open-outlink', { url })
// }
export async function openOutLink(userStore, url = '') {
  if (userStore?.env.platform === 'flutter') {
    const response = await window.flutter_inappwebview.callHandler('openOutlink', url)
    console.log(response, 'response')
    return {
      ...JSON.parse(response),
    }
  }
  else {
    return appCallByPromise('open-outlink', { url })
  }
}

// 示例视频
export function openExampleVideo(data) {
  return appCallByPromise('open-example-video', data)
}

// 获取设备id
export function getDeviceId(data) {
  return appCallByPromise('get-device-id', data)
}

// 邀请码验证成功返回首页
export function verifySuccess(data) {
  return appCallByPromise('verify-success', data)
}

// 打开app数字人预览页面
export function openDigitalPeopleVideo(info = {}) {
  return appCallByPromise('open-digital-people-video', info)
}

// 打开蝉快剪会员购买弹窗
export async function openKjVipBuyPopup(userStore) {
  if (userStore?.env.platform === 'app') {
    openVipBuyPage('/vip')
    return
  }
  if (!window.flutter_inappwebview)
    return
  const response = await window.flutter_inappwebview.callHandler('openKjVipBuyPopupFlutter')
  if (response && userStore.getH5Token()) {
    userStore.getBenefitInfo()
  }
  return {
    ...JSON.parse(response),
  }
}

// 打开蝉快剪蝉豆购买弹窗
export async function openKjBeanBuyPopup(userStore) {
  if (userStore?.env.platform === 'app') {
    openVipBuyPage('/chandou_center')
    return
  }
  if (!window.flutter_inappwebview)
    return
  const response = await window.flutter_inappwebview.callHandler('openKjBeanBuyPopupFlutter')
  return {
    ...JSON.parse(response),
  }
}

// 下载网络素材
export async function downloadFile(params = {}) {
  if (!window.flutter_inappwebview)
    return
  const response = await window.flutter_inappwebview.callHandler('downloadFile', params)
  return response
}

// 打开蝉快剪会员蝉豆购买页
export function openVipBuyPage(url = '/chandou_center') {
  return appCallByPromise('open-vip', { route: url })
}

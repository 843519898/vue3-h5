import request from '@/utils/request.js'

/**
 * 获取微信JSSDK配置参数
 * @param {string} url - 当前页面URL，不含hash
 * @returns {Promise<object>} - JSSDK配置参数
 */
export function getWxJssdkConfig(url) {
  return request({
    url: '/api/wechat/jsapi-config',
    method: 'get',
    params: { url },
  })
}

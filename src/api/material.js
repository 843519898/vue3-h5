import request from '@/utils/request.js'

// 更新用户素材包订阅设置
export function setMasterialSubscribe(data) {
  return request('/v1/origin-material/subscribe', {
    method: 'POST',
    data,
  }, {
    serviceType: 4,
  })
}

// 判断当前用户是否关注精选服务号
export function getHasSubscribe() {
  return request(
    '/v1/balst/hasSubscribe',
    {
      method: 'GET',
    },
    { serviceType: 1 },
  )
}

// 素材包列表
export function getMaterialList(params) {
  return request(
    '/v1/material/list',
    {
      method: 'GET',
      params,
    },
    {
      serviceType: 4,
    },
  )
}

// 达人日志-媒介维度统计信息
export function getVideoList(params) {
  return request('/v1/video/list', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

/*
   商品类目分类（五级）
 */
export function getFiveCategoryList(params) {
  return request('/v1/common/category/list', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 素材推广详情(包含商品信息、素材推广信息、标签信息、范例视频)
export function getMaterialVideoDetail(params) {
  return request(
    '/v1/auth/material/detail',
    {
      method: 'GET',
      params,
    },
    { serviceType: 4 },
  )
}

// 素材包视频列表
export function getMaterialVideoList(params) {
  return request(
    '/v1/auth/material/video/list',
    {
      method: 'GET',
      params,
    },
    { serviceType: 4 },
  )
}

//  粉丝画像
export function fansDataAnalyse(params) {
  return request('/v1/home/fansDataAnalyse', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 创作灵感
export function materialInspiration(params) {
  return request(
    '/v1/material/inspiration',
    {
      method: 'GET',
      params,
    },
    { serviceType: 1 },
  )
}

// 商品介绍
export function productIntro(params) {
  return request(
    '/v1/product/detail/intro',
    {
      method: 'GET',
      params,
    },
    { serviceType: 1, encrypt: true },
  )
}

// 查询当前用户的素材剩余下载次数
export function getMaterialDownloadCount() {
  return request(
    '/trade/wallets/materials/balance',
    {
      method: 'GET',
    },
  )
}

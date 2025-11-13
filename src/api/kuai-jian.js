import request from '@/utils/request.js'

export function getGoodsPage(data) {
  return request(
    '/tool/v1/home/getGoodsPage',
    {
      method: 'GET',
      params: {
        ...data,
      },
    },
    {
      encrypt: true,
    },
  )
}

// 素材库列表
export function getQueryList(params) {
  return request('/tool/v1/video/vList', {
    method: 'GET',
    params,
  })
}

// 素材库列表
export function getMaterialList(params) {
  return request('/tool/v1/video/list', {
    method: 'GET',
    params,
  })
}

// 抖音榜单
export function productRank(data, signal) {
  return request(
    '/tool/v1/product/rank',
    {
      method: 'GET',
      params: {
        ...data,
      },
      signal,
      responseType: data?.is_export === 1 ? 'blob' : '',
    },
    {
      encrypt: true,
    },
  )
}

// 去水印接口
export function getNoWatermarkTran(data) {
  return request('/tool/v1/video/tool/noWatermarkTran', {
    method: 'POST',
    data,
  })
}

// 【步骤0】通过视频id解析视频、商品素材（先调用url解析接口再调用此接口）
export function getVideoAndMaterial(params) {
  return request('/tool/v1/video/tool/getVideoAndMaterial', {
    method: 'GET',
    params,
  })
}

// 【步骤-1】从url解析出视频id或者商品id（默认先解析视频，视频解析不成功再尝试解析商品）
export function getParseUrlToId(data) {
  return request('/tool/v1/video/tool/parseUrlToId', {
    method: 'POST',
    data,
  })
}

// 查询资源列表
export function getOssResourceList(params) {
  return request('/tool/v1/ckj/oss/resource/list', {
    method: 'GET',
    params,
  })
}

// 【步骤2】oss音色列表
export function getOssVoiceList(params) {
  return request('/tool/v1/ckj/oss/voice/list', {
    method: 'GET',
    params,
  })
}

// 【步骤6】oss背景音乐列表
export function getOssBgmList(params) {
  return request('/tool/v1/ckj/oss/bgm/list', {
    method: 'GET',
    params,
  })
}

// 随机爆款
export function getUrlRandom(params) {
  return request('/tool/v1/ckj/url/random', {
    method: 'GET',
    params,
  })
}

// 带货文案
export function getUnLockVideoText(data) {
  return request('/tool/v1/video/tool/unlockVideoText', {
    method: 'POST',
    data,
  })
}

// 带货文案轮询
export function getVideoText(params) {
  return request('/tool/v1/video/tool/videoText', {
    method: 'GET',
    params,
  })
}

/*
   商品类目分类（五级）
 */
export function getFiveCategoryList(params) {
  return request('/tool/v1/common/category/list', {
    method: 'GET',
    params,
  })
}

/*
   商品类目分类（五级）-搜索
 */
export function searchFuzzyCategory(params) {
  return request('/tool/v1/common/category/fuzzyCategory', {
    method: 'GET',
    params,
  })
}

// 获取营销热点列表
export function getHotspot(data) {
  return request('/tool/v1/ckj/hotspot', {
    method: 'POST',
    data,
  })
}

// 获取营销热点详情
export function getHotspotDetail(data) {
  return request('/tool/v1/ckj/hotspot/detail', {
    method: 'POST',
    data,
  })
}

// 文案生成
export function chatForGenerateTools(data) {
  return request('/tool/v1/video/tool/chatForGenerateTools', {
    method: 'POST',
    data,
  })
}

// 文案生成轮询
export function getGenerateTools(params) {
  return request('/tool/v1/video/tool/getGenerateTools', {
    method: 'GET',
    params,
  })
}

// 【步骤1】oss资源类目列表
export function getAudioCategoryList(params) {
  return request('/tool/v1/ckj/oss/category/list', {
    method: 'GET',
    params,
  })
}

// 获取所有公共数字人
export function getPublicDigitalPeople(params) {
  return request('/digital/digitals/public/models', {
    method: 'GET',
    params,
  })
}
// 创建带货数字人视频
export function createDigitalSales(data) {
  return request('/digital/tasks/sales', {
    method: 'POST',
    data,
  })
}
// 创建口播数字人
export function createDigitalLive(data) {
  return request('/digital/tasks/live', {
    method: 'POST',
    data,
  })
}
// 根据任务ID查询任务详情
export function getDigitalSalesTaskDetail(taskId) {
  return request(`/digital/tasks/${taskId}`, {
    method: 'GET',
    params: {},
  })
}

// 获取我的橱窗商品
export function getMyGoods(data) {
  return request('/tool/v1/store/mergeList', {
    method: 'POST',
    data,
  })
}

// 【设备二维码校验】
export function invitationVerifyAndUse(params) {
  return request('/tool/v1/ckj/invitation/verify_and_use', {
    method: 'GET',
    params,
  })
}

// 获取数字人字体库
export function getAllDigitalFonts(params) {
  return request('/digital/digitals/public/fonts', {
    method: 'GET',
    params,
  })
}

// 查询数字人合成任务列表
export function getUserDigitalTaskList(params) {
  return request('/digital/tasks', {
    method: 'GET',
    params,
  })
}

// 获取最近使用的工具列表
export function getRecentToolName(params) {
  return request(
    '/tool/v1/user/getRecentToolName',
    {
      method: 'GET',
      params,
    },
  )
}

// 上传使用的工具名称
export function saveRecentToolName(data) {
  return request(
    '/tool/v1/user/saveRecentToolName',
    {
      method: 'POST',
      data,
    },
  )
}

// 根据code获取功能蝉豆消耗数量
export function getBenefitByCode(data) {
  return request(
    '/trade/benefits/use',
    {
      method: 'POST',
      data,
    },
  )
}

// 查询当前用户的会员信息
export function getVipCurrent() {
  return request(
    '/trade/vips/current',
    {
      method: 'GET',
    },
  )
}

// 查询当前用户的蝉豆余额
export function getBeanBalance() {
  return request(
    '/trade/wallets/current',
    {
      method: 'GET',
    },
  )
}

// 获取版本号
export function getAppVersion() {
  return request(
    '/tool/v1/app/version',
    {
      method: 'GET',
    },
  )
}

// 获取邀请记录列表
export function getPromotionsInvitations(data) {
  return request(
    '/tool/v2/api/promotions/invitations',
    {
      method: 'GET',
      params: {
        ...data,
      },
    },
  )
}

// 获取推广者完整信息
export function getPromotionsCode(data) {
  return request(
    '/tool/v2/api/promotions/me',
    {
      method: 'GET',
      params: {
        ...data,
      },
    },
  )
}

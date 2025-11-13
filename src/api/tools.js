import request from '@/utils/request.js'

// 分享后调整增加今日提取文案上限
export function addUnlockVideoLimitToday(params) {
  return request('/v1/video/tool/addUnlockVideoLimitToday', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 今日提取文案次数是否超过
export function getUnlockVideoLimit(params) {
  return request('/v1/video/tool/unlockVideoLimit', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 文案详情历史记录
export function getHistoryList(params) {
  return request('/v1/video/tool/historyList', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 采集视频文案申请
export function unlockVideoText(data) {
  return request('/v1/video/tool/unlockVideoText', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 停止提取文案
export function stopVideoText(data) {
  return request('/v1/video/tool/stopVideoText', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 删除提取文案
export function historyDelete(data) {
  return request('/v1/video/tool/historyDelete', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 采集视频文案获取
export function videoText(params) {
  return request('/v1/video/tool/videoText', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 更新文案
export function editVideoText(data) {
  return request('/v1/video/tool/editVideoText', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 采集视频文案获取详情
export function videoTextDetail(params) {
  return request('/v1/video/tool/videoTextDetail', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

export function onJumpCasToken(params) {
  return request('/v1/user/info/jump', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 获取今日所使用次数
export function checkGenerateUsage(params) {
  return request('/v1/video/tool/checkGenerateUsage', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 生成文案历史记录
export function findAllGenerate(params) {
  return request('/v1/video/tool/findAllGenerate', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 更新文案
export function chatForGenerateTools(data) {
  return request('/v1/video/tool/chatForGenerateTools', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 轮询获取文案内容(达人工具)
export function getGenerateTools(params) {
  return request('/v1/video/tool/getGenerateTools', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 终止生成文案(达人工具)
export function stopGenerateTools(data) {
  return request('/v1/video/tool/stopGenerateTools', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 评价
export function votesByGenerate(data) {
  return request('/v1/video/tool/votesByGenerate', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 修改文案
export function updateGenerateText(data) {
  return request('/v1/video/tool/updateGenerateText', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 今日去水印次数是否超过
export function getNoWatermarkLimit(params) {
  return request('/v1/video/tool/noWatermarkLimit', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 分享后调整增加今日去水印上限
export function addNoWatermarkLimitToday(params) {
  return request('/v1/video/tool/addNoWatermarkLimitToday', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 查看去水印记录的历史记录
export function findNoWatermarkHistory(params, requestInstance) {
  return request('/v1/video/tool/findNoWatermarkHistory', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
    requestInstance,
  })
}

// 获取已经转换水印成功的视频详情
export function noWatermarkDetail(params) {
  return request('/v1/video/tool/noWatermarkDetail', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 下载抖音无水印视频
export function noWatermarkDownload(params) {
  return request('/v1/video/tool/noWatermarkDownload', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 终止去水印的任务
export function stopNoWatermark(data) {
  return request('/v1/video/tool/stopNoWatermark', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 企微匿名用户去水印上报
export function downloadRecord(params) {
  return request('/v1/video/tool/downloadRecord', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 去水印转换
export function noWatermarkTran(data) {
  return request('/v1/video/tool/noWatermarkTran', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

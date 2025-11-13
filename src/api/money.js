import request from '@/utils/request.js'

// 钱包金额--穿山甲
export function walletInfo(params) {
  return request('/v1/wallet/info', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 钱包页面
export function personalWallet(params) {
  return request('/v1/douke/personal/wallet', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 用户支付账号信息
export function payAccount(params) {
  return request('/v1/douke/personal/payAccount', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 获取用户认证信息
export function getUserFaceVerify() {
  return request('/v1/douke/cloudauth/userFaceVerify', {
    method: 'GET',
  }, {
    serviceType: 1,
  })
}

/** 获取提现人列表 */
export function getWithdrawalAccountList(params) {
  return request('/v1/withdrawal/accounts', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

/** 创建提现人 */
export function createWithdrawalAccount(data) {
  return request('/v1/withdrawal/accounts/create', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

/** 删除提现人 */
export function deleteWithdrawalAccount(data) {
  return request('/v1/withdrawal/accounts/delete', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

/** 查询认证状态 */
export function getWithdrawalAccountStatus(params) {
  return request('/v1/withdrawal/accounts/status', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

/** 获取提现人详情 */
export function getWithdrawalAccountDetail(params) {
  return request('/v1/withdrawal/accounts/detail', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

/** 查询劳务税费 */
export function createWithdrawalFetchLabor(data) {
  return request('/v1/withdrawal/accounts/fetch-labor-tax', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 发送短信--提现验证
export function send_sms(params) {
  return request('/v1/douke/personal/send_sms', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 发送短信--修改信息
export function sendUpdateInfo(params) {
  return request('/v1/douke/personal/sendUpdateUserInfoSms', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 短信验证--修改信息
export function verifyUpdateInfo(data) {
  return request('/v1/douke/personal/verifyUpdateInfoSendSms', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 抖客提现
export function walletWithdrawal(data) {
  return request('v1/wallet/withdrawal', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 提现--穿山甲
export function walletDoukeWithdrawal(data) {
  return request('v1/douke/personal/withdrawal', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 检查弹窗显示状态
export function onCheckShow(data) {
  return request('/v1/popup/checkShow', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 标记弹窗已读
export function onMarkRead(data) {
  return request('/v1/popup/markRead', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 获取合同配置列表
export function getAgreementConfigs(params) {
  return request('/v1/agreement/configs', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 绑定企业银行卡
export function bindEnterpriseBank(data) {
  return request('v1/wallet/bind/bank', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 获取企业银行卡
export function getEnterpriseBank(params) {
  return request('v1/wallet/bind/bank/info', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

// 上传发票附件
export function postAdditionalImg(data) {
  return request('v1/additional/postImg', {
    method: 'POST',
    data,
  }, {
    serviceType: 1,
  })
}

// 短信验证--提现验证
export function codeValidate(params) {
  return request('v1/douke/personal/codeValidate', {
    method: 'GET',
    params,
  }, {
    serviceType: 1,
  })
}

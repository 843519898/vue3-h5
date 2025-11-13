import request from '@/utils/request.js'

export function getUserInfo() {
  return request('/tool/v1/user/info')
}

// 获取短信验证码
export function sendMessageApi(data) {
  return request(`/tool/v1/send/sms`, {
    method: 'POST',
    data,
  })
}

// 注销账号
export function deleteAccountApi(data) {
  return request(`/tool/v1/user/delete`, {
    method: 'POST',
    data,
  })
}

// 获取临时跳转的凭证
export function getTempRedirectTokenAPI(params) {
  return request(
    'v1/user/getJump',
    {
      method: 'GET',
      params,
    },
    {
      serviceType: 1,
    },
  )
}

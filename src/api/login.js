import request from '@/utils/request.js'

// 获取短信验证码
export function sendMessageApi(data) {
  return request(`/v2/cas/sendcode`, {
    method: 'POST',
    data,
  }, { serviceType: 2 })
}

export function casAuthorize(data) {
  return request(
    'v2/cas/authorize',
    {
      method: 'POST',
      data: {
        ...data,
      },
    },
    {
      serviceType: 2,
    },
  )
}

export function createCommonToken(data) {
  return request('/tool/v1/user/createCommonToken', {
    method: 'POST',
    data: {
      ...data,
    },
  })
}

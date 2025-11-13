import { useUserStore } from '@/stores/index.js'
import getBrowserFingerprint from 'get-browser-fingerprint'
import Qs from 'qs'

let fingerprint = null
try {
  getBrowserFingerprint({ hardwareOnly: true }).then((res) => {
    fingerprint = res
  })
}
catch (err) {
  console.log(err)
}

export function pushEvent(action, params = {}) {
  try {
    console.log(params)
    const body = {
      ...getCommonParams(),
      a: 'baidu_pv',
      js: params,
    }
    const host = 'https://analysis.chanmama.com/rt.gif'
    const par = Qs.stringify(body)
    const url = `${host}?${par}`
    const img = new Image()
    img.src = url
  }
  catch (e) {
    console.log(e)
  }
}

function getCommonParams(isPost = false) {
  const userStore = useUserStore()
  return {
    [isPost ? 'token' : 't']: userStore.getH5Token(),
    [isPost ? 'site_id' : 'si']: 'cmm_jx',
    [isPost ? 'platform' : 'p']: 10055,
    [isPost ? 'refer' : 'r']: document?.referrer,
  }
}

export function trackEvent(category = '', action = '', opt_label = '', opt_value = '', ext = {}) {
  try {
    const userStore = useUserStore()
    const body = {
      action: 'baidu_event',
      attributes: {
        category,
        action,
        opt_label: opt_label ?? '',
        opt_value: opt_value ?? '',
        ext: JSON.stringify(ext) ?? '{}',
      },
      client_id: fingerprint.toString(),
      platform: 10055,
      refer: '',
      site_id: 'cmm_jx',
      token: userStore.getH5Token(),
    }

    const xhr = new XMLHttpRequest()
    xhr.open('POST', 'https://analysis.chanmama.com/v1/report', true)
    xhr.setRequestHeader('content-type', 'application/json')
    xhr.send(JSON.stringify(body))

    console.log('trackEvent', category, action, opt_label, opt_value, ext)
  }
  catch (e) {
    console.log(e)
  }
}

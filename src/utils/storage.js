export function sls(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  }
  catch (e) {
    console.log(e)
  }
}

export function rls(k) {
  try {
    localStorage.removeItem(k)
  }
  catch (e) {
    console.log(e)
  }
}

export function gls(k) {
  try {
    const item = localStorage.getItem(k)
    if (!item) {
      return null
    }
    return JSON.parse(item)
  }
  catch (e) {
    console.log(e)
  }
}

export function esls(k, v, t = 3600) {
  try {
    const tiem = new Date().getTime() + t * 1000
    localStorage.setItem(k, JSON.stringify([v, tiem]))
  }
  catch (e) {
    console.log(e)
  }
}

export function egls(k) {
  try {
    const time = new Date().getTime()
    const item = localStorage.getItem(k)
    if (!item) {
      return null
    }
    const [v, t] = JSON.parse(item)
    if (time > t) {
      rls(k)
      return null
    }
    else {
      return v
    }
  }
  catch (e) {
    console.log(e)
  }
}

export const myLocalStorage = {
  set(namespace = 'visitPlanList', key, data, time) {
    try {
      const storage = JSON.parse(localStorage.getItem(namespace)) || {}
      storage[key] = {
        data,
        createTime: Date.now(),
        lifeTime: time || 1000 * 60 * 60 * 24 * 7, // 默认设置过期时间：7天
      }
      localStorage.setItem(namespace, JSON.stringify(storage))
    }
    catch (e) {
      console.log(e)
    }
  },
  get(namespace = 'visitPlanList', key) {
    try {
      const storage = JSON.parse(localStorage.getItem(namespace)) || {}
      if (!storage[key])
        return
      const { data, createTime, lifeTime } = storage[key]
      // 当前时间 - 存入时间 > 过期时间
      if (Date.now() - createTime > lifeTime) {
        delete storage[key]
        localStorage.setItem(namespace, JSON.stringify(storage))
        return null
      }
      else {
        return data
      }
    }
    catch (e) {
      console.log(e)
    }
  },
  delete(namespace = 'visitPlanList', key) {
    try {
      const storage = JSON.parse(localStorage.getItem(namespace)) || {}
      if (!storage[key])
        return
      delete storage[key]
      localStorage.setItem(namespace, JSON.stringify(storage))
    }
    catch (e) {
      console.log(e)
    }
  },
}

export function myCache(key, value, seconds = 3600 * 24) {
  try {
    const nowTime = Date.parse(new Date()) / 1000
    if (key && value) {
      const expire = nowTime + Number(seconds)
      localStorage.setItem(key, `${JSON.stringify(value)}|${expire}`)
      console.log(`已经把${key}存入缓存,过期时间为${expire}`)
    }
    else if (key && !value) {
      const val = localStorage.getItem(key)
      if (val) {
        // 缓存存在，判断是否过期
        const temp = val.split('|')
        if (!temp[1] || temp[1] <= nowTime) {
          localStorage.removeItem(key)
          console.log(`${key}缓存已失效`)
          return ''
        }
        else {
          return JSON.parse(temp[0])
        }
      }
    }
  }
  catch (e) {
    console.log(e)
  }
}

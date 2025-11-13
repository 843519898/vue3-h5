import { resolveCDN } from '../share.js'

const CDNReg = /^(\/~)?@cdn/

export function rollupPluginCdnResolve(opt = {}) {
  const { baseUrl } = opt
  if (!baseUrl) {
    console.error('BaseUrl is missing, CDNPlugin will not work')
    throw 'BaseUrl is missing, CDNPlugin will not work'
  }
  // 返回一个插件
  return {
    name: 'cdn-resolve',
    // import xx from source 即from后面的 那个id确认
    resolveId(source) {
      if (CDNReg.test(source)) {
        // 返回source表明命中了，vite不再询问其他插件处理该id请求
        return source
      }
      return null // 返回null表明没有命中，是其他的id还需要继续处理
    },
    // 加载模块代码
    load(id) {
      if (CDNReg.test(id)) {
        const result = `export default ${JSON.stringify(resolveCDN(id, baseUrl))}`
        return result
      }
      return null // 其他id继续处理
    },
  }
}

export default rollupPluginCdnResolve

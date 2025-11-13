const cdnRegex = /~?@cdn\?(\w)(\w)(\w+)/g
const plugin = (opt = {}) => {
  const { baseUrl } = opt
  if (!baseUrl) {
    console.error('BaseUrl is missing, CDNPlugin will not work')
    throw 'BaseUrl is missing, CDNPlugin will not work'
  }
  const isDebug = opt.debug

  return {
    postcssPlugin: 'cdn-resolve',
    Once(root) {
      root.walkDecls((decl) => {
        if (/url\(['"]?.*?['"]?\)/.test(decl.value)) {
          if (isDebug) {
            console.log(`\x1B[33mmatched url Declaration: ${decl}\x1B[0m`)
          }
          const replaced = decl.value.replace(cdnRegex, `${baseUrl}/$1/$2/$3`)

          if (replaced) {
            if (isDebug && cdnRegex.test(decl.value)) {
              console.log(`original value:${decl.value}`)
              console.log(`\x1B[32mreplaced @cdn value:${replaced}\x1B[0m`)
            }
            decl.value = replaced
          }
        }
      })
    },
    // 官方推荐的是`Declaration`这个方式，但是这个执行顺序会在vite内置的postcssPlugin: 'vite-url-rewrite'之后
    // 相当于在处理@cdn之前vite先解析了，所以vite的插件会报一个警告
    // 采用 `Once` 的方式可以让其在vite之前先解析@cdn
    // https://github.com/vitejs/vite/blob/dd610b5f77fb596b3d64f2f7fb94ccce392777a7/packages/vite/src/node/plugins/css.ts#L1397
    // https://github.com/vitejs/vite/blob/dd610b5f77fb596b3d64f2f7fb94ccce392777a7/packages/vite/src/node/plugins/css.ts#L287
    // https://github.com/postcss/postcss/blob/fa8cd158fd174429bd3f2234dc1339d9aee1b84b/docs/guidelines/plugin.md?plain=1#L172
    Declaration() {},
  }
}
plugin.postcss = true
export default plugin

// TODO postcss8 支持esm格式的插件写法还没发布：https://github.com/postcss/postcss/pull/1773
// const plugin = (opts = {}) => {
//   checkOpts(opts)
//   return {
//     postcssPlugin: 'postcss-cdn',
//     Once: (root) => {
//       root.walkDecls(function (decl) {
//         if (/url\(['"]?.*?['"]?\)/.test(decl.value)) {
//           decl.value = decl.value.replace(/~?@cdn.+"/, function (...args) {
//             const fileId = args[0]
//               .slice(0, args[0].length - 1)
//               .split('?')
//               .slice(-1)[0]
//             const a = fileId.substring(0, 1)
//             const b = fileId.substring(1, 2)
//             const c = fileId.substring(2, 12)
//             const transformedSource = `${opts.baseUrl}/${a}/${b}/${c}"`
//             return transformedSource
//           })
//         }
//       })
//     }
//   }
// }
// plugin.postcss = true
// export default plugin
// function checkOpts(opts) {
//   const { baseUrl } = opts
//   if (!baseUrl) {
//     console.error('BaseUrl is missing, CDNPlugin will not work')
//     throw 'BaseUrl is missing, CDNPlugin will not work'
//   }
// }

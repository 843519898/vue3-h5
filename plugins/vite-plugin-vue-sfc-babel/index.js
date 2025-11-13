import babel from '@babel/core'
import fs from 'node:fs'

export function vitePluginVueSFCBabel({ usePre = true, usePost = false, dev = false } = {}) {
  function writeFile(content, filePath) {
    if (!dev)
      return
    try {
      fs.writeFileSync(filePath, content, 'utf8')
      console.log('File has been saved.')
    }
    catch (err) {
      console.error('An error occurred while writing to the file.', err)
    }
  }
  const vueReg = /.vue$/
  const scriptTagPattern = /<(script[\s\S]*?)>([\s\S]*?)<\/script>/gi

  const prePlugin = {
    name: 'vite-plugin-vue-sfc-pre-babel',
    enforce: 'pre',
    transform(code, id) {
      if (vueReg.test(id)) {
        writeFile(code, './before.vue')
        const output = code.replace(scriptTagPattern, (match, p1, p2) => {
          // p1代表script标签中的前半部分，p2代表script标签中的内容
          const { code: output }
            = babel.transformSync(p2, {
              filename: id,
            }) ?? {}
          const newContent = output
          return `<${p1}>\n${newContent}\n</script>`
        })
        writeFile(output, './after.vue')

        return {
          code: output,
        }
      }
    },
  }
  const postPlugin = {
    name: 'vite-plugin-vue-sfc-post-babel',
    enforce: 'post',
    transform(code, id) {
      if (vueReg.test(id)) {
        writeFile(code, './before.js')
        const { code: output, map }
          = babel.transformSync(code, {
            filename: id,
          }) ?? {}
        writeFile(output, './after.js')
        return {
          code: output ?? '',
          map,
        }
      }
    },
  }
  const plugins = []
  if (usePre) {
    plugins.push(prePlugin)
  }
  if (usePost) {
    plugins.push(postPlugin)
  }
  return plugins
}

export default vitePluginVueSFCBabel

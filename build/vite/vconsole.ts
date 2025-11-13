// import { loadEnv } from 'vite'
import VConsole from 'vite-plugin-vconsole'
import { resolve } from 'node:path'

export function createViteVConsole(mode: string = 'dev') {
  // const env = loadEnv(mode, process.cwd())

  // 在dev和test环境下启用VConsole
  const enable = mode === 'dev' || mode === 'test' || mode === 'stage'

  return VConsole({
    entry: resolve('src/main.js'),
    enabled: enable,
    config: {
      maxLogNumber: 1000,
      theme: 'dark',
    },
    // https://github.com/vadxq/vite-plugin-vconsole/issues/21
    dynamicConfig: {
      theme: `document.documentElement.classList.contains('dark') ? 'dark' : 'light'`,
    },
    eventListener: `
      const targetElement = document.querySelector('html'); // 择要监听的元素
      const observerOptions = {
        attributes: true, // 监听属性变化
        attributeFilter: ['class'] // 只监听class属性变化
      };

      // 定义回调函数来处理观察到的变化
      function handleAttributeChange(mutationsList) {
        for(let mutation of mutationsList) {
          if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
            if (window && window.vConsole) {
              window.vConsole.dynamicChange.value = new Date().getTime();
            }
          }
        }
      }

      // 创建观察者实例并传入回调函数
      const observer = new MutationObserver(handleAttributeChange);

      // 开始观察目标元素
      observer.observe(targetElement, observerOptions);

      // 当不再需要观察时，停止观察
      // observer.disconnect();
    `,
  })
}

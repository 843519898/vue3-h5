import { createApp } from 'vue'
import { createHead } from '@unhead/vue'
import { Lazyload } from 'vant'

import App from '@/App.vue'
import router from '@/router/index.js'
import pinia from '@/stores/index.js'
import WxSdkPlugin from '@/plugins/wx-sdk-plugin'
import 'virtual:uno.css'
import '@/styles/app.scss'
import '@/styles/var.scss'
import '@/styles/utils.scss'
import '@/styles/font.scss'
import { i18n } from '@/utils/i18n'

// Vant 桌面端适配
import '@vant/touch-emulator'

/* --------------------------------
Vant 中有个别组件是以函数的形式提供的，
包括 Toast，Dialog，Notify 和 ImagePreview 组件。
在使用函数组件时，unplugin-vue-components
无法自动引入对应的样式，因此需要手动引入样式。
------------------------------------- */
import 'vant/es/toast/style'
import 'vant/es/dialog/style'
import 'vant/es/notify/style'
import 'vant/es/image-preview/style'

const app = createApp(App)
const head = createHead()

console.log(router, 'router')

app.use(head)
app.use(router)
app.use(pinia)
app.use(i18n)
app.use(WxSdkPlugin) // 添加微信SDK插件
app.use(Lazyload, {
  lazyComponent: true,
})

app.mount('#app')

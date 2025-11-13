import {
  defineConfig,
  presetAttributify,
  presetIcons,
  presetMini,
} from 'unocss'

import presetWind3 from '@unocss/preset-wind3'
// https://unocss.dev/presets/rem-to-px
import presetRemToPx from '@unocss/preset-rem-to-px'

const cdnPattern = '~?@cdn\\?(\\w)(\\w)(\\w+)'
const baseUrl = 'https://cdn-static.chanmama.com/sub-module/static-file'

export default defineConfig({
  presets: [
    presetWind3(),
    presetAttributify,
    presetIcons(),
    presetRemToPx({
      baseFontSize: 4,
    }),
    presetMini(),
  ],
  theme: {
    colors: {
      primary: '#FF5628',
    },
  },
  shortcuts: [
    // shortcuts to multiple utilities
    ['btn', 'px-6 py-3 rounded-3 border-none inline-block bg-green-400 text-white cursor-pointer !outline-none hover:bg-green-600 disabled:cursor-default disabled:bg-gray-600 disabled:opacity-50'],
  ],
  postprocess: [
    (util) => {
      try {
        const rule = util.entries[0][1]
        if (typeof rule === 'string') {
          const regex = new RegExp(cdnPattern, 'g')
          const newRule = rule.replace(regex, `${baseUrl}/$1/$2/$3`)
          if (newRule !== rule) {
            util.entries[0][1] = newRule
          }
        }
      }
      catch (e) {
        console.log(e)
      }
    },
  ],
})

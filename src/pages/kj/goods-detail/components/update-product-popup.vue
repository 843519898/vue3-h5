<!--
 * @Author: xuyinquan xuyinquan@chandashi.com
 * @Date: 2024-05-15 17:28:34
 * @LastEditors: xuyinquan xuyinquan@chandashi.com
 * @LastEditTime: 2024-05-16 14:58:17
 * @FilePath: /cmm-selection-wxapp/src/pagesA/goods/components/popup/update-product-popup.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <Popup
    v-model:show="show"
    mode="center"
    :safe-area-inset-bottom="false"
    :close-on-click-overlay="false"
    :round="true"
    @close="onClose"
  >
    <div class="w-630 flex flex-col items-center pt-32">
      <div class="flex items-center">
        <img src="@cdn?e208e35d75ec" class="h-20 w-20" alt="">
        <div class="ml-4 text-16 text-[#1d2129] font-500">
          更新提示
        </div>
      </div>
      <div class="mt-24 text-center text-14 text-[#1d2129] font-400 leading-22">
        您已经申请更新商品数据，请5分钟
      </div>
      <div class="text-center text-14 text-[#1d2129] font-400 leading-22">
        后刷新商品详情页查看
      </div>
      <div class="mb-24 mt-24">
        <div class="h-45 w-265 rounded-8 bg-#ff5628 text-center text-#fff leading-45" @click="onClose">
          我知道了
        </div>
      </div>
    </div>
  </Popup>
</template>

<script>
import { Popup } from 'vant'

export default {
  name: 'UpdateProductPopup',
  components: {
    Popup,
  },
  data() {
    return {
      show: false,
    }
  },
  methods: {
    onOpen() {
      this.show = true
    },
    onClose() {
      this.show = false
    },
  },
}
</script>

<style scoped>
</style>

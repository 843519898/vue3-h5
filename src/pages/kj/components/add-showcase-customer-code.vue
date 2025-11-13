<template>
  <div class="pop-box">
    <van-popup v-model:show="state.show" position="center" round @close="onClose">
      <div class="flex flex-col items-center justify-center pt-24">
        <div class="flex flex-col items-center justify-center px-50 pb-30">
          <img class="h-168 w-168" :src="state.imgUrl" alt="">
          <div class="mt-16 text-12 c-#999">
            请保存二维码，联系小蝉同学
          </div>
        </div>
        <img src="@cdn?a7cb8e752b90" class="absolute right-12 top-12 h-16 w-16" @click="onClose">
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { resolveCDN } from '@/utils/tools.js'

const state = reactive({
  imgUrl: resolveCDN('@cdn?61f1bd8b9895'),
  show: false,
})
const onOpen = (url) => {
  if (url) {
    state.imgUrl = url
  }
  state.show = true
}
const onClose = () => {
  state.show = false
}

defineExpose({
  onOpen,
})
</script>

<style scoped>

</style>

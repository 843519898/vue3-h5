<template>
  <van-popup v-model:show="show" round position="center">
    <div class="w-327 p-24">
      <div class="text-center text-18 text-#111 font-500">
        视频将继续生成
      </div>
      <div class="mt-8 text-center text-14 text-#999 line-height-22">
        可在【我的】-创作记录查看视频生成情况
      </div>
      <van-button type="primary" class="!mt-24 !h-48 !w-full !rounded-8 !border-none !bg-#F2F3F5 !text-16 !text-#4E5969" @click="onClose">
        我知道了
      </van-button>
    </div>
  </van-popup>
</template>

<script setup>
import { sls } from '@/utils/storage.js'
import { useUserStore } from '@/stores/index.js'
import { backPages } from '@/utils/js-bridge.js'

const userStore = useUserStore()
const show = ref(false)
const onOpen = () => {
  show.value = true
  sls(`${userStore.getH5Token()}_JOB_TIP_KEY`, true)
}

const onClose = () => {
  show.value = false
  backPages(userStore)
}

defineExpose({
  onOpen,
})
</script>

<style scoped></style>

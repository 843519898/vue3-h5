<template>
  <van-popup
    v-model:show="show"
    position="center"
    round
    closeable
    :style="{ width: '85%', maxWidth: '340px' }"
  >
    <div class="p-16">
      <div class="text-center text-18 text-[#333] font-600">
        功能说明
      </div>
      <div class="mt-8 text-14 text-[#666] line-height-20">
        &nbsp;&nbsp;&nbsp;&nbsp;去水印功能为蝉快剪提供的第三方工具，仅帮助用户去除视频水印后用于个人欣赏、学习并提升观赏体验，不支持任何商业性使用，请用户合法使用本工具，若用户行为侵害他人合法权益，应自行承担由此产生的法律责任，造成损失的，有权依法向侵权用户索赔。与用户一起营造清朗的网络环境。
      </div>
      <div class="mt-20 flex flex-col items-center justify-center">
        <van-button
          type="primary"
          block
          color="#007AFF"
          class="mb-16 rounded-8"
          @click="onJumpVideo"
        >
          我知道了
        </van-button>
        <div class="mt-8 py-4 text-14 text-[#999]" @click="onClose">
          放弃去水印
        </div>
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { ref } from 'vue'

const emits = defineEmits(['onJumpVideo'])

const show = ref(false)

function onOpen() {
  show.value = true
}

function onClose() {
  show.value = false
}

function onJumpVideo() {
  onClose()
  emits('onJumpVideo')
}

defineExpose({
  onOpen,
})
</script>

<style scoped lang="scss">
// 自定义样式，确保内容在手机上显示良好
.van-popup {
  max-height: 70vh;
  overflow-y: auto;
}
</style>

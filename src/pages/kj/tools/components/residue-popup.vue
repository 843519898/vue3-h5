<template>
  <!-- 使用Vant的Popup组件替代tm-overlay -->
  <VanPopup
    v-model:show="state.show"
    round
    :overlay-style="{ background: 'rgba(0, 0, 0, 0.7)' }"
    :style="{ width: '70%' }"
  >
    <div class="p-20 text-center">
      <div class="text-18 text-[#333] font-bold">
        功能说明
      </div>
      <div class="mt-8 text-14 text-[#666]">
        仅保留近七天内的30个视频
      </div>
      <div class="mt-6 text-14 text-[#666]">
        已保留{{ 30 - state.residueNum }}条，目前剩余
        <span class="text-14 text-[#333] font-medium">{{ state.residueNum }}</span>条
      </div>
      <div
        class="mt-12 flex cursor-pointer items-center justify-center rounded-40 bg-[#007AFF] p-8 text-14 text-white font-semibold"
        style="box-shadow: 0 5px 20px rgba(96, 82, 255, 0.1)"
        @click="onClose"
      >
        我知道了
      </div>
    </div>
  </VanPopup>
</template>

<script setup>
import { reactive } from 'vue'
import { Popup as VanPopup } from 'vant'

const state = reactive({
  show: false,
  residueNum: 30,
})

// 移除TypeScript类型注解，改为纯JavaScript
function onOpen(len) {
  state.residueNum = 30 - len
  state.show = true
}

function onClose() {
  state.show = false
}

defineExpose({
  onOpen,
})
</script>

<style lang="scss" scoped>
// 可以添加额外样式来微调Vant组件
:deep(.van-popup) {
  border-radius: 14px;
}
</style>

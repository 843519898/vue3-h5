<template>
  <van-popup :show="showBeanPopup" :close-on-click-overlay="false" position="center" round @update:show="closePopup">
    <div class="flex flex-col items-center justify-center p-24">
      <div class="text-16 text-#111 font-500">
        {{ title }}
      </div>
      <div class="mb-24 mt-8 text-14 text-#4E5969">
        {{ costDesc }}
      </div>
      <div class="flex items-center justify-center">
        <div
          class="download-btn h-40 w-263 flex flex-col items-center justify-center rounded-8 text-16 text-#fff font-500"
          @click="confirmDownload"
        >
          <span>{{ confirmText }}</span>
          <span v-if="totalRestNum > 0" class="text-10 text-#fff">剩余{{ remainingDownloads }}次</span>
        </div>
      </div>
      <div class="mt-10 flex items-center justify-center text-16 text-#7F7F7F" @click="closePopup">
        取消
      </div>
    </div>
  </van-popup>
</template>

<script setup>
const props = defineProps({
  title: {
    type: String,
    default: '确定下载素材?',
  },
  showBeanPopup: {
    type: Boolean,
    required: true,
  },
  totalRestNum: {
    type: Number,
    default: 0,
  },
  constBean: {
    type: Number,
    default: 0,
  },
  remainingDownloads: {
    type: Number,
    default: 0,
  },
  costDesc: {
    type: String,
    required: true,
  },
  benefitCode: {
    type: String,
    default: '',
  },
  confirmText: {
    type: String,
    default: '立即下载',
  },
})

const emit = defineEmits(['update:showBeanPopup', 'confirm', 'close'])

const confirmDownload = async () => {
  emit('confirm')
  emit('update:showBeanPopup', false)
}

const closePopup = () => {
  emit('update:showBeanPopup', false)
  emit('close')
}
</script>

<style lang="scss" scoped>
.download-btn {
  background: #22262c;
  &:active {
    opacity: 0.8;
  }
}
</style>

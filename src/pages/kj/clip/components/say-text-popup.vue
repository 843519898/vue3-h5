<template>
  <van-popup v-model:show="show" :safe-area-inset-bottom="false" round position="center">
    <div class="w-311 p-24">
      <div class="text-center text-24 text-#1D2129 font-500">
        提取视频文案
      </div>
      <div class="mt-24 h-40 flex items-center border-1 border-#E5E6EB rounded-8 border-solid px-12">
        <van-field v-model="text" :border="false" placeholder="请输入抖音视频链接" />
        <img src="@cdn?37e4a7c5b029" class="ml-12 h-24 w-24" @click="getContent">
      </div>
      <van-button type="primary" class="!mt-24 !h-48 !w-full !rounded-8 !border-none !bg-#22262C !text-16 !text-#A1F74A" @click="onSubmit">
        确定
      </van-button>
      <van-button class="!mt-12 !h-48 !w-full !border-none !text-#86909C" @click="onClose">
        取消
      </van-button>
    </div>
  </van-popup>
</template>

<script setup>
import { getClipboardData } from '@/utils/js-bridge.js'
import { getUnLockVideoText, getVideoText } from '@/api/kuai-jian.js'
import { promiseTimeout } from '@vueuse/core'
import { showLoadingToast } from 'vant'

const emit = defineEmits(['onSelectText'])
const show = ref(false)
const text = ref('')
const videoObj = ref({})
const onOpen = () => {
  show.value = true
}

const onClose = () => {
  show.value = false
  text.value = ''
}

const getContent = () => {
  getClipboardData().then((res) => {
    if (res?.data) {
      text.value = res?.data
    }
  })
}

const toast1 = ref()
const onSubmit = async () => {
  toast1.value = showLoadingToast({
    message: '提取中...',
    duration: 0,
    forbidClick: true,
  })
  const { data: { data, code, errMsg } } = await getUnLockVideoText({
    url: text.value,
  })
  if (code !== 0) {
    toast1.value.close()
    showToast(errMsg)
    return
  }
  videoObj.value = data
  await getText()
}

const getText = async () => {
  const { data: { data, code, errMsg } } = await getVideoText({
    aweme_id: videoObj.value.aweme_id,
    aweme_type: videoObj.value.aweme_type,
  })
  if (code !== 0) {
    showToast(errMsg)
    return
  }
  if (data?.status === 'done') {
    toast1.value.close()
    emit('onSelectText', data?.text)
    onClose()
  }
  else {
    await promiseTimeout(1000)
    await getText()
  }
}

defineExpose({
  onOpen,
})
</script>

<style scoped>

</style>

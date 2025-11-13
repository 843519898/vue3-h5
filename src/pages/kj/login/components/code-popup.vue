<template>
  <van-popup v-model:show="showCenter" round teleport="#app">
    <div class="relative w-311 flex flex-col items-center pb-24 pt-32">
      <img src="@cdn?6b426787fa4b" class="absolute right-16 top-16 h-16 w-16" @click="onClose">
      <div class="text-18 text-#1D2129 font-500">
        扫码添加客服提现
      </div>
      <img src="@cdn?57f99f22cf4f" class="mt-24 h-168 w-168">
      <div
        class="mt-24 h-44 w-168 flex items-center justify-center rounded-full bg-black text-16 text-#FFF font-500"
        @click="onSave"
      >
        保存二维码
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { saveImageLocal } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'

const showCenter = ref(false)
const title = ref('扫码添加客服提现')
const userStore = useUserStore()

const onOpen = (text) => {
  title.value = text ?? '扫码添加客服提现'
  showCenter.value = true
}

const onClose = () => {
  showCenter.value = false
}

const onSave = () => {
  if (userStore?.env.platform === 'web') {
    // 使用 fetch 获取图片数据并强制下载
    fetch('https://cdn-static.chanmama.com/sub-module/static-file/5/7/f99f22cf4f')
      .then(response => response.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = '客服二维码.jpg'
        link.style.display = 'none'
        document.body.appendChild(link)
        link.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(link)
      })
      .catch((err) => {
        console.error('下载图片失败:', err)
        // 可以在这里添加错误提示
      })
  }
  else {
    saveImageLocal(userStore, 'https://cdn-static.chanmama.com/sub-module/static-file/5/7/f99f22cf4f')
  }
}

defineExpose({
  onOpen,
},
)
</script>

<style scoped lang="scss">

</style>

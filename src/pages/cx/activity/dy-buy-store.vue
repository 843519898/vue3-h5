<template>
  <div class="min-h-100vh from-#FF2C68 to-#FFA28C bg-gradient-to-b">
    <div class="relative">
      <img src="@cdn?4a56706cdb92" class="block w-100%">
      <div class="absolute left-0 right-0 top-450">
        <div class="m-auto w-311 border-1.5 border-#FFB9D8 rounded-16 border-solid bg-#FFF px-24 py-32">
          <div class="van-toast--break-word text-14 text-#67093E font-500">
            5uS- 09/07 g@b.nD 按长複➕ ©此条:/ 消息，揩瘩ɎɬǸɒȮƱ搜索，查看活动详情※※Qz9xUbPjM09※※##Qz9xUbPjM09##
          </div>
          <div class="mt-24 flex">
            <van-button
              type="primary"
              size="small"
              class="!flex-1 !border-1 !border-#FE5061 !rounded-50 !border-solid !bg-#FFF"
              @click="copyText('5uS- 09/07 g@b.nD 按长複➕ ©此条:/ 消息，揩瘩ɎɬǸɒȮƱ搜索，查看活动详情※※Qz9xUbPjM09※※##Qz9xUbPjM09##')"
            >
              <img src="@cdn?f7694d2d27ad" class="w-56">
            </van-button>
            <img src="@cdn?00e4c159949f" class="ml-12 w-125" @click="openDouyinApp">
          </div>
        </div>
      </div>
    </div>
    <DyToastPopup ref="dyToastPopupRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { showFailToast } from 'vant'
import { copy2Clipboard, copy2ClipboardDy } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'
import DyToastPopup from '@/pages/cx/activity/components/dy-toast-popup.vue'

const userStore = useUserStore()
const customText = ref('')
const copyStatus = ref(null)
const dyToastPopupRef = ref()

// 复制文本函数
const copyText = async (text, isToast = true) => {
  if (!text || !text.trim()) {
    showFailToast('复制内容不能为空')
    return
  }

  try {
    // 清除之前的状态
    copyStatus.value = null

    // 判断是否在app环境中
    const isInApp = userStore?.env?.platform === 'flutter' || window.flutter_inappwebview || userStore?.env?.platform === 'app'

    // 调用复制函数
    const result = await copy2Clipboard(text, isInApp, userStore)

    console.log('复制结果:', result)

    // 显示成功提示

    if (isToast) {
      dyToastPopupRef.value.onOpen()
    }
    // 清空自定义文本输入框
    if (customText.value.trim() === text.trim()) {
      customText.value = ''
    }
  }
  catch (error) {
    console.error('复制失败:', error)
    showFailToast('复制失败，请重试')
    copyStatus.value = {
      type: 'error',
      message: '❌ 复制失败，请重试',
    }

    // 3秒后清除状态提示
    setTimeout(() => {
      copyStatus.value = null
    }, 3000)
  }
}

// 打开抖音app函数
const openDouyinApp = async () => {
  try {
    const isInWx = userStore?.env?.platform === 'wxMini'

    if (isInWx) {
      await copyText('5uS- 09/07 g@b.nD 按长複➕ ©此条:/ 消息，揩瘩ɎɬǸɒȮƱ搜索，查看活动详情※※Qz9xUbPjM09※※##Qz9xUbPjM09##', isInWx)
    }
    else {
      await copy2ClipboardDy('5uS- 09/07 g@b.nD 按长複➕ ©此条:/ 消息，揩瘩ɎɬǸɒȮƱ搜索，查看活动详情※※Qz9xUbPjM09※※##Qz9xUbPjM09##', true)
    }
  }
  catch (error) {
    console.error('打开抖音失败:', error)
  }
}
</script>

<style scoped lang="scss">

</style>

<template>
  <div class="min-h-100vh bg-top">
    <div>
      <div class="fixed left-0 right-0 top-0 z-50 bg-#6170fd backdrop-blur-sm">
        <div :style="{ height: `${appStatusHeight}px` }" />
        <div class="relative h-44 flex items-center justify-center">
          <img src="@cdn?0b97922c34e9" class="absolute left-12 top-10 h-24 w-24" @click="onBack">
          <span class="text-18 color-white font-500">邀请有礼</span>
        </div>
      </div>
      <div class="h-60" />
      <div class="relative pb-30" :style="{ paddingTop: `${appStatusHeight + 44}px` }">
        <img src="@cdn?d701af49cdeb" class="absolute left-0 right-0 top-0 h-67">
        <div class="button-sha relative ml-32 mr-32 flex flex-col items-center rounded-20 pb-40">
          <div class="relative m-auto h-64 w-64 border-4 border-#FFF rounded-full border-solid -top-30">
            <img :src="avatar" class="h-100% w-100% rounded-full">
          </div>
          <div class="relative flex justify-center -top-10">
            <img src="@cdn?1fe9683683f1" class="h-20">
          </div>
          <div class="flex justify-center text-14 text-#8E8E93 font-400">
            立即分享好友赚佣金
          </div>
          <div class="relative mt-16 h-96 w-240 flex flex-col items-center rounded-12 bg-#2E2E2E">
            <img src="@cdn?7da4a47e13fa" class="absolute right-0 top-0 h-58">
            <div class="mt-12 text-12 text-#FFF font-500">
              {{ nickname }}的邀请码
            </div>
            <div class="mt-16 text-24 text-#6CEEE3 font-700">
              {{ code }}
            </div>
          </div>
          <div class="relative mt-16 h-44 w-200 flex items-center justify-center rounded-full" @click="onShare">
            <img src="@cdn?90a12672aa54" class="absolute bottom-0 left-0 right-0 top-0 z-1 h-44 w-200">
            <img src="@cdn?699267b99b05" class="relative z-10 h-14">
          </div>
          <div class="relative mt-20 h-20 w-100% flex items-center justify-between overflow-hidden px-21">
            <div class="absolute top-0 h-20 w-20 rounded-full bg-#C3DEFF -left-10" />
            <div class="absolute top-0 h-20 w-20 rounded-full bg-#C3DEFF -right-10" />
            <div v-for="item in 23" :key="item" class="h-4 w-4 rounded-full bg-#C3DEFF" />
          </div>
          <div class="mt-20 h-120 w-120 flex items-center justify-center border-2 border-#E5E5EA rounded-12 border-solid">
            <img :src="`data:image/png;base64,${base64}`" class="h-108 w-108">
          </div>
          <img src="@cdn?ab4ad94e05bd" class="mt-16 h-44 w-200" @click="onSave">
        </div>
        <div class="mt-37 flex justify-center">
          <img src="@cdn?a2f3dcdfbc60" class="h-20 w-68">
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/index.js'
import { backPages, onShareLink, saveImageLocal } from '@/utils/js-bridge.js'
import { getPromotionsCode } from '@/api/kuai-jian.js'
import { getCXH5Url } from '@/utils/tools.js'
import QRCode from 'qrcode'

const userStore = useUserStore()

const appStatusHeight = userStore.env.statusBarHeight
const avatar = computed(() => userStore.userInfo?.avatar)
const nickname = computed(() => userStore.userInfo?.nickname)

const code = ref('')
const base64 = ref('')
const url = ref('')

const onBack = () => {
  backPages(userStore)
}

onMounted(() => {
  getApiCode()
})

const getApiCode = async () => {
  const { data: { data } } = await getPromotionsCode()
  code.value = data?.promoter_code ?? ''
  url.value = `${getCXH5Url()}/h5/kj/register?code=${code.value}`
  try {
    // 生成二维码并转换为 base64
    const qrCodeDataUrl = await QRCode.toDataURL(url.value, {
      width: 112,
      margin: 0,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    })
    // 从 data URL 中提取 base64 部分
    base64.value = qrCodeDataUrl.split(',')[1]
  }
  catch (error) {
    console.error('生成二维码失败:', error)
  }
}

const onShare = () => {
  onShareLink(userStore, url.value)
}

const onSave = () => {
  saveImageLocal(userStore, base64.value)
}
</script>

<style scoped lang="scss">
.bg-top {
  background: radial-gradient(158.01% 92.86% at 50% 100%, #c5e1ff 300px, #6170fd 100%);
}
.button-sha {
  background: linear-gradient(180deg, #daf2ff 0%, #ffffff 15.35%);
}
.bg-grad-FFF {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0) 100%);
}
</style>

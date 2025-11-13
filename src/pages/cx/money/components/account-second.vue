<template>
  <div class="mx-12 flex flex-col items-center rounded-8 bg-#FFF py-40">
    <div class="text-16 text-#1D2129 font-500">
      使用微信/支付宝/浏览器扫码验证
    </div>
    <img :src="base64" class="mt-16 h-168 w-168">
    <div class="mt-16 text-center text-12 text-#4E5969 leading-20">
      为了您的资金安全及税务合规要求，<br>
      提现账户需完成实名认证后才可发起提现。
    </div>
    <div v-if="userStore.env.platform !== 'wxMini'" class="mt-16 h-32 w-168 flex items-center justify-center rounded-full bg-#FFF6F0" @click="onSave">
      <img src="@cdn?1fbde7c287d9" class="h-16 w-16">
      <span class="ml-8 text-14 text-#FF5628 font-500">保存二维码</span>
    </div>
    <div v-else class="mt-16 text-center text-14">
      请截图或者长按保存图片后，使用微信/支付宝/浏览器扫码验证
    </div>
    <div class="fixed bottom-0 left-0 right-0 bg-#FFF px-16">
      <div class="h-60 flex items-center">
        <div class="relative h-44 w-100% flex items-center justify-center rounded-full bg-#FF5628 text-14 text-#FFF" @click="onStep">
          下一步
          <div v-if="buttonDisable" class="absolute bottom-0 left-0 right-0 top-0" style="background: rgba(255, 255, 255, 0.6)" />
        </div>
      </div>
      <div class="safe-area-bottom" />
    </div>
  </div>
</template>

<script setup>
import { getCXH5Url } from '@/utils/tools.js'
import QRCode from 'qrcode'
import { saveImageLocal } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'
import { getTempRedirectTokenAPI } from '@/api/user.js'
import { getWithdrawalAccountStatus } from '@/api/money.js'
import { promiseTimeout } from '@vueuse/core'

const props = defineProps({
  uuid: {
    type: String,
    default: '',
  },
})
const emit = defineEmits(['onStepSuccess'])
const userStore = useUserStore()
const url = ref('')
const base64 = ref('')
const buttonDisable = ref(true)
const isUnmounted = ref(false)

onMounted(() => {
  console.log(props.uuid)
  getApiCode()
})

onUnmounted(() => {
  isUnmounted.value = true
})

const getApiCode = async () => {
  try {
    const {
      data: { data, errCode, errMsg },
    } = await getTempRedirectTokenAPI()
    url.value = `${getCXH5Url()}/face-recognition?env=web&uuid=${props.uuid}&cx-temp-token=${data}`
    console.log(url.value)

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
    base64.value = `data:image/png;base64,${qrCodeDataUrl.split(',')[1]}`

    await onGetStatus()
  }
  catch (e) {
    console.log(e)
  }
}

const onGetStatus = async () => {
  try {
    const {
      data: { data, code, msg },
    } = await getWithdrawalAccountStatus({
      uuid: props?.uuid ?? '',
    })
    if (code !== 0) {
      showToast(msg)
      return
    }
    if (data?.verify_status === 3) {
      showToast('验证成功')
      buttonDisable.value = false
    }
    else {
      if (!isUnmounted.value) {
        await promiseTimeout(1000)
        if (!isUnmounted.value) {
          await onGetStatus()
        }
      }
    }
  }
  catch (e) {
    console.log(e)
  }
}

const onSave = () => {
  saveImageLocal(userStore, base64.value)
}

const onStep = () => {
  if (buttonDisable.value) {
    return
  }
  emit('onStepSuccess')
}
</script>

<style scoped lang="scss">

</style>

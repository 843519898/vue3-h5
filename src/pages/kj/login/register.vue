<template>
  <div class="relative min-h-100vh from-#EDF4FF to-#BFD7F6 bg-gradient-to-b">
    <img src="@cdn?981f2d291fde" class="absolute left-0 right-0 top-0 z-1 w-100%">
    <div class="relative z-10">
      <div
        class="fixed left-0 right-0 top-0 z-50 transition-colors duration-300"
        :class="{ 'bg-#FFFFFF': state.isScrolled }"
      >
        <div :style="{ height: `${appStatusHeight}px` }" />
        <div class="relative h-44 flex items-center justify-center">
          <span class="text-18 color-#1C1C1E font-500">0门槛带货 用蝉快剪</span>
        </div>
      </div>
      <div class="py-16" :style="{ paddingTop: `${appStatusHeight + 60}px` }">
        <van-swipe class="my-swipe" :autoplay="3000" indicator-color="white">
          <van-swipe-item>
            <div class="flex justify-center px-12">
              <img src="@cdn?339bfb0edfad" class="w-100%">
            </div>
          </van-swipe-item>
          <van-swipe-item>
            <div class="flex justify-center px-12">
              <img src="@cdn?e6d9caeebdf3" class="w-100%">
            </div>
          </van-swipe-item>
        </van-swipe>
        <div class="mx-12 mt-16 overflow-hidden border-2 border-#FFF rounded-16 border-solid bg-#FFF">
          <div class="h-90 from-#6170FD to-#C5E1FF bg-gradient-to-b">
            <img src="@cdn?ef0145ac44c8" class="relative w-100% -left-22 -top-12">
          </div>
          <div class="relative rounded-16 bg-#FFF px-20 pt-32 -top-12">
            <div class="h-48 flex items-center border-1 border-#E0E0E1 rounded-8 border-solid pl-12">
              <input v-model="state.formData.mobile" placeholder="请输入你的手机号码" class="w-100% border-none text-14">
            </div>
            <div class="mt-16 h-48 flex items-center border-1 border-#E0E0E1 rounded-8 border-solid px-12">
              <input v-model="state.formData.code" placeholder="请输入验证码" class="w-100% border-none text-14">
              <span v-if="!state.timeCount" class="ws-nowrap text-12 text-#007AFF" @click="sendCode">获取验证码</span>
              <span v-else class="flex items-center ws-nowrap text-12 text-#C7C7CC">
                <span>倒计时</span>
                <span class="ml-4">{{ state.timeCount }}s</span>
              </span>
            </div>
            <div class="mt-16 h-48 flex items-center border-1 border-#E0E0E1 rounded-8 border-solid pl-12">
              <input v-model="state.formData.invitationCode" placeholder="请输入邀请码" class="w-100% border-none text-14">
            </div>
            <div
              style="background: radial-gradient(63.85% 112.5% at 50% -12.5%, #636971 0%, #1C1C1E 100%);"
              class="mt-16 h-44 flex items-center justify-center rounded-full"
              @click="onRegister"
            >
              <img src="@cdn?8e2f3f02d942" class="h-16">
            </div>
          </div>
        </div>
        <div class="mt-32 flex items-center justify-center" @click="openCode">
          <img src="@cdn?87561afa9784" class="h-16 w-16">
          <span class="ml-8 text-14 text-#48679E">有问题？点击联系客服</span>
        </div>
      </div>
    </div>
    <CodePopup ref="codePopupRef" />
  </div>
</template>

<script setup>
import { casAuthorize, createCommonToken, sendMessageApi } from '@/api/login.js'
import Captcha from 'web-slide-verify'
import { CaptchaAppId, CaptchaHost } from '@/captcha-config'
import { promiseTimeout } from '@vueuse/core'
import { useUserStore } from '@/stores/index.js'
import CodePopup from '@/pages/kj/login/components/code-popup.vue'

const userStore = useUserStore()
const router = useRouter()

const appStatusHeight = userStore.env.statusBarHeight

const state = reactive({
  isGettingCode: false,
  timeCount: 0,
  isScrolled: false,
  formData: {
    grant_type: 'code',
    mobile: '',
    ticket: '',
    code: '',
    invitationCode: '',
  },
})
const route = useRoute()
const codePopupRef = ref()

onMounted(() => {
  state.formData.invitationCode = route.query?.code ?? ''

  // 监听页面滚动
  const handleScroll = () => {
    state.isScrolled = window.scrollY > 0
  }

  window.addEventListener('scroll', handleScroll)

  // 组件卸载时移除监听器
  onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
  })
})

const sendCode = async () => {
  if (state.isGettingCode)
    return
  state.isGettingCode = true
  try {
    const {
      data: { code: errCode, msg: errMsg },
    } = await sendMessageApi({
      action: 'authorizeWithRegister',
      mobile: state.formData.mobile,
      ticket: state.formData.ticket || 'empty',
      appId: 10055,
    })
    if (errCode === 40101) {
      showCaptcha()
      return
    }

    if (errCode !== 0) {
      showToast(errMsg)
      state.formData.ticket = ''
      return
    }

    state.timeCount = 60
    await countDown()
  }
  catch (e) {
    console.log(e)
  }
  finally {
    state.isGettingCode = false
  }
}

const showCaptcha = () => {
  // eslint-disable-next-line no-new
  new Captcha(CaptchaHost, CaptchaAppId, (data) => {
    if (data.ticket) {
      state.formData.ticket = data.ticket
      sendCode()
    }
  })
}

const countDown = async () => {
  state.timeCount--
  await promiseTimeout(1000)
  if (state.timeCount > 0) {
    await countDown()
  }
}

const onRegister = async () => {
  // 验证手机号格式
  if (!state.formData.mobile) {
    showToast('请输入手机号码')
    return
  }
  if (!/^1[3-9]\d{9}$/.test(state.formData.mobile)) {
    showToast('请输入正确的手机号码')
    return
  }

  // 验证验证码
  if (!state.formData.code) {
    showToast('请输入验证码')
    return
  }

  const {
    data: { data, code: errCode, msg: errMsg },
  } = await casAuthorize({
    appId: 10055,
    code: state.formData.code,
    device: 'PC',
    grant_type: 'code',
    mobile: state.formData.mobile,
  })
  if (errCode !== 0) {
    showToast(errMsg)
  }
  else {
    const casToken = data.token
    const {
      data: {
        data: { token },
        errCode,
        errMsg,
      },
    } = await createCommonToken({
      token: casToken,
      inviter_code: state.formData.invitationCode,
    })
    if (errCode !== 0) {
      showToast(errMsg)
    }
    else {
      showToast('注册成功！正在跳转至APP下载页')
      await promiseTimeout(1000)
      router.push(`/kj/download`)
    }
  }
}

const openCode = () => {
  codePopupRef.value.onOpen('扫码添加客服')
}
</script>

<style scoped lang="scss">
::v-deep .van-swipe {
  .van-swipe__indicators {
    .van-swipe__indicator {
      height: 4px;
      width: 4px;
    }
    .van-swipe__indicator--active {
      width: 12px;
      border-radius: 4px;
      height: 4px;
    }
  }
}
</style>

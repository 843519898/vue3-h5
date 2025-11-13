<template>
  <van-popup v-model:show="state.show" position="center" round>
    <div class="relative h-498 w-339 flex flex-col items-center bg-#fff">
      <img src="@cdn?2992383be4ef" class="absolute right-15 top-15 h-12 w-12" @click="onClose">
      <div class="pt-24 text-20 text-#111 font-500">
        抖音App扫码授权
      </div>
      <div class="mt-17 flex flex-col items-center justify-center text-center text-14 text-#666 leading-24">
        <div>请使用最新版本抖音APP扫码<br>便于成功授权</div>
      </div>

      <div v-if="!state.loading || isError" class="relative mt-18">
        <img
          :src="`data:image/png;base64,${state.code_base_64}`"
          class="h-133 w-133 rounded-10"
          style="box-shadow: 0 0 11px 0 rgb(0 0 0 / 7%)"
        >
        <div v-if="state.remainingTime <= 0 || isError" class="cover flex items-center justify-center">
          <div>
            <img src="@cdn?45d269a3220f" class="h-45 w-45" @click="initTime">
          </div>
        </div>
      </div>
      <div v-else class="mt-18 h-169 w-169 flex items-center justify-center">
        <van-loading color="#FF7752" />
      </div>
      <template v-if="!state.loading && !isError">
        <div v-if="state.remainingTime > 0" class="mt-11 text-14 text-#333">
          （{{ state.remainingTime }}S）后过期
        </div>
        <div v-else class="mt-11 text-14 text-#333">
          二维码已过期
        </div>
      </template>
      <template v-else-if="!state.loading">
        <div class="mt-11 text-14 text-#333">
          授权出错
        </div>
      </template>
      <img src="@cdn?c7eaa8333eee" class="mt-19 h-0.7 w-293">
      <div class="mt-24 w-293">
        <div class="text-14 text-#333 font-500">
          授权后您可以
        </div>
        <div class="mt-12 flex items-center">
          <div class="h-12 w-12 flex items-center justify-center rounded-full bg-#ffe6e6 text-9 text-#ff4744 font-600">
            1
          </div>
          <div class="ml-4 text-12 text-#999">
            同步帐号基础信息以及查看帐号运营数据
          </div>
        </div>
        <div class="mt-12 flex items-center">
          <div class="h-12 w-12 flex items-center justify-center rounded-full bg-#ffe6e6 text-9 text-#ff4744 font-600">
            2
          </div>
          <div class="ml-4 text-12 text-#999">
            发布查看视频列表
          </div>
        </div>
        <div class="mt-12 flex items-center">
          <div class="h-12 w-12 flex items-center justify-center rounded-full bg-#ffe6e6 text-9 text-#ff4744 font-600">
            3
          </div>
          <div class="ml-4 text-12 text-#999">
            获取联盟售卖订单数据
          </div>
        </div>
      </div>
      <!--      <div -->
      <!--        class="mt-24 h-42 w-239 flex-center rounded-27 bg-#ff5628 text-17 font-600 text-#fff" -->
      <!--        style="box-shadow: 0px 0px 3px 0px #ff1d1d inset" -->
      <!--      > -->
      <!--        保存二维码 -->
      <!--      </div> -->
    </div>
  </van-popup>
</template>

<script setup>
import { douOpenCheck, openConnect } from '@/api/goods-detail.js'
import dayjs from 'dayjs'

const emit = defineEmits(['success'])

// 添加 timeout 函数定义
const timeout = ms => new Promise(resolve => setTimeout(resolve, ms))

const state = reactive({
  promiseCb: undefined,
  errCode: undefined,
  codeTs: undefined,
  code_base_64: '',
  state: '',
  loading: false,
  _isDestroyed: undefined,
  show: false,
  remainingTime: 0, // 添加一个响应式的剩余时间变量
})

let timerInterval = null // 用于存储定时器ID

// 创建一个定时器，每秒更新倒计时
const startTimer = () => {
  // 先清除可能存在的定时器
  clearInterval(timerInterval)

  // 立即计算一次剩余时间
  state.remainingTime = getDueTime()

  // 设置定时器，每秒更新一次剩余时间
  timerInterval = setInterval(() => {
    state.remainingTime = getDueTime()

    // 如果时间到了，清除定时器并刷新二维码
    if (state.remainingTime <= 0) {
      clearInterval(timerInterval)
    }
  }, 1000)
}

// 组件卸载前清除定时器
onBeforeUnmount(() => {
  clearInterval(timerInterval)
})

const isError = computed(() => {
  return state.errCode !== 0
})

const onOpen = () => {
  openAuth()
  state.show = true
  return new Promise((resolve) => {
    state.promiseCb = resolve
  })
}

const onClose = ({ isSuccess = false } = {}) => {
  state.show = false
  state.codeTs = null
  clearInterval(timerInterval) // 关闭时清除定时器
  state.promiseCb?.(isSuccess)
}

const openAuth = async () => {
  state.loading = true
  try {
    const {
      data: { data, errCode, errMsg },
    } = await openConnect({ authorized_tiktok_number: 0 })
    state.errCode = errCode
    if (isError.value) {
      showToast(errMsg)
      return
    }
    state.codeTs = dayjs()
    state.code_base_64 = data.code_base_64 ?? ''
    state.state = data?.state
    startTimer() // 开始倒计时定时器
    workTime()
  }
  catch (e) {
    console.log(e)
  }
  finally {
    state.loading = false
  }
}

const workTime = async () => {
  await timeout(1000)
  if (getDueTime() > 0) {
    const res = await getOpenDou()
    state.errCode = res.errCode
    if (isError.value) {
      showToast(res.errMsg)
      return
    }
    if (res.data === 'true') {
      console.log('success')
      emit('success')
      onClose({ isSuccess: true })
      state.codeTs = null
    }
    else {
      await workTime()
    }
  }
}

const getDueTime = () => {
  if (!state.codeTs)
    return 0
  return 60 - dayjs().diff(state.codeTs, 'seconds')
}

const getOpenDou = async () => {
  try {
    const { data } = await douOpenCheck({
      state: state.state,
      authorized_tiktok_number: 11,
    })
    return data
  }
  catch (e) {
    console.log(e)
  }
}

const initTime = async () => {
  if (state.loading)
    return
  state.loading = true
  state.codeTs = null
  await openAuth()
}

defineExpose({
  onOpen,
})
</script>

<style scoped>
.cover {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: rgb(255 255 255 / 90%);
}
</style>

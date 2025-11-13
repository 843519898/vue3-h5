<template>
  <div class="min-h-100vh bg-#FFF">
    <img src="@cdn?6ba080ff4076" class="absolute top-0 z-1 h-242 w-full">
    <div :style="{ height: `${appStatusHeight}px` }" />
    <div class="relative z-10">
      <div
        class="relative"
      >
        <img src="@cdn?1209ae7e474c" class="block w-full">
        <div class="absolute bottom-0 left-0 right-0 top-0 z-10 px-24 pt-85">
          <div class="h-82 flex flex-col justify-between border-2 border-#000 rounded-8 border-solid bg-#FFF">
            <van-field v-model="state.keyword" :border="false" placeholder="丢个抖音热门视频链接、商品链接进来吧" class="!bg-transparent" />
            <div class="flex items-center justify-between px-12 pb-12">
              <div class="flex items-center" @click="getRandomUrl">
                <img src="@cdn?bf33ae0df60c" class="h-16 w-16">
                <span class="ml-4 text-12 text-#333">随机爆款</span>
              </div>
              <img src="@cdn?11d284db6ced" class="h-16 w-16" @click="getContent">
            </div>
          </div>
          <div class="flex justify-center pt-12">
            <van-button
              class="relative !h-44 !w-160 !rounded-8 !border-none !bg-#000 !text-#FFF"
              @click="getUrl"
            >
              <div class="flex items-center text-16 font-600">
                <img src="@cdn?0f5b51b10883" class="mr-4 h-20 w-20">
                <span>一键快剪</span>
              </div>
              <div class="absolute bottom-0 left-0 right-0 top-0" style="background: linear-gradient(180deg, rgba(158, 247, 69, 0) 0%, rgba(158, 247, 69, 0.2) 100%)" />
            </van-button>
          </div>
        </div>
      </div>
    </div>
    <ZoneAction @change-type="changeType" />
    <HomeList ref="homeListRef" @is-login="isLogin" @on-clip-video="onClipVideo" />
    <div v-if="showLogin" class="fixed bottom-30 left-0 right-0 z-1000 px-24">
      <div
        class="relative h-48 flex items-center justify-between border-1 border-#ECFADA rounded-12 border-solid px-16"
        style="background: linear-gradient(264.56deg, rgba(241, 255, 223, 0.5) -14.93%, rgba(229, 250, 208, 0.5) 89.95%);backdrop-filter: blur(30px)"
      >
        <div class="flex items-center">
          <img src="@cdn?43f31ba37f19" class="h-24 w-24">
          <span class="ml-6 text-11 text-#333 font-600">请先登录快剪，解锁更多能力</span>
        </div>
        <van-button
          round class="!h-24 !border-none !bg-#A1F74A !text-12 !text-#111 !font-600"
          @click="onLogin"
        >
          立即登录
        </van-button>
        <img src="@cdn?3f23e036aa29" class="absolute h-16 w-16 -right-4 -top-4" @click="showLogin = false">
      </div>
    </div>
    <HotGoodsVideoPopup ref="hotGoodsVideoPopupRef" />
    <CopyLinkPopup />
  </div>
</template>

<script setup>
import { getCXH5Url } from '@/utils/tools.js'
import ZoneAction from '@/pages/kj/home/components/zone-action.vue'
import HomeList from '@/pages/kj/home/components/home-list.vue'
import { getClipboardData, openRouteLink, userLogin } from '@/utils/js-bridge.js'
import eventBus from '@/utils/global-event-bus.js'
import { useUserStore } from '@/stores/index.js'
import HotGoodsVideoPopup from '@/pages/kj/components/hot-goods-video-popup.vue'
import { getParseUrlToId, getUrlRandom } from '@/api/kuai-jian.js'
import CopyLinkPopup from '@/pages/kj/components/copy-link-popup.vue'
import { showLoadingToast } from 'vant'

// const router = useRouter()
const userStore = useUserStore()
const showLogin = ref(false)
const homeListRef = ref()
const hotGoodsVideoPopupRef = ref()
const appStatusHeight = userStore.env.statusBarHeight
const router = useRouter()
// const { data } = await getToken()
// console.log(data, '1111')
// const userIn = data
const state = reactive({
  keyword: '',
})

// 处理登录回调的方法
const handleLoginCallback = (data) => {
  console.log('登录回调数据:', data)
  // 这里添加登录成功后需要执行的逻辑
  if (data?.errCode === 0) {
    // 登录成功
    showLogin.value = false
    location.reload()
    // 重置页面
    homeListRef.value.onResetPage()
  }
  else {
    // 登录失败处理
    console.error('登录失败:', data)
  }
}

onMounted(() => {
  // 监听登录回调事件
  eventBus.on('userLoginCallback', handleLoginCallback)

  // 监听滚动到van-sticky的事件
  eventBus.on('scrollToSticky', handleScrollToSticky)
})

onUnmounted(() => {
  // 组件卸载时移除事件监听，避免内存泄漏
  eventBus.off('userLoginCallback', handleLoginCallback)
  eventBus.off('scrollToSticky', handleScrollToSticky)
})

// 处理滚动到van-sticky的事件
const handleScrollToSticky = () => {
  // 获取HomeList组件的元素位置
  const homeListElement = homeListRef.value?.$el
  if (!homeListElement)
    return

  // 计算HomeList组件距离页面顶部的位置，减去一点偏移确保sticky效果触发
  const offsetTop = homeListElement.getBoundingClientRect().top + window.pageYOffset + 40

  // 滚动到计算出的位置
  window.scrollTo({
    top: offsetTop,
    behavior: 'smooth',
  })
}

const getUrl = async () => {
  // const userStore = useUserStore()
  // if (!userStore.getH5Token()) {
  //   await userLogin({
  //     callback: 'userLoginCallback', // 添加回调标识
  //   })
  //   return
  // }
  const loading = showLoadingToast({
    message: '加载中...',
    forbidClick: true,
  })
  const { data: { data, code, errMsg } } = await getParseUrlToId({
    url: state.keyword,
  })
  if (code !== 0) {
    showToast(errMsg)
    return
  }
  loading.close()
  onJump(data)
}

const onJump = (data) => {
  if (data?.product_id) {
    hotGoodsVideoPopupRef.value.onOpen({
      GoodsUrl: data?.product_id,
    })
    return
  }
  if (userStore?.env.platform === 'app') {
    openRouteLink(userStore, `${getCXH5Url()}/h5/kj/loading?is_navi=0&aweme_id=${data.aweme_id}&aweme_type=${data.aweme_type}`)
  }
  else {
    router.push(`/kj/loading?aweme_id=${data.aweme_id}`)
  }
}

const onClipVideo = (item) => {
  console.log(item, 'itemitemitem')
  hotGoodsVideoPopupRef.value.onOpen({
    GoodsUrl: item?.product_id_str,
  })
}

const isLogin = () => {
  showLogin.value = true
}

const onLogin = async () => {
  const res = await userLogin({
    callback: 'userLoginCallback', // 添加回调标识
  })
  console.log(res, '登录回调')
}

const getContent = () => {
  getClipboardData().then((res) => {
    console.log(res, 'getClipboardData回调了')
    if (res?.data) {
      state.keyword = res?.data
    }
  })
}

const getRandomUrl = async () => {
  const { data: { data } } = await getUrlRandom()
  state.keyword = data ?? ''
}

const changeType = (type) => {
  homeListRef.value.changeType(type)
}
</script>

<style scoped>
</style>

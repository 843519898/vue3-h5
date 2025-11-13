<template>
  <van-popup v-model:show="state.show" position="bottom" round safe-area-inset-bottom @close="onClose">
    <div class="flex justify-center py-13 text-16 font-500">
      更多剪辑
    </div>
    <img src="@cdn?fa913ec2bcb1" class="absolute right-15 top-15 h-18 w-18" @click="onClose">
    <div class="p-16">
      <div class="flex">
        <div class="relative h-96 flex-1 rounded-8 bg-#22262C px-16 pt-26 text-#FFF" @click="onVideo">
          <div class="text-20 text-#A1F74A font-600">
            剪视频
          </div>
          <div class="mt-4 text-12 text-#5B834D">
            创作商品爆款视频
          </div>
          <img src="@cdn?f2119dd2c9ce" class="absolute right-0 h-92 w-94 -top-14">
        </div>
        <div class="relative ml-8 h-96 w-150 flex-shrink-0 rounded-8 bg-#E5ECF8 px-16 pt-26" @click="onDigitalPeople">
          <div class="text-20 text-#1D2129 font-600">
            数字人
          </div>
          <div class="mt-4 text-12 text-#86909C">
            避免视频同质化
          </div>
          <img src="@cdn?6548d7fa3fd6" class="absolute right-6 top-6 h-45 w-47">
        </div>
      </div>
      <!--      <div class="mt-8 h-60 flex items-center justify-between rounded-8 bg-#F2F3F5 px-16"> -->
      <!--        <div> -->
      <!--          <div class="flex items-center"> -->
      <!--            <span class="text-14 text-#666666 font-600">热点创作</span> -->
      <!--            <img src="@cdn?a37dcc9f18f1" class="h-16 w-16"> -->
      <!--          </div> -->
      <!--          <div class="flex items-center"> -->
      <!--            <img src="@cdn?c59e0fc36c0d" class="h-12 w-12"> -->
      <!--            <span class="ml-4 text-10 text-#999">最新热点相关商品、视频一键剪</span> -->
      <!--          </div> -->
      <!--        </div> -->
      <!--        <img src="@cdn?499ff4911b11" class="h-36 w-47"> -->
      <!--      </div> -->
      <div class="h-50" />
    </div>
  </van-popup>
</template>

<script setup>
import { openRouteLink, userLogin } from '@/utils/js-bridge.js'
import { getCXH5Url } from '@/utils/tools.js'
import { useUserStore } from '@/stores/index.js'

const props = defineProps({
  goodsDetail: {
    type: Object,
    default: () => {},
  },
})
const router = useRouter()
const userStore = useUserStore()
const state = reactive({
  show: false,
})

const onOpen = () => {
  state.show = true
}

const onClose = () => {
  state.show = false
}

const onVideo = () => {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/edit?product_id=${props.goodsDetail?.product_id_ori}`)
  }
  else {
    const productId = props.goodsDetail?.product_id_ori
    openRouteLink(userStore, `kjFlutter://edit?is_navi=0${productId ? `&product_id=${productId}` : ''}&clipScene=SameStyleCut`)
  }
}

const onDigitalPeople = () => {
  if (!userStore.getH5Token()) {
    userLogin({
      callback: 'userLoginCallback', // 添加回调标识
    })
    return
  }
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/digital-people?is_navi=0`)
  }
  else {
    openRouteLink(userStore, `${getCXH5Url()}/h5/kj/digital-people?is_navi=0`)
  }
}

defineExpose({
  onOpen,
})
</script>

<style scoped>

</style>

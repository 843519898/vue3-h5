<template>
  <van-popup v-model:show="state.show" position="center" round>
    <div class="w-311 flex flex-col items-center p-24">
      <div class="text-18 text-#111 font-500">
        一键快剪同款视频
      </div>
      <div class="mt-8 break-all text-14 text-#999">
        检测到您的剪贴板中的{{ title }}{{ link }}是否生成同款爆单视频
      </div>
      <van-button type="primary" class="mt-24 !mt-24 !h-46 !w-263 !rounded-8 !border-none !bg-#22262C !text-16 !text-#A1F74A" @click="onClip">
        一键快剪
      </van-button>
      <div class="mt-12 h-48 w-263 flex items-center justify-center text-16 text-#333 font-500" @click="onClose">
        取消
      </div>
    </div>
  </van-popup>
  <HotGoodsVideoPopup ref="hotGoodsVideoPopupRef" />
</template>

<script setup>
import { getParseUrlToId } from '@/api/kuai-jian.js'
import { useUserStore } from '@/stores/index.js'
import { getClipboardData, openRouteLink } from '@/utils/js-bridge.js'
import { getCXH5Url } from '@/utils/tools.js'
import HotGoodsVideoPopup from '@/pages/kj/components/hot-goods-video-popup.vue'

const state = reactive({
  show: false,
  info: {},
})
const link = ref()
const title = ref()
const hotGoodsVideoPopupRef = ref()
const router = useRouter()
const userStore = useUserStore()

onMounted(() => {
  getClipboardData().then((res) => {
    console.log(res, 'getClipboardData回调了')
    if (res?.data) {
      link.value = res.data
      getUrl()
    }
  })
})

const onOpen = () => {
  state.show = true
}

const onClose = () => {
  state.show = false
}

const getUrl = async () => {
  const { data: { data, code, errMsg } } = await getParseUrlToId({
    url: link.value,
  })
  if (code !== 0) {
    // showToast(errMsg)
    return
  }
  state.info = data
  if (data?.aweme_id) {
    title.value = '视频链接'
    onOpen()
  }
  else if (data?.product_id) {
    title.value = '商品链接'
    onOpen()
  }
}

const onClip = () => {
  if (state.info?.aweme_id) {
    if (userStore?.env.platform === 'app') {
      openRouteLink(userStore, `${getCXH5Url()}/h5/kj/loading?is_navi=0&aweme_id=${state.info?.aweme_id}&aweme_type=${state.info?.aweme_type}`)
    }
    else {
      router.push(`/kj/loading?aweme_id=${state.info.aweme_id}`)
    }
  }
  else if (state.info?.product_id) {
    hotGoodsVideoPopupRef.value.onOpen({
      GoodsUrl: state.info?.product_id,
    })
  }
}
</script>

<style scoped>

</style>

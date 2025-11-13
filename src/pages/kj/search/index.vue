<template>
  <div class="relative min-h-100vh bg-#f7f8fa">
    <van-sticky>
      <div>
        <div class="bg-#FFF" :style="{ height: `${appStatusHeight}px` }" />
        <div class="relative h-44 flex items-center justify-center bg-#FFF text-18 text-#1D2129">
          <img src="@cdn?151fe93fb63d" class="absolute left-16 top-10 h-24 w-24" @click="onBack">
          搜索
        </div>
        <div class="flex items-center bg-#FFF px-12">
          <div class="h-34 flex flex-1 items-center overflow-hidden rounded-full bg-#f7f8fa px-12">
            <img src="@cdn?18f34aedb314" class="h-16 w-16">
            <van-field
              v-model="keyword"
              placeholder="请输入搜索关键词"
              :border="false"
              @keyup.enter="onSearch"
            />
          </div>
          <span class="ml-8 w-44 text-16 text-#86909C" @click="onSearch">搜索</span>
        </div>
        <div class="flex items-center justify-center bg-#FFF">
          <div
            class="relative h-48 flex flex-1 items-center justify-center text-16 font-500"
            :class="[state.current === 0 ? 'text-#22262C' : 'text-#86909C']"
            @click="onTabs(0)"
          >
            商品
            <div v-if="state.current === 0" class="absolute bottom-0 left-0 right-0 h-1 bg-#A5DF2A" />
          </div>
          <div
            class="relative h-48 flex flex-1 items-center justify-center text-16 font-500"
            :class="[state.current === 1 ? 'text-#22262C' : 'text-#86909C']"
            @click="onTabs(1)"
          >
            作品
            <div v-if="state.current === 1" class="absolute bottom-0 left-0 right-0 h-1 bg-#A5DF2A" />
          </div>
        </div>
      </div>
    </van-sticky>
    <div class="p-12">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <div v-if="state.current === 0">
          <GoodsCard v-for="(item, index) in state.goodsList" :key="index" :item="item" @on-clip-video="onClipVideo" />
        </div>
        <div v-else class="grid grid-cols-2 gap-8">
          <VideoCard v-for="(item, index) in state.videoList" :key="index" :item="item" @on-clip-video="onStart" />
        </div>
      </van-list>
    </div>
    <HotGoodsVideoPopup ref="hotGoodsVideoPopupRef" />
  </div>
</template>

<script setup>
import { getGoodsPage, getQueryList } from '@/api/kuai-jian.js'
import GoodsCard from '@/pages/kj/search/components/goods-card.vue'
import VideoCard from '@/pages/kj/search/components/video-card.vue'
import { backPages, openRouteLink } from '@/utils/js-bridge.js'
import { lastNDay } from '@/utils/date'
import HotGoodsVideoPopup from '@/pages/kj/components/hot-goods-video-popup.vue'
import { useUserStore } from '@/stores/index.js'
import { getCXH5Url } from '@/utils/tools.js'

const keyword = ref('')
const loading = ref(false)
const finished = ref(false)
const hotGoodsVideoPopupRef = ref()
const router = useRouter()
const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight

const state = reactive({
  current: 0,
  goodsList: [],
  videoList: [],
  page_info: {
    page: 1,
    size: 10,
  },
})

const onSearch = () => {
  onResetPage()
  getApi()
}

const onTabs = (current) => {
  state.current = current
  onResetPage()
  getApi()
}

const getGoodsApi = async () => {
  loading.value = true
  const { data: { data, code, errMsg } } = await getGoodsPage({
    search_str: keyword.value,
    sort_column: 'base_score',
    order_by: 'desc',
    ...state.page_info,
  })
  if (code !== 0) {
    showToast(errMsg)
    return
  }
  state.goodsList = [...state.goodsList, ...data?.list]
  state.page_info = data?.page_info
  loading.value = false
  finished.value = data?.page_info?.total_page <= data?.page_info?.page
  state.page_info.page += 1
}

const getVideoApi = async () => {
  loading.value = true
  const { data: { data } } = await getQueryList({
    search_str: keyword.value,
    sort: 'product_volume',
    order_by: 'desc',
    start_date: lastNDay(30, true)[0],
    end_date: lastNDay(30, true)[1],
    ...state.page_info,
  })
  state.videoList = [...state.videoList, ...data?.list]
  state.page_info = data?.page_info
  loading.value = false
  finished.value = data?.page_info?.total_page <= data?.page_info?.page
  state.page_info.page += 1
}

const onLoad = () => {
  getApi()
}

const getApi = () => {
  if (state.current === 0) {
    getGoodsApi()
  }
  else {
    getVideoApi()
  }
}

const onResetPage = () => {
  state.page_info = {
    page: 1,
    size: 10,
  }
  state.videoList = []
  state.goodsList = []
  finished.value = false
}

const onClipVideo = (item) => {
  hotGoodsVideoPopupRef.value.onOpen({
    GoodsUrl: item?.product_id_str,
  })
}

const onStart = ({ aweme_id_ori }) => {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/loading?aweme_id=${aweme_id_ori ?? ''}`)
  }
  else {
    openRouteLink(userStore, `${getCXH5Url()}/h5/kj/loading?is_navi=0&aweme_id=${aweme_id_ori ?? ''}`)
  }
}

const onBack = () => {
  backPages(userStore)
}
</script>

<style scoped>
::v-deep .van-cell {
  background: #f7f8fa;
  padding: 0 8px;
}
</style>

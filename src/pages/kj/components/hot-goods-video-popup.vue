<template>
  <van-popup v-model:show="state.show" position="bottom" round safe-area-inset-bottom @close="onClose">
    <div class="pt-12" :class="popupInfo.isCutDigitalPeople ? 'bg-#262626' : 'bg-#fff'">
      <div class="flex justify-start pl-12 text-16" :class="popupInfo.isCutDigitalPeople ? 'text-#E5E6EB' : 'text-#1D2129'">
        {{ popupInfo.title }}
      </div>
      <div class="absolute right-12 top-14 text-14" :class="popupInfo.isCutDigitalPeople ? 'text-#999' : 'text-#666'" @click="onClose">
        <img src="@cdn?61465eb4821f" class="h-24 w-24">
      </div>
      <!-- 带货数字人或商品参照视频排序 -->
      <div v-if="!isNoProductDigitalPeople" class="mt-12 h-28 flex items-center px-12" :class="popupInfo.isCutDigitalPeople ? 'bg-#262626' : 'bg-#fff'">
        <div
          v-for="(item, index) in tab" :key="index" class="mr-8 h-28 flex cursor-pointer items-center justify-center rounded-40 px-12"
          style="background: #F7F8FA;"
          @click="onChangeSort(item)"
        >
          <span class="text-12 text-#1D2129">{{ item.name }}</span>
          <div class="ml-6 flex items-center">
            <div class="flex flex-col items-center justify-center">
              <img
                src="/src/assets/images/arrow-up.svg"
                class="h-7 w-9"
                :style="{ filter: state.sort === item.sort && state.order_by === 'asc' ? 'brightness(0) saturate(100%) invert(11%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(111%) contrast(100%)' : 'brightness(0) saturate(100%) invert(56%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(93%) contrast(93%)' }"
              >
              <img
                src="/src/assets/images/arrow-down.svg"
                class="h-7 w-9"
                :style="{ filter: state.sort === item.sort && state.order_by === 'desc' ? 'brightness(0) saturate(100%) invert(11%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(111%) contrast(100%)' : 'brightness(0) saturate(100%) invert(56%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(93%) contrast(93%)' }"
              >
            </div>
          </div>
        </div>
      </div>
      <!-- 纯数字人爆款视频排序 -->
      <div v-else class="mt-12">
        <FilterVideo ref="filterVideoRef" is-digital-people @change-type="onTypeVideo" />
      </div>
      <div class="h-470 overflow-y-auto px-12 pb-12" :class="[popupInfo.isCutDigitalPeople ? 'bg-#262626' : 'bg-#fff', !isNoProductDigitalPeople ? 'mt-12' : '']">
        <div v-if="!loading && !state.videoList.length" class="flex flex-col items-center justify-center pt-100">
          <img src="@cdn?776930129d75" class="h-140 w-140">
          <div class="mt-12 flex items-center">
            <span class="text-14 text-#999">暂无爆款视频 可</span>
            <span class="ml-4 text-14 text-#111" @click="onJumpEditVideo">手动创作</span>
            <img src="@cdn?5cee566d5be3" class="ml-4 h-16 w-16" @click="onJumpEditVideo">
          </div>
        </div>
        <van-list
          v-else
          v-model:loading="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="onLoad"
        >
          <van-radio-group v-model="checked" max="1" shape="square">
            <div class="grid gap-12" :class="isNoProductDigitalPeople ? 'grid-cols-2' : 'grid-cols-3'">
              <div v-for="(item, index) in state.videoList" :key="index">
                <div v-if="!isNoProductDigitalPeople" class="relative h-149 overflow-hidden rounded-8" @click="checked = item.aweme_id_ori">
                  <van-image :src="solveCdnImgUrlResize(100, item.aweme_cover)" fit="cover" width="100%" class="absolute h-149" />

                  <div class="absolute left-8 top-8 h-18 flex items-center justify-center rounded-20 bg-black bg-opacity-40 px-6 text-10 text-white">
                    {{ formatDuration(item.duration) }}
                  </div>

                  <div class="absolute right-4 top-4 h-16 w-16 flex items-center justify-center">
                    <img v-if="checked === item.aweme_id_ori" src="@cdn?f61b0b46a91d" class="h-16 w-16">
                    <img v-else src="@cdn?915bd031e2e8" class="h-16 w-16">
                  </div>

                  <div class="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center">
                    <div
                      class="h-44 w-44 flex items-center justify-center rounded-full"
                      style="background: rgba(0, 0, 0, 0.2); backdrop-filter: blur(2px);"
                      @click.stop="onJumpDetail(item)"
                    >
                      <img src="@cdn?0a22bdbd8770" class="h-20 w-20">
                    </div>
                  </div>

                  <div
                    class="absolute bottom-0 left-0 right-0 h-52 flex items-end px-8 pb-8 text-white"
                    style="background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.6) 100%);"
                  >
                    <div class="mr-12 flex flex-col">
                      <span class="text-10 opacity-90">销量</span>
                      <span class="mt-2 text-10 font-500">{{ getNumberShow(item.product_volume) }}</span>
                    </div>
                    <div class="flex flex-col">
                      <span class="text-10 opacity-90">点赞</span>
                      <span class="mt-2 text-10 font-500">{{ getNumberShow(item.digg_count) }}</span>
                    </div>
                  </div>
                  <van-radio :name="item.aweme_id_ori" class="!hidden" />
                </div>
                <div v-else class="relative h-208 overflow-hidden rounded-4">
                  <HotVideoItem :show-clip-video="false" :item="item" />
                  <van-radio :name="item.aweme_info.aweme_id_ori" icon-size="16" checked-color="#007AFF" class="kj-checkbox-ui absolute left-12 top-12 !rounded-4" />
                </div>
              </div>
            </div>
          </van-radio-group>
        </van-list>
      </div>
      <div v-if="!popupInfo.isCutDigitalPeople" class="pb-safe-bottom h-68 flex items-center justify-between px-12">
        <van-button
          class="!h-40 !w-120 !border-1 !rounded-48 !bg-#fff !text-14"
          :class="checked ? '!border-#1C1C1E !text-#1C1C1E' : '!border-#E4E4E6 !text-#C7C7CC '"
          @click="onJumpEditVideo"
        >
          手动创作
        </van-button>
        <div class="w-12" />
        <van-button
          type="primary"
          class="flex-1 !h-40 !rounded-48 !border-none !text-14"
          :class="checked ? '!bg-#22262C !text-#fff' : '!bg-#E4E4E6 !text-#C7C7CC'"
          :disabled="!checked"
          @click="onStart"
        >
          <div v-if="!checked" class="flex items-center justify-center">
            <span>一键快剪</span>
          </div>
          <span v-else>一键快剪</span>
        </van-button>
      </div>
      <div v-else class="h-68 flex items-center justify-center px-12">
        <van-button class="!h-48 !w-full !rounded-8 !border-none !text-16 !text-#fff" style="background: linear-gradient(90deg, #3F96FF 0%, #753FFF 100%);" @click="onStart">
          <div class="flex items-center justify-center">
            <span>生成预览视频</span>
          </div>
        </van-button>
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { getQueryList } from '@/api/kuai-jian.js'
import { lastNDay } from '@/utils/date.js'
import { getNumberShow, judgeClient, solveCdnImgUrlResize } from '@/utils/tools.js'
import { openOutLink, openRouteLink } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'
import FilterVideo from '@/pages/kj/home/components/filter-video.vue'
import HotVideoItem from '@/pages/kj/home/components/hot-video-item.vue'

const props = defineProps({
  action: {
    type: String,
    default: () => '',
  },
})
const emit = defineEmits(['select'])

const loading = ref(false)
const finished = ref(false)
const filterVideoRef = ref()
const popupInfo = reactive({
  title: '选择参照的爆款视频',
  isCutDigitalPeople: false, // 是否剪数字人
  videoFetchFunc: null,
})
const state = reactive({
  show: false,
  videoList: [],
  page_info: {
    page: 1,
    size: 9,
  },
  goodsDetail: {},
  sort: 'product_volume',
  order_by: 'desc',
  currentTabIndex: 0,
})

// 纯数字人不带货
const isNoProductDigitalPeople = computed(() => {
  return !!(popupInfo.isCutDigitalPeople && popupInfo.videoFetchFunc)
})

const checked = ref()
const router = useRouter()
const userStore = useUserStore()
const platform = judgeClient()

const tab = [
  {
    name: '销量',
    sort: 'product_volume',
  },
  {
    name: '点赞数',
    sort: 'digg_count',
  },
  {
    name: '评论',
    sort: 'comment_count',
  },
]

const onClose = () => {
  checked.value = ''
  state.videoList = []
  state.page_info = {
    page: 1,
    size: isNoProductDigitalPeople.value ? 10 : 9,
  }
  state.sort = 'product_volume'
  state.order_by = 'desc'
  state.currentTabIndex = 0
  state.goodsDetail = {}
  state.show = false
}

const onOpen = (goodsDetail, isCutDigitalPeople = false, title = '选择参照的爆款视频', videoFetchFunc = null) => {
  popupInfo.isCutDigitalPeople = isCutDigitalPeople

  popupInfo.title = title
  popupInfo.videoFetchFunc = videoFetchFunc
  state.page_info.size = isNoProductDigitalPeople.value ? 10 : 9
  state.goodsDetail = goodsDetail ?? {}
  state.show = true
  getVideoApi()
}

const onLoad = () => {
  getVideoApi()
}

// 用于唯一标识每次请求
let videoRequestId = 0

const onTypeVideo = (query) => {
  state.page_info = {
    page: 1,
    size: 10,
  }
  state.videoList = []
  finished.value = false
  getVideoApi()
}

const getVideoApi = async () => {
  const currentRequestId = ++videoRequestId

  loading.value = true
  const fetchFunc = popupInfo.videoFetchFunc || getQueryList
  let params = {}
  if (popupInfo.videoFetchFunc && popupInfo.isCutDigitalPeople) {
    params = {
      search_str: '',
      sort: 'product_volume',
      order_by: 'desc',
      time: '7d',
      ...(filterVideoRef?.value ? filterVideoRef?.value?.getFilterParams() : {}),
    }
  }
  else {
    params = {
      search_str: state.goodsDetail?.product_id_ori || state.goodsDetail?.GoodsUrl,
      sort: state.sort,
      order_by: state.order_by,
      start_date: lastNDay(30, true)[0],
      end_date: lastNDay(30, true)[1],
    }
  }
  const { data: { data } } = await fetchFunc({
    ...params,
    ...state.page_info,
  })
  // 只有当前请求 id 匹配时才更新数据
  if (currentRequestId === videoRequestId) {
    state.videoList = [...state.videoList, ...data?.list]
    state.page_info = data?.page_info
    loading.value = false
    finished.value = data?.page_info?.total_page <= data?.page_info?.page
    state.page_info.page += 1
  }
  // 否则丢弃结果，不做任何更新
}

const onStart = () => {
  if (!checked.value.length) {
    showToast('请选择视频')
    return
  }
  if (props.action === 'select') {
    emit('select', checked.value)
    return
  }
  const clipScene = popupInfo.isCutDigitalPeople ? 'DigitalPersonCut' : 'HotProductCut'
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/loading?is_navi=0&aweme_id=${checked.value ?? ''}&aweme_type=1&clipScene=${clipScene}&product_id=${state.goodsDetail?.product_id_ori || state.goodsDetail?.GoodsUrl}`)
  }
  else {
    openRouteLink(userStore, `kjFlutter://loading?aweme_id=${checked.value ?? ''}&aweme_type=1&clipScene=${clipScene}&product_id=${state.goodsDetail?.product_id_ori || state.goodsDetail?.GoodsUrl}`)
  }
}

const onJumpDetail = ({ aweme_id_ori }) => {
  openOutLink(userStore, `https://m.douyin.com/share/video/${aweme_id_ori}`)
}

const onChangeSort = (item) => {
  if (state.sort === item.sort) {
    state.order_by = state.order_by === 'desc' ? 'asc' : 'desc'
  }
  else {
    state.sort = item.sort
    state.order_by = 'desc'
  }

  state.videoList = []
  state.page_info.page = 1
  finished.value = false
  getVideoApi()
}

const formatDuration = (ms) => {
  if (!ms)
    return '00:00'
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0')
  const seconds = (totalSeconds % 60).toString().padStart(2, '0')
  return `${minutes}:${seconds}`
}

const onJumpEditVideo = () => {
  const clipScene = popupInfo.isCutDigitalPeople ? 'DigitalPersonCut' : 'HotProductCut'
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/edit`)
  }
  else {
    const productId = state.goodsDetail?.product_id_ori || state.goodsDetail?.GoodsUrl
    openRouteLink(userStore, `kjFlutter://edit?is_navi=0${productId ? `&product_id=${productId}` : ''}&clipScene=${clipScene}`)
  }
}

defineExpose({
  onOpen,
})
</script>

<style scoped>

</style>

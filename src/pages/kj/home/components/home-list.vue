<template>
  <div class="min-h-105vh pt-24">
    <van-sticky :offset-top="0" @scroll="onStickyScroll">
      <div :class="[isSticky ? 'bg-#F5F5F5' : 'from-#FFF to-#F9F9F9 bg-gradient-to-b']">
        <div v-if="isSticky" :style="{ height: `${appStatusHeight}px` }" />
        <div v-if="isSticky" class="search-container px-12" @click="onSearch">
          <div class="h-36 flex items-center rounded-full bg-#FFF px-12">
            <img src="@cdn?5311ed6da7b3" class="h-16 w-16">
            <span class="ml-4 text-14 text-#CCCCCC">请输入关键字</span>
          </div>
        </div>
        <div class="flex items-center">
          <div
            v-for="(item, index) in tabs" :key="index"
            class="relative h-42 w-80 flex flex-shrink-0 items-center justify-center ws-nowrap"
            @click="onTabs(item)"
          >
            <span
              class="relative z-11"
              :class="[state.typeCurrent === item.value ? 'text-16 text-#333 font-500' : 'text-14 text-#999']"
            >{{ item.name }}</span>
            <img v-if="state.typeCurrent === item.value" src="@cdn?800841135bee" class="absolute bottom-8 z-10 h-10 w-58">
          </div>
        </div>
        <div v-if="state.typeCurrent === 0" class="h-40 flex items-center pl-12">
          <div class="container-x-scroll relative h-40 flex flex-1 items-center">
            <div
              v-for="(item, index) in dayList" :key="index"
              class="h-26 w-72 flex flex-shrink-0 items-center justify-center rounded-full text-12"
              :class="[state.dayCurrent === item.value ? 'text-#333 font-500 bg-#FFF' : 'text-#949494']"
              :style="{
                boxShadow: state.dayCurrent === item.value ? '0px 0px 8px 0px #00000005' : 'none',
              }"
              @click="onDayTabs(item)"
            >
              {{ item.name }}
            </div>
          </div>
          <div class="relative h-40 w-82 flex flex-shrink-0 items-center justify-center">
            <van-checkbox
              v-model="checked" shape="square" icon-size="18" checked-color="#A5DF2A" class="kj-checkbox-ui-2 text-12 !text-#2A480C"
              @change="onResetPage"
            >
              有素材
            </van-checkbox>
          </div>
        </div>
        <div v-if="state.typeCurrent === 1">
          <FilterVideo ref="filterVideoRef" @change-type="onTypeVideo" />
        </div>
        <div v-if="state.typeCurrent === 2">
          <FilterHot ref="filterHotRef" @on-type-hot="onTypeHot" />
        </div>
      </div>
    </van-sticky>
    <div class="bg-#F9F9F9">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <div v-if="state.typeCurrent === 0" class="p-12">
          <GoodsCard
            v-for="(item, index) in state.goodsList"
            :key="index"
            :is-person100="false"
            :item="item"
            :volume-name="volumeName"
            @on-clip-video="onClipVideo"
          />
        </div>
        <div v-else-if="state.typeCurrent === 1" class="grid grid-cols-2 gap-8 p-12">
          <HotVideoItem v-for="(item, index) in state.videoList" :key="index" :item="item" @on-clip-video="onClipVideo" />
        </div>
        <div v-else-if="state.typeCurrent === 2" class="pt-8">
          <HotList v-for="(item, index) in state.hotList" :key="index" :item="item" :index="index" @on-detail="onDetailHot" />
        </div>
      </van-list>
    </div>
    <HotDetailPopup ref="hotDetailPopupRef" />
  </div>
</template>

<script setup>
import { getHotspot, getMaterialList, productRank } from '@/api/kuai-jian.js'
import GoodsCard from '@/pages/kj/search/components/goods-card.vue'
import { openRouteLink, userLogin } from '@/utils/js-bridge.js'
import { getCXH5Url } from '@/utils/tools.js'
import { ref } from 'vue'
import { useUserStore } from '@/stores/index.js'
import FilterHot from '@/pages/kj/home/components/filter-hot.vue'
import HotList from '@/pages/kj/home/components/hot-list.vue'
import HotDetailPopup from '@/pages/kj/home/components/hot-detail-popup.vue'
import FilterVideo from '@/pages/kj/home/components/filter-video.vue'
import HotVideoItem from '@/pages/kj/home/components/hot-video-item.vue'

const emit = defineEmits(['isLogin', 'onClipVideo'])
const loading = ref(false)
const finished = ref(false)
const isSticky = ref(false)
const filterHotRef = ref()
const filterVideoRef = ref()
const router = useRouter()
const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight
const hotDetailPopupRef = ref()
const checked = ref(true)

const state = reactive({
  typeCurrent: 0,
  dayCurrent: 2,
  goodsList: [],
  videoList: [],
  hotList: [],
  page_info: {
    page: 1,
    size: 10,
  },
  hotQueryParams: {
    type: '3',
    date_type: '1',
    category_id: '-1',
    rank_type: '1',
  },
})

const volumeName = computed(() => {
  const obj = {
    1: '昨日销量',
    2: '近3日销量',
    3: '近7日销量',
    4: '近90日销量',
    5: '去年同期销量',
  }
  return obj[state.dayCurrent]
})

const onTabs = (item) => {
  state.typeCurrent = item.value
  onResetPage()
}

const onDayTabs = (item) => {
  state.dayCurrent = item.value
  onResetPage()
}

const onLoad = () => {
  getListApi()
}

const getListApi = () => {
  if (state.typeCurrent === 0) {
    getDyRank()
  }
  else if (state.typeCurrent === 1) {
    getVideoApi()
  }
  else if (state.typeCurrent === 2) {
    getHotList()
  }
}

const getDyRank = async () => {
  loading.value = true
  const { data: { data, code, errMsg } } = await productRank({
    need_recommend_reason: 1,
    rank_type: state.dayCurrent,
    ...state.page_info,
    need_material: checked.value ? 1 : 0,
  })
  if (code === 40005) {
    loading.value = false
    finished.value = true
    emit('isLogin')
    return
  }
  if (code !== 0) {
    showToast(errMsg)
    return
  }
  state.goodsList = [...state.goodsList, ...data?.list]
  console.log(state.goodsList, 'state.goodsList')

  state.page_info = data?.page_info
  loading.value = false
  finished.value = data?.page_info?.total_page <= data?.page_info?.page
  state.page_info.page += 1
}

const getVideoApi = async () => {
  loading.value = true
  const { data: { data, code, errMsg } } = await getMaterialList({
    search_str: '',
    sort: 'product_volume',
    order_by: 'desc',
    time: '7d',
    ...state.page_info,
    ...(filterVideoRef?.value ? filterVideoRef?.value?.getFilterParams() : {}),
  })
  if (code !== 0) {
    showToast(errMsg)
    return
  }
  state.videoList = [...state.videoList, ...data?.list]
  state.page_info = data?.page_info
  loading.value = false
  finished.value = data?.page_info?.totalPage <= data?.page_info?.page
  state.page_info.page += 1
}

const getHotList = async () => {
  loading.value = true
  const { data: { data, code, errMsg } } = await getHotspot({
    ...state.hotQueryParams,
    page: `${state.page_info.page}`,
    size: `${state.page_info.size}`,
  })
  if (code !== 0) {
    showToast(errMsg)
    return
  }
  console.log(1)
  state.hotList = [...state.hotList, ...data]
  loading.value = false
  finished.value = true
  console.log(loading)
}

const onResetPage = () => {
  state.page_info = {
    page: 1,
    size: 10,
  }
  state.videoList = []
  state.goodsList = []
  state.hotList = []
  finished.value = false
  getListApi()
}

const onSearch = () => {
  const userStore = useUserStore()
  if (!userStore.getH5Token()) {
    userLogin({
      callback: 'userLoginCallback', // 添加回调标识
    })
    return
  }
  if (userStore?.env.platform === 'app') {
    openRouteLink(userStore, `${getCXH5Url()}/h5/kj/search?is_navi=0`)
  }
  else {
    router.push(`/kj/search`)
  }
}

const onClipVideo = (item) => {
  console.log(item)
  emit('onClipVideo', item)
}

const onDetailHot = (item) => {
  hotDetailPopupRef.value.onOpen(item, filterHotRef.value.typeIndex, filterHotRef.value.getFilterParams())
}

const onTypeHot = (query) => {
  state.hotQueryParams = query
  onResetPage()
}

const onTypeVideo = (query) => {
  onResetPage()
}

const dayList = [
  {
    name: '昨日新兴',
    value: 1,
  },
  {
    name: '3日潜力',
    value: 2,
  },
  {
    name: '7日热销',
    value: 3,
  },
  {
    name: '持续好货',
    value: 4,
  },
  {
    name: '历史同期',
    value: 5,
  },
]

const tabs = [
  {
    name: '爆单商品',
    value: 0,
  },
  {
    name: '爆款视频',
    value: 1,
  },
  {
    name: '营销热点',
    value: 2,
  },
]

// 监听sticky组件的滚动事件
const onStickyScroll = (params) => {
  // 当搜索栏开始置顶时(fixed为true)，应用动画效果
  isSticky.value = params.isFixed
}

const changeType = (type) => {
  state.typeCurrent = type
  onResetPage()
}

// 公开方法
defineExpose({
  onResetPage,
  getStickyPosition: () => {
    // 可以返回van-sticky组件的位置信息，如果需要更精确控制
    return document.querySelector('.van-sticky')?.getBoundingClientRect()
  },
  changeType,
})
</script>

<style lang="scss" scoped>
.search-container {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

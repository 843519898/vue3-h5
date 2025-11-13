<template>
  <van-popup v-model:show="show" safe-area-inset-bottom round position="bottom" @close="onClose">
    <div class="relative px-12">
      <div class="h-48 flex items-center justify-center text-16 text-#323233 font-500">
        相关视频
      </div>
      <img src="@cdn?1572acf3e5c7" class="absolute right-16 top-13 h-22 w-22" @click="onClose">
      <div class="h-33 flex items-center rounded-8 bg-#F5F7F9 px-12">
        <div class="text-12 text-#666">
          选题热点
        </div>
        <div class="ml-12 text-12 text-#333 font-500">
          {{ itemDetail.title }}
        </div>
      </div>
      <div class="h-41 flex items-center justify-end">
        <div class="text-12 text-#666">
          点赞数排序
        </div>
        <img src="@cdn?9c94f2bec2a2" class="ml-2 h-8 w-8">
      </div>
      <div class="h-550 overflow-y-auto">
        <van-list
          v-model:loading="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="onLoad"
        >
          <div class="grid grid-cols-2 gap-8 p-12">
            <HotVideoCard v-for="(item, index) in state.videoList" :key="index" :item="item" />
          </div>
        </van-list>
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { getHotspotDetail } from '@/api/kuai-jian.js'
import HotVideoCard from '@/pages/kj/home/components/hot-video-card.vue'

const show = ref(false)
const itemDetail = ref({})
const loading = ref(false)
const finished = ref(false)
const typeIndex = ref('')
const searchParams = ref({})
const state = reactive({
  videoList: [],
  page_info: {
    page: 1,
    size: 10,
  },
})
const onOpen = (item, index, search) => {
  console.log(search, 'search')
  searchParams.value = search
  typeIndex.value = index
  itemDetail.value = item
  show.value = true
  getHotDetail(item)
}

const onClose = () => {
  show.value = false
  state.videoList = []
  state.page_info = {
    page: 1,
    size: 10,
  }
}

const getHotDetail = async (item) => {
  loading.value = true
  let params = {}
  if (typeIndex.value === '3') {
    params = {
      category_id: searchParams.value.category_id - 0 || -1,
      create_time_filter: -1,
      date_type: searchParams.value.date_type - 0,
      sort: 'digg_count',
      video_tag: '',
      title: item.title,
      promote_type: 1,
      search_type: 12,
    }
  }
  else if (typeIndex.value === '4') {
    params = {
      category_id: searchParams.value.category_id - 0 || -1,
      create_time_filter: -1,
      date_type: searchParams.value.date_type - 0,
      index: item.rank,
      industry_clue_category_first: '',
      sort: 'digg_count',
      video_tag: '',
      title: item.title,
      promote_type: 1,
      search_type: 3,
    }
  }
  else if (typeIndex.value === '2') {
    params = {
      create_time_filter: -1,
      hot_inner_type: searchParams.value.date_hour_type - 0 || 0,
      hot_type: 1,
      date_type: searchParams.value.date_hour_type !== '1' ? 1 : 0,
      index: item.rank,
      sort: 'digg_count',
      video_tag: '',
      title: item.title,
      search_type: 1,
    }
  }
  else if (typeIndex.value === '1') {
    params = {
      create_time_filter: -1,
      hot_inner_type: searchParams.value.date_hour_type - 0 || 0,
      hot_type: 2,
      index: item.rank,
      sort: 'digg_count',
      video_tag: '',
      title: item.title,
      search_type: 1,
    }
  }
  const { data: { data, code, errMsg } } = await getHotspotDetail({
    ...params,
    ...state.page_info,
  })
  if (code !== 0) {
    showToast(errMsg)
    return
  }
  state.videoList = [...state.videoList, ...data?.data?.list]
  state.page_info = data?.data?.page_info
  loading.value = false
  finished.value = data?.data?.page_info?.totalPage <= data?.data?.page_info?.page
  state.page_info.page += 1
}

const onLoad = () => {
  getHotDetail(itemDetail.value)
}

defineExpose({
  onOpen,
})
</script>

<style scoped>

</style>

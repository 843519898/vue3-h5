<template>
  <div class="container">
    <!-- 固定顶部导航栏 -->
    <div class="fixed left-0 right-0 top-0 z-50 bg-white">
      <div :style="{ height: `${appStatusHeight}px` }" />
      <div class="relative h-44 flex items-center justify-center">
        <img src="@cdn?09c9ddd01821" class="absolute left-0 h-24 w-24" @click="onBack">
        <div class="text-18 text-#1D2129">
          创作记录
        </div>
      </div>
    </div>
    <!-- 占位空间，避免内容被固定导航栏遮挡 -->
    <div :style="{ height: `${appStatusHeight + 44}px` }" />
    <van-pull-refresh v-model="refreshLoading" style="min-height: 100vh;" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <div class="grid grid-cols-3 gap-4 md:grid-cols-2 sm:grid-cols-1">
          <div v-for="item in list" :key="item.id" class="relative rounded-lg" @click="onTaskDetail(item)">
            <div class="absolute left-8 top-8 text-12 text-white">
              {{ formatDate(item.create_time) }}
            </div>
            <img v-if="item.status !== 'RUNNING' && item.preview_url" :src="item.preview_url" class="h-168 w-full object-cover">
            <img v-else src="@cdn?aefa0552dbe2" class="h-168 w-full object-cover">
            <div v-if="item.status !== 'COMPLETED'" class="absolute bottom-12 left-8">
              <div v-if="item.result === 'FAILED'" class="h-24 flex items-center justify-center rounded-4 px-8 text-12 text-#C2F60E" style="background: rgba(58, 58, 58, 0.90)">
                失败
              </div>
              <div v-else class="h-24 flex items-center justify-center rounded-4 px-8 text-12 text-#C2F60E" style="background: rgba(58, 58, 58, 0.90)">
                {{ stageMap[item.stage] }}
              </div>
            </div>
            <div v-if="item.status === 'COMPLETED'" class="absolute bottom-12" :class="!item.video_url ? 'left-8' : 'left-30'">
              <div v-if="!item.video_url || item.result === 'FAILED'" class="h-24 flex items-center justify-center rounded-4 px-8 text-12 text-#C2F60E" style="background: rgba(58, 58, 58, 0.90)">
                失败
              </div>
              <div v-else class="h-24 w-54 flex items-center justify-center rounded-4 bg-#F7F8FA text-12 text-#1D2129">
                发布
              </div>
            </div>
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/index.js'
import { backPages, openRouteLink } from '@/utils/js-bridge.js'
import { getUserDigitalTaskList } from '@/api/kuai-jian.js'
import { getDetailInfo } from '@/api/goods-detail.js'
import { showToast } from 'vant'

const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight

const stageMap = {
  QUEUING: '排队中',
  PRE_PROCESSING: '预处理',
  PRE_PROCESSED: '预处理完成',
  WAITING_DIGITAL_HUMAN: '等待数字人合成',
  DIGITAL_HUMAN_PROCESSING: '数字人合成中',
  DIGITAL_HUMAN_PROCESSED: '数字人已合成',
  FINAL_INTEGRATION: '数据整合中',
  COMPLETED: '已完成',
}

const list = ref([])
const refreshLoading = ref(false)
const loading = ref(false)
const finished = ref(false)
const pageInfo = reactive({
  last_id: '',
  page_size: 10,
})

const onBack = () => {
  backPages(userStore)
}

const onLoad = async () => {
  try {
    const { data: { data, code, msg } } = await getUserDigitalTaskList(pageInfo)
    list.value = list.value.concat(data)
    loading.value = false
    if (data.length === 0) {
      finished.value = true
    }
    else {
      pageInfo.last_id = data[data.length - 1].task_id
    }
    refreshLoading.value = false
  }
  catch (e) {
    console.error(e)
  }
}

// 格式化日期 日期形式为时间戳1745218772000 格式化成只获取年月日
const formatDate = (timestamp) => {
  const date = new Date(+timestamp)
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${month}月${day}日`
}

const onTaskDetail = async (item) => {
  try {
    if (item.status === 'RUNNING') {
      showToast('数字人正在生成中，请稍后再试')
      return
    }
    if (!item.video_url) {
      showToast('数字人生成失败，请重新生成')
      return
    }

    const params = {
      video_url: item.video_url,
      title: item.title,
      can_back_last_page: true,
    }
    if (item.product_id) {
      const { data: { data, code, msg } } = await getDetailInfo({
        product_id: item.product_id,
      })
      params.good_info = data
    }
    else {
      params.good_info = {}
    }

    const queryParams = new URLSearchParams({
      video_url: params.video_url,
      clipScene: 'DigitalPersonCut',
      product: JSON.stringify(params.good_info),
      title: params.title,
      material: JSON.stringify([]),
      digital_model_id: item.digital_model_id,
      task_id: item.task_id,
    }).toString()

    console.log(queryParams, 'queryParams')

    openRouteLink(userStore, `kjFlutter://editVideo?${queryParams}`)
  }
  catch (e) {
    console.error(e)
  }
}

const onRefresh = () => {
  list.value = []
  finished.value = false
  pageInfo.last_id = ''
  if (loading.value) {
    return
  }
  onLoad()
}
</script>

<style scoped>
.container {
  min-height: 100vh;
}
</style>

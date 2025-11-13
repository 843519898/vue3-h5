<template>
  <div class="material-detail-page" :style="{ '--status-bar-height': `${appStatusHeight - 1}px` }">
    <div
      :style="{ height: `${appStatusHeight}px` }"
      class="fixed left-0 right-0 top-0 z-9999 w-full bg-#fff"
    />
    <van-nav-bar
      left-arrow placeholder fixed
      title="素材详情"
      class="material-header z-1000"
      @click-left="onClickBack"
    />
    <div :style="{ height: `${appStatusHeight}px` }" />
    <div class="flex flex-col">
      <div class="relative aspect-video overflow-hidden bg-black">
        <template v-if="videoData.video_info">
          <video
            controls
            autoplay
            controlsList="nodownload"
            class="h-full w-full"
            :poster="videoData.video_info.cover_url"
            :src="videoData.video_info.video_url"
          />
          <van-icon
            name="play-circle-o"
            class="absolute left-1/2 top-1/2 transform text-16 text-white -translate-x-1/2 -translate-y-1/2"
          />
        </template>
        <template v-else>
          <div class="h-full w-full flex items-center justify-center">
            <van-loading type="spinner" color="#ffffff" size="22" />
            <span class="ml-2 text-14 text-white">视频加载中...</span>
          </div>
        </template>
      </div>
      <!-- 商品信息 -->
      <GoodsItem :item="videoData.product_info || {}" :img-style="{ width: '70px', height: '70px' }" />
      <div class="tabs-container">
        <van-tabs
          v-model:active="current"
          :line-width="18"
          :line-height="4"
          :border="false"
          color="#FF5628"
          title-active-color="#FF5628"
          title-inactive-color="#333333"
          @change="onTabChange"
        >
          <van-tab v-for="(item, index) in tabList" :key="index" :title="item.name" :name="index" />
        </van-tabs>
      </div>
      <!-- 分镜素材 -->
      <StoryboardMaterial
        v-if="tabList[current].value === 'storyboardMaterial'"
        :tag-info="videoData.tag_info"
        :base-info="videoData.base_info"
        :product-id="videoData.product_info?.product_id"
        :remain-downloads="remainingDownloads"
        @downloaded="getMaterialDownloadCount"
      />
      <ImageMaterial
        v-if="tabList[current].value === 'imageMaterial'"
        :tag-info="videoData.image_tag_info"
        :base-info="videoData.base_info"
        :product-id="videoData.product_info?.product_id"
        :remain-downloads="remainingDownloads"
        @downloaded="getMaterialDownloadCount"
      />
      <InspirationMaterial
        v-if="tabList[current].value === 'materialInspiration'"
        :similar-goods-video="similarGoodsVideo"
        :sell-points="sellPoints"
        :loading="loadingInspiration"
      />
      <ThrowGuidance
        v-if="tabList[current].value === 'throwGuidance'"
        :fans-data-analyse-data="fansDataAnalyseData"
        :loading="loadingThrowGuidance"
      />
    </div>
  </div>
</template>

<script setup>
import StoryboardMaterial from './components/storyboard-material.vue'
import ImageMaterial from './components/image-material.vue'
import InspirationMaterial from './components/inspiration-material.vue'
import ThrowGuidance from './components/throw-guidance.vue'
import GoodsItem from '@/pages/kj/tools/components/goods-item.vue'
import { fansDataAnalyse, getMaterialDownloadCount, getMaterialVideoDetail, materialInspiration, productIntro } from '@/api/material'
import { showToast } from 'vant'
import { useUserStore } from '@/stores/index.js'
import { backPages } from '@/utils/js-bridge.js'

const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight

const router = useRouter()
const route = useRoute()
const current = ref(0)
const similarGoodsVideo = ref([])
const sellPoints = ref('')
const fansDataAnalyseData = ref({})
const hasFansData = ref(false)
const remainingDownloads = ref(0)

// 根据material_type动态设置tabList
// 初始化material_type和标签设置
const initMaterialTypeAndTabs = () => {
  // 如果没有material_type，从路由参数获取
  if (!material_type.value && route.query.material_type) {
    material_type.value = route.query.material_type.toString()
  }
  else if (!material_type.value) {
    // 如果路由中也没有，设置为默认值
    material_type.value = '2' // 默认为分镜素材
  }

  // 设置初始选中项
  current.value = 0
}

// 获取商品视频口播、标题、同款热门视频
const getMaterialInspiration = async () => {
  try {
    const productId = videoData.value.product_info?.product_id
    console.log('获取创意灵感数据, productId:', productId)

    if (!productId) {
      console.warn('缺少product_id，无法获取创意灵感数据')
      similarGoodsVideo.value = []
      return { data: { aweme_info: [] } }
    }

    const { data: response } = await materialInspiration({ product_id: productId })
    console.log('获取到创意灵感数据:', response)

    // 同款商品热门视频 - 确保数据有效
    if (response.data && Array.isArray(response.data.aweme_info)) {
      similarGoodsVideo.value = response.data.aweme_info
      console.log('处理后的创意灵感数据长度:', similarGoodsVideo.value.length)
    }
    else {
      console.warn('创意灵感数据结构异常:', response.data)
      similarGoodsVideo.value = []
    }

    return response
  }
  catch (error) {
    console.error('🚀 ~ getMaterialInspiration ~ error:', error)
    similarGoodsVideo.value = []
    return { data: { aweme_info: [] } }
  }
}

// 获取商品热门卖点
const getProductIntro = async () => {
  try {
    const { data: response } = await productIntro({ product_id: videoData.value.product_info?.product_id })
    sellPoints.value = response.data.sell_point
  }
  catch (error) {
    console.log('🚀 ~ getProductIntro ~ error:', error)
  }
}

// 获取粉丝画像 用户投流指导
const getFansDataAnalyse = async () => {
  try {
    const { data: response } = await fansDataAnalyse({ promotion_id: videoData.value.product_info?.product_id })
    fansDataAnalyseData.value = response.data

    // 检查是否有粉丝数据
    const hasData = response.data && (
      (response.data.gender && (response.data.gender.female > 0 || response.data.gender.male > 0))
      || (response.data.age && response.data.age.length > 0)
      || (response.data.province && response.data.province.length > 0)
      || (response.data.city && response.data.city.length > 0)
    )
    hasFansData.value = hasData

    return response
  }
  catch (error) {
    console.log('🚀 ~ getFansDataAnalyse ~ error:', error)
    // showToast('获取粉丝画像数据失败')
    hasFansData.value = false
    return error
  }
}

// 计算属性，依赖于hasFansData
const tabList = computed(() => {
  // 基础标签
  const tabs = [
    { name: '创意灵感', value: 'materialInspiration' },
  ]

  // 只有在有粉丝数据时才显示投流指导标签
  if (hasFansData.value) {
    tabs.push({ name: '投流指导', value: 'throwGuidance' })
  }

  // 根据material_type添加对应的素材标签
  if (material_type.value === '2') {
    // 分镜素材
    tabs.unshift({ name: '分镜素材', value: 'storyboardMaterial' })
  }
  else if (material_type.value === '3') {
    // 图文素材
    tabs.unshift({ name: '图文素材', value: 'imageMaterial' })
  }
  else {
    // 默认情况下，显示分镜素材
    tabs.unshift({ name: '分镜素材', value: 'storyboardMaterial' })
  }

  console.log(tabs, 'tabs')

  return tabs
})

const material_tg_id = ref('')
const material_type = ref('')
const videoData = ref({})

// 空数据加载状态
const loadingInspiration = ref(false)
const loadingThrowGuidance = ref(false)

const onTabChange = (index) => {
  const tab = tabList.value[index]
  if (tab.value === 'materialInspiration') {
    // 设置加载状态
    loadingInspiration.value = true

    // 并行请求数据
    Promise.all([
      getMaterialInspiration(),
      getProductIntro(),
    ]).then(([inspirationResult, introResult]) => {
      // 处理结果，只有当请求成功后才清空旧数据
      // 这样可以避免在加载过程中显示空数据状态
      similarGoodsVideo.value = inspirationResult?.data?.aweme_info || []
      sellPoints.value = introResult?.data?.sell_point || ''
    }).catch((error) => {
      console.error('获取创意灵感数据失败:', error)
      // 如果出错，确保清空数据
      similarGoodsVideo.value = []
      sellPoints.value = ''
    }).finally(() => {
      // 稍后结束加载状态，提供更好的视觉过渡
      setTimeout(() => {
        loadingInspiration.value = false
      }, 300)
    })
  }
  else if (tab.value === 'throwGuidance') {
    // 设置加载状态
    loadingThrowGuidance.value = true
    setTimeout(() => {
      loadingThrowGuidance.value = false
    }, 300)
  }
}

// 素材推广详情
const getDetailData = async () => {
  try {
    // 先检查是否有粉丝数据
    await getFansDataAnalyse()
    const {
      data: { data, errCode, errMsg },
    } = await getMaterialVideoDetail({
      material_tg_id: material_tg_id.value,
      material_type: material_type.value,
    })

    console.log(data, 'data')

    if (errCode !== 0) {
      showToast(errMsg)
      return
    }
    videoData.value = data
  }
  catch (e) {
    console.log(e)
  }
}

onMounted(async () => {
  getDownloadCount()
  material_tg_id.value = route.query.material_tg_id
  material_type.value = route.query.material_type
  await getDetailData()
  // 获取数据
  getFansDataAnalyse()

  // 如果当前选中的是投流指导，但没有数据，自动切换到创意灵感
  if (tabList.value[current.value]?.value === 'throwGuidance' && !hasFansData.value) {
    // 找到创意灵感的索引
    const inspirationIndex = tabList.value.findIndex(tab => tab.value === 'materialInspiration')
    if (inspirationIndex >= 0) {
      current.value = inspirationIndex
    }
  }
  initMaterialTypeAndTabs()
})

const onClickBack = () => {
  backPages(userStore)
}

const getDownloadCount = async () => {
  const { data } = await getMaterialDownloadCount()
  remainingDownloads.value = data?.total || 0
}
</script>

<style lang="scss" scoped>
/* 动态设置固定导航栏的top值 */
:deep(.van-nav-bar--fixed) {
  top: var(--status-bar-height, 0px) !important;
  z-index: 999;
}
.material-detail-page {
  min-height: 100vh;
  background: var(--van-gray-1);
  :deep(.van-nav-bar .van-icon) {
    color: #333;
    font-size: 22px;
  }
  :deep(.van-nav-bar__title) {
    color: #333;
    font-weight: 500;
  }

  .tabs-container {
    background-color: #fff;
    :deep(.van-tabs__wrap) {
      height: 45px;
    }

    :deep(.van-tab) {
      font-size: 14px;
      flex: none;
      width: 80px;
    }

    :deep(.van-tab--active) {
      font-size: 16px;
    }
  }
}
</style>

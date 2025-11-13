<template>
  <div class="bg-#fff pb-70">
    <!-- 二级tab筛选 -->
    <div class="secondary-tabs px-12 pb-6 pt-10">
      <div class="flex">
        <div
          v-for="(tab) in sortedTags"
          :key="tab.tag_id"
          class="secondary-tab relative mr-30 text-center"
          :class="{ active: secondaryTab === tab.tag_id }"
          @click="switchSecondaryTab(tab.tag_id)"
        >
          <span>{{ tab.tag_name }}</span>
          <span v-if="getTabMaterialCount(tab.tag_id) > 0" class="badge absolute h-16 w-16 flex items-center justify-center rounded-full bg-red-500 text-10 text-white -right-8 -top-6">
            {{ getTabMaterialCount(tab.tag_id) }}
          </span>
        </div>
      </div>
    </div>

    <!-- 素材展示区域 - 使用vant list支持上拉加载 -->
    <van-list
      v-model:loading="loading"
      :finished="finished"
      finished-text=" "
      class="px-12"
      @load="onLoad"
    >
      <!-- 加载状态 -->
      <div v-if="isLoadingData && currentTabMaterials.length === 0" class="grid grid-cols-3 gap-12 py-12">
        <div v-for="i in 9" :key="i" class="h-160 w-full flex items-center justify-center rounded-6 bg-#f0f0f0">
          <van-loading color="#ddd" size="24px" />
        </div>
      </div>

      <!-- 空状态显示 -->
      <div v-else-if="!isLoadingData && currentTabMaterials.length === 0" class="empty-state flex flex-col items-center justify-center py-40">
        <img src="@cdn?05dfff74e227" class="mb-16 w-120" alt="暂无数据">
        <p class="text-center text-16 text-#999">
          暂无相关图片素材
        </p>
      </div>

      <!-- 素材展示 -->
      <div v-else class="grid grid-cols-3 gap-12 py-12">
        <VideoThumbnail
          v-for="(item, index) in currentTabMaterials"
          :key="index"
          type="image"
          :thumbnail="item.image"
          :size-content="item.size"
          :selected="item.selected"
          selectable
          @click="toggleMaterialSelect(index)"
        />
      </div>
    </van-list>

    <!-- 底部操作栏 -->
    <div class="fixed bottom-0 left-0 right-0 z-100 w-full flex items-center justify-center bg-white p-12">
      <!-- <div
        class="mr-10 h-48 w-90 flex items-center justify-center rounded-8 bg-#F2F3F5 text-#4E5969"
      >
        <div class="flex items-center justify-center text-14">
          <img src="@cdn?11e406933286" class="mr-4 h-18 w-18">
          <span>更多</span>
        </div>
      </div> -->
      <div
        class="mr-10 h-48 w-90 flex flex-col items-center justify-center rounded-8 bg-#F2F3F5 text-center text-#4E5969"
        @click="handleDownloadClick"
      >
        <div v-if="totalRestNum > 0" class="flex flex-col text-14">
          <span>{{ isDownloading ? '下载中...' : '下载' }}</span>
          <div class="mt-2 flex items-center justify-center text-10 text-#86909C">
            <span>剩余{{ remainingDownloads }}次</span>
          </div>
        </div>
        <div v-else-if="remainDownloads > 0" class="flex items-center justify-center text-14">
          <span>下载</span>
        </div>
        <div v-else class="flex items-center justify-center text-14">
          <img src="@cdn?4f6744c07012" class="mr-2 h-14 w-14">
          <span>{{ constBean }} 下载</span>
        </div>
      </div>
      <div
        class="h-48 flex flex-1 flex-col items-center justify-center rounded-8 bg-#22262C text-center"
        @click="handleOneClickCut"
      >
        <div class="text-16 text-white font-600">
          一键成片
        </div>
      </div>
    </div>

    <!-- 下载进度弹窗 -->
    <van-overlay
      :show="showDownloadDialog"
      :lock-scroll="true"
      :z-index="9999"
      @click="!isDownloading && closeDownloadDialog()"
    >
      <div class="h-full flex items-center justify-center px-20">
        <div class="download-dialog max-w-300 w-full rounded-12 bg-white p-24">
          <div class="mb-20 text-center text-18 text-#333 font-600">
            {{ isDownloading ? '正在下载图片' : downloadStatus === 'success' ? '下载完成' : '下载失败' }}
          </div>

          <!-- 总体进度 -->
          <div class="mb-16">
            <div class="mb-8 flex justify-between text-14 text-#666">
              <span>总进度</span>
              <span>{{ downloadProgress.completed }}/{{ downloadProgress.total }}</span>
            </div>
            <van-progress
              :percentage="downloadProgress.total > 0 ? Math.round((downloadProgress.completed / downloadProgress.total) * 100) : 0"
              :show-pivot="false"
              stroke-width="8"
              color="#FF5628"
            />
          </div>

          <!-- 当前下载文件信息 -->
          <div v-if="isDownloading && currentDownloadFile" class="mb-16">
            <div class="mb-8 text-14 text-#666">
              当前下载: {{ currentDownloadFile.name }}
            </div>
            <div class="mb-8 flex justify-between text-12 text-#999">
              <span>{{ currentDownloadFile.downloadedSize }} / {{ currentDownloadFile.totalSize }}</span>
              <span>{{ currentDownloadFile.progress || 0 }}%</span>
            </div>
            <van-progress
              :percentage="currentDownloadFile.progress || 0"
              :show-pivot="false"
              stroke-width="6"
              color="#FF5628"
            />
          </div>

          <!-- 下载列表 -->
          <div class="max-h-200 overflow-y-auto">
            <div
              v-for="(item, index) in downloadList"
              :key="index"
              class="mb-12 flex items-center justify-between rounded-8 bg-#f8f9fa p-12"
            >
              <div class="flex flex-1 items-center">
                <van-icon
                  :name="item.status === 'completed' ? 'success' : item.status === 'error' ? 'cross' : 'clock-o'"
                  :color="item.status === 'completed' ? '#07c160' : item.status === 'error' ? '#ee0a24' : '#969799'"
                  size="16"
                  class="mr-8"
                />
                <span class="flex-1 truncate text-14 text-#333">{{ item.name }}</span>
              </div>
              <span class="text-12 text-#999">{{ item.size }}</span>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="mt-20 flex gap-12">
            <van-button
              v-if="!isDownloading"
              block
              color="#22262C"
              class="!text-#fff"
              @click="closeDownloadDialog"
            >
              {{ downloadStatus === 'success' ? '完成' : '关闭' }}
            </van-button>
            <van-button
              v-if="isDownloading"
              block
              type="default"
              @click="cancelDownload"
            >
              取消下载
            </van-button>
          </div>
        </div>
      </div>
    </van-overlay>
    <HotGoodsVideoPopup ref="hotGoodsVideoPopupRef" />

    <CostBeanPopup
      v-model:show-bean-popup="showBeanPopup"
      title="确定下载素材?"
      confirm-text="立即下载"
      :total-rest-num="totalRestNum"
      :const-bean="constBean"
      :remaining-downloads="remainingDownloads"
      :cost-desc="costDesc"
      :benefit-code="ProductImageMaterialDownload"
      @confirm="downloadVideos"
    />
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { showToast } from 'vant'
import VideoThumbnail from './video-thumbnail.vue'
import { getMaterialVideoList } from '@/api/material'
import { getfilesize } from '@/utils/tools'
import { getDetailInfo } from '@/api/goods-detail.js'
import HotGoodsVideoPopup from '@/pages/kj/components/hot-goods-video-popup.vue'
import { getBeanBalance, getBenefitByCode } from '@/api/kuai-jian'
import { useUserStore } from '@/stores/index.js'
import { ProductImageMaterialDownload } from '@/pages/kj/enum/code'
import { downloadFile } from '@/utils/js-bridge'
import CostBeanPopup from '@/pages/kj/components/cost-bean-popup.vue'

const props = defineProps({
  tagInfo: {
    type: Array,
    default: () => [],
  },
  baseInfo: {
    type: Object,
    default: () => {},
  },
  productId: {
    type: String,
    default: '',
  },
  remainDownloads: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['downloaded'])

const route = useRoute()
const userStore = useUserStore()

// 列表加载状态
const loading = ref(false)
const finished = ref(false)
const isLoadingData = ref(false)
const currentPage = ref(1)
const PAGE_SIZE = 9
const isLoadingMore = ref(false) // 防止重复加载的标志
const totalBeanValue = ref(0) // 总蝉豆余额
const showBeanPopup = ref(false)
const totalRestNum = ref(0)
// 下载相关状态
const isDownloading = ref(false)
const showDownloadDialog = ref(false)
const downloadStatus = ref('') // 'success', 'error', ''
const downloadProgress = ref({ completed: 0, total: 0 })
const downloadList = ref([])
const currentDownloadFile = ref(null)
const downloadController = ref(null) // 用于取消下载

// 计算剩余下载次数
const remainingDownloads = computed(() => {
  const beanCostPerDownload = +userStore.getBeanQuantityByCode(ProductImageMaterialDownload)
  if (beanCostPerDownload <= 0)
    return 0
  return Math.floor(totalBeanValue.value / beanCostPerDownload)
})

const costDesc = computed(() => {
  if (totalRestNum.value > 0) {
    return `下载图片素材将会消耗 1 下载次数`
  }
  return `下载图片素材将会消耗 ${constBean.value} 蝉豆`
})

// 排序后的标签数据
const sortedTags = computed(() => {
  if (!props.tagInfo || props.tagInfo.length === 0) {
    return []
  }
  return [...props.tagInfo].sort((a, b) => a.display_order - b.display_order)
})

// 二级标签相关数据
const secondaryTab = ref(null)
const hotGoodsVideoPopupRef = ref()

// 每个标签的素材选择状态
const materialSelections = ref({})

const constBean = computed(() => {
  return +userStore.getBeanQuantityByCode(ProductImageMaterialDownload)
})

// 获取素材数据
const fetchMaterialData = async (tagId, page = 1, isReset = false) => {
  // 如果正在加载中，不再重复请求
  if (isLoadingMore.value)
    return

  try {
    // 设置加载状态，但不清空现有数据，避免闪烁
    isLoadingData.value = true
    isLoadingMore.value = true // 设置加载中标志

    // 获取路由中的material_type参数
    const materialType = route.query.material_type || 0

    // 从baseInfo中获取material_id
    const materialId = props.baseInfo?.material_id || ''

    const params = {
      material_type: materialType,
      material_id: materialId,
      tag_id: tagId,
      page,
      size: PAGE_SIZE,
    }

    const { data: response } = await getMaterialVideoList(params)

    // 处理返回的数据
    const newMaterials = response.data.list.map(item => ({
      image: item.cover_url || 'https://img01.yzcdn.cn/vant/cat.jpeg',
      selected: false,
      size: getfilesize(item.photo_size || 0),
      originalData: item, // 保存原始数据以备后用
    }))

    // 判断是否还有更多数据
    const totalCount = response.data.page_info?.total_count || 0

    // 处理翻页逻辑 - 只有当有数据时才更新现有数据
    if (isReset || !materialSelections.value[tagId]) {
      materialSelections.value[tagId] = newMaterials
    }
    else {
      materialSelections.value[tagId] = [...materialSelections.value[tagId], ...newMaterials]
    }

    const loadedCount = materialSelections.value[tagId].length
    finished.value = loadedCount >= totalCount
  }
  catch (error) {
    console.error('获取素材数据失败:', error)
    showToast('获取素材数据失败，请稍后再试')
    finished.value = true
  }
  finally {
    // 添加小延迟，使过渡更平滑
    setTimeout(() => {
      loading.value = false
      isLoadingData.value = false
      isLoadingMore.value = false // 重置加载标志
    }, 300)
  }
}

// 监听 tagInfo 变化，重新初始化数据
watch(() => props.tagInfo, (value) => {
  if (value && value.length > 0) {
    // 默认选中第一个标签
    secondaryTab.value = value[0].tag_id
    // 重置加载状态
    finished.value = false
    currentPage.value = 1
    // 获取第一个标签的数据
    fetchMaterialData(value[0].tag_id, 1, true)
  }
}, { deep: true })

// 监听 baseInfo 变化
watch(() => props.baseInfo, () => {
  // 如果已经有选中的标签，刷新数据
  if (secondaryTab.value) {
    finished.value = false
    currentPage.value = 1
    fetchMaterialData(secondaryTab.value, 1, true)
  }
}, { deep: true })

// 在组件挂载时初始化数据
onMounted(() => {
  if (props.tagInfo && props.tagInfo.length > 0) {
    secondaryTab.value = props.tagInfo[0].tag_id
    fetchMaterialData(props.tagInfo[0].tag_id, 1, true)
  }
})

// 当前选中标签的素材
const currentTabMaterials = computed(() => {
  if (!secondaryTab.value || !materialSelections.value[secondaryTab.value]) {
    return []
  }
  return materialSelections.value[secondaryTab.value]
})

// 获取指定标签的选中数量
const getTabMaterialCount = (tagId) => {
  if (!materialSelections.value[tagId]) {
    return 0
  }
  return materialSelections.value[tagId].filter(item => item.selected).length
}

// 切换二级标签
const switchSecondaryTab = (tagId) => {
  if (secondaryTab.value === tagId)
    return

  secondaryTab.value = tagId
  // 重置加载状态
  finished.value = false
  currentPage.value = 1

  // 如果没有数据，则加载数据
  if (!materialSelections.value[tagId] || materialSelections.value[tagId].length === 0) {
    fetchMaterialData(tagId, 1, true)
  }
}

// 加载更多数据
const onLoad = () => {
  // 如果已完成或正在加载，则不再触发
  if (finished.value || isLoadingMore.value) {
    loading.value = false
    return
  }

  if (secondaryTab.value) {
    currentPage.value += 1
    fetchMaterialData(secondaryTab.value, currentPage.value)
  }
  else {
    loading.value = false
    finished.value = true
  }
}

// 切换当前标签素材的选中状态
const toggleMaterialSelect = (index) => {
  if (currentTabMaterials.value[index]) {
    currentTabMaterials.value[index].selected = !currentTabMaterials.value[index].selected
  }
}

// 计算所有选中的图片数量
const selectedCount = computed(() => {
  let count = 0
  // 遍历所有标签的素材
  Object.values(materialSelections.value).forEach((materials) => {
    count += materials.filter(item => item.selected).length
  })
  return count
})

// 计算所有选中的图片总大小
const selectedSize = computed(() => {
  let totalSize = 0
  // 遍历所有标签的素材
  Object.values(materialSelections.value).forEach((materials) => {
    totalSize += materials
      .filter(item => item.selected)
      .reduce((total, item) => total + item.originalData.video_size, 0)
  })
  return totalSize > 0 ? getfilesize(totalSize) : '0B'
})

// 在组件挂载时初始化数据
onMounted(async () => {
  if (props.tagInfo && props.tagInfo.length > 0) {
    secondaryTab.value = props.tagInfo[0].tag_id
    fetchMaterialData(props.tagInfo[0].tag_id, 1, true)
  }

  try {
    const { data: totalBean } = await getBeanBalance()
    totalBeanValue.value = totalBean.total || 0
  }
  catch (error) {
    console.error('获取蝉豆余额失败:', error)
    totalBeanValue.value = 0
    showToast('获取蝉豆余额失败')
  }
})

// 格式化文件大小
const formatFileSize = (bytes) => {
  return getfilesize(bytes)
}

// 从URL提取文件名
const getFileNameFromUrl = (url, videoName = '') => {
  try {
    // 如果有video_name，优先使用
    if (videoName) {
      return videoName
    }
    // 从URL中提取文件名
    const urlObj = new URL(url)
    const pathname = urlObj.pathname
    const filename = pathname.substring(pathname.lastIndexOf('/') + 1)
    return filename || `video_${Date.now()}.mp4`
  }
  catch {
    return `video_${Date.now()}.mp4`
  }
}

// 下载单个文件
const downloadSingleFile = async (video, index) => {
  const fileName = getFileNameFromUrl(video.url, video.originalData?.video_name)

  // 更新当前下载文件信息
  currentDownloadFile.value = {
    name: fileName,
    totalSize: video.size,
    downloadedSize: '0B',
    progress: 0,
  }

  let downloadSuccess = false
  let progressInterval = null

  try {
    // 创建模拟进度的Promise
    const progressPromise = new Promise((resolve) => {
      let progress = 0
      progressInterval = setInterval(() => {
        // 模拟进度，但最多只到95%，留5%给实际完成时
        if (progress < 95) {
          // 开始快，后面慢
          const increment = Math.max(1, (95 - progress) / 10)
          progress += increment

          // 更新进度
          currentDownloadFile.value.progress = Math.round(progress)
          const downloadedBytes = Math.round((progress / 100) * video.originalData.video_size)
          currentDownloadFile.value.downloadedSize = formatFileSize(downloadedBytes)
        }
      }, 200)
    })

    // 存储interval ID用于取消
    downloadController.value = progressInterval

    // 调用实际下载
    const res = await downloadFile({ url: video.url, filename: fileName })
    console.log(res, '下载完成结果')
    downloadSuccess = res.success

    // 清除进度模拟
    if (progressInterval) {
      clearInterval(progressInterval)
    }

    // 如果下载成功，更新到100%
    if (downloadSuccess) {
      currentDownloadFile.value.progress = 100
      currentDownloadFile.value.downloadedSize = video.size
      downloadList.value[index].status = 'completed'
      downloadProgress.value.completed += 1
      return Promise.resolve()
    }
    else {
      showToast(res.message || '下载失败')
      // 下载失败
      downloadList.value[index].status = 'error'
      return Promise.reject(new Error('下载失败'))
    }
  }
  catch (error) {
    // 清除进度模拟
    if (progressInterval) {
      clearInterval(progressInterval)
    }
    console.error('下载出错:', error)
    downloadList.value[index].status = 'error'
    return Promise.reject(error)
  }
}

// 批量下载图片
const downloadVideos = async () => {
  // 如果正在下载，不执行
  if (isDownloading.value) {
    return
  }

  // 收集所有选中的图片
  const selectedVideos = []
  Object.values(materialSelections.value).forEach((materials) => {
    selectedVideos.push(...materials.filter(item => item.selected))
  })

  if (selectedVideos.length === 0) {
    showToast('请选择要下载的图片')
    return
  }

  // 检查选择数量限制
  if (selectedVideos.length > 10) {
    showToast('最多只能同时下载10个图片')
    return
  }

  await getBenefitByCode({
    code: ProductImageMaterialDownload,
  })

  // 初始化下载状态
  isDownloading.value = true
  showDownloadDialog.value = true
  downloadStatus.value = ''
  downloadProgress.value = { completed: 0, total: selectedVideos.length }

  // 初始化下载列表
  downloadList.value = selectedVideos.map(video => ({
    name: getFileNameFromUrl(video.url, video.originalData?.video_name),
    size: video.size,
    status: 'pending', // pending, downloading, completed, error
  }))

  try {
    // 逐个下载图片文件
    for (let i = 0; i < selectedVideos.length; i++) {
      if (!isDownloading.value) {
        // 如果用户取消了下载
        break
      }

      downloadList.value[i].status = 'downloading'

      try {
        await downloadSingleFile(selectedVideos[i], i)
        // 添加短暂延迟，避免下载过快造成浏览器卡顿
        await new Promise(resolve => setTimeout(resolve, 500))
      }
      catch (error) {
        console.error(`下载第${i + 1}个图片失败:`, error)
        downloadList.value[i].status = 'error'
      }
    }

    // 下载完成
    downloadStatus.value = downloadProgress.value.completed === selectedVideos.length ? 'success' : 'error'

    if (downloadStatus.value === 'success') {
      showToast('所有图片下载完成！')
    }
    else {
      showToast(`下载完成：成功${downloadProgress.value.completed}个，失败${selectedVideos.length - downloadProgress.value.completed}个`)
    }
  }
  catch (error) {
    console.error('下载过程出错:', error)
    downloadStatus.value = 'error'
    showToast('下载失败，请稍后重试')
  }
  finally {
    isDownloading.value = false
    currentDownloadFile.value = null
    downloadController.value = null
  }
}

// 取消下载
const cancelDownload = () => {
  if (downloadController.value) {
    // 如果是AbortController，取消fetch请求
    if (downloadController.value.abort) {
      downloadController.value.abort()
    }
    // 如果是定时器，清除定时器
    else if (typeof downloadController.value === 'number') {
      clearInterval(downloadController.value)
    }
  }
  isDownloading.value = false
  currentDownloadFile.value = null
  downloadController.value = null
  downloadStatus.value = 'error'
  showToast('下载已取消')
}

// 关闭下载弹窗
const closeDownloadDialog = () => {
  if (!isDownloading.value) {
    downloadStatus.value = ''
    downloadList.value = []
    downloadProgress.value = { completed: 0, total: 0 }
    showDownloadDialog.value = false

    emit('downloaded')
  }
}

// 一键成片
const handleOneClickCut = async () => {
  const { data: { data, code, msg } } = await getDetailInfo({
    product_id: props.productId,
  })
  console.log(data)
  hotGoodsVideoPopupRef.value.onOpen(data)
}

// 处理下载按钮点击
const handleDownloadClick = () => {
  // 检查是否有选中的素材
  if (selectedCount.value === 0) {
    showToast('请先选择要下载的素材')
    return
  }
  // 检查是否有下载次数 有则直接下载
  if (props.remainDownloads === 0) {
    showToast('下载次数不足')
    return
  }
  if (props.remainDownloads > 0) {
    downloadVideos()
    return
  }
  // 显示确认弹窗
  showBeanPopup.value = true
}
</script>

<style lang="scss" scoped>
.secondary-tabs {
  overflow-x: auto;
  white-space: nowrap;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */

  &::-webkit-scrollbar {
    display: none; /* Chrome, Safari, Opera */
  }

  .secondary-tab {
    flex-shrink: 0;
    height: 26px;
    padding: 0 10px;
    margin-right: 10px;
    font-size: 12px;
    color: #333;
    background: rgb(242, 242, 242);
    border-radius: 15px;
    display: flex;
    align-items: center;
    justify-content: center;

    &.active {
      color: #ff5628;
      font-weight: 500;
      background: rgb(255, 231, 225);
    }
  }

  .badge {
    min-width: 16px;
    height: 16px;
    background-color: #ff5628;
    border-radius: 8px;
    color: white;
    font-size: 10px;
    text-align: center;
  }
}

.skeleton-item {
  position: relative;
  height: 0;
  padding-bottom: 56.25%; /* 16:9 宽高比 */
  overflow: hidden;
  min-height: 160px; /* 确保最小高度与 VideoThumbnail 一致 */
}

.skeleton-shimmer {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.06) 0%, rgba(0, 0, 0, 0.12) 50%, rgba(0, 0, 0, 0.06) 100%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

// 下载弹窗样式
.download-dialog {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  position: relative;
  z-index: 10000;

  .van-progress {
    :deep(.van-progress__portion) {
      border-radius: 4px;
    }
  }
}

// 下载列表项样式
.download-list-item {
  transition: all 0.3s ease;

  &:hover {
    background-color: #f0f0f0;
  }
}

// 文件状态图标动画
.status-icon {
  transition: all 0.3s ease;
}

// 当前下载文件的呼吸动画
.current-download {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
  100% {
    opacity: 1;
  }
}

// 渐变色文字样式
.gradient-text {
  background: linear-gradient(90deg, #c2f60e 0%, #7affdf 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  color: transparent;
}
</style>

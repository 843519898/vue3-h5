<template>
  <div class="relative min-h-[100vh] bg-#f7f8fa" :style="{ '--status-bar-height': `${appStatusHeight - 1}px` }">
    <div
      :style="{ height: `${appStatusHeight}px` }"
      class="fixed left-0 right-0 top-0 z-999 w-full bg-#fff"
    />
    <van-config-provider :theme-vars="themeVars">
      <van-nav-bar
        title="去水印详情"
        :border="false"

        placeholder left-arrow fixed
        @click-left="backPages(userStore)"
      />
    </van-config-provider>
    <div :style="{ height: `${appStatusHeight}px` }" />
    <div class="relative bg-white px-12 pb-16 pt-16">
      <div class="text-14 text-[#000]" @click="onCopyTitle">
        <span>{{ state.videoDetail.aweme_title || state.videoDetail.title }}</span>
        <span class="ml-4">
          <img src="@cdn?2867fd83bd8b" class="h-15 w-15 translate-y-[3px]">
        </span>
      </div>
      <div class="mt-5 text-12 text-[#999]">
        <span>
          发布时间：{{
            state.videoDetail.aweme_type === '2'
              ? '--'
              : formatTime(
                state.videoDetail.create_time * 1000 || state.videoDetail.aweme_time * 1000,
                'YYYY-MM-DD',
              )
          }}
        </span>
        <span class="ml-32">点赞数：{{ getNumberShow(state.videoDetail.digg_count) }}</span>
      </div>
    </div>
    <div v-if="isShowGoods" class="box-border w-full bg-[#f5f5f5] p-12 -mb-12">
      <div v-if="state.videoDetail.product.jx_status === 2">
        <GoodsItem :item="state.videoDetail.product" :add-source="78" />
      </div>
      <div v-else>
        <SimilarGoodsItem :item="state.videoDetail.product" />
      </div>
    </div>
    <template v-if="isShowVideo">
      <div class="video-container mt-12">
        <video
          ref="videoPlayer"
          controlsList="nodownload"
          :src="state.videoDetail.aweme_url"
          class="video-player"
          controls
          autoplay
          preload="auto"
          @click="togglePlay"
        >
          您的浏览器不支持 HTML5 视频播放
        </video>
        <div v-if="false" class="video-controls">
          <div class="progress-bar">
            <div class="progress" :style="{ width: `${progress}%` }" />
          </div>
        </div>
      </div>
    </template>
    <div v-else class="relative" style="height: 500px">
      <van-image
        :src="state.videoDetail.cover"
        fit="cover"
        class="h-full w-full blur"
      />
      <div
        class="absolute inset-0 flex flex-col items-center justify-center"
        style="z-index: 10; background: rgba(0, 0, 0, 0.7)"
      >
        <div class="ld-ripple">
          <div />
          <div />
        </div>
        <div class="mt-5 text-16 text-white font-500">
          去水印中... <span v-if="state.time > 0">预计{{ state.time }}秒</span>
        </div>
        <van-button
          class="mt-40 h-37 w-92"
          color="rgba(245,245,245,0.8)"
          round
          size="small"
          @click="onGoBack"
        >
          <span class="text-12 text-[#666] font-600">取消去水印</span>
        </van-button>
      </div>
    </div>
    <div v-if="isShowVideo" class="safe-area-bottom bottom-button z-20 bg-white" style="height: 100px;">
      <div class="box-border h-100 flex items-center justify-center py-10">
        <van-button
          v-if="isShowTakeBtn"
          color="#007AFF"
          round plain
          size="normal"
          class="!h-38 !w-90"
          style="margin-right: 12px;"
          @click="onFuncButton"
        >
          <span class="text-14 text-[#007AFF]">提取文案</span>
        </van-button>
        <van-button
          plain
          color="#007AFF"
          round
          size="normal"
          class="!h-38 !w-90"
          style="margin-right: 12px;"
          @click="onCopyLink('复制链接成功')"
        >
          <span class="text-14 text-[#007AFF]">复制链接</span>
        </van-button>
        <van-button
          type="primary"
          class="!h-38 !w-90"
          color="#007AFF"
          round
          size="normal"
          @click="onSaveVideo(state.videoDetail.aweme_url)"
        >
          <span class="text-14 text-white">保存相册</span>
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { closeToast, showToast } from 'vant'
import { formatTime, getCXH5Url, getNumberShow } from '@/utils/tools.js'
import { downloadRecord, noWatermarkDetail, noWatermarkDownload, stopNoWatermark } from '@/api/tools'
import GoodsItem from './components/goods-item.vue'
import SimilarGoodsItem from './components/similar-goods-item.vue'
import { backPages, copy2Clipboard, downloadFile, openFlutterRouteLink } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'

const REMOVE_WATERMARK_TOOLS_KEY = 'removeWatermarkToolsData'
const router = useRouter()
const route = useRoute()
const videoPlayer = ref(null)
const progress = ref(0)
const isPlaying = ref(false)
const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight

// 定义Vant组件的主题变量
const themeVars = {
  navBarIconColor: '#525252',
  navBarArrowSize: '20px',
}

const state = reactive({
  videoDetail: {},
  time: 20,
  isDestroyed: false,
})

const companyWXInfo = ref({
  uid: '',
  aweme_type: '5',
  aweme_id: '',
})

// 计算属性：视频是否可显示
const isShowVideo = computed(() => {
  console.log('state.videoDetail', state.videoDetail)
  return !!state.videoDetail?.aweme_url
})

// 计算属性：是否显示提取文案按钮
const isShowTakeBtn = computed(() => {
  return !(
    state.videoDetail?.aweme_type === 3
    || state.videoDetail?.aweme_type === 5
    || state.videoDetail?.aweme_type === 6
    || state.videoDetail?.aweme_type === 7
    || state.videoDetail?.aweme_type === 8
    || state.videoDetail?.aweme_type === 9
  )
})

// 计算属性：是否显示商品信息
const isShowGoods = computed(() => {
  return state.videoDetail.product && !companyWXInfo.value.uid
})

// 获取页面参数并初始化
onMounted(async () => {
  // 监听视频事件
  nextTick(() => {
    if (videoPlayer.value) {
      videoPlayer.value.addEventListener('timeupdate', updateProgress)
      videoPlayer.value.addEventListener('play', () => {
        isPlaying.value = true
      })
      videoPlayer.value.addEventListener('pause', () => {
        isPlaying.value = false
      })
      videoPlayer.value.addEventListener('ended', () => {
        isPlaying.value = false
      })
    }
  })

  // 从路由获取参数
  const query = route.query

  if (query.uid) {
    companyWXInfo.value = {
      ...companyWXInfo.value,
      ...query,
    }
    const nowStamp = Math.floor(Date.now() / 1000)
    nowStamp > Number(query.ts) ? getVideoDetail(query.aweme_id) : workTime()
    return
  }

  if (query.aweme_id) {
    await getVideoDetail(query.aweme_id)
  }
  const toolsData = localStorage.getItem(REMOVE_WATERMARK_TOOLS_KEY)
  if (toolsData) {
    state.videoDetail = JSON.parse(toolsData)
  }
  state.time = 20
  workTime()
})

// 组件卸载时清理资源
onUnmounted(() => {
  // 清除组件状态
  state.time = 22
  state.isDestroyed = true

  // 移除视频事件监听器
  if (videoPlayer.value) {
    videoPlayer.value.removeEventListener('timeupdate', updateProgress)
    videoPlayer.value.removeEventListener('play', () => {
      isPlaying.value = true
    })
    videoPlayer.value.removeEventListener('pause', () => {
      isPlaying.value = false
    })
    videoPlayer.value.removeEventListener('ended', () => {
      isPlaying.value = false
    })
  }
})

// 复制链接到剪贴板
async function onCopyLink(text = '复制链接成功') {
  await copy2Clipboard(state.videoDetail?.aweme_origin_url ?? '', userStore?.env.platform === 'flutter', userStore)
  showToast(text)
}

// 复制标题
async function onCopyTitle() {
  await copy2Clipboard(state.videoDetail.aweme_title || state.videoDetail.title, userStore?.env.platform === 'flutter', userStore)
  showToast('复制标题成功')
}

// 切换视频播放/暂停状态
function togglePlay() {
  if (!videoPlayer.value)
    return

  if (videoPlayer.value.paused) {
    videoPlayer.value.play()
    isPlaying.value = true
  }
  else {
    videoPlayer.value.pause()
    isPlaying.value = false
  }
}

// 更新进度条
function updateProgress() {
  if (!videoPlayer.value)
    return

  const percent = (videoPlayer.value.currentTime / videoPlayer.value.duration) * 100
  progress.value = isNaN(percent) ? 0 : percent
}

// 获取视频详情
async function getVideoDetail(aweme_id) {
  try {
    showToast({
      type: 'loading',
      message: '加载中...',
      forbidClick: true,
      duration: 0,
    })

    const { data: response } = await noWatermarkDetail({
      aweme_id,
      uid: companyWXInfo.value.uid,
    })

    closeToast()

    if (response.code === 0) {
      state.videoDetail = response.data
    }
    else {
      showToast('获取视频详情失败')
    }
  }
  catch (error) {
    closeToast()
    showToast('获取视频详情失败')
    console.error('获取视频详情失败:', error)
  }
}
// 提取文案按钮点击处理
function onFuncButton() {
// 如果视频正在播放，先暂停视频
  const video = videoPlayer.value
  if (video) {
    video.pause()
  }

  const word = encodeURIComponent(state.videoDetail?.word ?? state.videoDetail?.input ?? '') ?? ''

  if (userStore?.env.platform === 'web') {
    router.push(`/kj/text-extract?word=${word}&is_navi=0`)
  }
  else {
    openFlutterRouteLink(userStore, `${getCXH5Url()}/h5/kj/text-extract?word=${word}&is_navi=0`)
  }
}

// 定时检查视频去水印状态
async function workTime() {
  // 如果组件已销毁或者时间小于等于0，则停止递归
  if (state.isDestroyed || state.time <= 0) {
    showToast('去水印超时，请重试')
    setTimeout(() => {
      navBack()
    }, 2000)
    return
  }

  try {
    const { data: response } = await noWatermarkDownload({
      uid: companyWXInfo.value.uid,
      aweme_id: companyWXInfo.value.uid ? companyWXInfo.value.aweme_id : state.videoDetail.aweme_id,
      aweme_type: companyWXInfo.value.uid ? companyWXInfo.value.aweme_type : state.videoDetail.aweme_type,
    })

    if (response.code === 0) {
      state.videoDetail = { ...state.videoDetail, ...response.data }
      showToast('视频去水印成功')
      return
    }

    // 特定错误码处理
    if (response.errCode === 99881) {
      showToast(response.msg)
      return
    }

    if (response.errCode === 50000) {
      showToast(response.msg)
      setTimeout(() => {
        navBack()
      }, 2000)
      return
    }

    // 如果还在处理中，继续递归
    if (response.errCode === 99882 || response.errCode === 60004 || response.msg?.includes('处理中')) {
      setTimeout(() => {
        state.time--
        workTime()
      }, 1000)
      return
    }

    // 其他错误情况
    showToast(response.msg || '去水印失败')
  }
  catch (error) {
    console.error('去水印处理失败:', error)
    // 发生错误时继续尝试，直到超时
    setTimeout(() => {
      state.time--
      workTime()
    }, 1000)
  }
}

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

// 保存视频到相册
async function onSaveVideo(aweme_url) {
  if (!aweme_url) {
    showToast('视频链接不存在')
    return
  }

  showToast({
    type: 'loading',
    message: '保存中...',
    forbidClick: true,
    duration: 0,
  })

  // 处理企业微信用户记录
  if (companyWXInfo.value.uid) {
    const p = await companyRecord()
    if (!p) {
      closeToast()
      return
    }
  }

  try {
    const res = await downloadFile({ url: aweme_url, filename: getFileNameFromUrl(aweme_url) })
    console.log('🚀 ~ onSaveVideo ~ res:', res)
    if (res && res.success) {
      showToast('保存成功')
    }
    else {
      showToast(res.message || '下载失败')
    }
    closeToast()
  }
  catch (error) {
    console.error('保存视频失败:', error)
    closeToast()
    // 下载失败时提供复制链接选项
    onCopyLink('已复制链接，请前往浏览器下载')
  }
}

// 记录企业微信用户下载行为
async function companyRecord() {
  try {
    const { data: response } = await downloadRecord({
      uid: companyWXInfo.value.uid,
      aweme_id: companyWXInfo.value.aweme_id,
      aweme_type: companyWXInfo.value.aweme_type,
    })

    return response.code === 0
  }
  catch (error) {
    console.error('记录下载行为失败:', error)
    return false
  }
}

// 取消去水印
async function onGoBack() {
  try {
    const { data: response } = await stopNoWatermark({
      aweme_id: state.videoDetail.aweme_id,
    })

    if (response.code === 0) {
      navBack()
    }
    else {
      showToast('取消失败')
    }
  }
  catch (error) {
    console.error('取消去水印失败:', error)
    showToast('取消失败，请重试')
  }
}

// 页面返回处理
function navBack() {
  backPages(userStore)
}
</script>

<style lang="scss" scoped>
/* 动态设置固定导航栏的top值 */
:deep(.van-nav-bar--fixed) {
  top: var(--status-bar-height, 0px) !important;
  z-index: 999;
}
.bottom-button {
  position: fixed;
  right: 0;
  bottom: 0px;
  left: 0;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  background: #fff;
}

.blur {
  filter: blur(20px);
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.safe-area-bottom {
  padding-bottom: constant(safe-area-inset-bottom); /* iOS 11.0 */
  padding-bottom: env(safe-area-inset-bottom); /* iOS 11.2+ */
}

/* 视频播放器样式 */
.video-container {
  position: relative;
  width: 100%;
  height: 500px;
  overflow: hidden;
  background: #000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.video-player {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;
  outline: none;
}

/* 自定义视频控制器样式 */
.video-controls {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 15px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  transition: opacity 0.3s;
}

.progress-bar {
  width: 100%;
  height: 4px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
  overflow: hidden;
  cursor: pointer;
  margin-bottom: 8px;
}

.progress {
  height: 100%;
  background: #007aff;
  border-radius: 2px;
  transition: width 0.1s;
}

/* 加载动画 */
.ld-ripple {
  position: relative;
  width: 40px;
  height: 40px;
}

.ld-ripple div {
  position: absolute;
  border: 2px solid #fff;
  border-radius: 50%;
  opacity: 1;
  animation: ld-ripple 1s cubic-bezier(0, 0.2, 0.8, 1) infinite;
}

.ld-ripple div:nth-child(2) {
  animation-delay: -0.5s;
}

@keyframes ld-ripple {
  0% {
    top: 18px;
    left: 18px;
    width: 0;
    height: 0;
    opacity: 0;
  }

  4.9% {
    top: 18px;
    left: 18px;
    width: 0;
    height: 0;
    opacity: 0;
  }

  5% {
    top: 18px;
    left: 18px;
    width: 0;
    height: 0;
    opacity: 1;
  }

  100% {
    top: 0;
    left: 0;
    width: 36px;
    height: 36px;
    opacity: 0;
  }
}
</style>

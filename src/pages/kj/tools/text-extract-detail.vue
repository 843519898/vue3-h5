<template>
  <div class="text-extract-detail box-border min-h-screen bg-gray-100" :style="{ '--status-bar-height': `${appStatusHeight - 1}px` }">
    <div
      :style="{ height: `${appStatusHeight}px` }"
      class="fixed left-0 right-0 top-0 z-999 w-full bg-#fff"
    />
    <van-config-provider :theme-vars="themeVars">
      <van-nav-bar
        title="提取详情"
        :border="false"
        left-arrow
        placeholder
        fixed
        @click-left="backPages(userStore)"
      />
    </van-config-provider>
    <div :style="{ height: `${appStatusHeight - 1}px` }" />
    <!-- 文案标题和信息 -->
    <div class="bg-white px-16 pb-16 pt-10">
      <div class="flex items-center text-18 text-gray-800 font-medium" @click="copyTitle">
        <span>{{ textInfo?.title }}</span>
        <span v-if="textInfo?.title" class="ml-4">
          <img src="@cdn?2867fd83bd8b" class="h-18 w-18 -mb-4">
        </span>
      </div>
      <div class="mt-4 flex text-14 text-gray-500">
        <div v-if="textInfo?.aweme_time" class="mr-16">
          发布时间：{{ formatUnixTime(textInfo?.aweme_time) }}
        </div>
        <div v-if="textInfo?.digg_count" class="mr-16">
          点赞数：{{ getNumberShow(textInfo?.digg_count) }}
        </div>
      </div>
    </div>

    <!-- 视频展示 -->
    <div class="video-container">
      <div class="video-wrapper">
        <video
          v-if="textInfo?.aweme_url && !videoLoadError"
          ref="videoPlayer"
          :src="textInfo?.aweme_url"
          class="video-player"
          controls
          controlslist="nodownload"
          :poster="textInfo?.cover || ''"
          preload="auto"
          autoplay
          @loadeddata="onVideoLoaded"
          @loadedmetadata="onVideoLoaded"
          @waiting="onVideoWaiting"
          @playing="onVideoPlaying"
          @play="onVideoPlaying"
          @error="handleVideoError"
          @canplay="onVideoCanPlay"
          @canplaythrough="onVideoCanPlay"
          @pause="onVideoPause"
          @suspend="onVideoWaiting"
        />
        <!-- 视频加载中显示 -->
        <div v-if="!videoLoaded && !videoLoadError" class="video-loader">
          <van-loading type="spinner" color="#ffffff" size="32" />
          <span class="mt-4 text-12 text-#ffffff">视频加载中...</span>
        </div>

        <!-- 视频加载失败显示 -->
        <div v-if="videoLoadError" class="video-error-container">
          <img :src="textInfo?.cover || ''" class="error-thumbnail" alt="视频封面">
          <div class="error-overlay">
            <van-icon name="warning-o" size="32" color="#ffffff" />
            <p class="mt-8 text-14 text-white">
              视频加载失败
            </p>
            <van-button
              class="mt-12 w-100"
              size="small"
              color="#007AFF"
              round
              @click="retryLoadVideo"
            >
              重新加载
            </van-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 商品信息（如果有） -->
    <div v-if="textInfo?.product" class="mt-6 w-full rounded-t-lg bg-white">
      <div v-if="textInfo?.product?.jx_status === 2">
        <GoodsItem :item="textInfo?.product" :add-source="79" />
      </div>
      <div v-else>
        <SimilarGoodsItem :item="textInfo?.product" />
      </div>
    </div>

    <!-- 全屏背景元素 -->
    <div class="fixed left-0 right-0 top-0 h-screen -z-10" />

    <!-- 文案编辑区域 -->
    <div class="w-full" :class="state.isAllScreen ? 'fixed-fullscreen' : 'pb-50 -mt-6'">
      <div class="bg-white px-12 pb-16 pt-6">
        <!-- 展开/收起按钮 -->
        <div class="flex cursor-pointer items-center justify-between p-12" @click="turnTextarea">
          <div class="text-12 text-#c9cdd4">
            {{ state.isAllScreen ? '收起文案' : '点击下方文案，直接编辑' }}
          </div>
          <img v-if="state.isAllScreen" src="@cdn?25d59b18de99" class="h-15 w-15">
          <img v-else src="@cdn?87592fe484f9" class="h-15 w-15">
        </div>

        <!-- 文案内容区域 -->
        <div class="rounded-lg bg-gray-100 p-10">
          <JumpCjCommon :text="state.copywriting" />

          <div>
            <!-- 编辑状态 -->
            <div v-if="state.isAllScreen" class="py-6">
              <van-field
                v-model="state.copywriting"
                type="textarea"
                placeholder="文案详情"
                :autosize="{ minHeight: 150 }"
                class="bg-gray-100"
                input-align="left"
                :border="false"
              />
            </div>

            <!-- 查看状态 -->
            <div
              v-else
              class="min-h-32 cursor-pointer bg-gray-100 pt-6"
              @click="state.isAllScreen = true"
            >
              <p class="whitespace-pre-wrap break-words text-12 text-gray-700 leading-6">
                {{ state.copywriting }}
              </p>
            </div>
          </div>

          <!-- AI纠错信息 -->
          <div class="flex items-center py-8">
            <van-icon name="bulb-o" size="18" class="text-gray-500" />
            <span class="ml-4 text-12 text-gray-500">
              {{ state.isAiContent ? '以上文案已由AI纠正错别字和断句等问题' : '支持AI纠正错别字与断句等问题' }}
            </span>
            <span class="ml-4 cursor-pointer text-12 text-#007AFF" @click="onChangeText">
              {{ state.isAiContent ? '查看原文' : '返回AI纠错' }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部工具栏 -->
    <div class="fixed bottom-0 left-0 right-0 z-10 flex items-center justify-between border-t border-gray-200 bg-white px-12 py-10">
      <div class="flex items-center">
        <div class="mr-16 flex flex-col cursor-pointer items-center" @click="goWater">
          <img src="@cdn?cadb55f5d1ca" class="h-24 w-24">
          <span class="mt-1 text-12 text-gray-600">视频去水印</span>
        </div>
        <div class="flex flex-col cursor-pointer items-center" @click="goExamine">
          <img src="@cdn?ede7d8279eaa" class="h-24 w-24">
          <span class="mt-1 text-12 text-gray-600">文案审查</span>
        </div>
      </div>
      <div class="flex items-center">
        <van-button
          type="primary"
          color="#007AFF"
          round
          class="w-120"
          style="height: 40px"
          size="small"
          @click="handleCopy"
        >
          复制文案
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { formatUnixTime, getCXH5Url, getNumberShow } from '@/utils/tools.js'
import { editVideoText, noWatermarkDetail, videoTextDetail } from '@/api/tools.js'
import GoodsItem from './components/goods-item.vue'
import SimilarGoodsItem from './components/similar-goods-item.vue'
import { backPages, copy2Clipboard, openFlutterRouteLink } from '@/utils/js-bridge.js'
import JumpCjCommon from './components/jump-cj-common.vue'
import { useUserStore } from '@/stores/index.js'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight

const themeVars = {
  navBarIconColor: '#525252',
  navBarArrowSize: '20px',
}

// 数据状态
// 在Vue 3中直接获取查询参数
const state = reactive({
  aweme_id: route.query.aweme_id || '',
  aweme_type: route.query.aweme_type || '1',
  copywriting: '',
  isAllScreen: false,
  isAiContent: true,
  content: '',
  optimize_content: '',
})

const textInfo = ref(null)
const videoLoaded = ref(false)
const videoLoadError = ref(false)
const loadAttempts = ref(0)
const videoPlayer = ref(null)
const isPlaying = ref(false)

const isIOS = () => {
  const u = navigator.userAgent
  return !!u.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)
}

// 生命周期钩子
// 替代uni-app的onLoad
onMounted(() => {
  getTextDetail()

  if (isIOS()) {
    setTimeout(() => {
      onVideoLoaded()
    }, 3000)
  }
})

// Remove event listeners when component is unmounted
onUnmounted(() => {
  updateText(true)
})

/**
 * Handle video loading success
 */
function onVideoLoaded() {
  videoLoaded.value = true
  videoLoadError.value = false
  loadAttempts.value = 0
  // 视频加载完成后，由于设置了 autoplay，视频会自动开始播放
  isPlaying.value = true
}

/**
 * Handle video playing event
 */
function onVideoPlaying() {
  videoLoaded.value = true
  isPlaying.value = true
}

/**
 * Handle video loading error
 */
function handleVideoError(event) {
  console.error('Video loading error:', event)
  videoLoaded.value = false
  videoLoadError.value = true
  // Record the error for analytics/debugging
  if (textInfo.value?.aweme_url) {
    console.warn('Failed to load video URL:', textInfo.value.aweme_url)
  }
}

/**
 * Retry loading the video
 */
async function retryLoadVideo() {
  videoLoadError.value = false
  videoLoaded.value = false
  loadAttempts.value += 1

  // Force video element to reload by recreating it
  setTimeout(() => {
    if (videoPlayer.value) {
      const videoElement = videoPlayer.value
      if (videoElement) {
        videoElement.load()
      }
    }
  }, 1000)
}

/**
 * 获取文案详情
 */
async function getTextDetail() {
  try {
    const { data: response } = await videoTextDetail({
      aweme_id: state.aweme_id,
      aweme_type: state.aweme_type,
    })

    if (response.code === 0) {
      const data = response.data
      state.content = data?.content || ''
      state.optimize_content = data?.optimize_content || ''
      state.copywriting = data?.optimize_content || ''

      if (data.aweme_url.includes('https://v5-se-qn-daily-cm-cold.douyinvod.com')) {
        const { data: noWatermarkData } = await noWatermarkDetail({
          aweme_id: state.aweme_id,
        })
        data.aweme_url = noWatermarkData.data.aweme_url
      }

      textInfo.value = data || {}
    }
    else {
      showToast(response.message || '获取文案详情失败')
    }
  }
  catch (error) {
    console.error('获取文案详情失败', error)
    showToast('获取文案详情失败')
  }
}

/**
 * 切换文本区域展开/收起状态
 */
function turnTextarea() {
  state.isAllScreen = !state.isAllScreen
}

/**
 * 去水印功能 - Web端需要提示用户使用小程序
 */
function goWater() {
  // 如果视频正在播放，先暂停视频
  const video = videoPlayer.value
  if (video) {
    video.pause()
  }

  const url = 'kj/remove-watermark'
  if (userStore?.env.platform === 'web') {
    router.push(`/${url}?is_navi=0&word=${textInfo.value?.aweme_url}`)
  }
  else {
    openFlutterRouteLink(userStore, `${getCXH5Url()}/h5/${url}?is_navi=0&word=${textInfo.value?.aweme_url}`)
  }
}

/**
 * 复制标题
 */
async function copyTitle() {
  if (textInfo.value?.title) {
    await copy2Clipboard(textInfo.value.title, userStore?.env.platform === 'flutter', userStore)
    showToast('标题已复制')
  }
}

/**
 * 前往文案审查页面
 */
function goExamine() {
  openFlutterRouteLink(userStore, `kjapp://wxmini?path=package-tools/wordReview/index?id=gh_2f85b36640b6`)
}

/**
 * 复制文案
 */
async function handleCopy() {
  updateText()
  await copy2Clipboard(state.copywriting, userStore?.env.platform === 'flutter', userStore)
  showToast('文案复制成功')
}

/**
 * 更新文案
 */
async function updateText(isBack = false) {
  try {
    const params = {
      type: state.isAiContent ? 1 : 0,
      aweme_id: state.aweme_id,
      aweme_type: state.aweme_type,
      content: state.copywriting,
    }

    const { data: response } = await editVideoText(params)

    if (response.code === 0) {
      // 完成回调不再支持，在Web中不存在eventChannel
      if (isBack) {
        // 当需要在Web中实现类似功能时可以使用状态管理
        console.log('更新成功，准备返回')
      }
    }
    else {
      showToast(response.message || '更新文案失败')
    }
  }
  catch (error) {
    console.error('更新文案失败', error)
    showToast('更新文案失败')
  }
}

/**
 * 切换原文/AI纠错文案
 */
function onChangeText() {
  state.isAiContent = !state.isAiContent
  if (state.isAiContent) {
    state.copywriting = state.optimize_content || ''
  }
  else {
    state.copywriting = state.content || ''
  }
}

/**
 * 播放视频
 */
function playVideo() {
  if (videoPlayer.value) {
    videoPlayer.value.play()
    isPlaying.value = true

    // 监听视频暂停事件
    videoPlayer.value.onpause = () => {
      isPlaying.value = false
    }

    // 监听视频结束事件
    videoPlayer.value.onended = () => {
      isPlaying.value = false
    }
  }
}

/**
 * 视频可以播放时的处理
 */
function onVideoCanPlay() {
  videoLoaded.value = true
}

/**
 * 视频等待/暂停加载时的处理
 */
function onVideoWaiting() {
  videoLoaded.value = false
}

/**
 * 视频暂停时的处理
 */
function onVideoPause() {
  isPlaying.value = false
  videoLoaded.value = true
}
</script>

<style lang="scss" scoped>
/* 动态设置固定导航栏的top值 */
:deep(.van-nav-bar--fixed) {
  top: var(--status-bar-height, 0px) !important;
  z-index: 999;
}
/* 视频播放器样式 */
.video-container {
  width: 100%;
}

.video-wrapper {
  position: relative;
  width: 100%;
  height: 0;
  padding-bottom: 56.25%;
  overflow: hidden;
  background-color: #000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.video-player {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background-color: #000;
  z-index: 1;
}

.video-loader {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.6);
  z-index: 2;
}

.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.3);
  z-index: 2;
  cursor: pointer;
}

.play-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.play-button:hover {
  transform: scale(1.1);
  background-color: rgba(255, 86, 40, 0.9);
}

/* Video error styles */
.video-error-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 2;
}

.error-thumbnail {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(2px) brightness(0.6);
}

.error-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 3;
}
/* 页面样式 */
.text-extract-detail {
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    sans-serif;
}

/* 全屏状态样式 */
.fixed-fullscreen {
  position: fixed;
  top: calc(var(--status-bar-height, 0px) + var(--status-bar-height, 0px)) !important;
  right: 0;
  left: 0;
  height: 100vh;
  background-color: white;
  z-index: 10;
  overflow-y: auto;
}

/* 底部工具栏样式 */
.fixed {
  position: fixed;
}

/* 文本区样式 */
.text-orange {
  color: #007aff;
}

.bg-gray-100 {
  background-color: #f5f5f5;
}

.bg-white {
  background-color: #ffffff;
}

.text-gray-500 {
  color: #999999;
}

.text-gray-600 {
  color: #666666;
}

.text-gray-700 {
  color: #333333;
}

.text-gray-800 {
  color: #222222;
}

.min-h-32 {
  min-height: 8rem;
}

.cursor-pointer {
  cursor: pointer;
}

.rounded-lg {
  border-radius: 8px;
}

.whitespace-pre-wrap {
  white-space: pre-wrap;
}

.break-words {
  word-wrap: break-word;
}

.leading-6 {
  line-height: 1.5rem;
}
</style>

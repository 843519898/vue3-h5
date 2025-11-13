<template>
  <div class="text-extract-page" :class="{ scrolled: state.isScrolled }">
    <div :style="{ height: `${appStatusHeight}px` }" />
    <!-- 页面主体 -->
    <div class="min-h-screen">
      <!-- 顶部标签栏，使用Vant的Tabs替换GoldenTabs -->
      <GoldenTabs :current="1" :is-scrolled="state.isScrolled" />

      <!-- 链接输入区域 -->
      <div class="link-input-box bg-white px-12">
        <!-- 标题 -->
        <div class="text-14 text-[#333] font-600">
          请输入视频链接
        </div>

        <!-- 输入框区域 -->
        <div
          class="input-container relative mt-10 overflow-hidden rounded-8 bg-gray-100 pt-12"
          :class="{ 'opacity-50': state.isRunning }"
        >
          <!-- 使用Vant的Field替换tm-input -->
          <van-field
            v-model="state.word"
            type="textarea"
            placeholder="支持提取抖音、西瓜视频、小红书、快手文案"
            :disabled="state.isRunning"
            :autosize="{ minHeight: 140 }"
            class="custom-textarea"
            style="position: relative; z-index: 1;"
          />

          <!-- 清空/粘贴按钮 -->
          <div class="p-10">
            <div v-show="state.word" class="flex items-center justify-end text-12 text-#007AFF">
              <span class="cursor-pointer" @click="cleanWord">清空</span>
            </div>
            <div v-show="!state.word" class="flex items-center justify-end text-12 text-#007AFF">
              <span class="cursor-pointer" @click="onPaste">一键粘贴</span>
            </div>
          </div>
        </div>

        <!-- 使用次数限制提示区域 -->
        <template v-if="state.limitText && !state.getLoading">
          <div class="w-full flex justify-center pt-8">
            <van-button
              type="primary"
              round
              color="#ff5628"
              class="text-sm font-semibold"
              @click="handleShare"
            >
              分享到好友群
            </van-button>
          </div>
          <div class="mt-12 flex justify-center">
            <span class="text-center text-12 text-gray-500">今日免费次数已用完！<br>分享好友群+3次</span>
          </div>
        </template>

        <!-- 提取按钮区域 -->
        <template v-if="!state.limitText && !state.getLoading">
          <div class="mt-12 flex justify-center">
            <van-button
              type="primary"
              round
              color="#1C1C1E"
              :disabled="!state.word || state.isRunning"
              class="w-full flex items-center justify-center text-sm font-semibold"
              @click="startExtract"
            >
              <div class="flex items-center justify-center">
                <img src="@cdn?850a013666e0" class="mr-4 h-14 w-14">
                <span class="mr-4 text-#fff">{{ requiredBeans }}</span>
                <span>{{ state.isRunning ? '正在提取...' : '开始提取' }}</span>
              </div>
            </van-button>
          </div>
          <!-- <div class="mt-16 text-center text-sm text-gray-500">
            蝉快剪用户专享<span class="text-#007AFF font-semibold">限时免费</span>
          </div> -->
        </template>
      </div>

      <!-- 已提取文案列表区域 -->
      <div class="bg-gray-100">
        <!-- 顶部标题和搜索区 -->
        <div class="flex justify-between bg-#f6f6f6 px-12">
          <div class="flex items-center">
            <span class="text-16 text-gray-800 font-600">我的记录</span>
            <span class="mx-2 text-sm text-gray-500">({{ state.totalLen }}/30)</span>
            <img src="@cdn?7e19cc927b74" class="h-15 w-15" @click="onOpenResidue">
          </div>

          <!-- 搜索框 -->
          <div class="transition-all" :style="{ width: state.isFocus ? '220px' : '140px' }">
            <van-search
              v-model="state.keyword"
              placeholder="搜索文案"
              placeholder-class="text-#8E8E93"
              shape="round"
              left-icon="https://cdn-static.chanmama.com/sub-module/static-file/0/9/2c875c0d8e"
              background="#f6f6f6"
              @search="onSetData"
              @focus="state.isFocus = true"
              @blur="state.isFocus = false"
              @clear="onClear"
            />
          </div>
        </div>

        <!-- 提取中状态显示 -->
        <div class="px-12">
          <div v-if="state.isRunning" class="take-box my-10 flex items-center justify-center">
            <img src="@cdn?d4fd17f38179" class="h-72 w-72">
            <div class="ml-10">
              <div class="text-14 text-gray-800">
                正在提取文案...
              </div>
              <div class="mt-4 flex cursor-pointer items-center text-14 text-#007AFF" @click="stopExtract">
                取消提取<van-icon name="arrow" class="ml-1" />
              </div>
            </div>
          </div>

          <!-- 文案列表 -->
          <div
            v-for="(item, index) in state.copywritingList"
            :key="index"
            class="overflow-hidden rounded-lg"
          >
            <van-swipe-cell
              :right-width="62"
              class="swipe-cell-container"
              @open="handleSwipeOpen(index)"
              @close="handleSwipeClose(index)"
            >
              <div class="content-wrapper" :class="{ 'no-radius': state.activeSwipeIndex === index }">
                <CopywritingItem :item="item" @go-detail="goDetail" />
              </div>
              <template #right>
                <van-button
                  type="danger"
                  text="删除"
                  class="delete-btn"
                  @click="delWriting(item?.aweme_id)"
                />
              </template>
            </van-swipe-cell>
          </div>

          <!-- 加载状态显示 -->
          <div v-if="loadingAnimation" class="flex justify-center py-16">
            <img src="@cdn?d4fd17f38179" class="h-150 w-150">
          </div>

          <!-- 底部状态提示 -->
          <div v-if="loadingDone" class="flex justify-center py-16 text-sm text-gray-500">
            已加载全部
          </div>

          <!-- 空状态提示 -->
          <div v-if="noData" class="pt-10 text-center">
            <van-empty
              description="暂无数据"
              image="https://cdn-static.chanmama.com/sub-module/static-file/3/7/41ff90e9b8"
              image-size="80"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 弹窗组件 -->
    <ResiduePopup ref="residuePopupRef" />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showFailToast, showSuccessToast, showToast } from 'vant'
import GoldenTabs from './components/golden-tabs.vue'
import CopywritingItem from './components/copywriting-item.vue'
import ResiduePopup from './components/residue-popup.vue'
import { addUnlockVideoLimitToday, getHistoryList, getUnlockVideoLimit, historyDelete, stopVideoText, unlockVideoText, videoText } from '@/api/tools.js'
import { useUserStore } from '@/stores/index.js'
import { openFlutterRouteLink, openKjBeanBuyPopup } from '@/utils/js-bridge.js'
import { getCXH5Url } from '@/utils/tools.js'
import { CopywritingExtraction } from '@/pages/kj/enum/code'
import { getBeanBalance } from '@/api/kuai-jian.js'

const BE_POINTS_INVITE_CODE = 'bePointsInviteCode'

// 路由和用户信息
const router = useRouter()
const userStore = useUserStore()
const isLogin = computed(() => !!userStore.getH5Token())
const appStatusHeight = userStore.env.statusBarHeight

// 计算所需蝉豆数量
const requiredBeans = computed(() => {
  return userStore.getBeanQuantityByCode(CopywritingExtraction)
})

// 页面状态管理
const state = reactive({
  word: '', // 输入的链接文字
  keyword: '', // 搜索关键词
  loading: false, // 加载状态
  isFocus: false, // 搜索框是否聚焦
  copywritingList: [], // 文案列表
  totalLen: 0, // 文案总数
  isRunning: false, // 是否正在提取
  extractInfo: {}, // 提取信息
  isDestroyed: false, // 组件是否已销毁
  pageInfo: {
    page: 1, // 当前页码
    size: 10, // 每页数量
  },
  limitText: true, // 是否受限制
  getLoading: false,
  activeSwipeIndex: -1, // 当前活动的滑动项索引
  isScrolled: false, // 是否已滚动
})

// 计算属性：显示加载动画
const loadingAnimation = computed(() => {
  return state.loading && !state.isRunning
})

// 计算属性：显示加载完成提示
const loadingDone = computed(() => {
  return (
    state.pageInfo.page * state.pageInfo.size >= state.totalLen
    && state.copywritingList.length !== 0
    && !state.loading
    && !state.isRunning
  )
})

// 计算属性：显示无数据提示
const noData = computed(() => {
  return state.copywritingList.length === 0 && !state.isRunning && !state.loading
})

// 组件引用
const residuePopupRef = ref()

/**
 * 页面初始化时读取URL参数并加载数据
 * uni-app的onLoad钩子替换为Vue的onMounted钩子
 */
onMounted(() => {
  const query = router.currentRoute.value.query

  try {
    state.word = decodeURIComponent(query?.word ?? '') ?? ''
    nextTick(() => {
      // 将滚动条回到顶部
      window.scrollTo({
        top: 0,
      })
    })
  }
  catch {
    state.word = decodeURIComponent(String(query?.word ?? '')) ?? ''
  }

  // 获取数据
  getData()

  // 自动提取
  if (query?.isAutoGetData) {
    nextTick(() => {
      startExtract()
    })
  }

  // 检查用户登录状态并获取使用限制
  if (isLogin.value) {
    getLimitVideo()
  }

  // 添加滚动监听替代原uni-app的onReachBottom
  window.addEventListener('scroll', handleScroll)
  // 添加滚动监听处理背景色变化
  window.addEventListener('scroll', handleScrollBackground)
})

/**
 * 组件销毁时清理
 * 替代uni-app的onUnload
 */
onUnmounted(() => {
  state.isDestroyed = true
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('scroll', handleScrollBackground)
})

/**
 * 处理滚动加载更多
 * 替代uni-app的onReachBottom
 */
function handleScroll() {
  // 检查是否滚动到底部
  const scrollHeight = document.documentElement.scrollHeight
  const scrollTop = document.documentElement.scrollTop
  const clientHeight = document.documentElement.clientHeight

  if (scrollTop + clientHeight >= scrollHeight - 50) {
    // 触发加载更多
    const tempNum = state.pageInfo.page * state.pageInfo.size
    if (tempNum >= 30 || tempNum >= state.totalLen) {
      return
    }
    state.pageInfo.page++
    getData()
  }
}

/**
 * 处理滚动时背景色变化
 */
function handleScrollBackground() {
  const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
  state.isScrolled = scrollTop > 0
}

/**
 * 处理分享功能
 * 替代uni-app的分享功能
 */
async function handleShare() {
  try {
    console.log('触发分享了，马上增加次数')
    await addUnlockVideoLimitToday()

    // 在Web环境中实现分享需要使用Web Share API或自定义分享UI
    // 这里使用一个简单的提示来模拟
    showSuccessToast('分享成功，次数已增加')

    // 刷新限制状态
    getLimitVideo()
  }
  catch (e) {
    console.log(e)
    showSuccessToast('分享失败')
  }
}

/**
 * 获取视频提取次数限制
 */
async function getLimitVideo() {
  try {
    state.getLoading = true
    const response = await getUnlockVideoLimit()
    state.limitText = response.code === 60005
    state.getLoading = false
  }
  catch (e) {
    console.error('获取限制信息失败', e)
  }
}

/**
 * 获取文案列表数据
 */
async function getData() {
  if (state.loading)
    return

  state.loading = true
  try {
    const { data: response } = await getHistoryList({
      search: state.keyword,
      ...state.pageInfo,
    })

    if (response.code === 0) {
      state.totalLen = response.data?.total ?? 0
      state.copywritingList = [...state.copywritingList, ...response.data?.list] ?? []
    }
  }
  catch (e) {
    console.error('获取数据失败', e)
    showFailToast('获取数据失败')
  }
  finally {
    state.loading = false
  }
}

/**
 * 开始提取文案
 */
async function startExtract() {
  if (!state.word || state.isRunning)
    return

  // 判断蝉豆余额
  const { data: totalBean } = await getBeanBalance()
  if (+totalBean.total < +requiredBeans.value) {
    showToast('蝉豆余额不足')
    await openKjBeanBuyPopup(userStore)
    return
  }

  state.isRunning = true
  try {
    const { data: response } = await unlockVideoText({
      url: state.word.trim(),
    })

    if (response.code !== 0) {
      showToast({
        message: response.errMsg || '提取失败',
        wordBreak: 'break-word',
      })
      state.isRunning = false
      return
    }

    state.extractInfo = response.data || {}
    gatherText(response.data?.aweme_id)
    pageScroll()
  }
  catch (e) {
    state.isRunning = false
  }
}

/**
 * 轮询获取文案提取状态
 */
async function gatherText(aweme_id) {
  if (!aweme_id || !state.isRunning || state.isDestroyed)
    return

  const pointsObj = {}
  const inviteCode = localStorage.getItem(BE_POINTS_INVITE_CODE)
  if (inviteCode) {
    pointsObj.invite_code = inviteCode
  }

  try {
    const { data: response } = await videoText({
      aweme_id,
      aweme_type: state.extractInfo?.aweme_type,
      ...pointsObj,
    })

    if (response.code === 0) {
      if (response.data?.status === 'done') {
        goDetail(aweme_id, state.extractInfo?.aweme_type, response.data.score_tip)
        state.isRunning = false
      }
      else {
        // 等待2秒后再次查询
        await new Promise(resolve => setTimeout(resolve, 2000))
        gatherText(aweme_id)
      }
    }
    else {
      showFailToast(response.errMsg || '提取失败')
      state.isRunning = false
    }
  }
  catch (e) {
    console.error('获取文案状态失败', e)
    showFailToast('获取文案状态失败')
    state.isRunning = false
  }
}

/**
 * 停止提取文案
 */
async function stopExtract() {
  try {
    const { data: response } = await stopVideoText({
      aweme_id: state.extractInfo?.aweme_id,
      aweme_type: state.extractInfo?.aweme_type,
    })

    if (response.code === 0) {
      state.isRunning = false
      showSuccessToast('已取消提取')
    }
    else {
      showFailToast(response.message || '取消失败')
    }
  }
  catch (e) {
    console.error('取消提取失败', e)
    showFailToast('取消提取失败')
  }
}

/**
 * 删除文案
 */
async function delWriting(aweme_id) {
  showConfirmDialog({
    title: '提示',
    message: '是否删除文案？',
    confirmButtonColor: '#ff5628',
  })
    .then(async () => {
      try {
        const { data: response } = await historyDelete({ aweme_id })

        if (response.code === 0) {
          showSuccessToast('已删除文案')
          onSetData()
        }
        else {
          showFailToast(response.errMsg || '删除失败')
        }
      }
      catch (e) {
        console.error('删除失败', e)
        showFailToast('删除失败')
      }
    })
    .catch(() => {
      // 用户取消删除
    })
}

/**
 * 跳转到文案详情页
 */
function goDetail(aweme_id, aweme_type, score_tip) {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/text-extract-detail?aweme_id=${aweme_id}&aweme_type=${aweme_type}&score_tip=${JSON.stringify(score_tip)}&is_navi=0`)
    openFlutterRouteLink(userStore, `${getCXH5Url()}/h5/kj/text-extract-detail?aweme_id=${aweme_id}&aweme_type=${aweme_type}&score_tip=${JSON.stringify(score_tip)}&is_navi=0`)
  }
  else {
    openFlutterRouteLink(userStore, `${getCXH5Url()}/h5/kj/text-extract-detail?aweme_id=${aweme_id}&aweme_type=${aweme_type}&score_tip=${JSON.stringify(score_tip)}&is_navi=0`)
  }
}

/**
 * 重置数据并重新加载
 */
function onSetData() {
  state.pageInfo.page = 1
  state.copywritingList = []
  getData()
}

/**
 * 清除搜索关键词
 */
function onClear() {
  state.keyword = ''
  onSetData()
}

/**
 * 清空输入框
 */
function cleanWord() {
  if (state.isRunning)
    return
  state.word = ''
}

/**
 * 打开剩余次数弹窗
 */
function onOpenResidue() {
  residuePopupRef.value?.onOpen(state.totalLen)
}

/**
 * 粘贴剪贴板内容
 * Web环境使用Clipboard API替代uni-app的getClipboardData
 */
async function onPaste() {
  try {
    const text = await navigator.clipboard.readText()
    state.word = text
  }
  catch (e) {
    console.error('获取剪贴板内容失败', e)
    showFailToast('获取剪贴板内容失败，请手动粘贴')
  }
}

/**
 * 页面滚动到提取区域
 * Web环境使用scrollIntoView替代uni-app的pageScrollTo
 */
function pageScroll() {
  const element = document.querySelector('.take-box')
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

/**
 * 防抖函数
 */
function debounce(fn, wait) {
  let timeout = null
  return function (...args) {
    if (timeout !== null)
      clearTimeout(timeout)
    timeout = window.setTimeout(() => {
      fn.apply(this, args)
    }, wait)
  }
}

// 处理滑动单元格打开事件
function handleSwipeOpen(index) {
  state.activeSwipeIndex = index
}

// 处理滑动单元格关闭事件
function handleSwipeClose() {
  state.activeSwipeIndex = -1
}

// 使用防抖处理搜索
const debouncedSearch = debounce(onSetData, 500)
</script>

<style scoped>
/* 页面样式 */
.text-extract-page {
  background: url('~@cdn?18dfb8cd6214') no-repeat;
  background-size: 100% 812px;
  width: 100%;
  min-height: 100vh;
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    sans-serif;
  transition: background-color 0.3s ease;
}

/* 滚动时的背景色 */
.text-extract-page.scrolled {
  background: #f6f6f6;
}

/* 链接输入区域 */
.link-input-box {
  padding-bottom: 20px;
  position: relative;
  z-index: 10;
}

/* 输入框容器样式 */
.input-container {
  position: relative;
  z-index: 10;
}

/* 自定义textarea样式 */
.custom-textarea {
  background-color: #f6f6f6;
  position: relative;
  z-index: 11;
}

/* 处理输入框聚焦时的样式 */
.custom-textarea :deep(.van-field__control) {
  position: relative;
  z-index: 12;
}

/* 确保输入框在移动端聚焦时不被遮挡 */
@media screen and (max-width: 768px) {
  .input-container {
    transform: translateZ(0);
    -webkit-transform: translateZ(0);
  }

  .custom-textarea {
    transform: translateZ(0);
    -webkit-transform: translateZ(0);
  }
}

/* 提取中状态框样式 */
.take-box {
  width: 100%;
  height: 100px;
  background-color: white;
  border-radius: 8px;
  background: url('~@cdn?b54ecc9bc83e') no-repeat;
  background-size: 100% 100px;
}

/* 滑动删除相关样式 */
.swipe-cell-container {
  /* 防止滑动单元格的刻度场合出现问题 */
  overflow: hidden;
  border-radius: 10px;
}

.content-wrapper {
  overflow: hidden;
  border-radius: 10px;
  background-color: white;
  /* 这里使用过渡来平滑切换圆角状态 */
  transition: border-radius 0.3s ease;
}

.content-wrapper.no-radius {
  /* 滑动显示时移除右侧圆角 */
  border-radius: 10px 0 0 10px;
}

.delete-btn {
  height: 100%;
  /* 添加右边圆角 */
  border-radius: 0 10px 10px 0;
}

/* 工具类样式 */
.min-h-screen {
  min-height: 100vh;
}
.bg-gray-100 {
  background-color: #f6f6f6;
}
.bg-white {
  background-color: #ffffff;
}
.text-#007AFF {
  color: #ff5628;
}
.rounded-4 {
  border-radius: 16px;
}
.rounded-8 {
  border-radius: 10px;
}
.text-2xl {
  font-size: 1.5rem;
}
.text-18 {
  font-size: 1.125rem;
}
.text-14 {
  font-size: 0.875rem;
}
.text-12 {
  font-size: 0.75rem;
}
.text-lg {
  font-size: 1.125rem;
}
.text-sm {
  font-size: 0.875rem;
}
.font-semibold {
  font-weight: 600;
}
.text-gray-800 {
  color: #333333;
}
.text-gray-500 {
  color: #999999;
}
.cursor-pointer {
  cursor: pointer;
}

:deep(.van-search__field) {
  background-color: #fff;
  border-radius: 16px;
  padding: 0 12px;
}
</style>

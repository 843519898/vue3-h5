<template>
  <div class="remove-watermark-page">
    <div :style="{ height: `${appStatusHeight}px` }" />
    <GoldenTabs :current="0" :is-scrolled="state.isScrolled" />
    <div class="bg-white px-12 pb-16">
      <div class="flex items-center justify-between">
        <div class="text-14 text-[#333] font-600">
          请输入视频链接
        </div>
        <div class="flex items-center justify-center" @click="onClickDesc">
          <img src="@cdn?d5dbcd19fdb2" class="h-16 w-16">
          <span class="ml-5 text-13 text-[#666]">功能说明</span>
        </div>
      </div>
      <div class="copy-extraction relative mt-10 overflow-hidden rounded-8 bg-[#f9f9f9] pb-30 pt-12">
        <van-field
          v-model="state.word"
          type="textarea"
          placeholder="支持视频去水印（抖音/快手/小红书/西瓜）、图文去水印（抖音/快手/小红书）"
          :rows="5"
          autosize
          class="bg-transparent"
          style="z-index: 1;"
        />
        <div class="absolute bottom-0 right-12 z-10 pb-6">
          <span v-if="state.word" class="text-12 text-#007AFF" @click="state.word = ''">清空</span>
        </div>
      </div>
      <template v-if="state.limitVideo">
        <div class="w-full flex items-center justify-center pt-16">
          <van-button
            type="primary"
            color="#1C1C1E"
            class="h-40 w-170 rounded-40 text-14"
            @click="shareToFriend"
          >
            分享到好友群
          </van-button>
        </div>
        <div class="mt-12 flex items-center justify-center">
          <span class="text-center text-12 text-[#999]">今日免费次数已用完！<br>分享好友群+3次</span>
        </div>
      </template>
      <template v-else>
        <div class="w-full flex items-center justify-center pt-16">
          <van-button
            type="primary"
            color="#1C1C1E"
            round
            class="h-40 w-full rounded-40 text-14"
            :disabled="!state.word"
            @click="onFuncButton"
          >
            <div class="flex items-center justify-center">
              <img src="@cdn?850a013666e0" class="mr-4 h-14 w-14">
              <span class="mr-4 text-#fff">{{ requiredBeans }}</span>
              <span>一键去水印</span>
            </div>
          </van-button>
        </div>
        <!-- <div class="mt-12 flex items-center justify-center">
          <span class="text-12 text-[#999]">蝉快剪用户<span class="text-#007AFF font-600">限时免费</span></span>
        </div> -->
      </template>
    </div>
    <div>
      <div
        class="flex items-center justify-between bg-#f6f6f6 px-12 pb-18"
      >
        <div class="flex items-center">
          <span class="text-16 text-[#333] font-600">我的记录</span>
          <span class="mx-4 text-12 text-[#999]">({{ state.pageInfo.total_count }}/30)</span>
          <img src="@cdn?d5dbcd19fdb2" class="h-16 w-16" @click="onOpenResidue">
        </div>
        <div class="w-140 transition-all" :class="{ 'w-200': state.isFocusSearch }">
          <van-search
            v-model="state.keyword"
            placeholder="搜索文案"
            placeholder-class="text-#8E8E93"
            shape="round"
            left-icon="https://cdn-static.chanmama.com/sub-module/static-file/0/9/2c875c0d8e"
            background="#f6f6f6"
            @update:model-value="debounce(onResetPage, 500)"
            @clear="onClear"
            @focus="state.isFocusSearch = true"
            @blur="state.isFocusSearch = false"
          />
        </div>
      </div>
      <div class="min-h-[200px] bg-[#F6F6F6] px-12 pb-12">
        <van-config-provider :theme-vars="themeVars">
          <van-grid :gutter="10" :column-num="2">
            <van-grid-item v-for="(item, index) in state.list" :key="index" :icon="item.icon">
              <VideoListItem
                :item="item"
                @on-reset-page="onResetPage"
              />
            </van-grid-item>
          </van-grid>
        </van-config-provider>
        <van-empty
          v-if="state.list.length === 0 && state.loadStatus === 'nomore'"
          image="https://cdn-static.chanmama.com/sub-module/static-file/3/7/41ff90e9b8"
          image-size="80"
          description="暂无数据"
        />
        <van-list
          v-else
          v-model:loading="state.loading"
          :finished="state.loadStatus === 'nomore'"
          finished-text="没有更多了"
          @load="getListHistory"
        />
      </div>
    </div>
    <VideoDescPopup ref="videoDescPopupRef" @on-jump-video="onJumpVideo" />
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { closeToast, showDialog, showToast } from 'vant'
import { debounce, getCXH5Url } from '@/utils/tools.js'
import { findNoWatermarkHistory, getNoWatermarkLimit, noWatermarkTran } from '@/api/tools.js'
import GoldenTabs from './components/golden-tabs.vue'
import VideoDescPopup from './components/video-desc-popup.vue'
import VideoListItem from './components/video-list-item.vue'
import { useUserStore } from '@/stores/index.js'
import { useRoute, useRouter } from 'vue-router'
import { openFlutterRouteLink, openKjBeanBuyPopup } from '@/utils/js-bridge'
import { RemoveWatermark } from '@/pages/kj/enum/code'
import { getBeanBalance } from '@/api/kuai-jian.js'
import { trackEvent } from '@/utils/track-event.js'

const BE_POINTS_INVITE_CODE = 'bePointsInviteCode'
const REMOVE_WATERMARK_TOOLS_KEY = 'removeWatermarkToolsData'

const themeVars = {
  gridItemContentBackground: '#F6F6F6',
  gridItemContentPadding: '0px',
}

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const videoDescPopupRef = ref()
const isLogin = computed(() => !!userStore.getH5Token())
const appStatusHeight = userStore.env.statusBarHeight

// 计算所需蝉豆数量
const requiredBeans = computed(() => {
  return userStore.getBeanQuantityByCode(RemoveWatermark)
})

const state = reactive({
  word: '',
  list: [],
  loadStatus: 'loadmore',
  loading: false,
  finished: false,
  pageInfo: {
    page: 1,
    size: 10,
    total_count: 0,
    total_page: 1,
  },
  keyword: '',
  isFocusSearch: false,
  limitVideo: false,
  isScrolled: false, // 是否已滚动
})

/**
 * 处理滚动时背景色变化
 */
function handleScrollBackground() {
  const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
  state.isScrolled = scrollTop > 0
}

// 发送页面滚动事件通知给组件
const emitScrollEvent = (scrollTop) => {
  window.dispatchEvent(new CustomEvent('onPageScroll', { detail: { scrollTop } }))
}

// 监听页面滚动
const setupScrollListener = () => {
  window.addEventListener('scroll', () => {
    emitScrollEvent(window.scrollY)
  })
}

onMounted(() => {
  trackEvent()
  localStorage.removeItem(REMOVE_WATERMARK_TOOLS_KEY)
  // 初始化页面数据
  setupScrollListener()

  // 处理URL参数
  const word = route.query.word
  const isAutoGetData = route.query.isAutoGetData

  if (word) {
    try {
      state.word = typeof word === 'string' ? JSON.parse(decodeURIComponent(word)) : ''
      if (isAutoGetData) {
        onFuncButton()
      }
    }
    catch (e) {
      state.word = typeof word === 'string' ? word : ''
    }
  }

  nextTick(() => {
    // 将滚动条回到顶部
    window.scrollTo({
      top: 0,
    })
  })

  // 初始化页面数据
  onResetPage()

  // 检查用户登录状态
  if (isLogin.value) {
    getLimitVideo()
  }

  // 添加滚动监听处理背景色变化
  window.addEventListener('scroll', handleScrollBackground)
})

/**
 * 组件销毁时清理
 * 替代uni-app的onUnload
 */
onUnmounted(() => {
  window.removeEventListener('scroll', handleScrollBackground)
})

// 检查用户今日去水印次数是否达到限制
async function getLimitVideo() {
  try {
    const { data: response } = await getNoWatermarkLimit()
    const { errCode, code } = response
    state.limitVideo = errCode === 60005
  }
  catch (error) {
    console.error('检查去水印限制失败:', error)
  }
}

// 分享给好友增加今日次数
function shareToFriend() {
  showToast('请分享给好友')
  // 此处需要根据实际情况实现分享功能
}

// 重置页面数据并重新获取列表
function onResetPage() {
  state.list = []
  state.pageInfo = {
    page: 1,
    size: 10,
    total_count: 0,
    total_page: 1,
  }
  state.finished = false
  state.loading = false
  getListHistory()
}

// 获取历史列表数据
async function getListHistory() {
  if (state.finished || state.loading)
    return

  state.loading = true
  state.loadStatus = 'loading'

  try {
    const { data: response } = await findNoWatermarkHistory({
      search: state.keyword,
      ...state.pageInfo,
    })

    console.log(response, 'response')

    if (response.code === 0) {
      const { data } = response
      state.list = [...state.list, ...(data?.list || [])]
      state.pageInfo = data.page_info
      state.pageInfo.page++

      // 判断是否已加载完全部数据
      if (data?.page_info.total_count === state.list.length) {
        state.loadStatus = 'nomore'
        state.finished = true
      }
      else {
        state.loadStatus = 'loadmore'
        state.finished = false
      }
    }
  }
  catch (error) {
    console.error('获取历史列表失败:', error)
  }
  finally {
    state.loading = false
  }
}

// 获取本地存储数据
function getLocalStorage(key) {
  return localStorage.getItem(key)
}

// 设置本地存储数据
function setLocalStorage(key, value) {
  localStorage.setItem(key, value)
}

// 点击去水印按钮处理函数
async function onFuncButton() {
  if (!state.word)
    return

  const { data: totalBean } = await getBeanBalance()
  if (+totalBean.total < +requiredBeans.value) {
    showToast('蝉豆余额不足')
    await openKjBeanBuyPopup(userStore)
    return
  }

  if (getLocalStorage('isDisableShowVideoDescPopup')) {
    await onJumpVideo()
    return
  }

  onClickDesc()
  setLocalStorage('isDisableShowVideoDescPopup', 'true')
}

// 跳转到视频详情页
async function onJumpVideo() {
  if (!state.word)
    return

  showToast({
    type: 'loading',
    message: '加载中...',
    forbidClick: true,
    duration: 0,
  })

  try {
    const pointsObj = {}
    const inviteCode = getLocalStorage(BE_POINTS_INVITE_CODE)

    if (inviteCode) {
      pointsObj.invite_code = inviteCode
    }

    const { data: response } = await noWatermarkTran({
      url: state.word,
      ...pointsObj,
    })

    closeToast()

    if (response.code === 0) {
      const score_tip = {
        ...response?.data?.score_tip,
      }

      const routePath = [4, 6, 8, 9].includes(response?.data?.aweme_type) ? '/kj/remove-watermark-image' : '/kj/remove-watermark-detail'

      localStorage.setItem(REMOVE_WATERMARK_TOOLS_KEY, JSON.stringify({ ...response.data, word: state.word }))

      if (userStore?.env.platform === 'web') {
        router.push(`${routePath}?aweme_id=${response.data.aweme_id}&score_tip=${JSON.stringify(score_tip)}&is_navi=0`)
      }
      else {
        openFlutterRouteLink(userStore, `${getCXH5Url()}/h5${routePath}?aweme_id=${response.data.aweme_id}&score_tip=${JSON.stringify(score_tip)}&is_navi=0`)
      }
    }
    else {
      showToast(response.errMsg)
    }
  }
  catch (error) {
    closeToast()
    console.error('获取视频详情失败:', error)
  }
}

// 显示功能说明弹窗
function onClickDesc() {
  videoDescPopupRef.value.onOpen()
}

// 显示保留规则说明
function onOpenResidue() {
  showDialog({
    title: '功能说明',
    message: '仅保留近七天内的30个视频',
    showCancelButton: false,
    confirmButtonText: '我知道了',
    confirmButtonColor: '#007AFF',
  })
}

// 清空搜索内容
function onClear() {
  state.word = ''
  onResetPage()
}
</script>

<style lang="scss" scoped>
.remove-watermark-page {
  width: 100%;
  background: url('~@cdn?18dfb8cd6214');
  background-repeat: no-repeat;
  background-size: 100% 100vh;
  min-height: 100vh;
}
.copy-extraction {
  :deep(.van-field) {
    background-color: transparent;
    padding: 0 12px;
  }

  :deep(.van-field__control) {
    color: #333;
    position: relative;
    z-index: 1;
  }
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.van-grid-item__content) {
  &::after {
    border: none !important;
  }
  background-color: transparent;
  padding: 0;
}

:deep(.van-search__field) {
  background-color: #fff;
  border-radius: 16px;
  padding: 0 12px;
}

/* 工具类样式 */
.text-orange {
  color: #007aff;
}
.font-semibold {
  font-weight: 600;
}
.text-gray-400 {
  color: #9ca3af;
}
</style>

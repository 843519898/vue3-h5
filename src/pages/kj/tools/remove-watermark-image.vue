<template>
  <div class="relative min-h-[100vh] bg-[#f5f5f5]" :style="{ '--status-bar-height': `${appStatusHeight - 1}px` }">
    <div
      :style="{ height: `${appStatusHeight}px` }"
      class="fixed left-0 right-0 top-0 z-999 w-full bg-#fff"
    />
    <van-config-provider :theme-vars="themeVars">
      <van-nav-bar
        title="去水印详情"
        :border="false"
        placeholder
        left-arrow
        fixed
        @click-left="backPages(userStore)"
      />
    </van-config-provider>
    <div :style="{ height: `${appStatusHeight}px` }" />
    <div class="relative z-[11] bg-white px-12 py-16">
      <div class="text-14 text-[#000]" @click="onCopyTitle">
        <span>{{ state.videoDetail.aweme_title || state.videoDetail.title }}</span>
        <span class="ml-4">
          <img src="@cdn?2867fd83bd8b" class="h-15 w-15 translate-y-[3px]">
        </span>
      </div>
      <div class="mt-5 text-12 text-[#999]">
        <span>
          发布时间：{{
            formatTime(state.videoDetail.create_time * 1000 || state.videoDetail.aweme_time * 1000, 'YYYY-MM-DD')
          }}
        </span>
        <span class="ml-10">点赞数：{{ getNumberShow(state.videoDetail.digg_count) }}</span>
      </div>
    </div>

    <div v-if="isShowGoods" class="box-border w-full bg-[#f5f5f5] px-12 pt-12">
      <div v-if="state.videoDetail.product.jx_status === 2">
        <GoodsItem :item="state.videoDetail.product" :add-source="78" />
      </div>
      <div v-else>
        <SimilarGoodsItem :item="state.videoDetail.product" />
      </div>
    </div>

    <div v-if="!isShowVideo" class="relative flex flex-1">
      <van-image
        :src="state.videoDetail.cover"
        class="h-full w-full blur"
        fit="contain"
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
        <div class="mt-20">
          <van-button
            class="h-37 w-92"
            color="rgba(245,245,245,0.8)"
            round
            size="small"
            @click="onGoBack"
          >
            <span class="text-12 text-[#666] font-600">取消去水印</span>
          </van-button>
        </div>
      </div>
    </div>
    <div v-if="state.videoDetail.notes && state.videoDetail.notes.length > 0" class="grid grid-cols-2 mt-12 gap-3 px-3 pb-3">
      <div
        v-for="(item, index) in state.videoDetail.notes"
        :key="index"
        class="relative aspect-square overflow-hidden rounded-md"
        @click="onClickCheck(item)"
      >
        <van-image
          :src="item"
          class="h-full w-full"
          fit="contain"
        />
        <div class="absolute left-3 top-3">
          <van-checkbox
            :model-value="isItemSelected(item)"
            icon-size="18px"
            checked-color="#ff5628"
          />
        </div>
      </div>
    </div>
    <div class="h-80" />
    <div v-if="isShowVideo" class="safe-area-bottom bottom-button z-100 bg-white">
      <div class="flex items-center justify-between px-12 py-10">
        <div class="flex items-center" @click="onClickAllCheck">
          <van-checkbox
            :model-value="state.isAllSelect.length > 0"
            icon-size="18px"
            checked-color="#ff5628"
          />
          <span class="ml-3 text-14 text-[#999]">全选</span>
        </div>
        <van-button
          type="primary"
          color="#ff5628"
          round
          class="!h-38 !w-140"
          :disabled="state.selectImage.length === 0"
          @click="onSaveVideo"
        >
          保存到相册<span v-if="state.selectImage.length > 0">({{ state.selectImage.length }})</span>
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { closeToast, showToast } from 'vant'
import { formatTime, getNumberShow } from '@/utils/tools.js'
import { downloadRecord, noWatermarkDetail, noWatermarkDownload, stopNoWatermark } from '@/api/tools'
import GoodsItem from './components/goods-item.vue'
import SimilarGoodsItem from './components/similar-goods-item.vue'
import { backPages, copy2Clipboard, downloadFile } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight

// 定义Vant组件的主题变量
const themeVars = {
  navBarIconColor: '#525252',
  navBarArrowSize: '20px',
}

// 响应式状态管理
const state = reactive({
  videoDetail: {},
  time: 20,
  selectImage: [], // 已选择的图片列表
  isAllSelect: [{ id: 'all' }], // 全选状态
  isDestroyed: false, // 组件是否已销毁
  processing: false, // 处理状态
})

// 企业微信用户信息
const companyWXInfo = ref({
  uid: '',
  aweme_type: '5',
  aweme_id: '',
})

// 计算属性：是否显示图片列表
const isShowVideo = computed(() => {
  return !!state.videoDetail?.notes && state.videoDetail.notes.length > 0
})

// 计算属性：是否显示商品信息
const isShowGoods = computed(() => {
  return state.videoDetail.product && !companyWXInfo.value.uid
})

// 判断某项是否被选中
function isItemSelected(item) {
  return state.selectImage.some(selectedItem => selectedItem.id === item)
}
// 组件挂载时初始化数据和处理参数
onMounted(() => {
  // 获取路由参数
  const query = route.query

  if (query.uid) {
    companyWXInfo.value = { ...query }
    const nowStamp = Math.floor(Date.now() / 1000)
    // 根据时间戳判断是否需要直接获取详情还是启动轮询
    nowStamp > Number(query.ts) ? getVideoDetail(query.aweme_id) : workTime()
    return
  }

  if (query.aweme_id) {
    getVideoDetail(query.aweme_id)
  }
  else {
    // 从前一页面传递的状态中获取数据
    if (history.state?.toolsData) {
      state.videoDetail = history.state.toolsData
    }
    state.time = 20
    // 启动去水印处理
    workTime()
  }
})

// 组件卸载时清理资源
onUnmounted(() => {
  state.time = 22
  state.isDestroyed = true
})

// 复制链接函数
async function onCopyLinkImg(info, text) {
  // 使用复制链接弹窗
  await copy2Clipboard(info, userStore?.env.platform === 'flutter', userStore)
  showToast(text || '复制成功')
}

// 复制标题
async function onCopyTitle() {
  await copy2Clipboard(state.videoDetail.aweme_title || state.videoDetail.title, userStore?.env.platform === 'flutter', userStore)
  showToast('复制成功')
}

// 获取视频详情
async function getVideoDetail(aweme_id) {
  try {
    // 显示加载提示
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
      if (!state.videoDetail.notes || state.videoDetail.notes.length === 0) {
        workTime(aweme_id)
      }

      // 默认全选图片
      if (state.videoDetail?.notes && state.videoDetail.notes.length > 0) {
        state.videoDetail.notes.forEach((item) => {
          state.selectImage.push({
            id: item,
          })
        })
      }
    }
    else {
      showToast('获取图片详情失败')
    }
  }
  catch (error) {
    closeToast()
    showToast('获取图片详情失败')
    console.error('获取图片详情失败:', error)
  }
}
// 轮询处理去水印状态
async function workTime(aweme_id) {
  // 退出条件判断
  if (state.time === 21 || state.isDestroyed)
    return

  try {
    const awemeId = aweme_id || (companyWXInfo.value.uid ? companyWXInfo.value.aweme_id : state.videoDetail.aweme_id)

    // 处理状态标记
    state.processing = true

    const { data: response } = await noWatermarkDownload({
      uid: companyWXInfo.value.uid,
      aweme_id: awemeId,
      aweme_type: companyWXInfo.value.uid ? companyWXInfo.value.aweme_type : state.videoDetail.aweme_type,
    })

    if (response.code === 0) {
      // 去水印成功
      state.videoDetail = { ...state.videoDetail, ...response.data }

      // 默认全选图片
      if (state.videoDetail?.notes && state.videoDetail.notes.length > 0) {
        state.selectImage = []
        state.videoDetail.notes.forEach((item) => {
          state.selectImage.push({
            id: item,
          })
        })
      }

      showToast('图集去水印成功')
      state.processing = false
      return
    }

    // 处理特殊错误码
    if (response.errCode === 99881) {
      showToast(response.msg)
      state.processing = false
      return
    }

    if (response.errCode === 50000) {
      showToast(response.msg)
      setTimeout(() => {
        navBack()
      }, 2000)
      state.processing = false
      return
    }
  }
  catch (error) {
    console.error('去水印处理失败:', error)
  }

  // 计时器，变速进度模拟（开始快，结尾慢）
  const timeoutMs = state.time > 15 ? 600 : (state.time > 10 ? 800 : (state.time > 5 ? 1000 : 1200))

  setTimeout(() => {
    if (!state.isDestroyed) {
      state.time--
      workTime()
    }
  }, timeoutMs)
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
    return filename || `image_${Date.now()}.png`
  }
  catch {
    return `image_${Date.now()}.png`
  }
}

// 保存选择的图片
async function onSaveVideo() {
  if (state.selectImage.length === 0) {
    showToast('请勾选图片后继续')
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

  // 准备下载链接列表
  const imageUrls = state.selectImage.map(item => item.id)
  const copyText = imageUrls.join('\n')

  try {
    showToast({
      type: 'loading',
      message: '保存中...',
      forbidClick: true,
      duration: 0,
    })

    // 并发保存下载多张图片
    for (let index = 0; index < imageUrls.length; index++) {
      const url = imageUrls[index]
      console.log(getFileNameFromUrl(url), 'getFileNameFromUrl(url)')

      await downloadFile({ url, filename: getFileNameFromUrl(url) })
    }
    closeToast()
  }
  catch (error) {
    console.error('下载图片失败:', error)
    closeToast()

    // 下载失败时提供复制链接选项
    onCopyLinkImg(copyText, '已复制图片链接，请在浏览器中打开下载')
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

// 取消去水印处理
async function onGoBack() {
  try {
    showToast({
      type: 'loading',
      message: '取消中...',
      forbidClick: true,
      duration: 0,
    })

    const { data: response } = await stopNoWatermark({
      aweme_id: state.videoDetail.aweme_id,
    })

    closeToast()

    if (response.code === 0) {
      navBack()
    }
    else {
      showToast('取消失败')
    }
  }
  catch (error) {
    closeToast()
    console.error('取消去水印失败:', error)
    showToast('取消失败，请重试')
  }
}

// 图片选择逻辑
function onClickCheck(item) {
  // 查找图片是否已被选中
  const selectedIndex = state.selectImage.findIndex(sel => sel.id === item)

  if (selectedIndex !== -1) {
    // 已选中，移除选择
    state.selectImage.splice(selectedIndex, 1)

    // 如果有图片未选中，取消全选状态
    if (state.selectImage.length < state.videoDetail.notes.length) {
      state.isAllSelect = []
    }
    return
  }

  // 未选中，添加到选择列表
  state.selectImage.push({
    id: item,
  })

  // 如果所有图片都被选中，设置全选状态
  if (state.selectImage.length === state.videoDetail.notes.length) {
    state.isAllSelect = [{ id: 'all' }]
  }
}
// 全选/取消全选操作
function onClickAllCheck() {
  if (state.isAllSelect.length > 0) {
    // 取消全选
    state.isAllSelect = []
    state.selectImage = []
  }
  else {
    // 全选所有图片
    state.isAllSelect = [{ id: 'all' }]
    state.selectImage = state.videoDetail.notes.map((i) => {
      return { id: i }
    })
  }
}

// 页面返回操作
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
  bottom: 0;
  left: 0;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  height: 60px;
}

.blur {
  filter: blur(20px);
}

.safe-area-bottom {
  padding-bottom: constant(safe-area-inset-bottom); /* iOS 11.0 */
  padding-bottom: env(safe-area-inset-bottom); /* iOS 11.2+ */
}

// 图片网格相关样式
.aspect-square {
  aspect-ratio: 1/1;
}

// 渐变标题样式
.gradient-text {
  background: linear-gradient(to right, #f9d4c8, #edfdf8);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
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

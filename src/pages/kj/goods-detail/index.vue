<template>
  <div class="min-h-100vh bg-#f3f3f3 pb-60">
    <div class="tab-container fixed left-0 right-0 top-0 z-100" :class="{ 'tab-visible': !isAtTop }">
      <div :style="{ height: `${appStatusHeight}px` }" />
      <div class="relative h-44 flex items-center justify-center bg-#FFF">
        <img src="@cdn?bdcc4b2e295c" class="absolute left-16 h-24 w-24" @click="onBack">
        商品详情
      </div>
      <van-tabs v-model:active="state.current" color="#1C1C1E" @change="handleTabChange">
        <van-tab v-for="tabItem in state.tabList" :key="tabItem.value" :title="tabItem.name" />
      </van-tabs>
    </div>
    <div>
      <div ref="warpFirstRef" class="warp-first">
        <div :style="{ height: `${appStatusHeight}px` }" />
        <DetailInfo
          :goods-detail="state.goodsDetail"
          :shop-info="state.shopInfo"
          :product-id="state.product_id"
          @to-update-product-info="toUpdateProductInfo"
        />
        <GoodsSafe :goods-detail="state.goodsDetail" :intro-info="state.introInfo" />
        <GoodsEchart
          :goods-detail="state.goodsDetail"
          :product-id="state.product_id"
        />
        <HotVideo
          :product-id="state.product_id"
          :product-id-ori="state.goodsDetail?.product_id_ori"
          :goods-detail="state.goodsDetail"
        />
        <SimilarGoods :product-id="state.product_id" />
      </div>
      <div ref="warpSecondRef" class="warp-second">
        <GoodsLight :intro-info="state.introInfo" />
        <RecommendText :product-id="state.product_id" />
        <HotTailent :product-id="state.product_id" />
      </div>
      <div ref="warpThirdRef" class="warp-third">
        <ThrowPeople :product-id="state.product_id" />
        <DetailShop :product-id="state.product_id" :shop-info="state.shopInfo" />
      </div>
      <div ref="warpFourthRef" class="warp-fourth">
        <GoodsEvaluate :product-id="state.product_id" />
        <GoodsImage :intro-info="state.introInfo" />
      </div>
    </div>
  </div>
  <div class="bottom-action-bar fixed bottom-0 z-100 w-full border-t-0.5 border-t-#E5E6EB border-t-solid bg-#FFF px-16 py-8">
    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <div class="flex flex-col items-center" @click="copyLink">
          <img src="@cdn?3623509055ea" class="h-18 w-18">
          <span class="text-12 text-#1C1C1E">复制链接</span>
        </div>
        <div class="ml-16 flex flex-col items-center" @click="addShowcase">
          <img src="@cdn?a5967b7d40fa" class="h-18 w-18">
          <span class="text-12 text-#1C1C1E">加橱窗</span>
        </div>
      </div>
      <div class="flex items-center">
        <van-button plain class="font-500 !h-28 !border-0.5 !border-#1C1C1E !rounded-28 !text-12 !text-#1C1C1E" @click="onVideo">
          自主创作
        </van-button>
        <van-button v-if="state.goodsDetail?.tag_list?.some(tag => tag.id === 'custom-39')" type="primary" class="font-500 !ml-8 !h-28 !rounded-28 !border-none !bg-#1C1C1E !text-12 !text-#FFF" @click="openHotGoodsVideoPopupRef">
          一键快剪
        </van-button>
      </div>
    </div>
  </div>
  <DouShowcasePopup ref="douShowcasePopupRef" />
  <UpdateProductPopup ref="updateProductPopupRef" />
  <HotGoodsVideoPopup ref="hotGoodsVideoPopupRef" />
</template>

<script setup>
import { getCommonUc, getDetailInfo, getGoodBaseInfoByKafka, getShopDetail, productIntro } from '@/api/goods-detail.js'
import DetailInfo from '@/pages/kj/goods-detail/components/detail-info.vue'
import { closeToast, showLoadingToast, showToast } from 'vant'
import UpdateProductPopup from '@/pages/kj/goods-detail/components/update-product-popup.vue'
import GoodsEchart from '@/pages/kj/goods-detail/components/goods-echart.vue'
import GoodsSafe from '@/pages/kj/goods-detail/components/goods-safe.vue'
import SimilarGoods from '@/pages/kj/goods-detail/components/similar-goods.vue'
import GoodsLight from '@/pages/kj/goods-detail/components/goods-light.vue'
import HotVideo from '@/pages/kj/goods-detail/components/hot-video.vue'
import RecommendText from '@/pages/kj/goods-detail/components/recommend-text.vue'
import HotTailent from '@/pages/kj/goods-detail/components/hot-tailent.vue'
import DetailShop from '@/pages/kj/goods-detail/components/detail-shop.vue'
import ThrowPeople from '@/pages/kj/goods-detail/components/throw-people.vue'
import GoodsEvaluate from '@/pages/kj/goods-detail/components/goods-evaluate.vue'
import GoodsImage from '@/pages/kj/goods-detail/components/goods-image.vue'
import DouShowcasePopup from '@/pages/kj/components/dou-showcase-popup.vue'
import { useUserStore } from '@/stores/index.js'
import HotGoodsVideoPopup from '@/pages/kj/components/hot-goods-video-popup.vue'
import { backPages, copy2Clipboard, openRouteLink } from '@/utils/js-bridge.js'

const updateProductPopupRef = ref()
const douShowcasePopupRef = ref()
const moreKjVideoPopupRef = ref()
const hotGoodsVideoPopupRef = ref()
const route = useRoute()
const userStore = useUserStore()
const router = useRouter()
const appStatusHeight = userStore.env.statusBarHeight

// 各个内容区域的引用
const warpFirstRef = ref(null)
const warpSecondRef = ref(null)
const warpThirdRef = ref(null)
const warpFourthRef = ref(null)

const isAtTop = ref(true) // 新增：标记是否在页面顶部

const state = reactive({
  product_id: route.query.product_id,
  goodsDetail: {},
  shopInfo: {},
  introInfo: {},
  current: 0,
  tabList: [
    {
      name: '商品信息',
      value: 'xx',
    },
    {
      name: '创作素材',
      value: 'sj',
    },
    {
      name: '投放人群',
      value: 'tf',
    },
    {
      name: '评价/详情',
      value: 'xq',
    },
  ],
  scrolling: false, // 标记是否正在进行编程式滚动
})

onMounted(() => {
  getGoodsDetail()
  getShopDetailApi()
  getIntroData()

  // 添加滚动监听事件
  window.addEventListener('scroll', handleScroll)

  // 初始化时检查一次滚动位置
  checkScrollPosition()
})

onUnmounted(() => {
  // 组件卸载时移除滚动监听
  window.removeEventListener('scroll', handleScroll)
})

// 检查滚动位置
const checkScrollPosition = () => {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop
  isAtTop.value = scrollTop < 5 // 使用更小的阈值，更精确地检测顶部位置
}

// 节流函数
const throttle = (fn, delay) => {
  let lastCall = 0
  return function (...args) {
    const now = new Date().getTime()
    if (now - lastCall < delay) {
      return
    }
    lastCall = now
    return fn(...args)
  }
}

// 处理滚动事件（使用节流优化）
const handleScroll = throttle(() => {
  // 检查是否在顶部以控制选项卡可见性
  checkScrollPosition()

  // 如果是编程式滚动触发的，不处理选项卡切换
  if (state.scrolling)
    return

  const tabHeight = 44 // Tab栏高度，根据实际调整
  const offset = 60 // 偏移量，考虑到Tab栏固定位置

  // 获取各区域位置
  const warpRefs = [warpFirstRef, warpSecondRef, warpThirdRef, warpFourthRef]

  for (let i = warpRefs.length - 1; i >= 0; i--) {
    const el = warpRefs[i].value
    if (!el)
      continue

    const top = el.getBoundingClientRect().top
    if (top <= tabHeight + offset) {
      if (state.current !== i) {
        state.current = i
      }
      break
    }
  }
}, 50) // 减少节流时间，使响应更灵敏

// 处理Tab切换事件
const handleTabChange = (index) => {
  // 如果是第一个菜单，直接滚动到顶部
  if (index === 0) {
    state.scrolling = true
    window.scrollTo({
      top: 0,
      behavior: 'auto',
    })

    setTimeout(() => {
      state.scrolling = false
      // 显式设置回到顶部状态，确保选项卡透明度为0
      isAtTop.value = true
    }, 500)
    return
  }

  const warpRefs = [warpFirstRef, warpSecondRef, warpThirdRef, warpFourthRef]
  const targetEl = warpRefs[index].value

  if (!targetEl)
    return

  const tabHeight = 44 // Tab栏高度，根据实际调整

  // 标记为编程式滚动，避免触发滚动事件处理
  state.scrolling = true

  // 滚动到目标位置
  const targetPosition = targetEl.getBoundingClientRect().top + window.pageYOffset - tabHeight

  window.scrollTo({
    top: targetPosition,
    behavior: 'auto',
  })

  // 滚动结束后重置标记
  setTimeout(() => {
    state.scrolling = false
  }, 500) // 设置时间略长于滚动动画时间
}

async function getGoodsDetail() {
  try {
    const params = { product_id: state.product_id }
    const {
      data: { data },
    } = await getDetailInfo(params)
    state.goodsDetail = data
  }
  catch (e) {
    console.log(e)
  }
}

async function getShopDetailApi() {
  try {
    const {
      data: { data },
    } = await getShopDetail({
      product_id: state.product_id,
    })
    state.shopInfo = data
  }
  catch (e) {
    console.log(e)
  }
}

const getIntroData = async () => {
  try {
    const {
      data: { data },
    } = await productIntro({ product_id: state.product_id })
    state.introInfo = data
  }
  catch (e) {
    console.log(e)
  }
}

async function toUpdateProductInfo() {
  showLoadingToast({
    message: '更新中...',
    forbidClick: true,
  })
  try {
    const {
      data: { errCode, errMsg },
    } = await getGoodBaseInfoByKafka({ id: [state.product_id] })
    if (errCode === 0) {
      updateProductPopupRef.value.onOpen()
    }
    else {
      showToast(errMsg)
    }
  }
  catch (error) {
    console.log(error)
  }
  finally {
    closeToast()
  }
}

const addShowcase = async () => {
  // if (userStore.benefitInfo?.free === true) {
  //   const res = await openKjVipBuyPopup(userStore)
  //   console.log(res, 'res')
  //   return
  // }
  douShowcasePopupRef.value.onOpen([{ product_id: state.product_id }])
}

const copyLink = async () => {
  // if (userStore.benefitInfo?.free === true) {
  //   const res = await openKjVipBuyPopup(userStore)
  //   console.log(res, 'res')
  //   return
  // }
  const obj = {
    product_url: state.goodsDetail.detail_url,
    add_source: 60,
    user_id: '',
    from_index: '7001',
  }
  const {
    data: { data, errCode, errMsg },
  } = await getCommonUc(obj)
  if (errCode === 0) {
    console.log(data)
    try {
      await copy2Clipboard(data?.product_url, userStore?.env.platform === 'app' || userStore?.env.platform === 'flutter', userStore)
      // if (store.state.env.platform === 'app') {
      //   await copy2Clipboard(data?.product_url, false, this.matchId)
      // } else {
      //   await timeout(100)
      //   copy(data?.product_url)
      // }
      showToast('复制成功')
    }
    catch (e) {
      console.log(e)
      showToast('复制失败')
    }
    showToast('复制成功')
  }
  else {
    showToast(errMsg)
  }
}

const onVideo = () => {
  console.log(state.goodsDetail?.product_id_ori, 'state.goodsDetail?.product_id_ori')

  if (userStore?.env.platform === 'web') {
    router.push(`/kj/edit?product_id=${state.goodsDetail?.product_id_ori}`)
  }
  else {
    const productId = state.goodsDetail?.product_id_ori
    openRouteLink(userStore, `kjFlutter://edit?is_navi=0${productId ? `&product_id=${productId}` : ''}&clipScene=SameStyleCut`)
  }
}

const openHotGoodsVideoPopupRef = () => {
  hotGoodsVideoPopupRef.value.onOpen(state.goodsDetail)
}

const onBack = () => {
  backPages(userStore)
}
</script>

<style scoped>
.tab-container {
  opacity: 0;
  transition: opacity 0.2s ease; /* 缩短过渡时间，使反应更快 */
  background-color: #fff; /* 添加背景色确保内容不透明 */
}

.tab-visible {
  opacity: 1;
}

.warp-first,
.warp-second,
.warp-third,
.warp-fourth {
  scroll-margin-top: 44px; /* 为每个区域设置滚动边距，考虑固定的Tab栏 */
}

/* 底部操作栏安全区域适配 */
.bottom-action-bar {
  /* 为iOS设备添加底部安全区域内边距 */
  padding-bottom: calc(8px + constant(safe-area-inset-bottom)); /* iOS 11.0 */
  padding-bottom: calc(8px + env(safe-area-inset-bottom)); /* iOS 11.2+ */

  /* 确保在没有安全区域的设备上保持原有的padding */
  @supports not (padding-bottom: env(safe-area-inset-bottom)) {
    padding-bottom: 8px;
  }
}

/* 为支持安全区域的设备优化显示 */
@supports (padding-bottom: env(safe-area-inset-bottom)) {
  .bottom-action-bar {
    /* 在支持安全区域的设备上，确保背景色延伸到安全区域 */
    background: linear-gradient(to bottom, #fff 0%, #fff calc(100% - env(safe-area-inset-bottom)), #fff 100%);
  }
}
</style>

<template>
  <div class="min-h-100vh w-full flex flex-col items-center bg-#17171a">
    <div :style="{ height: `${appStatusHeight}px` }" />
    <div class="relative ml-16 h-44 w-full flex items-center justify-center">
      <img src="@cdn?22510a6ce643" class="absolute left-0 h-24 w-24" @click="onBack">
      <div v-if="isGoods" class="h-34 w-116 flex items-center justify-center rounded-8 bg-#262626">
        <div class="flex items-center text-12 text-#007AFF" @click="onSelectMode">
          {{ currentMode }}
          <img src="/src/assets/images/icon-arrow.svg" class="ml-4 h-14 w-14" style="filter: invert(30%) sepia(100%) saturate(5000%) hue-rotate(200deg) brightness(100%) contrast(100%);">
        </div>
      </div>
    </div>
    <div class="relative mt-20">
      <van-config-provider :theme-vars="{ imagePlaceholderBackground: '#17171a' }">
        <van-image
          :src="currentDigitalPeople.preview"
          fit="contain"
          class="h-274 w-full"
        >
          <template #loading>
            <van-loading type="spinner" size="20" />
          </template>
        </van-image>
      </van-config-provider>
      <div
        v-if="currentDigitalPeople.preview"
        class="absolute left-8 top-8 flex items-center justify-center rounded-4 px-5 py-2 text-10 text-#fff"
        style="background: rgba(17, 17, 17, 0.65)"
      >
        示例效果
      </div>
    </div>

    <!-- 数字人选择区域 -->
    <div class="mt-20 w-full rounded-t-12 bg-#262626">
      <!-- 标题 -->
      <div
        class="digital-title mb-10 w-full py-13 text-center text-16 text-#E5E6EB"
        style="border-bottom: 0.5px solid rgba(255, 255, 255, 0.10);"
      >
        数字人
      </div>

      <!-- 数字人网格 -->
      <div class="digital-people-container" :style="{ height: `${digitalContainerHeight}px` }">
        <van-config-provider :theme-vars="themeVars">
          <van-grid direction="horizontal" :border="false" :gutter="12" :column-num="3">
            <van-grid-item v-for="(item, index) in digitalPeople" :key="index" @click="selectDigitalPerson(index)">
              <div class="relative h-100 w-100 flex flex-col rounded-8" :class="{ 'selected-item': selectedIndex === index }">
                <van-image
                  class="h-full w-full"
                  lazy-load
                  fit="cover"
                  radius="8"
                  :src="getPeoplePreview(item)"
                >
                  <template #loading>
                    <van-loading type="spinner" size="20" />
                  </template>
                </van-image>
                <!-- VIP/SVIP标志 -->
                <!-- <div v-if="item.vipType" class="absolute right-4 top-4 rounded-18 px-6 py-2 text-10" :class="getVipClass(item.vipType)">
                  {{ item.vipType }}
                </div> -->
              </div>
            </van-grid-item>
          </van-grid>
        </van-config-provider>
      </div>

      <!-- 底部选项条 -->
      <div class="fixed-bottom-bar">
        <div class="flex items-center justify-between px-12">
          <!-- <div class="mr-10 h-44 w-96 flex items-center justify-center rounded-8 bg-#2F2F2F text-16 text-#fff font-500" @click="onManualCreate">
            手动创作
          </div> -->
          <div
            v-if="isGoods"
            class="h-44 flex flex-1 items-center justify-center rounded-8 text-16 text-#fff font-500"
            style="background: linear-gradient(90deg, #3F96FF 0%, #753FFF 100%)"
            @click="onAutoCreate"
          >
            下一步
          </div>
          <div
            v-else
            class="h-44 flex flex-1 items-center justify-center rounded-8 text-16 text-#fff font-500"
            style="background: linear-gradient(90deg, #3F96FF 0%, #753FFF 100%);"
            @click="onManualCreate"
          >
            下一步
          </div>
        </div>
      </div>
    </div>
    <SelectGoodPopup ref="selectGoodPopupRef" @select="onSelectGood" @select-local="onSelectLocal" />
    <SelectModePopup ref="selectModePopupRef" @confirm="onSelectModeConfirm" />
    <HotGoodsVideoPopup ref="hotGoodsVideoPopupRef" action="select" @select="onSelectAweme" />
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/index.js'
import { backPages, openRouteLink } from '@/utils/js-bridge.js'
import SelectGoodPopup from './components/select-good-popup.vue'
import SelectModePopup from './components/select-mode-popup.vue'
import HotGoodsVideoPopup from '@/pages/kj/components/hot-goods-video-popup.vue'
import { getMaterialList, getPublicDigitalPeople } from '@/api/kuai-jian.js'
import { showToast } from 'vant'

const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

const appStatusHeight = userStore.env.statusBarHeight
const selectedIndex = ref(0) // 选中的数字人索引
const selectedGood = ref(null)
const selectedAweme = ref(null)
const bottomBtnHeight = ref(0)
const showSelectGoodPopup = ref(false)
const selectGoodPopupRef = ref(null)
const selectModePopupRef = ref(null)
const hotGoodsVideoPopupRef = ref(null)
const isGoods = ref(true)
const selectedMode = ref(0)
const isManualCreate = ref(false)
// 模拟数字人数据
const digitalPeople = ref([])
const currentDigitalPeople = reactive({
  preview: '',
  name: '',
  id: '',
})

const digitalContainerHeight = ref(160) // 数字人容器默认高度

const getPeoplePreview = (item) => {
  // digitalPeople.value[index].figures?.[0]?.preview
  return item.figures?.[0]?.preview
}

const getDigitalPeople = async () => {
  try {
    const { data: { data, code, msg } } = await getPublicDigitalPeople()
    if (code === 0) {
      digitalPeople.value = data
      if (data.length > 0) {
        currentDigitalPeople.preview = data[0].figures?.[0]?.preview
        currentDigitalPeople.name = data[0].name
        currentDigitalPeople.id = data[0].id
      }
    }
    else {
      showToast(msg)
    }
  }
  catch (e) {
    console.error(e)
  }
}

// 定义Vant组件的主题变量
const themeVars = {
  gridItemContentPadding: '0px',
  gridItemContentBackground: '#38393B',
  imagePlaceholderBackground: '#38393B',
}

const modeMap = {
  0: { name: '混剪模式', code: 'VIDEO_EDITING' },
  1: { name: '溶图模式', code: 'IMAGE_MIXING' },
  2: { name: '溶图混剪模式', code: 'IMAGE_MIXING_AND_VIDEO_EDITING' },
}

const currentMode = computed(() => {
  return modeMap[selectedMode.value].name
})

onMounted(() => {
  const bottomBtnDom = document.querySelector('.fixed-bottom-bar')
  if (bottomBtnDom) {
    bottomBtnHeight.value = bottomBtnDom.offsetHeight + 10
  }
  isGoods.value = +route.query.is_goods === 1
  getDigitalPeople()

  // 计算数字人容器高度
  calculateDigitalContainerHeight()

  // 监听窗口大小变化
  window.addEventListener('resize', calculateDigitalContainerHeight)
})

onUnmounted(() => {
  // 移除事件监听
  window.removeEventListener('resize', calculateDigitalContainerHeight)
})

// 计算数字人容器高度
const calculateDigitalContainerHeight = () => {
  // 延迟执行以确保DOM已完全渲染
  setTimeout(() => {
    // 获取屏幕高度
    const screenHeight = window.innerHeight

    // 获取数字人标题元素
    const titleElement = document.querySelector('.digital-title')
    // 获取底部栏元素
    const bottomBarElement = document.querySelector('.fixed-bottom-bar')

    if (!titleElement || !bottomBarElement)
      return

    // 获取元素位置信息
    const titleRect = titleElement.getBoundingClientRect()
    const bottomBarRect = bottomBarElement.getBoundingClientRect()

    // 计算可用空间 = 底部栏顶部位置 - 标题底部位置
    // 这种计算方式更可靠，不依赖于内部计算的高度值
    const availableHeight = bottomBarRect.top - (titleRect.top + titleRect.height)

    // 设置容器高度，确保最小高度为100px，并减去一些边距
    digitalContainerHeight.value = Math.max(availableHeight - 20, 100)

    console.log('计算高度:', {
      screenHeight,
      titleTop: titleRect.top,
      titleHeight: titleRect.height,
      bottomBarTop: bottomBarRect.top,
      availableHeight,
      finalHeight: digitalContainerHeight.value,
    })
  }, 100) // 短暂延迟确保DOM已渲染
}

// 选择数字人
const selectDigitalPerson = (index) => {
  selectedIndex.value = index
  currentDigitalPeople.preview = digitalPeople.value[index].figures?.[0]?.preview
  currentDigitalPeople.name = digitalPeople.value[index].name
  currentDigitalPeople.id = digitalPeople.value[index].id
}

// 获取VIP类型的样式类
const getVipClass = (type) => {
  return {
    'vip-tag text-#fff': type === 'VIP',
    'svip-tag text-#FFD38B': type === 'SVIP',
  }
}

const onBack = () => {
  backPages(userStore)
}

const onManualCreate = () => {
  isManualCreate.value = true
  selectedGood.value = {}
  if (isGoods.value) {
    selectGoodPopupRef.value.open(true)
  }
  else {
    const is_goods = isGoods.value ? 1 : 0
    const params = {
      type: isGoods.value ? 'createPeopleSale' : 'createPeopleLive',
      digital_model_id: digitalPeople.value[selectedIndex.value].id,
      task_type: isManualCreate.value ? 'MANUAL_CREATION' : 'ONE_CLICK_CREATION',
      generate_mode: modeMap[selectedMode.value].code,
      aweme_id: '',
      is_goods,
      is_navi: 0,
      is_select_local: 1,
      is_digital_people: 1,
      figure: digitalPeople.value[selectedIndex.value].figures?.[0]?.type,
    }
    if (userStore?.env.platform === 'web') {
      router.push(`/kj/edit?${Object.keys(params).map(v => `${v}=${params[v]}`).join('&')}`)
    }
    else {
      openRouteLink(userStore, `kjFlutter://edit?clipScene=DigitalPersonCut&${Object.keys(params).map(v => `${v}=${params[v]}`).join('&')}`)
    }
  }
}

const onAutoCreate = () => {
  isManualCreate.value = false
  selectedGood.value = {}
  selectGoodPopupRef.value.open(false)
}

const onAutoCreateLive = () => {
  isManualCreate.value = false
  hotGoodsVideoPopupRef.value.onOpen({
    GoodsUrl: '',
  }, true, '请选择参照视频文案', getMaterialList)
}

const onSelectMode = () => {
  selectModePopupRef.value.open(selectedMode.value)
}

const onSelectModeConfirm = (mode) => {
  selectedMode.value = mode
}
const onSelectGood = ({ good, isManual }) => {
  selectedGood.value = good
  isManualCreate.value = isManual
  hotGoodsVideoPopupRef.value.onOpen({
    GoodsUrl: good?.detail_url || good.cx_activity_url || good.product_id_str || good.product_id,
  }, true, '请选择参照视频文案')
}
const onSelectAweme = (aweme_id) => {
  selectedAweme.value = aweme_id
  createTaskSales()
}

const onSelectLocal = ({ good, isManual }) => {
  selectedGood.value = good
  isManualCreate.value = isManual
  const is_goods = isGoods.value ? 1 : 0
  const params = {
    type: isGoods.value ? 'createPeopleSale' : 'createPeopleLive',
    digital_model_id: digitalPeople.value[selectedIndex.value].id,
    task_type: isManualCreate.value ? 'MANUAL_CREATION' : 'ONE_CLICK_CREATION',
    generate_mode: modeMap[selectedMode.value].code,
    aweme_id: selectedAweme.value,
    is_goods,
    is_navi: 0,
    is_select_local: 1,
    is_digital_people: 1,
    figure: digitalPeople.value[selectedIndex.value].figures?.[0]?.type,
  }

  if (selectedGood.value?.product_id) {
    params.product_id = selectedGood.value?.product_id
  }
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/edit?${Object.keys(params).map(v => `${v}=${params[v]}`).join('&')}`)
  }
  else {
    openRouteLink(userStore, `kjFlutter://edit?${Object.keys(params).map(v => `${v}=${params[v]}`).join('&')}`)
  }
}

const createTaskSales = async () => {
  const params = {
    type: isGoods.value ? 'createPeopleSale' : 'createPeopleLive',
    digital_model_id: digitalPeople.value[selectedIndex.value].id,
    task_type: isManualCreate.value ? 'MANUAL_CREATION' : 'ONE_CLICK_CREATION',
    generate_mode: modeMap[selectedMode.value].code,
    aweme_id: selectedAweme.value,
    product_id: selectedGood.value?.product_id || '',
    figure: digitalPeople.value[selectedIndex.value].figures?.[0]?.type,
    is_navi: 0,
  }
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/loading?${Object.keys(params).map(v => `${v}=${params[v]}`).join('&')}`)
  }
  else {
    openRouteLink(userStore, `kjFlutter://loading?${Object.keys(params).map(v => `${v}=${params[v]}`).join('&')}`)
  }
}
</script>

<style lang="scss" scoped>
.selected-item {
  position: relative;
  box-sizing: border-box;
  height: 100%;
  width: 100%;

  &::after {
    content: '';
    position: absolute;
    top: -1px;
    left: -1px;
    right: -1px;
    bottom: -1px;
    border: 2px solid #007aff;
    border-radius: 8px;
    pointer-events: none;
    z-index: 10;
  }
}

.vip-tag {
  background: linear-gradient(90deg, #e2b976 0%, #e2ae58 100%);
}

.svip-tag {
  background: linear-gradient(90deg, #242424 0%, #0d0d11 100%);
}

.fixed-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #262626;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 999;
}

.fixed-bottom-bar .flex {
  padding-top: 12px;
  padding-bottom: 12px;
}

.digital-people-container {
  :deep(.van-grid-item__content) {
    border-radius: 8px;
    height: 100px;
    width: 100px;
    padding: 0 !important;
    overflow: visible !important;
    margin: auto;
  }
  overflow-y: auto;
  padding: 4px 0;
  margin-bottom: 8px;

  /* 自定义滚动条样式 */
  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 2px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(161, 247, 74, 0.3);
    border-radius: 2px;
  }
}
</style>

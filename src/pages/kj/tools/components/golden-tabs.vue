<template>
  <div>
    <div class="relative z-[200]" :style="{ '--status-bar-height': `${appStatusHeight - 1}px` }">
      <div
        :style="{ height: `${appStatusHeight}px`, background: isScrolled ? 'linear-gradient(90deg, #E0F2FF 0%, #DFE9FF 100%)' : 'transparent' }"
        class="fixed left-0 right-0 top-0 w-full"
      />
      <div class="custom-nav-bar" :class="{ scrolled: isScrolled }">
        <van-nav-bar
          placeholder
          fixed
          :border="false"
          :z-index="20000"
          @click-left="navBack"
        >
          <template #left>
            <div class="flex items-center pl-12">
              <img class="h-18 w-10" src="@cdn?ba6fe577786a">
            </div>
          </template>

          <template #title>
            <div class="text-18 text-[#333] font-500">
              蝉快剪·{{ tabs[current]?.name }}
            </div>
          </template>
        </van-nav-bar>
      </div>
      <div class="tabs-box fixed box-border w-full" :class="{ scrolled: isScrolled }">
        <div
          class="box-border w-full flex justify-around px-14 pt-10"
        >
          <div
            v-for="(item, index) in tabs"
            :key="index"
            class="flex flex-col items-center"
            @click="onClickTabs(index)"
          >
            <div
              class="h-40 w-40 flex items-center justify-center rounded-1/2"
              :class="current === index ? 'bg-#fff' : 'bg-[rgba(255,255,255,0.5)]'"
            >
              <img :src="item.icon" class="h-26 w-26" :class="current === index ? 'opacity-100' : 'opacity-50'">
            </div>
            <div class="mb-10 mt-5 text-12" :class="current === index ? 'c-#333 font-600' : 'c-#666'">
              {{ item.name }}
            </div>
            <img v-if="current === index && !isScrolled" src="@cdn?b857142d594f" class="h-8 w-26">
          </div>
        </div>
      </div>
      <div class="w-full" :style="`height:${navHeight}px`" />
    </div>
    <div class="relative h-23 w-full">
      <div class="absolute left-0 h-24 w-full rounded-t-24 bg-#fff -top-0.5" />
    </div>
  </div>
</template>

<script setup>
import url2 from '@cdn?09797c21b72e'
import url3 from '@cdn?c8184cdb13fe'
import url5 from '@cdn?eb06565c3623'
import { useUserStore } from '@/stores/index.js'
import { backPages } from '@/utils/js-bridge.js'
import { trackEvent } from '@/utils/track-event.js'

const props = defineProps({
  current: {
    type: Number,
    default: 0,
  },
  isScrolled: {
    type: Boolean,
    default: false,
  },
})

const userStore = useUserStore()

const appStatusHeight = userStore.env.statusBarHeight

const globalData = {
  nav: { height: 44 },
  STICK_TOP_HEIGHT: 168,
  STICK_RANK_TOP_HEIGHT: 90,
  STICK_STORE_TOP_HEIGHT: 180,
}

const { current } = toRefs(props)
const tabs = computed(() => {
  return [
    { name: '去水印', icon: url5, path: '/kj/remove-watermark' },
    // { name: '黄金3秒台词', icon: url1, path: '/kj/golden-3-seconds' },
    { name: '文案提取', icon: url2, path: '/kj/text-extract' },
    { name: 'AI文案', icon: url3, path: '/kj/text-generate' },
    // { name: '审词大师', icon: url4, path: '/kj/text-extract' },
  ]
})

const navHeight = ref(177)
onMounted(() => {
  nextTick(() => {
    getRectDom('.tabs-box').then((res) => {
      // 有间隙 -2
      navHeight.value = res?.height - 2
    })
  })
})

const router = useRouter()
function onClickTabs(i) {
  console.log(i)
  const j = {
    0: ['RemoveWatermark', 'RemoveWatermark'],
    1: ['CopyExtraction', 'Extract'],
    2: ['AIWriter', 'Generate'],
  }
  trackEvent(j[i][0], 'Click', j[i][1])
  const path = tabs.value[i].path
  router.replace({
    path,
  })
}

const navBack = () => {
  backPages(userStore)
}

/**
 * 获取DOM元素的尺寸和位置信息
 * 将uni-app的createSelectorQuery转换为标准DOM API
 */
function getRectDom(selector) {
  return new Promise((resolve) => {
    // 使用标准DOM API替代uni-app的createSelectorQuery
    const element = document.querySelector(selector)
    if (element) {
      // getBoundingClientRect返回元素的大小及其相对于视口的位置
      const rect = element.getBoundingClientRect()
      resolve({
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
        width: rect.width,
        height: rect.height,
      })
    }
    else {
      resolve(null)
    }
  })
}

defineExpose({
  navHeight,
})
</script>

<style scoped lang="scss">
.center-title {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.custom-nav-bar {
  /* Make sure this container fills the width */
  width: 100%;
  background: transparent;
  transition: background-color 0.3s ease;

  &.scrolled {
    background: linear-gradient(90deg, #e0f2ff 0%, #dfe9ff 100%);

    :deep(.van-nav-bar) {
      background: linear-gradient(90deg, #e0f2ff 0%, #dfe9ff 100%);
    }

    :deep(.van-nav-bar__content) {
      background: linear-gradient(90deg, #e0f2ff 0%, #dfe9ff 100%);
    }
  }

  :deep(.van-nav-bar) {
    background: transparent;
    transition: background-color 0.3s ease;
  }

  :deep(.van-nav-bar__content) {
    background: transparent;
    transition: background-color 0.3s ease;
  }

  :deep(.van-hairline--bottom::after) {
    border-bottom: none;
  }

  /* 动态设置固定导航栏的top值 */
  :deep(.van-nav-bar--fixed) {
    top: var(--status-bar-height, 0px) !important;
    z-index: 20000;
  }
}

/* Style for the tabs box below the navbar */
.tabs-box {
  top: calc(var(--van-nav-bar-height) + var(--status-bar-height, 0px) - 1px); /* 减少1px消除缝隙 */
  margin-top: 0;
  padding-top: 0;
  overflow: hidden;
  height: auto;
  box-sizing: border-box;
  z-index: 19999;
  background: transparent;
  transition: background-color 0.3s ease;

  &.scrolled {
    background: linear-gradient(90deg, #e0f2ff 0%, #dfe9ff 100%);
  }
}
</style>

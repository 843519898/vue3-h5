<template>
  <div class="nowrap safe-area-padding relative min-h-[100vh] from-[#FEF3F1] to-[#FFFFFF] bg-gradient-to-b">
    <div :style="{ height: `${appStatusHeight}px` }" />
    <van-nav-bar
      v-if="hasBack"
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
          工具箱
        </div>
      </template>
    </van-nav-bar>
    <img src="@cdn?3725156dc7ae" class="absolute right-0 top-80 h-118 w-118">
    <div class="mb-10 p-15 text-20 text-[#000] font-600">
      全部工具
    </div>
    <div v-if="useTools.length > 0" class="mb-40 pl-15 pr-15">
      <div class="pb-40 text-15 text-[#000] font-medium">
        最近使用
      </div>
      <div class="z-10 flex items-center">
        <div
          v-for="(item, index) in useTools"
          :key="index"
          class="mr-30 flex flex-shrink-0 flex-col items-center justify-center"
          @click="() => mapItem[item].func()"
        >
          <img :src="mapItem[item].icon" class="z-10 h-26 w-26">
          <div class="z-10 mt-3 text-12 text-[#111111]">
            {{ mapItem[item].text }}
          </div>
        </div>
      </div>
    </div>
    <div v-for="(item, index) in content" :key="index" class="mb-40 pl-15 pr-15">
      <div class="pb-20 text-15 text-[#000] font-medium">
        {{ item.title }}
      </div>
      <div class="z-10 flex items-center">
        <div
          v-for="t in item.list"
          :key="t.id"
          class="mr-30 flex flex-shrink-0 flex-col items-center justify-center"
          @click="() => mapItem[t.id].func()"
        >
          <img :src="mapItem[t.id].icon" class="z-10 h-26 w-26">
          <div class="z-10 mt-3 text-12 text-[#111111]">
            {{ mapItem[t.id].text }}
          </div>
        </div>
      </div>
    </div>
    <div class="h-12" />
  </div>
</template>

<script setup>
import { onActivated, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { gls, myCache } from '@/utils/storage'
import { getRecentToolName, saveRecentToolName } from '@/api/kuai-jian'
import { useUserStore } from '@/stores/index.js'
import { getCXH5Url, resolveCDN } from '@/utils/tools'
import { backPages, openFlutterRouteLink } from '@/utils/js-bridge'

const router = useRouter()
const userStore = useUserStore()
const useTools = ref([])
const cdnRegex = /~?@cdn\?(\w)(\w)(\w+)/g
const appStatusHeight = userStore.env.statusBarHeight
const hasBack = ref(false)

// 工具映射表
const mapItem = reactive({
  0: {
    id: 0,
    icon: resolveCDN('@cdn?24e3d086dc98'),
    text: '文案提取',
    func: () => {
      onSaveTool('0')
      goToUrl('/kj/text-extract')
    },
  },
  1: {
    id: 0,
    icon: resolveCDN('@cdn?2801d6e1a267'),
    text: '审词大师',
    func: () => {
      onSaveTool('1')
      openFlutterRouteLink(userStore, `kjapp://wxmini?path=package-tools/wordReview/index?id=gh_2f85b36640b6`)
    },
  },
  2: {
    id: 0,
    icon: resolveCDN('@cdn?f6b8bb0dc4e9'),
    text: '黄金3秒',
    func: () => {
      onSaveTool('2')
      openFlutterRouteLink(userStore, `kjapp://wxmini?path=package-tools/golden/index?id=gh_2f85b36640b6`)
    },
  },
  3: {
    id: 0,
    icon: resolveCDN('@cdn?ac6d7b412b75'),
    text: 'AI文案',
    func: () => {
      onSaveTool('3')
      goToUrl('/kj/text-generate')
    },
  },
  4: {
    id: 0,
    icon: resolveCDN('@cdn?41fe20dbccf7'),
    text: '去水印',
    func: () => {
      onSaveTool('4')
      goToUrl('/kj/remove-watermark')
    },
  },
  7: {
    id: 0,
    icon: resolveCDN('@cdn?6bb1fb8297ad'),
    text: '收益分析',
    func: () => {
      onSaveTool('7')
      if (userStore?.env.platform === 'web') {
        window.location.href = `${getCXH5Url()}/mini-selection/pagesB/earnings/index?isKj=1&isInApp=1`
      }
      else {
        openFlutterRouteLink(userStore, `${getCXH5Url()}/mini-selection/pagesB/earnings/index?isKj=1&isInApp=1`)
      }
    },
  },
  8: {
    id: 0,
    icon: resolveCDN('@cdn?666981740c85'),
    text: '账号估值',
    func: () => {
      onSaveTool('8')
      openFlutterRouteLink(userStore, `kjapp://wxmini?path=pagesB/valuation/index?id=gh_31dc613661b0`)
    },
  },
  9: {
    id: 0,
    icon: resolveCDN('@cdn?6874d5cb593b'),
    text: '盯对标',
    func: () => {
      onSaveTool('9')
      openFlutterRouteLink(userStore, `kjapp://wxmini?path=pagesB/ding/index?id=gh_31dc613661b0`)
    },
  },
  10: {
    id: 10,
    icon: resolveCDN('@cdn?fd2eba419b81'),
    text: '抖音榜单',
    func: () => {
      onSaveTool('10')
      openFlutterRouteLink(userStore, `kjapp://wxmini?path=pages/webview/index?id=gh_da36fab0f2df&url=${getCXH5Url()}/wx/dy-hot-rank/index&env=web`)
    },
  },
  11: {
    id: 11,
    icon: resolveCDN('@cdn?3c87af071890'),
    text: 'ROI保本计算器',
    func: () => {
      onSaveTool('11')
      openFlutterRouteLink(userStore, `kjapp://wxmini?path=pages_video_tools/tools/calculateRoi?id=gh_31dc613661b0`)
    },
  },
  12: {
    id: 12,
    icon: resolveCDN('@cdn?95dadb7eeccb'),
    text: '直播货盘',
    func: () => {
      onSaveTool('12')
      openFlutterRouteLink(userStore, `kjapp://wxmini?path=pagesA/pallet/copy-pallet?id=gh_31dc613661b0`)
    },
  },
  13: {
    id: 13,
    icon: resolveCDN('@cdn?7fb60ac3e112'),
    text: '直播手卡',
    func: () => {
      onSaveTool('13')
      openFlutterRouteLink(userStore, `kjapp://wxmini?path=pages/index/index?id=gh_2bbbb1777489&cx_token=${gls('token')}&user_id=${myCache('user_id')}`)
    },
  },
  14: {
    id: 14,
    icon: resolveCDN('@cdn?7231edeb7f6b'),
    text: '违规检测',
    func: () => {
      onSaveTool('14')
      openFlutterRouteLink(userStore, `kjapp://wxmini?path=pages_video_tools/duplication_detection/index?id=gh_31dc613661b0`)
    },
  },
})

const navBack = () => {
  backPages(userStore)
}

// 工具分类内容
const content = reactive([
  {
    title: '文案工具',
    list: [
      { id: 0 },
      { id: 1 },
      { id: 2 },
      { id: 3 },
      { id: 13 },
    ],
  },
  {
    title: '视频工具',
    list: [
      { id: 4 },
    ],
  },
  {
    title: '比佣工具',
    list: [
      { id: 10 },
      { id: 14 },
    ],
  },
  {
    title: '收益工具',
    list: [
      { id: 7 },
      { id: 11 },
    ],
  },
  {
    title: '账号工具',
    list: [
      { id: 8 },
      { id: 9 },
      { id: 12 },
    ],
  },
])

// 获取最近使用的工具
const getTimeTool = async () => {
  try {
    const {
      data: { data, errCode },
    } = await getRecentToolName()
    useTools.value = data ?? []
  }
  catch (e) {
    console.log(e)
  }
}

onMounted(() => {
  const route = useRoute()
  hasBack.value = route.query.is_navi === '1'
})

// 保存使用的工具
const onSaveTool = async (str) => {
  try {
    await saveRecentToolName({
      tool_name: str,
    })
  }
  catch (e) {
    console.log(e)
  }
}

// 跳转到小程序
const navigateToMiniProgram = (options) => {
  // 这里需要根据实际情况实现
  console.log('跳转到小程序', options)
}

// 返回小程序
const navigateBackMiniProgram = (options) => {
  // 这里需要根据实际情况实现
  console.log('返回小程序', options)
  if (options.fail)
    options.fail()
}

onActivated(() => {
  getTimeTool()
})

const goToUrl = (url) => {
  if (userStore?.env.platform === 'web') {
    router.push(`${url}`)
  }
  else {
    openFlutterRouteLink(userStore, `${getCXH5Url()}/h5${url}`)
  }
}

// 初始加载数据
getTimeTool()
</script>

<style lang="scss" scoped>
:deep(.van-nav-bar) {
  background: transparent;
}
</style>

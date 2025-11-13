<template>
  <div class="bg-#FFF">
    <div class="grid grid-cols-2 gap-8 px-12 pt-8">
      <div class="bg-grient h-80 flex flex-1 flex-col items-center justify-center rounded-8 bg-#EDFBDB" @click="scrollToSticky">
        <img src="@cdn?560448e1e85f" class="h-30 w-30">
        <span class="mt-6 text-14 text-#000 font-500">剪同款</span>
      </div>
      <div class="bg-grient h-80 flex flex-1 flex-col items-center justify-center rounded-8 bg-#EDFBDB" @click="scrollToGoods">
        <img src="@cdn?ce8734673997" class="h-30 w-30">
        <span class="mt-6 text-14 text-#000 font-500">剪爆品</span>
      </div>
    </div>
    <div class="grid grid-cols-3 gap-8 px-12 pt-8">
      <div class="bg-grient h-80 flex flex-1 flex-col items-center justify-center rounded-8 bg-#EDFBDB" @click="goToDigitalPeople">
        <img src="@cdn?8df3ae2d4e2e" class="h-26 w-26">
        <span class="mt-6 text-14 text-#000 font-500">剪数字人</span>
      </div>
      <div class="bg-grient h-80 flex flex-1 flex-col items-center justify-center rounded-8 bg-#EDFBDB" @click="scrollToHot">
        <img src="@cdn?4a26cd44c79e" class="h-26 w-26">
        <span class="mt-6 text-14 text-#000 font-500">剪热点</span>
      </div>
      <div class="bg-grient h-80 flex flex-1 flex-col items-center justify-center rounded-8 bg-#EDFBDB" @click="onVideo">
        <img src="@cdn?45c8bcb64320" class="h-26 w-26">
        <span class="mt-6 text-14 text-#000 font-500">剪视频</span>
      </div>
    </div>
    <div class="mt-24 flex items-center justify-center">
      <div
        v-for="(item, index) in menuList" :key="index" class="flex flex-1 flex-col items-center justify-center"
        @click="item.click()"
      >
        <img :src="item.icon" class="h-24 w-24">
        <span class="mt-8 text-11 text-#333">{{ item.title }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getCXH5Url } from '@/utils/tools.js'
import { openRouteLink, userLogin } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'
import eventBus from '@/utils/global-event-bus.js'

const emit = defineEmits(['changeType'])
const userStore = useUserStore()
const router = useRouter()

const isIOS = () => {
  const u = navigator.userAgent
  return !!u.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)
}

const menuList = []

// const menuList = userStore?.env?.platform === 'app' && isIOS() ? [] : [
//   {
//     title: '去水印',
//     icon: resolveCDN('@cdn?8afb66383a79'),
//     click: () => {
//       openRouteLink(`kjapp://wxmini?path=package-tools/watermark/index?id=gh_480a46834f3d`)
//     },
//   },
//   {
//     title: '文案提取',
//     icon: resolveCDN('@cdn?7cb4ac935e9b'),
//     click: () => {
//       openRouteLink(`kjapp://wxmini?path=package-tools/copywriting/index?id=gh_2f85b36640b6`)
//     },
//   },
//   {
//     title: 'AI文案',
//     icon: resolveCDN('@cdn?bb641c3d6063'),
//     click: () => {
//       openRouteLink(`kjapp://wxmini?path=package-tools/text-generate/index?id=gh_2f85b36640b6`)
//     },
//   },
//   {
//     title: '审词大师',
//     icon: resolveCDN('@cdn?615faaa9ba29'),
//     click: () => {
//       openRouteLink(`kjapp://wxmini?path=package-tools/wordReview/index?id=gh_2f85b36640b6`)
//     },
//   },
//   {
//     title: '工具箱',
//     icon: resolveCDN('@cdn?fe93e0de5157'),
//     click: () => {
//       openRouteLink(`kjapp://wxmini?path=pages_video_tools/tools/index`)
//     },
//   },
// ]

const onVideo = () => {
  if (userStore?.env.platform === 'app') {
    openRouteLink(userStore, `kjFlutter://edit?is_navi=0`)
  }
  else {
    router.push(`/kj/edit`)
  }
}

// 添加滚动到van-sticky的函数
const scrollToSticky = () => {
  emit('changeType', 1)
  eventBus.emit('scrollToSticky')
}

const scrollToGoods = () => {
  emit('changeType', 0)
  eventBus.emit('scrollToSticky')
}

const scrollToHot = () => {
  emit('changeType', 2)
  eventBus.emit('scrollToSticky')
}

const goToDigitalPeople = () => {
  if (!userStore.getH5Token()) {
    userLogin({
      callback: 'userLoginCallback', // 添加回调标识
    })
    return
  }
  goToUrl('kj/digital-people')
}

const goToUrl = (url) => {
  if (userStore?.env.platform === 'app') {
    openRouteLink(userStore, `${getCXH5Url()}/h5/${url}?is_navi=0`)
  }
  else {
    router.push(`/${url}?is_navi=0`)
  }
}
</script>

<style scoped>
.bg-grient {
  box-shadow: 0px 0px 12px 0px #ffffff;
}
</style>

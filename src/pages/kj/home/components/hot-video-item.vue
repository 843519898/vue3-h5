<template>
  <div class="relative overflow-hidden rounded-8 bg-#FFF">
    <div class="relative">
      <van-image :src="solveCdnImgUrlResize(200, aweme_info.aweme_cover)" fit="cover" width="100%" :class="showClipVideo ? 'h-215' : 'h-208'" />
      <div class="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center">
        <div class="z-10 h-34 w-34 flex items-center justify-center rounded-full" style="background: rgba(0, 0, 0, 0.6);" @click="onPlay">
          <img src="@cdn?15ae73e5f571" class="h-10 w-10">
        </div>
      </div>
    </div>
    <div class="absolute left-0 right-0 top-0 flex items-end" :class="showClipVideo ? 'h-215' : 'h-208'">
      <div class="w-full">
        <div class="px-8">
          <div class="h-22 w-120 flex items-center rounded-4 pl-8" style="background: rgba(0, 0, 0, 0.5);">
            <img src="@cdn?78a20038ced9" class="h-12 w-12">
            <span class="ellipsis-1 ml-4 text-10 text-#FFF">{{ aweme_info.aweme_title }}></span>
          </div>
        </div>
        <div class="h-27 w-full flex items-center px-8 text-10 text-#FFF" style="background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.6) 100%);">
          <span class="ml-4 mr-4 break-keep">销量</span>
          <span class="mr-6">{{ getNumberShow(aweme_info.product_volume) }}</span>
          <img src="@cdn?80d9619be2bf" class="h-14 w-14">
          <span class="ml-4">{{ getNumberShow(aweme_info.comment_count) }}</span>
          <img src="@cdn?3c340d37192c" class="ml-6 h-14 w-14">
          <span class="ml-4">{{ getNumberShow(aweme_info.digg_count) }}</span>
        </div>
      </div>
    </div>
    <div v-if="showClipVideo" class="p-8">
      <van-button class="!h-32 !w-full !rounded-4 !border-none !bg-#F7F8FA !text-14" @click="onClipVideo">
        一键快剪
      </van-button>
    </div>
  </div>
</template>

<script setup>
import { getNumberShow, solveCdnImgUrlResize } from '@/utils/tools.js'
import { openOutLink, openRouteLink } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'

const props = defineProps({
  item: {
    type: Object,
    default: () => {},
  },
  showClipVideo: {
    type: Boolean,
    default: true,
  },
})

const item = computed(() => props.item)
const aweme_info = computed(() => props.item?.aweme_info)
const router = useRouter()
const userStore = useUserStore()

const onPlay = () => {
  openOutLink(userStore, `https://m.douyin.com/share/video/${aweme_info.value.aweme_id_ori}`)
}

const onClipVideo = () => {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/loading?aweme_id=${aweme_info.value.aweme_id_ori}`)
  }
  else {
    openRouteLink(userStore, `kjFlutter://loading?aweme_id=${aweme_info.value.aweme_id_ori}&aweme_type=1`)
  }
}
</script>

<style scoped>

</style>

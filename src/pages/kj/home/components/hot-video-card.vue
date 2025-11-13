<template>
  <div class="relative overflow-hidden rounded-8 bg-#FFF">
    <div class="relative">
      <van-image :src="aweme_info.cover" fit="cover" width="100%" class="h-215" />
      <div class="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center">
        <div class="z-10 h-34 w-34 flex items-center justify-center rounded-full" style="background: rgba(0, 0, 0, 0.6);" @click="onPlay">
          <img src="@cdn?15ae73e5f571" class="h-10 w-10">
        </div>
      </div>
    </div>
    <div class="absolute left-0 right-0 top-0 h-215 flex items-end">
      <div class="w-full">
        <div class="px-8">
          <div class="h-22 w-120 flex items-center rounded-4 pl-8" style="background: rgba(0, 0, 0, 0.5);">
            <img src="@cdn?78a20038ced9" class="h-12 w-12">
            <span class="ellipsis-1 ml-4 text-10 text-#FFF">{{ aweme_info.title }}></span>
          </div>
        </div>
        <div class="h-27 w-full flex items-center px-8 text-10 text-#FFF" style="background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.6) 100%);">
          <img src="@cdn?80d9619be2bf" class="h-14 w-14">
          <span class="ml-4">{{ getNumberShow(aweme_info.comment_count) }}</span>
          <img src="@cdn?3c340d37192c" class="ml-8 h-14 w-14">
          <span class="ml-4">{{ getNumberShow(aweme_info.digg_count) }}</span>
        </div>
      </div>
    </div>
    <div class="p-8">
      <van-button class="!h-32 !w-full !rounded-4 !border-none !bg-#F7F8FA !text-14" @click="onClipVideo">
        一键快剪
      </van-button>
    </div>
  </div>
</template>

<script setup>
import { getCXH5Url, getNumberShow } from '@/utils/tools.js'
import { openOutLink, openRouteLink } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'

const props = defineProps({
  item: {
    type: Object,
    default: () => {},
  },
})

const item = computed(() => props.item)
const aweme_info = computed(() => props.item?.aweme_info)
const router = useRouter()
const userStore = useUserStore()

const onPlay = () => {
  openOutLink(userStore, `https://m.douyin.com/share/video/${item.value.aweme_info.aweme_id}`)
}

const onClipVideo = () => {
  if (userStore?.env.platform === 'app') {
    openRouteLink(userStore, `${getCXH5Url()}/h5/kj/loading?is_navi=0&aweme_id=${item.value.aweme_info.aweme_id}&aweme_type=1`)
  }
  else {
    router.push(`/kj/loading?aweme_id=${item.value.aweme_info.aweme_id}`)
  }
}
</script>

<style scoped>

</style>

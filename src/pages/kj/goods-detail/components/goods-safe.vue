<template>
  <div class="m-8 rounded-10 bg-#FFF px-15 py-12 font-400">
    <div
      v-if="hasPath(['service_items'], introInfo) ? introInfo.service_items.length !== 0 : true"
      class="mt-4 flex items-center justify-between"
      @click="onPlatform"
    >
      <div class="flex items-center overflow-hidden text-12 text-#333" style="white-space: nowrap">
        <div class="mr-17 text-14 text-#999">
          保障
        </div>
        <template v-for="(item, index) in introInfo.service_items">
          <div v-if="item.title && index < 4" :key="index" class="flex-1 text-14">
            <img v-if="index === 0" :src="item.icon" class="relative block h-16">
            <div v-else class="ml-6 flex items-center">
              <div v-if="index !== 1" class="ml-6 mr-6 bg-#d8d8d8" />
              {{ item.title }}
            </div>
          </div>
        </template>
      </div>
      <van-icon name="arrow" color="#EBEBEB" />
    </div>
    <div v-if="dataInfo.free_sample_status === 2" class="mt-18 flex items-center">
      <div class="mr-17 text-14 text-#999">
        领样
      </div>
      <div class="text-14 text-#333">
        近30天橱窗销量≥{{ hasPath(['free_sample_kol_sale'], dataInfo) ? dataInfo.free_sample_kol_sale : '--' }}
      </div>
    </div>
    <div v-if="introInfo.send_text" class="mb-4 mt-18 flex">
      <span class="mr-17 text-14 text-#999">物流</span>
      <span class="ellipsis-2 flex-1 text-14 text-#333">{{ introInfo.send_text || '--' }}</span>
    </div>
    <div v-if="dataInfo.has_sxt" class="mb-4 mt-18 flex">
      <span class="mr-17 text-14 text-#999">资质</span>
      <span class="ellipsis-2 flex-1 text-14 text-#333">具有短视频随心推资质</span>
    </div>
    <div v-if="dataInfo.promotion_end_time" class="mb-4 mt-18 flex">
      <span class="mr17 text-14 text-#999">活动</span>
      <span class="ellipsis-2 flex-1 text-14 text-#333">{{ activityInfoText() }}</span>
    </div>
    <PlatformSupportPopup
      ref="platformSupportPopupRef"
      title="平台保障"
      :service-items="introInfo.service_items"
    />
  </div>
</template>

<script setup>
import { hasPath } from 'ramda'
import dayjs from 'dayjs'
import PlatformSupportPopup from '@/pages/kj/goods-detail/components/platform-support-popup.vue'

const props = defineProps({
  goodsDetail: {
    type: Object,
    default: () => {},
  },
  productId: {
    type: String,
    default: () => '',
  },
  introInfo: {
    type: Object,
    default: () => {},
  },
})
const platformSupportPopupRef = ref()
const dataInfo = computed(() => {
  return props.goodsDetail ?? {}
})

const introInfo = computed(() => {
  return props.introInfo ?? {}
})

const onPlatform = () => {
  platformSupportPopupRef.value.onOpen()
}

function activityInfoText() {
  if (dataInfo.value.promotion_end_time) {
    const endTime = dayjs(dataInfo.value.promotion_end_time * 1000).format('YYYY-MM-DD')
    const howDayGo = dayjs(endTime).diff(dayjs(), 'day')
    return `到期时间${endTime}，剩余${howDayGo + 1}天`
  }
  return ''
}
</script>

<style scoped>

</style>

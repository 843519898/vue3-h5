<template>
  <div class="flex rounded-12 bg-#FFF p-12" :class="{ 'mb-12': showClipVideo }" @click="onJump">
    <img :src="item.cover || item.product_url" class="h-80 w-80 flex-shrink-0 rounded-8">
    <div class="ml-12 flex-1">
      <div class="ellipsis-1 text-14 text-#333">
        {{ item.title }}
      </div>
      <div class="mt-5 flex items-center">
        <span class="num-font relative top-1 text-12 font-600">¥</span>
        <span class="num-font ml-1 text-14 text-#333 font-600">{{ is_sensitive_price ? '??.?' : isJxPrice(item, isPerson100) }}</span>
        <span class="ml-8 text-12 text-#999999">{{ volumeName }}</span>
        <span class="ml-4 text-12 text-#999999">{{ volumeName === '7日销量' ? is_sensitive_whitelist ? item.day7_volume_value : getNumberShow(item.day7_volume)
          : is_sensitive_whitelist ? item[`${volumeField}_value`] ?? '' : getNumberShow(item[volumeField]) }}</span>
      </div>
      <div class="nowrap mt-10 flex items-center justify-between">
        <div class="mr-4 flex flex-1 items-center justify-between">
          <div
            class="h-20 flex items-center border-.5 border-#FFD9CC rounded-2 border-solid px-4"
            style="background: linear-gradient(264.56deg, #FFF7F1 0%, #FFE0D5 89.95%, #FFEDE3 100%);"
          >
            <span class="text-10 text-#333 font-400">{{ !isPerson100 ? '蝉选高佣' : item.jx_status === 2 ? '蝉选高佣' : '公开佣金' }}</span>
            <span class="num-font ml-4 text-12 text-primary">{{ isJxRatio(item, false) }}%</span>
          </div>
          <div
            v-if="(item.activity_cos_fee || item.cos_fee) && showFee"
            class="h-20 flex items-center border-.5 border-#FFC9D5 rounded-2 border-solid px-4"
            style="background: linear-gradient(263.47deg, #FFDDF5 -15.13%, #FFDFDF 91.92%, #FFABAA 120%);"
          >
            <span class="text-10 text-#333 font-400">赚</span>
            <span class="num-font relative top-1 ml-4 text-8 text-primary">¥</span>
            <span class="num-font text-12 text-primary">{{ isJxFee(item, isPerson100) }}</span>
          </div>
        </div>
        <van-button v-if="showClipVideo" round class="!h-24 !border-none !bg-#E9EBF0 !text-12 !text-#333333" @click.stop="onClipVideo">
          一键快剪
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getCXH5Url, getNumberShow, isJxFee, isJxPrice, isJxRatio } from '@/utils/tools.js'
import { openRouteLink, userLogin } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'

const props = defineProps({
  item: {
    type: Object,
    default: () => {},
  },
  isPerson100: {
    type: Boolean,
    default: () => true,
  },
  volumeName: {
    type: String,
    default: () => '7日销量',
  },
  showClipVideo: {
    type: Boolean,
    default: () => true,
  },
  isDigitalPeople: {
    type: Boolean,
    default: () => false,
  },
  volumeField: {
    type: String,
    default: () => 'volume',
  },
  showFee: {
    type: Boolean,
    default: () => true,
  },
})
const emit = defineEmits(['onClipVideo', 'select'])
const userStore = useUserStore()
const router = useRouter()
const item = computed(() => props.item)

const is_sensitive_price = computed(() => userStore.userInfo?.is_sensitive_price ?? true)

const is_sensitive_whitelist = computed(() => userStore.userInfo?.is_sensitive_whitelist ?? true)

const onJump = () => {
  if (props.isDigitalPeople) {
    emit('select', props.item)
    return
  }
  const userStore = useUserStore()
  if (!userStore.getH5Token()) {
    userLogin({
      callback: 'userLoginCallback', // 添加回调标识
    })
    return
  }
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/goods-detail?product_id=${item.value.product_id}`)
  }
  else {
    openRouteLink(userStore, `${getCXH5Url()}/h5/kj/goods-detail?product_id=${item.value.product_id}&is_navi=0`)
  }
}

const onClipVideo = () => {
  emit('onClipVideo', item.value)
}
</script>

<style scoped>

</style>

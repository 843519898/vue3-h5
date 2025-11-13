<template>
  <div v-if="state.similarList.length !== 0" id="xiangsi" class="m-8 rounded-10 bg-#FFF px-15 py-12">
    <div class="flex items-center justify-between">
      <div class="fs-14 c333 font-600">
        相似高佣
      </div>
      <div class="flex items-center justify-center" @click="onClickMore">
        <span class="mr-6 text-12 text-#333">更多高佣</span>
        <img src="@cdn?4073d6643bf6" class="h-10 w-6">
      </div>
    </div>
    <div class="mt-16 flex">
      <div v-for="(item, index) in state.similarList" :key="index" class="flex flex-1" @click="onClickDetail(item)">
        <img :src="item.cover" class="h-36 w-36 rounded-8">
        <div class="ml-6 flex flex-col justify-between">
          <div class="num-font text-13 text-#333 font-600">
            ¥<span class="num-font ml-2 text-14">{{ is_sensitive_price ? '??.?' : item.price / 100 }}</span><span class="ml-2 text-12 text-primary">高佣{{ item.cos_ratio }}%</span>
          </div>
          <div class="text-12 text-#666">
            30天销量<span class="ml-2 text-#333 font-600">{{ is_sensitive_whitelist ? item?.day30_volume_value : getNumberShow(item.day30_volume) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getSimilarProducts } from '@/api/goods-detail.js'
import { getNumberShow } from '@/utils/tools.js'
import { openRouteLink } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'

const props = defineProps({
  productId: {
    type: String,
    default: () => '',
  },
})
const userStore = useUserStore()

const state = reactive({
  similarList: [],
})

const is_sensitive_price = computed(() => userStore.userInfo?.is_sensitive_price ?? true)

const is_sensitive_whitelist = computed(() => userStore.userInfo?.is_sensitive_whitelist ?? true)

onMounted(() => {
  getSimilarGoods()
})

const getSimilarGoods = async () => {
  try {
    const {
      data: { data, errCode, errMsg },
    } = await getSimilarProducts({
      product_id: props.productId,
      size: 2,
      page: 1,
    })
    if (errCode !== 0) {
      showToast(errMsg)
      return
    }
    state.similarList = data.list
  }
  catch (e) {
    console.log(e)
  }
}

const onClickMore = () => {
  openRouteLink(userStore, `kjapp://wxmini?path=pagesA/goods/similar?product_id=${props.productId}`)
}

const onClickDetail = (item) => {
  window.location.href = `/h5/kj/goods-detail?product_id=${item.product_id}`
}
</script>

<style scoped>

</style>

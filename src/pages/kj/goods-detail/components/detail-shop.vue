<template>
  <div class="m-8 rounded-10 bg-#FFF px-15 py-12">
    <div class="flex items-center">
      <van-image
        class="h-36 w-36"
        round
        :src="hasPath(['shop', 'shop_icon'], shopInfo) ? shopInfo.shop.shop_icon : ''"
        fit="cover"
      />
      <div class="ml-9 text-16 text-#333 font-600">
        {{ hasPath(['shop', 'shop_name'], shopInfo) ? shopInfo.shop.shop_name : '--' }}
      </div>
    </div>
    <div class="mt-10 flex justify-between border-b-1 border-b-[#f1f1f1] border-b-solid pb-20">
      <div class="flex flex-col">
        <div class="num-font text-16 text-#333 font-600">
          {{ hasPath(['shop', 'expr_score'], shopInfo) ? shopInfo.shop.expr_score.toFixed(2) : '--' }}
        </div>
        <div class="text-11 text-#999">
          商家体验分
        </div>
      </div>
      <div class="h-35 w-1 bg-#f2f2f2" />
      <div class="flex flex-col">
        <div class="flex">
          <span class="mcds-font flex text-16 text-#333">{{
            hasPath(['shop', 'product_desc'], shopInfo) ? shopInfo.shop.product_desc.toFixed(2) : '--'
          }}</span>
          <div
            class="level-tag"
            :class="[
              isLevel(hasPath(['shop', 'product_desc_level'], shopInfo) ? shopInfo.shop.product_desc_level : ''),
            ]"
          >
            {{ hasPath(['shop', 'product_desc_level'], shopInfo) ? shopInfo.shop.product_desc_level : '' }}
          </div>
        </div>
        <div class="text-11 text-#999">
          商品体验
        </div>
      </div>
      <div class="flex flex-col">
        <div class="flex">
          <span class="mcds-font flex text-16 text-#333">{{
            hasPath(['shop', 'product_serv'], shopInfo) ? shopInfo.shop.product_serv.toFixed(2) : '--'
          }}</span>
          <div
            class="level-tag"
            :class="[
              isLevel(hasPath(['shop', 'product_serv_level'], shopInfo) ? shopInfo.shop.product_serv_level : ''),
            ]"
          >
            {{ hasPath(['shop', 'product_serv_level'], shopInfo) ? shopInfo.shop.product_serv_level : '' }}
          </div>
        </div>
        <div class="text-11 text-#999">
          商家服务
        </div>
      </div>
      <div class="flex flex-col">
        <div class="flex">
          <span class="mcds-font flex text-16 text-#333">{{
            hasPath(['shop', 'product_desc'], shopInfo) ? shopInfo.shop.product_post.toFixed(2) : '--'
          }}</span>
          <div
            class="level-tag"
            :class="[
              isLevel(hasPath(['shop', 'product_desc_level'], shopInfo) ? shopInfo.shop.product_post_level : ''),
            ]"
          >
            {{ hasPath(['shop', 'product_desc_level'], shopInfo) ? shopInfo.shop.product_post_level : '' }}
          </div>
        </div>
        <div class="text-11 text-#999">
          物流体验
        </div>
      </div>
    </div>
    <template v-if="state.goodsList.length > 0">
      <div class="mb-12 mt-12 text-16 text-#333 font-600">
        热卖商品
      </div>
      <div class="grid grid-cols-3 gap-12 pb-9">
        <div v-for="(item, index) in state.goodsList" :key="index" @click="goodsGo(item)">
          <van-image fit="cover" class="block h-100 w-100 overflow-hidden rounded-6" :src="item.cover" />
          <div class="mt-9">
            <div class="ellipsis-1 text-12 text-#333">
              {{ item.title }}
            </div>
          </div>
          <div class="mt-4">
            <div class="num-font text-10 text-#000 font-bold">
              ¥<span class="num-font ml-1 text-16 text-#333 font-600">{{ item.activity_price / 100 }}</span>
            </div>
          </div>
          <div class="mt-6 h-24 w-100 flex items-center justify-between rounded-4 bg-#FF5F5F14 pl-6 pr-6">
            <span class="text-12 text-primary">{{ item.activity_cos_ratio > 0 ? '蝉选高佣' : '公开佣金' }}</span>
            <span class="text-12 text-primary">
              {{ item.activity_cos_ratio > 0 ? item.activity_cos_ratio : item.cos_ratio }}%
            </span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { hasPath, take } from 'ramda'
import { getAShopGoodsList } from '@/api/goods-detail.js'

const props = defineProps({
  shopInfo: {
    type: Object,
    default: () => {},
  },
  productId: {
    type: String,
    default: () => '',
  },
})

const shopInfo = computed(() => props.shopInfo)

const state = reactive({
  goodsList: [],
})

watch(
  () => props.shopInfo,
  () => {
    getShopGoodsList(props.shopInfo)
  },
)

const getShopGoodsList = async ({ shop }) => {
  console.log(shop, '11')
  try {
    const {
      data: { data },
    } = await getAShopGoodsList({
      shop_id: shop?.shop_id,
      sort_column: 'day30_volume',
      order_by: false,
      size: 4,
      page: 1,
    })
    let list = data.list ?? []
    list = list.filter(item => item.product_id !== props.productId)
    list = take(3)(list)
    state.goodsList = list
  }
  catch (e) {
    console.log(e)
  }
}

const goodsGo = (item) => {
  window.location.href = `/h5/kj/goods-detail?product_id=${item.product_id}`
}

function isLevel(level) {
  if (!level)
    return
  let le
  switch (level) {
    case '高':
      le = 'text-#ff1948 bg-#ffdfe5'
      break
    case '中':
      le = 'text-#ff5628'
      break
    case '低':
      le = 'text-#08bc86'
      break
    default:
      break
  }
  return le
}
</script>

<style scoped>
.level-tag {
  position: relative;
  top: -1px;
  display: flex;
  width: 16px;
  height: 16px;
  margin-left: 5px;
  font-size: 12px;
  border-radius: 4px;
  align-items: center;
  justify-content: center;
}
</style>

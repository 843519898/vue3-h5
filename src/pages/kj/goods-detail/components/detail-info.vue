<template>
  <van-swipe class="relative w-full" @change="onChange">
    <van-swipe-item v-for="(swipeItem, swipeIndex) in list" :key="swipeIndex">
      <slot :item="swipeItem">
        <van-image class="overflow-hidden !rounded-b-12" width="100%" height="390" fit="cover" :src="solveCdnImgUrlResize(375, swipeItem)" @click="handlePreiviewImg(swipeIndex)" />
      </slot>
    </van-swipe-item>
    <template #indicator="{ active, total }">
      <div class="absolute bottom-12 right-12 h-30 w-52 flex items-center justify-center rounded-full text-14" style="background: rgba(0, 0, 0, 0.5)">
        <span class="mr-2 text-#FFF">{{ active + 1 }}</span><span class="text-#ffffff80"><span class="mr-2">/</span>{{ total }}</span>
      </div>
    </template>
  </van-swipe>
  <div class="m-8 rounded-10 bg-#FFF px-15 py-12">
    <!-- 商品信息 -->
    <div class="flex items-center justify-between">
      <div class="flex">
        <div class="flex flex-col">
          <div class="text-12 text-primary">
            <template v-if="isJxGood">
              蝉选高佣
            </template>
            <template v-else>
              公开佣金
            </template>
          </div>
          <div class="mt-2 text-18 text-primary">
            <span class="num-font">
              <template v-if="isJxGood">
                {{ hasPath(['activity_cos_ratio'], dataInfo) ? dataInfo.activity_cos_ratio : '--' }}%
              </template>
              <template v-else>{{ hasPath(['cos_ratio'], dataInfo) ? dataInfo.cos_ratio : '--' }}%</template>
            </span>
            <template v-if="dataInfo.cos_ratio < dataInfo.activity_cos_ratio && isJxGood">
              <span class="ml-2 text-12 text-#999">公开</span>
              <span class="text-12 text-#999">
                {{ hasPath(['cos_ratio'], dataInfo) ? dataInfo.cos_ratio : '--' }}%
              </span>
            </template>
          </div>
        </div>
        <div class="ml-25 flex flex-col">
          <span class="text-12 text-primary">预估每单赚</span>
          <div class="num-font mt-2 text-12 text-primary font-bold">
            ¥
            <span class="num-font text-18">
              <template v-if="isJxGood">{{
                hasPath(['activity_cos_fee'], dataInfo) ? dataInfo.activity_cos_fee / 100 : '--'
              }}</template>
              <template v-else>{{ hasPath(['cos_fee'], dataInfo) ? dataInfo.cos_fee / 100 : '--' }}</template>
            </span>
          </div>
        </div>
      </div>
      <div v-if="state.flowRewardInfo.has_flow_reward" @click="onOpenInvestmentRewardPopup">
        <div class="flex items-center">
          <span class="mr-4 text-12 text-#FF5628">投流奖励</span>
          <img src="@cdn?47f857e7807d" class="h-6 w-4">
        </div>
        <div class="mt-7">
          <span class="num-font mr-2 text-12 text-#FF5628 font-600">¥</span>
          <span class="num-font text-18 text-#FF5628 font-600">{{ state.flowRewardInfo.min_amount }}</span>
          <span class="ml-2 text-10 text-#FF5628">起</span>
        </div>
      </div>
      <div v-else class="text-13 text-#999">
        总销量 {{ hasPath(['sales'], dataInfo) ? is_sensitive_whitelist ? dataInfo.sales_value : getNumberShow(dataInfo.sales) : '--' }}
      </div>
    </div>
    <div class="mb-12 mt-15 border-b-1 border-b-#f1f1f1 border-b-solid" />
    <div class="ellipsis-2 text-16 text-#333 font-600">
      <span>{{ hasPath(['title'], dataInfo) ? dataInfo.title : '--' }}</span>
    </div>
    <div class="mt-6 flex flex-wrap items-center">
      <img
        v-for="(label, idx) in tagList"
        :key="idx"
        :src="label.is_link ? label.link_img : label.img"
        class="in-block mb-4 mr-4 h-16 w-a"
        @click="onClickJumpLabel(label)"
      >
    </div>
    <div class="mt-8 flex items-center justify-between">
      <span class="text-12 text-#666">到手价<span class="ml-5 text-#333 font-bold">¥<span class="num-font text-18 text-#333 font-600">
        <template v-if="is_sensitive_price">
          ??.?
        </template>
        <template v-else-if="isJxGood">
          {{ hasPath(['activity_price'], dataInfo) ? formatPenny(dataInfo.activity_price) : '--' }}
        </template>
        <template v-else>
          {{ hasPath(['price'], dataInfo) ? formatPenny(dataInfo.price) : '--' }}
        </template>
      </span>
      </span>
      </span>
      <div class="flex items-center">
        <div class="text-12 text-#666">
          库存 {{ getNumberShow(state.stockNum) }}
        </div>
        <div
          v-if="state.isShowInventoryUpdate"
          class="group ml-8 flex cursor-pointer items-center"
          @click="toUpdateProductInfo"
        >
          <div class="select-none text-12 text-[#FF5628] group-hover:text-primary">
            更新数据
          </div>
          <img src="@cdn?493aa9ccc93c" class="ml-2 h-12 w-12" alt="">
        </div>
      </div>

      <div class="sku-button flex items-center justify-center" @click="openSku">
        <span class="text-13 text-#636366">规格</span>
        <!-- <van-icon name="arrow" color="#FF5628" class="button-arrow ml4" /> -->
        <img src="@cdn?5014024522f6" class="h-14 w-14">
      </div>
    </div>
    <div class="mt-23 flex items-center">
      <div class="border-1 border-#979797 rounded-full border-solid">
        <van-image
          :src="hasPath(['shop', 'shop_icon'], shopInfo) ? shopInfo.shop.shop_icon : ''"
          class="shop-avatar"
          fit="cover"
        />
      </div>
      <div class="ml-5 text-12 text-#666">
        {{ hasPath(['shop', 'shop_name'], shopInfo) ? shopInfo.shop.shop_name : '--' }}
      </div>
      <div class="ml-12 mr-12 h-12 w-1 bg-#ddd" />
      <div class="text-12 text-#666">
        商家体验分
      </div>
      <div class="ml-4 mr-3 text-13 text-#333 font-600">
        {{ hasPath(['shop', 'expr_score'], shopInfo) ? shopInfo.shop.expr_score.toFixed(2) : '--' }}
      </div>
      <div class="text-10" :class="[isLevel(shopExprLevel)]">
        {{ shopExprLevel }}
      </div>
    </div>
    <div v-if="dataInfo.recommend_reason" class="mt-16 h-33 flex items-center rounded-8 bg-#fff5d6 pl-10">
      <img src="@cdn?04413720afcc" class="h-21 w-21">
      <span class="ml-9 text-12" style="color: #996734">{{
        hasPath(['recommend_reason'], dataInfo) ? dataInfo.recommend_reason : '--'
      }}</span>
    </div>
  </div>
  <SpecPopup
    ref="specPopupRef"
    :product-id="props.productId"
    @to-update-product-info="toUpdateProductInfo"
    @show-hand-update="showHandUpdate"
  />
</template>

<script setup>
import { hasPath } from 'ramda'
import { getFlowRewardInfo } from '@/api/goods-detail.js'
import { formatPenny, getNumberShow, solveCdnImgUrlResize } from '@/utils/tools.js'
import { openRouteLink } from '@/utils/js-bridge.js'
import SpecPopup from '@/pages/kj/goods-detail/components/spec-popup.vue'
import { useUserStore } from '@/stores/index.js'

const props = defineProps({
  goodsDetail: {
    type: Object,
    default: () => {},
  },
  shopInfo: {
    type: Object,
    default: () => {},
  },
  productId: {
    type: String,
    default: () => '',
  },
})
const emit = defineEmits(['toUpdateProductInfo'])
const specPopupRef = ref()
const userStore = useUserStore()

watch(() => props.goodsDetail, () => {
  getInvestmentInfo()
  specPopupRef.value.getSku(props.goodsDetail)
})

const state = reactive({
  flowRewardInfo: {},
  stockNum: 0,
  isShowInventoryUpdate: 0,
})

const is_sensitive_price = computed(() => userStore.userInfo?.is_sensitive_price ?? true)

const is_sensitive_whitelist = computed(() => userStore.userInfo?.is_sensitive_whitelist ?? true)

const dataInfo = computed(() => {
  return props.goodsDetail ?? {}
})

const shopInfo = computed(() => {
  return props.shopInfo ?? {}
})

const isJxGood = computed(() => {
  return (dataInfo.value?.jx_status ?? 2) === 2
})

const tagList = computed(() => {
  return dataInfo.value?.tag_list ?? []
})

const list = computed(() => {
  if (props.goodsDetail?.images?.length) {
    return props.goodsDetail?.images
  }
  return [props.goodsDetail?.cover]
})

const shopExprLevel = computed(() => {
  if (shopInfo.value?.shop?.expr_level) {
    return shopInfo.value.shop.expr_level
  }
  else if (shopInfo.value?.shop?.expr_score) {
    // 高，大于4.70
    // 中，大于4.40，小于等于4.70
    // 低，小于等于4.40
    return getLevelByScore(shopInfo.value?.shop?.expr_score)
  }
  else {
    return '中'
  }
})

function onChange() {
  console.log(1)
}
function handlePreiviewImg() {}

async function getInvestmentInfo() {
  try {
    const {
      data: { data },
    } = await getFlowRewardInfo({
      product_id: dataInfo.value?.product_id,
    })
    state.flowRewardInfo = data
  }
  catch (e) {
    console.log(e)
  }
}

function onOpenInvestmentRewardPopup() {}

function onClickJumpLabel(item) {
  const { is_link, link_url_app } = item
  if (is_link) {
    openRouteLink(userStore, link_url_app)
  }
}

function toUpdateProductInfo() {
  emit('toUpdateProductInfo')
}

const openSku = () => {
  specPopupRef.value.onOpen(dataInfo.value)
}

function showHandUpdate(data) {
  state.isShowInventoryUpdate = data.show_hand_update
  state.stockNum = data.total_stock_num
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
      le = 'text-#ff7752'
      break
    case '低':
      le = 'text-#08bc86'
      break
    default:
      break
  }
  return le
}

function getLevelByScore(score) {
  // 高，大于4.70
  // 中，大于4.40，小于等于4.70
  // 低，小于等于4.40
  if (score > 4.7) {
    return '高'
  }
  else if (score > 4.4) {
    return '中'
  }
  else {
    return '低'
  }
}
</script>

<style scoped>
.sku-button {
  width: 60px;
  height: 25px;
  border: 1px solid rgba(84, 84, 86, 0.18);
  border-radius: 8px;
}
.shop-avatar {
  display: block;
  width: 21px;
  height: 21px;
  overflow: hidden;
  border-radius: 50%;
}
</style>

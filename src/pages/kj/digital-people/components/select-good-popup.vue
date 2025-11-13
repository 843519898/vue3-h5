<template>
  <div class="relative">
    <van-popup v-model:show="showPopup" round safe-area-inset-bottom position="bottom" @close="onClose">
      <div class="h-full flex flex-col">
        <!-- 固定头部区域 -->
        <div class="flex-shrink-0">
          <div class="flex items-center justify-between p-12 text-16 text-#333 font-500">
            <div class="w-60 text-center text-14 text-#666 font-400" @click="onClose">
              取消
            </div>
            <div class="text-16 text-#333 font-500">
              选择要带货的商品
            </div>
            <div class="w-60" />
          </div>

          <!-- 搜索框 -->
          <!-- <div class="px-12 pb-12">
            <van-config-provider :theme-vars="themeVars">
              <van-search
                v-model="searchValue"
                placeholder="输入商品名、链接、商品ID等"
                shape="round"
                @search="onSearch"
              >
                <template #right-icon>
                  <div class="text-14 text-#01010A" @click="onSearch">
                    搜索
                  </div>
                </template>
              </van-search>
            </van-config-provider>
          </div> -->

          <!-- 选项卡 -->
          <div class="mb-12 flex items-center px-12">
            <div
              class="mr-8 rounded-40 px-12 py-4 text-12"
              :class="activeTab === 'hotGoods' ? 'text-#007AFF bg-#007AFF/10' : 'text-#1D2129 bg-#F7F8FA'" @click="handleTabChange('hotGoods')"
            >
              爆款商品
            </div>
            <div
              class="rounded-40 px-14 py-6 text-12"
              :class="activeTab === 'myGoods' ? 'text-#007AFF bg-#007AFF/10' : 'text-#1D2129 bg-#F7F8FA'" @click="handleTabChange('myGoods')"
            >
              我的橱窗商品
            </div>
          </div>
        </div>

        <!-- 可滚动的商品列表区域 -->
        <div class="flex-1 overflow-y-auto bg-#F9F9F9">
          <van-list
            v-model:loading="loading"
            :finished="finished"
            :immediate-check="false"
            finished-text="没有更多了"
            @load="getDyRank"
          >
            <div class="p-12">
              <div
                v-for="(item, index) in state.goodsList"
                :key="index"
                class="flex items-center rounded-12 bg-white"
                :class="{ 'mb-8': index !== state.goodsList.length - 1 }"
              >
                <div class="ml-12" @click="selectGood(item)">
                  <img v-if="selectedGoodId === item.product_id" src="/src/assets/images/check-boxe.svg" class="h-16 w-16">
                  <!-- <img  src="@cdn?d90833b0522f" class="h-16 w-16"> -->
                  <img v-else src="@cdn?2aae50218928" class="h-16 w-16">
                </div>
                <GoodsCard
                  :show-fee="activeTab !== 'myGoods'"
                  is-digital-people
                  :is-person100="activeTab === 'myGoods'"
                  :item="item"
                  :volume-name="activeTab === 'myGoods' ? '近30日销量' : '近90日销量'"
                  :show-clip-video="false"
                  class="flex-1"
                  :volume-field="activeTab === 'myGoods' ? 'day30_volume' : 'volume'"
                  @select="selectGood"
                />
              </div>
            </div>
            <div v-if="state.goodsList.length === 0 && !loading" class="py-20 text-center text-gray-500">
              暂无商品数据
            </div>
          </van-list>
        </div>

        <!-- 固定底部按钮区域 -->
        <div class="pb-safe-bottom w-full flex flex-shrink-0 justify-between bg-white px-12 py-10">
          <div class="flex flex-1 items-center justify-center rounded-8 bg-#F2F3F5 py-12 text-16 text-#4E5969" @click="onManualSelect">
            跳过
          </div>
          <div class="w-12" />
          <div class="flex flex-1 items-center justify-center rounded-8 py-12 text-16 text-#fff" style="background: linear-gradient(90deg, #3F96FF 0%, #753FFF 100%)" @click="onConfirm">
            确定
          </div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { showToast } from 'vant'
import { getMyGoods, productRank } from '@/api/kuai-jian.js'
import GoodsCard from '@/pages/kj/search/components/goods-card.vue'

const emit = defineEmits(['select', 'selectLocal'])
const showPopup = ref(false)
const loading = ref(false)
const finished = ref(false)
const searchValue = ref('')
const activeTab = ref('hotGoods')
const selectedGoodId = ref(null)
const isManualCreate = ref(false) // 是否手动创作
const state = reactive({
  dayCurrent: 4,
  goodsList: [],
  page_info: {
    page: 1,
    size: 10,
  },
})

const themeVars = {
  fieldInputTextColor: '#86909C',
  fieldInputPlaceholderColor: '#86909C',
  cellValueFontSize: '14px',
  radiusMax: '8px',
}

const onClose = () => {
  showPopup.value = false
}

const onOpen = (isManual = false) => {
  isManualCreate.value = isManual
  showPopup.value = true
  // 重置状态
  resetState()
  // 首次加载数据
  getDyRank()
}

const resetState = () => {
  state.goodsList = []
  state.page_info.page = 1
  finished.value = false
  selectedGoodId.value = null
  loading.value = false
}

const selectGood = (item) => {
  selectedGoodId.value = item.product_id === selectedGoodId.value ? null : item.product_id
}

const onSearch = () => {
  // 重置列表并根据搜索内容重新请求
  resetState()
  getDyRank()
}

const handleTabChange = (tab) => {
  activeTab.value = tab
  // 切换选项卡时重置列表并重新请求
  resetState()
  getDyRank()
}

const onConfirm = () => {
  if (!selectedGoodId.value) {
    showToast('请选择商品')
    return
  }
  const selectedGood = state.goodsList.find(item => item.product_id === selectedGoodId.value)
  const emitName = isManualCreate.value ? 'selectLocal' : 'select'
  emit(emitName, { good: selectedGood || {}, isManual: isManualCreate.value })
  onClose()
}

const onManualSelect = () => {
  const selectedGood = state.goodsList.find(item => item.product_id === selectedGoodId.value)
  emit('selectLocal', { good: selectedGood || {}, isManual: true })
  onClose()
}

const getDyRank = async () => {
  loading.value = true
  const fetchFunc = activeTab.value === 'myGoods' ? getMyGoods : productRank
  const params = {
    ...state.page_info,
  }
  if (activeTab.value === 'myGoods') {
    params.order_by = 'desc'
    params.sort_column = 'day30_volume'
    params.order_status = 0
    params.need_updated_data = true
    params.is_replaceable = 1
  }
  else {
    params.need_recommend_reason = 1
    params.rank_type = state.dayCurrent
    params.need_material = 1
  }
  const { data: { data, code, errMsg } } = await fetchFunc(params)

  if (code !== 0) {
    showToast(errMsg)
    return
  }
  if (activeTab.value === 'myGoods') {
    data.list = data.list.map(item => ({
      ...item,
      jx_status: (item.cx_activity_url || item.is_cx_activity) ? 2 : 1,
      activity_cos_ratio: item.cos_ratio,
      activity_price: item.price,
      cos_fee: item.more_income,
      activity_cos_fee: item.more_income,
    }))
  }

  state.goodsList = [...state.goodsList, ...data?.list]
  state.page_info = data?.page_info
  loading.value = false
  finished.value = data?.page_info?.total_page <= data?.page_info?.page
  state.page_info.page += 1
}

defineExpose({
  open: onOpen,
})
</script>

<style lang="scss" scoped>
.van-popup {
  max-height: 80vh;
  height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>

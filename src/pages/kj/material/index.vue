<template>
  <div class="material-page">
    <div
      :style="{ height: `${appStatusHeight}px` }"
      :class="isSticky ? 'fixed left-0 right-0 top-0 z-999 w-full bg-#ffffff' : 'fixed left-0 right-0 top-0 z-999 w-full bg-transparent'"
    />
    <div :style="{ height: `${appStatusHeight}px` }" class="w-full bg-transparent" />
    <div class="relative">
      <div class="search-container">
        <div class="mb-8 text-center text-18 text-#1C1C1E font-500">
          原创素材
        </div>
        <van-search
          v-model="keyword"
          placeholder="搜索商品标题/ID/链接"
          shape="round"
          background="#ffffff"
          @search="resetList"
          @clear="resetList"
        >
          <template #right-icon>
            <div class="search-btn" @click="resetList">
              搜索
            </div>
          </template>
        </van-search>
      </div>
      <div class="banner-container -mt-12">
        <img src="@cdn?5a9d41142044" class="banner-img">
      </div>
      <van-sticky :offset-top="appStatusHeight - 8" @change="onStickyChange">
        <SelectBox
          ref="selectBoxRef"
          :is-sticky="isSticky"
          :type-info="typeInfo"
          @on-click-query="confirmParams"
          @on-click-select="onClickSelect"
        />
      </van-sticky>
      <div class="materials-container">
        <div class="materials-list">
          <van-list
            v-model:loading="loadStatus"
            :finished="finished"
            finished-text="没有更多了"
            :immediate-check="false"
            @load="loadMore"
          >
            <OriginalMaterialItem
              v-for="(item, index) in materialList"
              :id="`originalMaterialItem${index}`"
              :key="index"
              :item="item"
              :type-info="typeInfo"
              :is-has-material-belong="false"
              :current-type="getSelectBoxRef()"
              @on-reset-page="onResetPage"
              @on-click-detail="onClickDetail"
              @on-finish-time="onFinishTime"
            />
          </van-list>
        </div>
      </div>
    </div>
    <CategoryPopup ref="categoryPopupRef" @confirm-params="confirmParams" />
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import OriginalMaterialItem from './components/original-material-item.vue'
import { getMaterialList } from '@/api/material'
import { clone, concat, map } from 'ramda'
import CategoryPopup from './components/category-popup.vue'
import SelectBox from './components/select-box.vue'
import { debounce, getCXH5Url } from '@/utils/tools.js'
import { useUserStore } from '@/stores/index.js'
import { openFlutterRouteLink } from '@/utils/js-bridge'

// 组件引用
const selectBoxRef = ref(null)
const categoryPopupRef = ref(null)
const typeInfo = ref({})
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight

// 状态变量
const current = ref(0)
const tabList = ref([
  { name: '蝉选原创' },
  { name: '商家自制' },
])
const keyword = ref('')
const materialList = ref([])
const pageInfo = ref({
  page: 1,
  size: 10,
  total_count: 0,
  total_page: 1,
})
const loadStatus = ref(true)
const queryInfo = ref({
  category: '',
  material_type: 2,
  sort_field: '', // 初始值默认
  sort_type: 'desc',
})
const fold = ref({})
const finished = ref(false)
const isSticky = ref(false)

watch(() => typeInfo.value, (val) => {
  nextTick(() => {
    current.value = val.category ? Number(val.category) : 0
    if (selectBoxRef.value) {
      selectBoxRef.value.currentType = val.type ? Number(val.type) : 0
      selectBoxRef.value.currentCategory = val.sort ? Number(val.sort) : -1
    }
  })
}, { deep: true, immediate: true })

function resetList() {
  materialList.value = []
  pageInfo.value = {
    page: 1,
    size: 10,
    total_count: 0,
    total_page: 1,
  }
  getDataList()
}

function pageScroll(e) {
  categoryPopupRef.value?.onClose()
}

function confirmParams(obj = {}) {
  queryInfo.value = {
    ...queryInfo.value,
    ...obj,
  }
  if (selectBoxRef.value) {
    selectBoxRef.value.setSelect(obj)
  }
  resetList()
}

function setFold(t, f) {
  fold.value[t] = f
}

const getDataList = debounce(async () => {
  try {
    loadStatus.value = true
    const response = await getMaterialList({
      ...pageInfo.value,
      ...queryInfo.value,
      search_str: keyword.value,
      need_all: 1,
      // material_belong: +current.value + 1,
    })

    const { list, page_info } = response.data.data
    materialList.value = concat(materialList.value, list)
    pageInfo.value = clone(page_info)
  }
  catch (e) {
    console.log(e)
  }
  finally {
    finished.value = pageInfo.value.page >= pageInfo.value.total_page
    loadStatus.value = false
    pageInfo.value.page++
  }
}, 300)

function loadMore() {
  if (finished.value) {
    return
  }
  getDataList()
}

function onResetPage() {
  materialList.value = []
  pageInfo.value = {
    page: 1,
    size: 10,
    total_count: 0,
    total_page: 1,
  }
  getDataList()
}

function onClickDetail(item) {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/material-detail?material_tg_id=${item.tg_id}&material_type=${item.material_type}&is_navi=0`)
  }
  else {
    openFlutterRouteLink(userStore, `${getCXH5Url()}/h5/kj/material-detail?material_tg_id=${item.tg_id}&material_type=${item.material_type}&is_navi=0`)
  }
}

function onFinishTime(item) {
  materialList.value = map((i) => {
    if (i.tg_id === item.tg_id) {
      i.download_permission = 2
      i.lingqu_status = 2
    }
    return i
  }, materialList.value)
}

function onClickSelect(currentType, currentCategory) {
  if (categoryPopupRef.value) {
    categoryPopupRef.value.onOpen(currentType, currentCategory)
  }
}

function onStickyChange(isFixed) {
  isSticky.value = isFixed
}

function getSelectBoxRef() {
  return selectBoxRef.value?.currentType ?? 0
}

onMounted(() => {
  typeInfo.value = route.query
  getDataList()
})

// 暴露方法给父组件
defineExpose({
  getSelectBoxRef,
  confirmParams,
  resetList,
  pageScroll,
  materialList,
  current,
  getDataList,
  onResetPage,
})
</script>

<style lang="scss" scoped>
.material-page {
  width: 100%;
  background: url('~@cdn?18dfb8cd6214');
  background-repeat: no-repeat;
  background-size: 100% 100vh;
  min-height: 100vh;
  .search-container {
    background-color: transparent;
    padding: 12px;
  }

  .search-action {
    font-size: 14px;
    font-weight: 400;
    color: #333;
    padding-left: 4px;
    cursor: pointer;
  }

  .banner-container {
    position: relative;
    background-color: transparent;
    z-index: 9;
    text-align: center;

    .banner-img {
      width: 100%;
      height: auto;
      padding: 0px 12px;
      height: 100%;
      border-radius: 16px;
    }
  }

  .materials-container {
    padding: 0px 12px 12px;
    position: relative;
  }

  .materials-list {
    position: relative;
    z-index: 1;
  }
  .search-btn {
    background: #1c1c1e;
    color: #ffffff;
    font-size: 12px;
    font-weight: 400;
    width: 48px;
    height: 28px;
    border-radius: 48px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  :deep(.van-search) {
    background: transparent !important;
    padding: 10px 0;

    .van-search__content {
      background: #ffffff;
      border-radius: 20px;
      padding-right: 4px;
    }

    .van-field__control {
      font-size: 14px;
      color: #999999;
    }

    .van-field__right-icon {
      padding: 0 !important;
    }
  }
}
</style>

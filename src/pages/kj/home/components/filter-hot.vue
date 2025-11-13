<template>
  <div>
    <div class="flex items-center justify-between">
      <div class="relative h-40 flex flex-1 items-center justify-between px-12">
        <div class="absolute bottom-0 right-0 top-0 z-1 w-20 from-#E9E9E9 to-#F9F9F9 bg-gradient-to-l" />
        <div
          v-for="(item, index) in typeList" :key="index" class="z-2 h-26 w-72 flex items-center justify-center rounded-full text-12"
          :class="typeIndex === item.value ? 'bg-#FFF text-#333333 font-500' : 'text-#999999 font-400'"
          @click="onType(item)"
        >
          {{ item.name }}
        </div>
      </div>
      <div class="h-40 w-66 flex flex-shrink-0 items-center justify-center" @click="onFilter">
        <img src="@cdn?bf2873edf01e" class="h-14 w-14">
        <span class="ml-4 text-12 text-#2A480C font-500">筛选</span>
      </div>
    </div>
    <FilterHotPopup ref="filterHotPopupRef" :type-index="typeIndex" @ok="onOkSearch" />
  </div>
</template>

<script setup>
import FilterHotPopup from '@/pages/kj/home/components/filter-hot-popup.vue'

const emit = defineEmits(['onTypeHot'])
const queryParams = ref({})
const typeList = [
  {
    name: '电商热点',
    value: '3',
  },
  {
    name: '话题热点',
    value: '4',
  },
  {
    name: '种草热点',
    value: '2',
  },
  {
    name: '平台热点',
    value: '1',
  },
]
const typeIndex = ref('3')
const filterHotPopupRef = ref()

const onType = (item) => {
  typeIndex.value = item.value
  onResetData()
  emitFunction()
}

const emitFunction = () => {
  emit('onTypeHot', {
    type: typeIndex,
    ...queryParams.value,
  })
}

const onOkSearch = (query) => {
  queryParams.value = query
  emitFunction()
}

const onFilter = () => {
  filterHotPopupRef.value.onOpen()
}

const onResetData = () => {
  filterHotPopupRef.value.onResetData()
  if (typeIndex.value === '2') {
    queryParams.value = {
      date_hour_type: '1',
    }
  }
  else if (typeIndex.value === '1') {
    queryParams.value = {
      rank_type: '1',
    }
  }
  else if (typeIndex.value === '4') {
    queryParams.value = {
      rank_type: '1',
      category_id: '-1',
      date_type: '1',
    }
  }
  else {
    queryParams.value = {
      category_id: '-1',
      date_type: '1',
    }
  }
}

const getFilterParams = () => {
  return filterHotPopupRef.value.state
}

defineExpose({
  typeIndex,
  getFilterParams,
})
</script>

<style scoped>

</style>

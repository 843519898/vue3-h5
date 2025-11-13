<template>
  <div>
    <div class="relative h-50 flex flex-1 items-center px-12">
      <div
        v-for="(item, index) in typeList" :key="index"
        class="h-26 w-60 flex flex-shrink-0 items-center justify-center rounded-full text-12"
        :class="[typeCurrent === item.value ? `text-#333 font-500 ${isDigitalPeople ? 'bg-#333 text-#A1F74A' : 'bg-#FFF'}` : `${isDigitalPeople ? 'text-#999999' : 'text-#949494'}`]"
        :style="{
          boxShadow: typeCurrent === item.value ? '0px 0px 8px 0px #00000005' : 'none',
        }"
        @click="onTabs(item)"
      >
        {{ item.name }}
      </div>
      <div class="ml-12 mr-8 h-18 w-1" :class="isDigitalPeople ? 'bg-#333' : 'bg-#E5E6EB'" />
      <div class="flex flex-1 items-center justify-between px-12">
        <div class="flex items-center" @click="onSelectCategory">
          <span class="text-12 text-#999999">{{ state.category_name ? state.category_name : '带货类目' }}</span>
          <img src="@cdn?8b2092f8f08a" class="h-8 w-8">
        </div>
        <van-popover v-model:show="showPopover" placement="bottom-end" :actions="actions" @select="onSelect">
          <template #reference>
            <div class="flex items-center">
              <span class="text-12" :class="isDigitalPeople ? 'text-#A1F74A' : 'text-#333'">{{ dayItem.text }}</span>
              <img src="@cdn?8b2092f8f08a" class="h-8 w-8">
            </div>
          </template>
        </van-popover>
      </div>
    </div>
  </div>
  <CxFiveCategory ref="cxFiveCategoryRef" @ok="okCateGory" />
</template>

<script setup>
import CxFiveCategory from '@/pages/kj/components/cx-fiveCategory.vue'
import { getFiveCategoryList } from '@/api/kuai-jian.js'

const props = defineProps({
  isDigitalPeople: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['changeType'])
const typeCurrent = ref('product_volume')
const selectCategory = ref()
const fiveCategorylist = ref()
const cxFiveCategoryRef = ref()
const showPopover = ref(false)
const dayItem = ref({
  text: '近7天',
  value: '7d',
})
const actions = [
  { text: '全部', value: '' },
  { text: '近24小时', value: '24h' },
  { text: '近7天', value: '7d' },
  { text: '近30天', value: '30d' },
]
const state = reactive({
  category_id: '-1',
  category_name: '',
})
const typeList = [
  {
    name: '销量榜',
    value: 'product_volume',
  },
  {
    name: '点赞榜',
    value: 'digg_count',
  },
  {
    name: '评论榜',
    value: 'comment_count',
  },
]

onMounted(() => {
  getType5()
})

const onTabs = (item) => {
  typeCurrent.value = item.value
  emit('changeType', getFilterParams())
}

const getFilterParams = () => {
  return {
    sort: typeCurrent.value,
    order_by: 'desc',
    category_id: state.category_id,
    time: dayItem.value.value,
  }
}

const okCateGory = (cat) => {
  selectCategory.value = cat
  state.category_id = cat.length > 0 ? `${cat[0]?.id}` ?? '-1' : '-1'
  state.category_name = cat.length > 0 ? `${cat[0]?.cat_name}` ?? '' : ''
  emit('changeType', getFilterParams())
}

const onSelectCategory = () => {
  cxFiveCategoryRef.value.onOpen(fiveCategorylist.value, selectCategory.value)
}

const onSelect = (action) => {
  console.log(action)
  dayItem.value = action
  emit('changeType', getFilterParams())
}

const getType5 = async () => {
  try {
    const {
      data: { data, errCode },
    } = await getFiveCategoryList({
      deep: 1,
    })
    fiveCategorylist.value = data
  }
  catch (e) {
    console.log(e)
  }
}

defineExpose({
  getFilterParams,
})
</script>

<style scoped>

</style>

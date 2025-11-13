<template>
  <van-popup v-model:show="show" safe-area-inset-bottom round position="bottom">
    <div class="pb-16">
      <div class="py-24 text-center text-16 text-#1D2129 font-500">
        热点筛选
      </div>
      <div class="px-12">
        <div v-if="typeIndex === '1' || typeIndex === '4'">
          <div class="text-14 text-#1D2129 font-500">
            热度排序
          </div>
          <div class="mt-12 flex">
            <div
              v-for="(item, index) in sortList" :key="index" class="mr-8 h-38 flex flex-shrink-0 items-center rounded-8 px-12 text-14"
              :class="[state.rank_type === item.value ? 'bg-#EDFBDC text-#2A480C font-500' : 'bg-#F7F8FA text-#1D2129 font-400']"
              @click="onRank(item)"
            >
              {{ item.name }}
            </div>
          </div>
        </div>
        <div v-if="typeIndex === '3' || typeIndex === '4'">
          <div class="mt-16 text-14 text-#1D2129 font-500">
            行业
          </div>
          <div class="mt-12 h-40 flex items-center justify-between border-1 border-#E5E6EB rounded-8 border-solid px-12" @click="onSelectGory">
            <div class="text-14 text-#1D2129 font-500">
              {{ state.category_name }}
            </div>
            <div class="flex items-center">
              <span class="text-12 text-#86909C font-500">去选择</span>
              <img src="@cdn?31659afa8712" class="ml-4 h-14 w-14">
            </div>
          </div>
        </div>
        <div v-if="typeIndex === '2'">
          <div class="mt-16 text-14 text-#1D2129 font-500">
            时间
          </div>
          <div class="mt-12 flex">
            <div
              v-for="(item, index) in hourList" :key="index" class="mr-8 h-38 flex flex-shrink-0 items-center rounded-8 px-12 text-14"
              :class="[state.date_hour_type === item.value ? 'bg-#EDFBDC text-#2A480C font-500' : 'bg-#F7F8FA text-#1D2129 font-400']"
              @click="onHourDay(item)"
            >
              {{ item.name }}
            </div>
          </div>
        </div>
        <div v-if="typeIndex === '3' || typeIndex === '4'">
          <div class="mt-16 text-14 text-#1D2129 font-500">
            时间
          </div>
          <div class="mt-12 flex">
            <div
              v-for="(item, index) in dayList" :key="index" class="mr-8 h-38 flex flex-shrink-0 items-center rounded-8 px-12 text-14"
              :class="[state.date_type === item.value ? 'bg-#EDFBDC text-#2A480C font-500' : 'bg-#F7F8FA text-#1D2129 font-400']"
              @click="onDay(item)"
            >
              {{ item.name }}
            </div>
          </div>
        </div>
      </div>
      <div class="mt-24 h-1 bg-#F7F8FA" />
      <div class="mt-16 flex px-12 pb-8">
        <van-button type="primary" class="!flex-1 !rounded-8 !border-none !bg-#F2F3F5 !text-#4E5969" @click="onClear">
          清空
        </van-button>
        <van-button type="primary" class="!ml-8 !flex-1 !rounded-8 !border-none !bg-#22262C" @click="onSubmit">
          确定
        </van-button>
      </div>
    </div>
  </van-popup>
  <CxFiveCategory ref="cxFiveCategoryRef" @ok="okCateGory" />
</template>

<script setup>
import { getFiveCategoryList } from '@/api/kuai-jian.js'
import CxFiveCategory from '@/pages/kj/components/cx-fiveCategory.vue'

const props = defineProps({
  typeIndex: {
    type: String,
    default: () => '3',
  },
})
const emit = defineEmits(['ok'])
const typeIndex = computed(() => props.typeIndex)
const show = ref(false)
const fiveCategorylist = ref([])
const cxFiveCategoryRef = ref()
const selectCategory = ref([])
const sortList = [
  {
    name: '实时',
    value: '1',
  },
  {
    name: '飙升',
    value: '2',
  },
]
const hourList = [
  {
    name: '近1小时',
    value: '1',
  },
  {
    name: '近3天',
    value: '2',
  },
]
const dayList = [
  {
    name: '昨日',
    value: '1',
  },
  {
    name: '近3天',
    value: '3',
  },
  {
    name: '近7天',
    value: '7',
  },
  {
    name: '近15天',
    value: '15',
  },
  {
    name: '近30天',
    value: '30',
  },
]
const state = reactive({
  rank_type: '1',
  category_id: '-1',
  category_name: '',
  date_type: '1',
  date_hour_type: '1',
})

onMounted(() => {
  getType5()
})

const onOpen = () => {
  show.value = true
}

const onClose = () => {
  show.value = false
}

const onSelectGory = () => {
  cxFiveCategoryRef.value.onOpen(fiveCategorylist.value, selectCategory.value)
}

const okCateGory = (cat) => {
  selectCategory.value = cat
  state.category_id = cat.length > 0 ? `${cat[0]?.id}` ?? '-1' : '-1'
  state.category_name = cat.length > 0 ? `${cat[0]?.cat_name}` ?? '' : ''
}

const onSubmit = () => {
  emit('ok', {
    date_type: state.date_hour_type === '2' ? '1' : state.date_type,
    rank_type: state.rank_type,
    category_id: state.category_id || '-1',
    date_hour_type: state.date_hour_type === '2' ? '' : state.date_hour_type,
  })
  onClose()
}

const onClear = () => {
  onResetData()
  onSubmit()
}

const onDay = ({ value }) => {
  state.date_type = value
}

const onHourDay = ({ value }) => {
  state.date_hour_type = value
}

const onRank = ({ value }) => {
  state.rank_type = value
}

const getType5 = async () => {
  try {
    const {
      data: { data, errCode },
    } = await getFiveCategoryList({
      deep: 2,
    })
    fiveCategorylist.value = data
  }
  catch (e) {
    console.log(e)
  }
}

const onResetData = () => {
  state.rank_type = '1'
  state.category_id = '-1'
  state.category_name = ''
  state.date_type = '1'
  state.date_hour_type = '1'
  selectCategory.value = []
}

defineExpose({
  onOpen,
  onResetData,
  state,
})
</script>

<style scoped>

</style>

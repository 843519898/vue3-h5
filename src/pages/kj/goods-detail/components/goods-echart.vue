<template>
  <div class="m-8 rounded-10 bg-#FFF px-15 py-12">
    <div class="flex items-center justify-between">
      <div class="text-16 text-#333 font-600">
        30天数据概览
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

    <div class="tab-bar mt-15 flex justify-between">
      <div class="tab-bar-item" :class="{ check: state.checkIndex === 0 }" @click="chartChange(0)">
        <div>
          <div class="num-font text-center text-12 font-600">
            {{ getNumberShow(state.statistics.total_volume) }}
          </div>
          <div class="sale text-12 font-600">
            总销量
          </div>
        </div>
      </div>
      <div class="tab-bar-item" :class="{ check: state.checkIndex === 1 }" @click="chartChange(1)">
        <div>
          <div class="num-font text-center text-12 font-600">
            {{ getNumberShow(state.statistics.kol_num) }}
          </div>
          <div class="sale text-12 font-600">
            推广人数
          </div>
        </div>
      </div>
      <div class="tab-bar-item" :class="{ check: state.checkIndex === 2 }" @click="chartChange(2)">
        <div>
          <div class="num-font text-center text-12 font-600">
            {{ state.statistics.trans_rate }}%
          </div>
          <div class="sale text-12 font-400">
            出单率
          </div>
        </div>
      </div>
      <div class="tab-bar-item" :class="{ check: state.checkIndex === 3 }" @click="chartChange(3)">
        <div>
          <div class="num-font text-center text-12 font-600">
            {{ dataInfo.product_score }}
          </div>
          <div class="sale text-12 font-400">
            商品体验
          </div>
        </div>
      </div>
    </div>
    <Chart :option="refLineOption" :style="{ height: '177px' }" />
  </div>
</template>

<script setup>
import * as echarts from 'echarts/core'
import { getNumberShow } from '@/utils/tools.js'
import { lastNDay } from '@/utils/date'
import { getSpread } from '@/api/goods-detail.js'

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
const dataInfo = computed(() => {
  return props.goodsDetail ?? {}
})
const state = reactive({
  checkIndex: 0,
  statistics: {},
  isShowInventoryUpdate: undefined,
  chartData: undefined,
})

watch(() => props.goodsDetail, () => {
  getSoreadMet()
})

async function getSoreadMet() {
  const start_date = lastNDay(30)[0]
  const end_date = lastNDay(30)[1]
  const {
    data: { data, errCode },
  } = await getSpread({
    product_id: props.productId,
    start_date,
    end_date,
    day_type: 3,
  })
  if (!errCode) {
    state.statistics = data.dy_overview
    state.statistics.trans_rate = data.dy_overview.order_rate
    state.isShowInventoryUpdate = data.show_hand_update
    state.chartData = data.daily_data.map((item) => {
      let trans_rate = Math.round((item.order_num / (item.view_num || 1)) * 1000) / 10 || 0
      if (trans_rate > 100) {
        trans_rate = 100
      }
      return {
        ...item,
        trans_rate,
      }
    })
    updateChartData()
  }
}

function chartChange(index) {
  state.checkIndex = index
  updateChartData()
}

function toUpdateProductInfo() {
  emit('toUpdateProductInfo')
}

const lineOption = {
  color: ['#ff5628', '#88DB36', '#60BFFF', '#FF7C89'],
  xAxis: {
    type: 'category',
    data: [],
    axisLabel: {
      formatter: (value) => {
        // 将日期格式化为月/日
        return `${value.substring(4, 6)}/${value.substring(6, 8)}`
      },
    },
  },
  yAxis: {
    type: 'value',
    axisLine: {
      show: false,
    },
    axisLabel: {
      formatter: getNumberShow,
      color: '#999',
      fontSize: 12,
    },
    axisTick: {
      show: false,
    },
    splitLine: {
      lineStyle: {
        color: '#EFEFEF',
        type: 'dashed',
      },
    },
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: '10%',
    containLabel: true,
  },
  tooltip: {
    trigger: 'axis',
    formatter(params) {
      const data = params[0]
      let title = ''
      const date = data.name
      const formattedDate = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`

      switch (state.checkIndex) {
        case 0:
          title = `${formattedDate}<br/>销量: ${data.value}`
          break
        case 1:
          title = `${formattedDate}<br/>推广人数: ${data.value}`
          break
        case 2:
          title = `${formattedDate}<br/>出单率: ${data.value}%`
          break
        case 3:
          title = `${formattedDate}<br/>商品体验: ${data.value}`
          break
      }
      return title
    },
  },
  series: [
    {
      data: [],
      type: 'line',
      smooth: true,
      showSymbol: false,
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: '#FFE2D4', // 半透明色
          },
          {
            offset: 1,
            color: 'rgba(255, 255, 255, 0)', // 几乎透明
          },
        ]),
      },
    },
  ],
}

const refLineOption = ref(JSON.parse(JSON.stringify(lineOption)))

// 更新图表数据的函数
function updateChartData() {
  if (!state.chartData || state.chartData.length === 0)
    return

  // 按照日期排序
  const sortedData = [...state.chartData].sort((a, b) => a.date.localeCompare(b.date))

  // 提取日期作为X轴数据
  const dates = sortedData.map(item => item.date)

  // 根据选中的索引提取不同的数据
  let values = []
  let seriesName = ''

  switch (state.checkIndex) {
    case 0:
      values = sortedData.map(item => item.sales_num)
      seriesName = '销量'
      break
    case 1:
      values = sortedData.map(item => item.kol_num)
      seriesName = '推广人数'
      break
    case 2:
      values = sortedData.map(item => item.trans_rate)
      seriesName = '出单率'
      break
    case 3:
      // 假设商品体验是基于某种计算或者固定值
      values = sortedData.map(() => dataInfo.value.product_score || 0)
      seriesName = '商品体验'
      break
  }

  // 更新图表配置
  refLineOption.value = {
    ...lineOption,
    xAxis: {
      ...lineOption.xAxis,
      data: dates,
    },
    series: [
      {
        ...lineOption.series[0],
        data: values,
        name: seriesName,
      },
    ],
  }
}

// 监听数据变化和tab切换，更新图表
watch(() => [state.chartData, state.checkIndex], () => {
  updateChartData()
}, { deep: true })

// 初始化时执行一次
onMounted(() => {
  getSoreadMet()
})
</script>

<style scoped>
.tab-bar {
  .tab-bar-item {
    display: flex;
    width: 77px;
    height: 50px;
    color: #333;
    border: 1px solid #e3e4e5;
    border-radius: 4px;
    justify-content: center;
    align-items: center;

    &.check {
      color: #ff5628;
      border: 1px solid #ff7752;
    }
  }
}
</style>

<template>
  <div class="bg-#FFF px-15">
    <div v-if="!item.topic_id" class="h-90 flex items-center justify-between" @click="onDetail">
      <div class="flex items-center">
        <img v-if="props.index === 0" src="@cdn?fb338caf0dab" class="h-24 w-24">
        <img v-else-if="props.index === 1" src="@cdn?b7a287fe7edb" class="h-24 w-24">
        <img v-else-if="props.index === 2" src="@cdn?7ea8991c60dc" class="h-24 w-24">
        <div v-else class="h-24 w-24" />
        <div class="ml-12">
          <div>
            <span class="text-14 text-#333333 font-500">{{ item.title }}</span>
          </div>
          <div class="text-12 text-#999999">
            热度值 {{ getNumberShow(item.hot_score) }}
          </div>
        </div>
      </div>
      <div>
        <div class="text-12 text-#999">
          近7天热度
        </div>
        <Chart :option="refLineOption" class="mt-12 h-30 w-100" />
      </div>
    </div>
    <div v-else class="h-90 flex items-center justify-between" @click="onDetail">
      <div class="flex items-center">
        <img v-if="props.index === 0" src="@cdn?fb338caf0dab" class="h-24 w-24">
        <img v-else-if="props.index === 1" src="@cdn?b7a287fe7edb" class="h-24 w-24">
        <img v-else-if="props.index === 2" src="@cdn?7ea8991c60dc" class="h-24 w-24">
        <div v-else class="h-24 w-24" />        <div class="ml-12">
          <div>
            <span class="text-14 text-#333333 font-500">#{{ item.title }}</span>
          </div>
          <div class="text-12 text-#999999">
            视频数 {{ getNumberShow(item.relate_video_count) }}
          </div>
        </div>
      </div>
      <div />
    </div>
    <div class="h-1 bg-#F0F0F0" />
  </div>
</template>

<script setup>
import { getNumberShow } from '@/utils/tools.js'
import * as echarts from 'echarts/core'
import { pluck } from 'ramda'

const props = defineProps({
  item: {
    type: Object,
    default: () => {},
  },
  index: {
    type: Number,
    default: () => 0,
  },
})
const emit = defineEmits(['onDetail'])
const item = computed(() => props.item)
const onDetail = () => {
  emit('onDetail', item.value)
}

const refLineOption = computed(() => {
  if (props.item?.topic_id) {
    return {}
  }
  return {
    color: ['#A5DF2A'],
    xAxis: {
      type: 'category',
      data: pluck('timestamp')(props.item?.trends),
      show: false,
    },
    yAxis: {
      type: 'value',
      show: false,
    },
    grid: {
      left: '0',
      right: '0',
      bottom: '0',
      top: '0',
      containLabel: false,
    },
    series: [
      {
        data: pluck('hot_score')(props.item?.trends),
        type: 'line',
        smooth: true,
        showSymbol: false,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: '#A5DF2A', // 半透明色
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
})
</script>

<style scoped>

</style>

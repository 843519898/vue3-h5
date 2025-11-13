<template>
  <div class="rounded-10 bg-#fff px-12 pb-15 pt-10" @click.stop="goDetail">
    <div class="line-clamp-2 min-h-30 text-14 c-#333 font-500 leading-[25rpx]">
      {{ item.content }}
    </div>
    <div class="mt-5 flex items-center justify-between text-12 c-#babbbc">
      <div>提取时间 {{ formatUnixTime(item.aweme_time) }}</div>
      <div>来源 {{ formatType(item.aweme_type) }}</div>
    </div>
    <div class="my-10 h-1 w-full bg-#e3e4e5" />
    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <img v-if="item.cover" :src="item.cover" class="h-24 w-24 rounded-5">
        <img v-else src="@cdn?c9f2b5425f7c" class="h-24 w-24 rounded-5">
        <div class="line-clamp-1 ml-8 w-156 text-12 c-#666">
          {{ item.title }}
        </div>
      </div>
      <div class="text-12 c-#999">
        点赞数 {{ getNumberShow(item.digg_count) }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { formatUnixTime, getNumberShow } from '@/utils/tools.js'

const props = defineProps({
  item: {
    type: Object,
    default: () => {},
  },
})
const emits = defineEmits(['goDetail'])
const { item } = toRefs(props)
function goDetail() {
  emits('goDetail', item.value.aweme_id, item.value.aweme_type)
}
function formatType(type) {
  if (!type) {
    return '-'
  }
  const typeMap = {
    1: '抖音',
    2: '西瓜',
    3: '小红书',
    7: '快手',
  }
  return typeMap[type] || '-'
}
</script>

<style scoped lang="scss"></style>

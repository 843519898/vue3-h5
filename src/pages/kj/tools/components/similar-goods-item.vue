<template>
  <div class="mb-12 box-border w-full flex rounded-4 bg-#fff p-10" @click="goCXprogram">
    <img :src="item.cover" class="mr-10 h-110 w-110 shrink-0 rounded-6">
    <div class="flex flex-1 flex-col justify-between">
      <div>
        <div class="line-clamp-2 text-14 c-#202629">
          {{ item.title }}
        </div>
        <div class="num-font mt-4 text-12 c-#000 font-600">
          ￥<span class="text-14">{{ getNumberShow(item.price / 100) }}</span>
        </div>
      </div>
      <div class="flex items-end justify-between">
        <div class="flex-1">
          <div class="mt-4 flex items-center">
            <div class="flex-center mr-5 h-24 rounded-2 bg-[rgba(255,95,95,0.08)] px-4 c-#ff5628">
              <span class="mr-4 text-12">公开佣金</span>
              <span class="text-14 font-600 -mt-2">{{ item.cos_ratio }}%</span>
            </div>
          </div>
        </div>
        <div
          class="flex-center add-border h-28 w-80 rounded-28 bg-#fff text-12 c-#ff5628 font-600"
          @click.stop="goCXSimilar"
        >
          找相似高佣
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getNumberShow } from '@/utils/tools.js'

const props = defineProps({
  item: {
    type: Object,
    default: () => {},
  },
})

const { item } = toRefs(props)

function goCXprogram() {}

function goCXSimilar() {}
</script>

<style scoped lang="scss">
.add-border {
  border: 1px solid #ff5628;
}
</style>

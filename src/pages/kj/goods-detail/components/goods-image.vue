<template>
  <div class="mt-12">
    <van-divider :style="{ borderColor: '#e2e2e2' }">
      商品详情
    </van-divider>
    <div v-if="introInfo && introInfo.detail_images && introInfo.detail_images.length > 0" style="line-height: 0">
      <img
        v-for="(item, index) in introInfo.detail_images"
        :key="index"
        :src="solveCdnImgUrlResize(375, safariWebpCompatible(item))"
        style="width: 100%"
      >
    </div>
    <div v-else class="box">
      <cx-empty title="暂无内容" />
    </div>
  </div>
</template>

<script setup>
import { safariWebpCompatible, solveCdnImgUrlResize } from '@/utils/tools.js'

const props = defineProps({
  introInfo: {
    type: Object,
    default: () => {},
  },
})

const introInfo = computed(() => props.introInfo)
</script>

<style scoped>
.box {
  padding: 12px 12px 31px;
  margin: 0 12px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 3px 11px -5px rgb(147 147 147 / 10%);
}
</style>

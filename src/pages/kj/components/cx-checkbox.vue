<template>
  <div :style="{ width: `${props.width}px`, height: `${props.height}px` }">
    <div
      class="flex items-center justify-center" :class="[isCheck ? 'select' : 'border']"
      :style="{
        width: `${props.width}px`,
        height: `${props.height}px`,
      }"
    >
      <div class="relative">
        <van-icon name="success" :size="12" color="#FFFFFF" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { pluck } from 'ramda'

const props = defineProps({
  checkId: {
    type: [Number, String],
    default: () => 0,
  },
  list: {
    type: Array,
    default: () => [],
  },
  width: {
    type: Number,
    default: () => 18,
  },
  height: {
    type: Number,
    default: () => 18,
  },
})

const isCheck = computed(() => {
  const idx = pluck('id')(props.list)
  return idx.indexOf(props.checkId) !== -1
})
</script>

<style lang="scss" scoped>
.border {
  border: 1px solid #d8d8d8;
  border-radius: 50%;
}

.select {
  background: #a5df2a;
  border-radius: 50%;
}
</style>

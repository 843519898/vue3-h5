<template>
  <div v-if="isShowSellPoint" class="m-8 rounded-10 bg-#FFF px-15 py-12">
    <div class="flex justify-between">
      <div class="text-16 text-#333 font-600">
        商品亮点
      </div>
      <div
        class="h-23 w-44 flex items-center justify-center rounded-19 bg-#f7f7f7 text-12 text-primary font-500"
        @click="handleCopy"
      >
        复制
      </div>
    </div>
    <div class="mt-15 text-14 text-#333" style="white-space: pre-wrap">
      {{ introInfo.sell_point }}
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  introInfo: {
    type: Object,
    default: () => {},
  },
})

const { copy } = useClipboard()

const isShowSellPoint = computed(() => {
  const reg = /^(.)\1*$/
  return (
    props.introInfo.sell_point && props.introInfo.sell_point.length > 1 && !reg.test(props.introInfo.sell_point)
  )
})

const handleCopy = () => {
  copy(props.introInfo.sell_point)
  showToast('复制成功')
}
</script>

<style scoped>

</style>

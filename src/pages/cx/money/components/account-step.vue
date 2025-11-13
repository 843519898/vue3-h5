<template>
  <div class="px-12 pb-12 pt-12">
    <div class="flex items-center justify-between">
      <div class="flex flex-col items-center justify-center">
        <div
          class="h-28 w-28 flex items-center justify-center rounded-full"
          :class="active >= 1 ? 'bg-#FDE9E2 text-#FF5628' : 'bg-#FFF text-#4E5969'"
        >
          1
        </div>
        <div
          class="mt-4 text-12"
          :class="active >= 1 ? 'text-#1D2129 font-500' : 'text-#4E5969 font-400'"
        >
          填写信息
        </div>
      </div>
      <div
        class="h-1 w-71 flex-shrink-0"
        :class="active >= 2 ? 'bg-#FDE9E2' : 'bg-#E5E6EB'"
      />
      <div class="flex flex-col items-center justify-center">
        <div
          class="h-28 w-28 flex items-center justify-center rounded-full"
          :class="active >= 2 ? 'bg-#FDE9E2 text-#FF5628' : 'bg-#FFF text-#4E5969'"
        >
          2
        </div>
        <div
          class="mt-4 text-12"
          :class="active >= 2 ? 'text-#1D2129 font-500' : 'text-#4E5969 font-400'"
        >
          实名认证
        </div>
      </div>
      <div
        class="h-1 w-71 flex-shrink-0"
        :class="active >= 3 ? 'bg-#FDE9E2' : 'bg-#E5E6EB'"
      />
      <div class="flex flex-col items-center justify-center">
        <div
          class="h-28 w-28 flex items-center justify-center rounded-full"
          :class="active >= 3 ? 'bg-#FDE9E2 text-#FF5628' : 'bg-#FFF text-#4E5969'"
        >
          3
        </div>
        <div
          class="mt-4 text-12"
          :class="active >= 3 ? 'text-#1D2129 font-500' : 'text-#4E5969 font-400'"
        >
          新增成功
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  active: {
    type: Number,
    default: 1,
  },
})
</script>

<style scoped lang="scss">

</style>

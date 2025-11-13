<template>
  <van-popup v-model:show="show" :safe-area-inset-bottom="false" round position="center">
    <div class="w-311 p-24">
      <div class="text-center text-18 text-#1D2129 font-500">
        复制链接成功！
      </div>
      <div class="mt-8 text-center text-14 text-#4E5969">
        请前往「Dou in」APP打开有惊喜～
      </div>
      <van-button type="primary" class="!mt-24 !h-48 !w-full !rounded-50 !border-none !bg-#FF5628 !text-16" @click="onSubmit">
        我知道了
      </van-button>
    </div>
  </van-popup>
</template>

<script setup>
const show = ref(false)
const onOpen = () => {
  show.value = true
}

const onClose = () => {
  show.value = false
}

const onSubmit = () => {
  onClose()
}

defineExpose({
  onOpen,
})
</script>

<style scoped>

</style>

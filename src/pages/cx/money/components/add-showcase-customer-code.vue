<template>
  <div class="pop-box">
    <van-popup v-model:show="state.show" position="center" round @close="onClose">
      <div class="justify-content-center pages align-items-center flex-direction-column flex">
        <div class="flex-center flex-col px-50 pb-30">
          <img class="h-168 w-168" :src="state.imgUrl" alt="">
          <div class="mt-16 text-12 c-#999">
            请保存二维码，联系小蝉同学
          </div>
        </div>
        <div class="image-close" @click="onClose" />
      </div>
    </van-popup>
  </div>
</template>

<script setup>
const state = reactive({
  show: false,
  imgUrl: 'https://cdn-static.chanmama.com/sub-module/static-file/a/9/6415a698c0',
})

const onOpen = (url) => {
  if (url) {
    state.imgUrl = url
  }
  state.show = true
}
const onClose = () => {
  state.show = false
}

defineExpose({
  onOpen,
  onClose,
})
</script>

<style lang="scss" scoped>
.pages {
  padding-top: 24px;
  margin-top: 30px;
}

.image-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 16px;
  height: 16px;
  background: url('~@cdn?a7cb8e752b90') no-repeat;
  background-size: cover;
}
</style>

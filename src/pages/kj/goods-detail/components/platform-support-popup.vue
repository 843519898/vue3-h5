<template>
  <van-popup v-model:show="show" safe-area-inset-bottom round position="bottom">
    <div class="safe-area-inset-bottom picker-body">
      <div class="picker-title">
        <div class="text-18 text-#333 font-600">
          {{ title }}
        </div>
      </div>
      <div class="picker-main">
        <div v-for="(item, index) in serviceItems" :key="index">
          <div v-if="item.title" class="support-item mb-15 flex items-center">
            <img :src="item.icon" class="support-axg">
            <div class="ml-8 flex flex-col pr-16">
              <div class="text-14 text-#333">
                {{ item.title }}
              </div>
              <div class="ellipsis-2 mt-4 text-11 text-#999">
                {{ item.content }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <img src="@cdn?a7cb8e752b90" class="absolute right-12 top-12 h-16 w-16" @click="onClose">
  </van-popup>
</template>

<script>
export default {
  name: 'PlatformSupportPopup',
  props: {
    title: {
      type: String,
      default: '',
    },
    serviceItems: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  data() {
    return {
      show: false,
    }
  },
  methods: {
    onOpen() {
      this.show = true
    },
    onClose() {
      this.show = false
    },
  },
}
</script>

<style lang="scss" scoped>
.picker-body {
  z-index: 9999;
  padding-top: 16px;

  .picker-title {
    padding-left: 16px;
    margin-bottom: 28px;
  }

  .picker-main {
    height: 500px;
    padding-left: 16px;
    overflow: auto;
    box-sizing: border-box;
  }
}

.support-item {
  height: 50px;

  .support-axg {
    display: block;
    height: 100%;
    max-width: 50px;
    min-width: 50px;
    object-fit: contain;
  }
}
</style>

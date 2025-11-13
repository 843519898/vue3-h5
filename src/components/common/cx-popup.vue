<template>
  <van-popup v-model:show="visible" :close-on-click-overlay="false" class="popup-wrap">
    <div class="popup-box">
      <div v-if="!disableClose" class="close-btn">
        <img src="@cdn?cef369eb2092" class="w-16 h-16" @click="onClose">
      </div>
      <div class="popup-header">
        <div class="title">
          {{ title }}
        </div>
      </div>
      <div class="popup-body">
        <slot />
      </div>
    </div>
  </van-popup>
</template>

<script>
export default {
  name: 'CxPopup',
  model: {
    prop: 'show',
    event: 'change',
  },
  props: {
    show: Boolean,
    title: String,
    disableClose: Boolean,
  },
  computed: {
    visible: {
      get() {
        return this.show
      },
      set() {
        this.$emit('change', false)
      },
    },
  },
  methods: {
    onClose() {
      this.$emit('change', false)
    },
    onOpen() {
      this.$emit('change', true)
    },
  },
}
</script>

<style lang="scss" scoped>
.popup-wrap {
  width: 345px;
  border-radius: 16px;
}

.popup-box {
  position: relative;
  padding: 20px 30px;
}

.popup-header {
  margin-bottom: 20px;
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
}

.title {
  font-size: 16px;
  font-style: normal;
  font-weight: 500;
  line-height: 18px;
  color: #000;
  text-align: center;
}
</style>

<template>
  <div class="cx-subsection">
    <div
      v-for="(item, index) in list"
      ref="subsectionItemRef"
      :key="index"
      :class="{ 'cx-subsection-active': currentIndex === index }"
      class="cx-subsection-item cx-line-1"
      @click="onActive(index)"
    >
      <div class="cx-line-1 cx-subsection-item-text">
        {{ item.name }}
      </div>
    </div>
    <div :style="activeBlockStyle" class="cx-subsection-item-bg" />
  </div>
</template>

<script>
export default {
  name: 'CxSubsection',
  props: {
    list: {
      type: Array,
      required: true,
    },
    current: {
      type: Number,
      default: 0,
    },
  },
  emits: ['change'],
  data() {
    return {
      currentIndex: this.current,
      activeBlockStyle: {
        width: '0px',
        height: '0px',
        top: '0px',
        left: '0px',
      },
    }
  },
  computed: {
    currentObj() {
      return this.list[this.currentIndex]
    },
  },
  watch: {
    currentIndex(activeIndex) {
      this.$emit('change', activeIndex)
      this.setActiveBlockStyle()
    },
  },
  mounted() {
    this.setActiveBlockStyle()
  },
  methods: {
    onActive(index) {
      this.currentIndex = index
    },
    setActiveBlockStyle() {
      this.$nextTick(() => {
        if (this.$refs.subsectionItemRef) {
          const activeDom = this.$refs.subsectionItemRef[this.currentIndex]
          if (activeDom) {
            const { offsetWidth, offsetHeight, offsetLeft, offsetTop } = activeDom
            this.activeBlockStyle.width = `${offsetWidth}px`
            this.activeBlockStyle.height = `${offsetHeight}px`
            this.activeBlockStyle.left = `${offsetLeft}px`
            this.activeBlockStyle.top = `${offsetTop}px`
          }
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.cx-subsection {
  position: relative;
  display: flex;
  height: 28px;
  padding: 4px;
  overflow: hidden;
  background-color: #ecedee;
  border-radius: 8px;
  align-items: center;
}

.cx-subsection-item {
  z-index: 2;
  display: flex;
  width: 53px;
  height: 100%;
  padding: 0 3px;
  overflow: hidden;
  font-size: 13px;
  color: #303133;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  align-items: center;
  justify-content: center;
}

.cx-subsection-active {
  font-weight: bold;
  color: #000;
}

.cx-subsection-item-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 50px;
  height: 24px;
  background-color: #fff;
  border-radius: 6px;
  transition: left 0.35s;
}

.cx-subsection-item-text {
  font-family: 'PingFang SC', sans-serif;
}
</style>

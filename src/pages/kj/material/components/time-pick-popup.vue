<template>
  <van-popup
    v-model:show="show"
    position="top"
    round
    :style="{ paddingTop: `${topPx}px` }"
    @close="onClose"
    @open="onOpen"
  >
    <div class="time-popup-container">
      <van-list class="time-list-container">
        <div class="time-list-content">
          <div
            v-for="(item, index) in timeList"
            :key="item.id"
            class="time-item"
            :class="{
              'border-bottom': timeList.length - 1 - index,
            }"
            @click="changeTime(item.id)"
          >
            <div class="time-name" :class="{ 'active-text': time === item.id }">
              {{ item.name }}
            </div>
            <div class="time-desc">
              {{ item.desc }}
            </div>
            <van-icon
              v-show="time === item.id"
              name="success"
              class="check-icon"
              color="#ff5110"
            />
          </div>
        </div>
      </van-list>
    </div>
  </van-popup>
</template>

<script setup>
import { computed, defineEmits, defineProps, ref } from 'vue'

const props = defineProps({
  timeList: {
    type: Array,
    default: () => [],
  },
  time: {
    type: String,
    default: '7d',
  },
  top: {
    type: [String, Number],
    default: '258',
  },
  isReverseSelection: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['changeTime', 'change'])
const show = ref(false)

// 将rpx转换为px
const topPx = computed(() => {
  const topValue = typeof props.top === 'string' ? parseInt(props.top) : props.top
  return topValue / 2 // 假设1rpx = 0.5px
})

function changeTime(id) {
  if (id === props.time) {
    if (props.isReverseSelection) {
      emit('changeTime', 0)
    }
    return
  }
  emit('changeTime', id)
}

function onOpen() {
  emit('change', 'time', true)
  show.value = true
}

function onClose() {
  emit('change', 'time', false)
  show.value = false
}

// 暴露方法给父组件调用
defineExpose({
  onOpen,
  onClose,
  show,
})
</script>

<style scoped lang="scss">
.time-popup-container {
  padding-bottom: 12px;
}

.time-list-container {
  max-height: 415px;
  overflow-y: auto;
}

.time-list-content {
  padding-left: 16px;
}

.time-item {
  display: flex;
  align-items: center;
  height: 50px;
  width: 100%;
  padding-right: 16px;
}

.border-bottom {
  border-bottom: 0.5px solid #d8d8d8;
}

.time-name {
  font-size: 14px;
  margin-right: 16px;
  color: #333;
}

.active-text {
  color: #ff5110;
}

.time-desc {
  font-size: 14px;
  color: #999;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.check-icon {
  margin-right: 11px;
  font-size: 14px;
}
</style>

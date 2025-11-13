<template>
  <div class="text-expansion">
    <div class="text-expansion__text" :class="state.isExpand ? 'text-expansion__text--expand' : ''" @click="onClick">
      <div v-if="state.isShowTitleBtn" class="text-expansion__button" />
      <span ref="textBoxRef" class="title-text-box text-14 leading-[23px]"> {{ props.text }}</span>
    </div>
  </div>
</template>

<script setup>
import { nextTick, onMounted, reactive, ref } from 'vue'

const props = defineProps({
  text: {
    type: String,
    default: '',
  },
})

const textBoxRef = ref(null)
const state = reactive({
  isExpand: false,
  isShowTitleBtn: false,
})

onMounted(() => {
  nextTick(() => {
    if (textBoxRef.value) {
      const height = textBoxRef.value.clientHeight
      state.isShowTitleBtn = height >= 23 // Half of 46px (was 46rpx)
    }
  })
})

function onClick() {
  state.isExpand = !state.isExpand
}
</script>

<style lang="scss" scoped>
.text-expansion {
  display: flex;
  width: 100%;
  padding: 20px 12px; /* Half of 40rpx 24rpx */
  box-sizing: border-box;

  &__text {
    position: relative;
    width: 100%;
    max-height: 3em;
    overflow: hidden;
    font-size: 14px; /* Half of 28rpx */
    font-weight: 500;
    color: #333;
    text-align: justify;

    &::before {
      float: right;
      height: 100%;
      margin-bottom: -20px; /* Half of -40rpx */
      content: '';
    }
  }

  &__button {
    position: relative;
    float: right;
    clear: both;
    font-size: 12px; /* Half of 24rpx */
    font-weight: bold;
    line-height: 21px; /* Half of 42rpx */

    &::before {
      margin-right: 8px; /* Half of 16rpx */
      content: '...';
    }

    &::after {
      display: inline-block;
      width: 16px; /* Half of 32rpx */
      height: 16px; /* Half of 32rpx */
      background: url('~@cdn?3c9a6c61a593') no-repeat;
      background-size: 100% 100%;
      content: '';
      transform: translateY(1px); /* Half of 2rpx */
    }
  }
}

.text-expansion__text--expand {
  max-height: none;

  &::after {
    visibility: hidden;
  }

  .text-expansion__button::before {
    // visibility: hidden;
    display: none;
  }

  .text-expansion__button::after {
    transform: translateY(2px) rotate(180deg); /* Half of 4rpx */
  }
}
</style>

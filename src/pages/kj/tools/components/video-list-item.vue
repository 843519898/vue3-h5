<template>
  <div
    class="relative cursor-pointer overflow-hidden rounded-10 bg-white"
    @click="onClickItem"
  >
    <div class="relative">
      <div
        class="z-100 w-full overflow-hidden"
        @touchstart="startLongPress"
        @touchend="cancelLongPress"
        @touchmove="cancelLongPress"
        @mousedown="startLongPress"
        @mouseup="cancelLongPress"
        @mouseleave="cancelLongPress"
      >
        <van-image
          :src="item.cover"
          fit="cover"
          class="z-100 h-225 w-full rounded-t-12"
          @click.stop="onImageClick"
        />
      </div>
      <img
        v-if="item.aweme_type === '4'"
        src="@cdn?4cc4c3402111"
        class="absolute bottom-18 left-12 h-22 w-22"
      >
    </div>
    <div
      class="line-clamp-2 mb-12 mt-10 overflow-hidden px-12 text-13 text-[#333]"
      @touchstart="startLongPress"
      @touchend="cancelLongPress"
      @touchmove="cancelLongPress"
      @mousedown="startLongPress"
      @mouseup="cancelLongPress"
      @mouseleave="cancelLongPress"
    >
      {{ item.title }}
    </div>

    <!-- 删除确认弹窗 -->
    <van-popup
      v-model:show="showDel"
      position="bottom"
      round
      close-on-click-overlay
      :style="{ 'border-radius': '16px 16px 0 0' }"
      @click-overlay="closePopup"
      @closed="onPopupClosed"
    >
      <div class="delete-popup">
        <div class="popup-header">
          <span class="popup-title">视频操作</span>
          <van-icon name="cross" class="close-icon" @click="closePopup" />
        </div>

        <div class="popup-content" @click.stop="onDelVideo">
          <van-button
            plain
            type="danger"
            icon="delete-o"
            class="delete-button"
            :loading="isDeleting"
          >
            删除该视频
          </van-button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, toRefs } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { stopNoWatermark } from '@/api/tools.js'
import { openFlutterRouteLink } from '@/utils/js-bridge'
import { getCXH5Url } from '@/utils/tools.js'
import { useUserStore } from '@/stores/index.js'

const props = defineProps({
  item: {
    type: Object,
    default: () => ({}),
  },
})
const emits = defineEmits(['onResetPage'])
const router = useRouter()
const userStore = useUserStore()
const { item } = toRefs(props)
const showDel = ref(false)
const isDeleting = ref(false)
const longPressTimer = ref(null)
const justClosedPopup = ref(false) // 新增：标记弹窗是否刚刚关闭

// 监听页面滚动事件，当页面滚动时关闭删除弹窗
onMounted(() => {
  window.addEventListener('onPageScroll', handlePageScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('onPageScroll', handlePageScroll)
  // 清除可能存在的定时器
  cancelLongPress()
})

function handlePageScroll() {
  if (showDel.value) {
    showDel.value = false
  }
  // 滚动时取消长按
  cancelLongPress()
}

// 点击列表项，跳转到详情页
function onClickItem() {
  // 如果是长按触发的或者弹窗刚刚关闭，不进行跳转
  if (longPressTimer.value !== null || justClosedPopup.value || showDel.value)
    return

  navigateToDetail()
}

// 专门处理图片点击事件
function onImageClick(event) {
  console.log('🚀 ~ onImageClick ~ event:', event)
  // 防止事件冲突
  event.stopPropagation()

  // 如果弹窗显示中，不进行跳转
  if (showDel.value)
    return

  // 确保取消长按定时器
  cancelLongPress()

  // 检查是否处于长按状态 - 再次确认
  if (longPressTimer.value !== null)
    return

  console.log('图片点击，将跳转到详情页')
  // 添加延时确保触摸事件完全处理完毕
  setTimeout(() => {
    navigateToDetail()
  }, 50)
}

// 统一处理导航到详情页的逻辑
function navigateToDetail() {
  const path = item.value?.aweme_type === 4 ? '/kj/remove-watermark-image' : '/kj/remove-watermark-detail'
  if (userStore?.env.platform === 'web') {
    router.push(`${path}?aweme_id=${item.value.aweme_id}&is_navi=0`)
  }
  else {
    openFlutterRouteLink(userStore, `${getCXH5Url()}/h5${path}?aweme_id=${item.value.aweme_id}&is_navi=0`)
  }
}

// 关闭弹窗
function closePopup() {
  showDel.value = false
  justClosedPopup.value = true

  // 300ms后重置状态，这个时间足够防止误触发
  setTimeout(() => {
    justClosedPopup.value = false
  }, 300)
}

// 弹窗完全关闭后的回调
function onPopupClosed() {
  // 弹窗完全关闭后的额外处理（如果需要）
}

// 开始长按
function startLongPress(e) {
  if (longPressTimer.value !== null)
    return

  // 设置长按定时器（700ms）
  longPressTimer.value = window.setTimeout(() => {
    showDel.value = true
    // 长按完成后，播放轻微震动反馈（如果设备支持）
    if ('vibrate' in navigator) {
      navigator.vibrate(50)
    }
  }, 700)
}

// 取消长按
function cancelLongPress() {
  if (longPressTimer.value !== null) {
    clearTimeout(longPressTimer.value)
    longPressTimer.value = null
  }
}

// 删除视频
async function onDelVideo() {
  try {
    // 设置删除中状态
    isDeleting.value = true

    // 调用删除API
    const { data: response } = await stopNoWatermark({
      aweme_id: item.value.aweme_id,
    })

    if (response.code === 0) {
      showToast({
        message: '删除成功',
        icon: 'success',
      })
      emits('onResetPage')
      showDel.value = false
    }
    else {
      showToast({
        message: '删除失败',
        icon: 'fail',
      })
    }
  }
  catch (error) {
    showToast({
      message: '操作失败，请稍后重试',
      icon: 'fail',
    })
    console.error('删除视频失败:', error)
  }
  finally {
    // 无论成功失败，都重置删除状态
    isDeleting.value = false
  }
}
</script>

<style lang="scss" scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 删除弹窗样式 */
.delete-popup {
  padding: 20px;
}

.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f5f5f5;
}

.popup-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.close-icon {
  padding: 4px;
  font-size: 18px;
  color: #999;
  cursor: pointer;
}

.popup-content {
  padding: 10px 0 20px;
}

.delete-button {
  width: 100%;
  height: 44px;
  border-radius: 8px;
  font-size: 15px;
  border: 1px solid #ee0a24;
  color: #ee0a24;
  background: rgba(238, 10, 36, 0.05);
  transition: all 0.25s ease;

  &:active {
    background: rgba(238, 10, 36, 0.1);
  }
}
</style>

<template>
  <div class="relative cursor-pointer">
    <!-- 视频缩略图区域 -->
    <div class="relative overflow-hidden rounded-md" @click="$emit('click')">
      <!-- 加载中状态 -->
      <div v-if="loading" class="h-160 w-full flex items-center justify-center rounded-6 bg-#f0f0f0">
        <van-loading color="#ddd" size="24px" />
      </div>

      <!-- 图片 -->
      <img
        v-show="!loading"
        :src="thumbnail"
        loading="lazy"
        alt="Video thumbnail"
        class="h-160 w-full rounded-6 object-cover"
        @load="onImageLoad"
        @error="onImageError"
      >

      <!-- 播放按钮 -->
      <div v-if="type === 'video' && url" class="absolute left-1/2 top-1/2 z-10 transform cursor-pointer -translate-x-1/2 -translate-y-1/2" @click.stop="showVideoPopup">
        <div class="h-40 w-40 flex items-center justify-center rounded-full transition-all duration-300 hover:bg-opacity-70">
          <img
            src="@cdn?d038aa3a290d"
            class="h-20 w-20"
          >
        </div>
      </div>

      <!-- 旧的中间图标，当没有url时显示 -->
      <div v-else-if="type === 'video'" class="flex items-center">
        <img
          src="@cdn?d038aa3a290d"
          style="transform: translate(50%, -50%)"
          class="absolute right-50% top-50% h-20 w-20"
        >
      </div>

      <div v-if="type === 'video'" class="absolute bottom-10 right-10 text-12 text-white">
        {{ duration }}s
      </div>
      <div v-else class="absolute bottom-10 right-10 text-12 text-white">
        {{ sizeContent }}
      </div>
    </div>

    <!-- 选中状态图标 -->
    <div v-if="selected" class="absolute right-5 top-5 z-10 h-20 w-20 flex items-center justify-center rounded-full bg-orange-500" @click="$emit('click')">
      <img src="@cdn?2dba8100fea9" class="h-20 w-20">
    </div>
    <div v-else-if="selectable" class="absolute right-5 top-5 z-10 h-20 w-20 rounded-full" @click="$emit('click')">
      <img src="@cdn?6b6c015d7f00" class="h-20 w-20">
    </div>

    <!-- 视频播放弹窗 -->
    <van-popup
      v-model:show="showPopup"

      close-icon-position="top-right"
      round closeable
      class="video-popup"
    >
      <div class="video-container">
        <video
          ref="videoPlayer"
          controls
          autoplay
          class="popup-video"
          :src="url"
          @ended="closePopup"
        />
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'

const props = defineProps({
  thumbnail: {
    type: String,
    required: true,
  },
  duration: {
    type: Number,
    default: 0,
  },
  selected: {
    type: Boolean,
    default: false,
  },
  selectable: {
    type: Boolean,
    default: false,
  },
  sizeContent: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    default: 'video',
  },
  url: {
    type: String,
    default: '',
  },
})

defineEmits(['click'])
const videoPlayer = ref(null)
const showPopup = ref(false)

// 图片加载状态
const loading = ref(true)

// 图片加载完成
const onImageLoad = () => {
  loading.value = false
}

// 图片加载失败
const onImageError = () => {
  // 图片加载失败时，仍然关闭加载状态，显示错误图片
  loading.value = false
}

// 初始状态时预先加载缩略图
onMounted(() => {
  // 如果已经有缓存的图片，可能立即加载完成
  if (props.thumbnail) {
    const img = new Image()
    img.onload = onImageLoad
    img.onerror = onImageError
    img.src = props.thumbnail
  }
})

// 显示视频弹窗
const showVideoPopup = () => {
  if (props.url) {
    showPopup.value = true
  }
}

// 关闭弹窗
const closePopup = () => {
  showPopup.value = false
  if (videoPlayer.value) {
    videoPlayer.value.pause()
  }
}
</script>

<style scoped>
.video-popup {
  width: 90%;
  max-width: 640px;
  height: auto;
  background-color: #000;
}

.video-container {
  width: 100%;
  position: relative;
  padding-top: 56.25%; /* 16:9 宽高比 */
  overflow: hidden;
}

.popup-video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>

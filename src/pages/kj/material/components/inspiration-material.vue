<template>
  <div class="inspiration-container bg-white">
    <!-- 骨架屏加载状态 -->
    <div v-if="loading" class="skeleton-container">
      <!-- 标题骨架屏 -->
      <div class="section">
        <div class="section-title skeleton-title mt-10" />
        <div class="scroll-container">
          <div class="title-list">
            <div v-for="i in 3" :key="i" class="skeleton-card" />
          </div>
        </div>
      </div>

      <!-- 口播骨架屏 -->
      <div class="section">
        <div class="section-title skeleton-title" />
        <div class="scroll-container">
          <div class="title-list">
            <div v-for="i in 3" :key="i" class="skeleton-card" />
          </div>
        </div>
      </div>

      <!-- 卖点骨架屏 -->
      <div class="section">
        <div class="section-title skeleton-title" />
        <div class="skeleton-selling-points" />
      </div>

      <!-- 视频骨架屏 -->
      <div class="section">
        <div class="section-title skeleton-title" />
        <div class="grid grid-cols-3 gap-12 p-10">
          <div v-for="i in 3" :key="i" class="skeleton-video" />
        </div>
      </div>
    </div>

    <!-- 实际内容 -->
    <div v-else-if="hasDisplayableContent">
      <!-- 视频标题部分 -->
      <div v-if="videoTitles.length > 0" class="section">
        <div class="section-title mt-10">
          视频标题
        </div>
        <div class="scroll-container">
          <div class="title-list">
            <div v-for="(title, index) in videoTitles" :key="index" class="title-item">
              <div class="title-content">
                {{ title }}
              </div>
              <div class="copy-btn" @click="copyText(title)">
                复制
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 视频口播台词 -->
      <div v-if="videoLines.length > 0" class="section">
        <div class="section-title">
          视频口播台词
        </div>
        <div class="scroll-container">
          <div class="speech-list">
            <div v-for="(line, index) in videoLines" :key="index" class="speech-item">
              <div class="speech-content">
                {{ line }}
              </div>
              <div class="copy-btn" @click="copyText(line)">
                复制
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 商品卖点 -->
      <div v-if="sellPoints" class="section">
        <div class="section-title">
          商品卖点
        </div>
        <div class="selling-points" v-html="sellPoints" />
      </div>

      <!-- 同款商品热门视频 -->
      <div v-if="similarGoodsVideo.length > 0" class="section">
        <div class="section-title">
          同款商品热门视频
        </div>
        <div class="scroll-container">
          <div class="video-list">
            <div v-for="(video, index) in similarGoodsVideo" :key="index" class="video-item" @click="onCopy(video)">
              <div class="video-cover-container">
                <van-image
                  class="video-cover"
                  :src="video.aweme_cover"
                  :alt="`热门视频${index + 1}`"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 空数据状态 -->
    <div v-else-if="!loading" class="empty-state flex flex-col items-center justify-center py-40">
      <img src="@cdn?05dfff74e227" class="mb-16 w-120" alt="暂无数据">
      <p class="text-center text-16 text-#999">
        暂无创意灵感数据
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { copy2Clipboard } from '@/utils/js-bridge.js'
import { showToast } from 'vant'
import { useUserStore } from '@/stores/index.js'

const props = defineProps({
  similarGoodsVideo: {
    type: Array,
    default: () => [],
  },
  sellPoints: {
    type: String,
    default: '',
  },
})

// 加载状态
const loading = ref(true)
const userStore = useUserStore()

// 从传入的数据中提取标题列表
const videoTitles = computed(() => {
  if (!props.similarGoodsVideo || props.similarGoodsVideo.length === 0) {
    return []
  }

  return props.similarGoodsVideo
    .filter(video => video.aweme_title && video.aweme_title.trim() !== '')
    .map(video => video.aweme_title)
})

// 从传入的数据中提取口播台词
const videoLines = computed(() => {
  if (!props.similarGoodsVideo || props.similarGoodsVideo.length === 0) {
    return []
  }

  const allLines = []
  props.similarGoodsVideo.forEach((video) => {
    if (video.aweme_lines && Array.isArray(video.aweme_lines)) {
      video.aweme_lines
        .filter(line => line && line.trim() !== '')
        .forEach(line => allLines.push(line))
    }
  })

  return allLines
})

// 计算属性：检查是否有实际有效的数据可以显示
const hasDisplayableContent = computed(() => {
  return (
    (videoTitles.value && videoTitles.value.length > 0)
    || (videoLines.value && videoLines.value.length > 0)
    || (props.sellPoints && props.sellPoints.trim() !== '')
    || (props.similarGoodsVideo && props.similarGoodsVideo.length > 0)
  )
})

// 监听数据变化，控制加载状态
watch(() => [props.similarGoodsVideo, props.sellPoints], ([videos, points]) => {
  console.log('创意灵感数据变化:', {
    videos: videos ? videos.length : 'none',
    points: points ? '有值' : '无值',
    hasVideoTitles: videoTitles.value.length,
    hasVideoLines: videoLines.value.length,
  })

  // 修复逻辑：数组应该检查是否已定义，而不是直接判断真假值
  // 因为空数组在布尔判断中会被当作false
  if (videos !== undefined || points !== undefined) {
    // 模拟一个短暂的加载过程，提供更好的用户体验
    setTimeout(() => {
      loading.value = false
    }, 500)
  }
  else {
    // 仅当两个数据源都是undefined或null时才设置为加载状态
    loading.value = true
  }
}, { immediate: true })

// 复制视频链接
const onCopy = async (video) => {
  await copy2Clipboard(video.aweme_url, userStore?.env.platform === 'flutter', userStore)
  showToast('复制成功')
}

// 处理图片加载失败
const handleImageError = (event) => {
  // 找到对应的视频项
  const target = event.target
  const src = target.getAttribute('src')
  const video = props.similarGoodsVideo.find(v => v.aweme_cover === src)

  if (video) {
    // 添加标记标记图片加载失败
    video.imageError = true
  }
}

// 复制文本
const copyText = async (text) => {
  await copy2Clipboard(text, userStore?.env.platform === 'flutter', userStore)
  showToast('复制成功')
}
</script>

<style lang="scss" scoped>
.inspiration-container {
  padding: 0 16px 16px;
}

.section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 10px;
}

.scroll-container {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none; /* Firefox */
  &::-webkit-scrollbar {
    display: none; /* Chrome, Safari */
  }
}

.title-list,
.speech-list,
.video-list {
  display: flex;
  flex-direction: row;
  gap: 12px;
  padding: 4px 0;
}

.title-item,
.speech-item {
  background-color: #f7f7f7;
  border-radius: 8px;
  padding: 12px 16px;
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  min-width: 280px;
  max-width: 320px;
  flex-shrink: 0;
}

.title-content,
.speech-content {
  flex: 1;
  font-size: 12px;
  line-height: 1.5;
  color: #333;
  padding-right: 10px;
}

.copy-btn {
  flex-shrink: 0;
  width: 50px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ff5628;
  border: 1px solid #ff5628;
  border-radius: 16px;
  font-size: 12px;
  cursor: pointer;
}

.selling-points {
  background-color: #f7f7f7;
  border-radius: 8px;
  padding: 10px 16px;
  font-size: 12px;
  line-height: 1.6;
  color: #333;

  p {
    margin-bottom: 10px;
    &:last-child {
      margin-bottom: 0;
    }
  }
}

.video-item {
  width: 120px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.video-cover-container {
  position: relative;
  width: 100%;
  height: 180px;
  background-color: #f5f5f5;
  overflow: hidden;
}

.video-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.placeholder-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
}

.placeholder-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #f0f0f0;
}

// 骨架屏样式
.skeleton-title {
  height: 16px;
  width: 80px;
  background-color: #f0f0f0;
  border-radius: 4px;
}

.skeleton-card {
  height: 80px;
  width: 280px;
  background-color: #f0f0f0;
  border-radius: 8px;
  flex-shrink: 0;
}

.skeleton-selling-points {
  height: 120px;
  background-color: #f0f0f0;
  border-radius: 8px;
}

.skeleton-video {
  height: 180px;
  background-color: #f0f0f0;
  border-radius: 8px;
}
</style>

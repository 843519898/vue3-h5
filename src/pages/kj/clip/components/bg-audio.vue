<template>
  <div>
    <div class="mt-12 flex items-center justify-between text-16 text-#1D2129 font-500">
      背景音乐
      <span class="flex items-center text-12 text-#86909C font-400" @click="onMore">
        更多
        <img src="@cdn?5ec545848bef" class="h-14 w-14">
      </span>
    </div>
    <div class="mt-8 flex overflow-x-auto pl-5 pt-5">
      <div
        class="mr-16 w-56 flex flex-shrink-0 flex-col items-center justify-center rounded-8"
        @click="onNoPlay(-1)"
      >
        <div class="relative h-56 w-56 flex items-center justify-center rounded-8 bg-#E5E6EB">
          <img src="@cdn?2fc377dfea6a" class="h-20 w-20">
          <div v-if="currentPlayingIndex === -1" class="absolute border-2 border-#8ED600 rounded-10 border-solid -bottom-5 -left-5 -right-5 -top-5" />
        </div>
        <div class="ellipsis-1 mt-8 text-12 text-#22262C">
          无音乐
        </div>
      </div>
      <div
        v-for="(item, index) in bgAudioList" :key="index" class="mr-16 w-56 flex flex-shrink-0 flex-col items-center justify-center rounded-8"
        @click="togglePlay(item, index)"
      >
        <div class="relative h-56 w-56 rounded-full">
          <img v-if="item.cover_path" :src="item.cover_path" class="h-56 w-56 rounded-full">
          <div v-else class="h-56 w-56 flex items-center justify-center rounded-10 bg-#F2F3F5">
            <img src="@cdn?7467fe156d1b" class="h-28 w-28">
          </div>
          <div v-if="currentPlayingIndex === index" class="absolute border-2 border-#8ED600 rounded-10 border-solid -bottom-5 -left-5 -right-5 -top-5" />
          <div class="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center rounded-10" style="background: rgba(0, 0, 0, 0.4)">
            <img
              :src="item.isPlaying ? resolveCDN('@cdn?fe2f23a3d5a1') : resolveCDN('@cdn?481fc92c6ac9')"
              class="h-24 w-24 cursor-pointer"
            >
            <audio
              :ref="el => { if (el) audioRefs[index] = el }"
              preload="auto"
              @ended="audioEnded(index)"
            >
              <source :src="item.oss_url" type="audio/mp3">
              <p>您的浏览器不支持音频播放</p>
            </audio>
          </div>
        </div>
        <div class="ellipsis-1 mt-8 text-12 text-#22262C">
          {{ item.name }}
        </div>
      </div>
    </div>
  </div>
  <BgAudioPopup ref="bgAudioPopupRef" @on-submit="onSubmit" />
</template>

<script setup>
import { resolveCDN } from '@/utils/tools.js'
import BgAudioPopup from '@/pages/kj/clip/components/bg-audio-popup.vue'

const props = defineProps({
  bgAudioList: {
    type: Array,
    default: () => [],
  },
})
const currentPlayingIndex = ref(-1)
const audioRefs = ref({})
const audioItem = ref({})
const bgAudioPopupRef = ref()
const bgAudioList = computed(() => {
  return props.bgAudioList
})

onUnmounted(() => {
  stopAudio()
})

const onNoPlay = (index) => {
  // 先记住之前正在播放的索引
  const previousIndex = currentPlayingIndex.value

  // 更新当前播放索引
  currentPlayingIndex.value = index

  // 如果之前有正在播放的音频，停止它
  if (previousIndex >= 0) {
    const currentAudio = audioRefs.value[previousIndex]
    if (currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0

      if (bgAudioList.value[previousIndex]) {
        bgAudioList.value[previousIndex].isPlaying = false
      }
    }
  }
}

const stopAudio = () => {
  const previousIndex = currentPlayingIndex.value
  if (previousIndex >= 0) {
    const currentAudio = audioRefs.value[previousIndex]
    if (currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0
      if (bgAudioList.value[previousIndex]) {
        bgAudioList.value[previousIndex].isPlaying = false
      }
    }
  }
  // 不改变currentPlayingIndex，只是停止播放
}

const togglePlay = (item, index) => {
  bgAudioPopupRef.value.onStopAudio()
  audioItem.value = item
  console.log('尝试播放/暂停音频', index, item.audition_path)

  // 确保音频元素存在
  const audio = audioRefs.value[index]
  if (!audio) {
    console.error('找不到音频元素:', index)
    return
  }

  // 停止当前正在播放的其他音频
  if (currentPlayingIndex.value !== null && currentPlayingIndex.value !== index) {
    const currentAudio = audioRefs.value[currentPlayingIndex.value]
    if (currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0
      bgAudioList.value[currentPlayingIndex.value].isPlaying = false
    }
  }

  try {
    // 切换播放状态
    if (!item.isPlaying) {
      const playPromise = audio.play()

      if (playPromise !== undefined) {
        playPromise.then(() => {
          console.log('音频播放成功')
          item.isPlaying = true
          currentPlayingIndex.value = index
        }).catch((error) => {
          console.error('播放音频失败:', error)
          // 可能是由于用户交互问题，某些浏览器限制自动播放
          item.isPlaying = false
        })
      }
    }
    else {
      audio.pause()
      audio.currentTime = 0
      item.isPlaying = false
      // currentPlayingIndex.value = null
    }
  }
  catch (error) {
    console.error('播放音频时出错:', error)
  }
}

const audioEnded = (index) => {
  console.log('音频播放结束', index)
  bgAudioList.value[index].isPlaying = false
  // currentPlayingIndex.value = null
}

const getCurrentItem = () => {
  return currentPlayingIndex.value === -1 ? {} : audioItem.value
}

const onMore = () => {
  stopAudio()
  bgAudioPopupRef.value.onOpen(getCurrentItem())
}

const onSubmit = (obj) => {
  stopAudio()
  if (obj?.id) {
    const i = bgAudioList.value.findIndex(item => item.id === obj.id)
    currentPlayingIndex.value = i === -1 ? -2 : i
  }
  else {
    currentPlayingIndex.value = -1
  }
  audioItem.value = obj
}

defineExpose({
  getCurrentItem,
  stopAudio,
})
</script>

<style scoped>

</style>

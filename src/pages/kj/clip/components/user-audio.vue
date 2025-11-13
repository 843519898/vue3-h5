<template>
  <div>
    <div class="mt-12 flex items-center justify-between text-16 text-#1D2129 font-500">
      人声
      <span class="flex items-center text-12 text-#86909C font-400" @click="onMore">
        更多
        <img src="@cdn?5ec545848bef" class="h-14 w-14">
      </span>
    </div>
    <div class="mt-8 flex items-center overflow-x-auto pl-5 pt-5">
      <div
        v-for="(item, index) in audioList" :key="index" class="mr-16 w-56 flex flex-shrink-0 flex-col items-center justify-center rounded-8"
        @click="togglePlay(item, index)"
      >
        <div class="relative h-56 w-56 rounded-full">
          <img v-if="item.cover_path" :src="item.cover_path" class="h-56 w-56 rounded-full">
          <div v-else class="h-56 w-56 flex items-center justify-center rounded-full bg-#F2F3F5">
            <img src="@cdn?e455f894fe79" class="h-28 w-28">
          </div>
          <div v-if="currentPlayingIndex === index" class="absolute border-2 border-#8ED600 rounded-full border-solid -bottom-5 -left-5 -right-5 -top-5" />
          <div class="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center rounded-full" style="background: rgba(0, 0, 0, 0.4)">
            <img
              :src="item.isPlaying ? resolveCDN('@cdn?fe2f23a3d5a1') : resolveCDN('@cdn?481fc92c6ac9')"
              class="h-24 w-24 cursor-pointer"
            >
            <audio
              :ref="el => { if (el) audioRefs[index] = el }"
              preload="auto"
              @ended="audioEnded(index)"
            >
              <source :src="item.audition_path" type="audio/wav">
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
  <UserAudioPopup ref="userAudioPopupRef" @on-submit="onSubmit" />
</template>

<script setup>
import { resolveCDN } from '@/utils/tools'
import UserAudioPopup from '@/pages/kj/clip/components/user-audio-popup.vue'

const props = defineProps({
  audioList: {
    type: Array,
    default: () => [],
  },
})
const currentPlayingIndex = ref(0)
const userAudioPopupRef = ref()
const audioRefs = ref({})
const audioItem = ref({})
const audioList = computed(() => {
  return props.audioList
})

watch(() => props.audioList, () => {
  audioItem.value = props.audioList[0]
})

const togglePlay = (item, index) => {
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
      audioList.value[currentPlayingIndex.value].isPlaying = false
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
  audioList.value[index].isPlaying = false
  // currentPlayingIndex.value = null
}

const getCurrentItem = () => {
  return audioItem.value
}

const stopAudio = () => {
  const previousIndex = currentPlayingIndex.value
  if (previousIndex >= 0) {
    const currentAudio = audioRefs.value[previousIndex]
    if (currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0
      if (audioList.value[previousIndex]) {
        audioList.value[previousIndex].isPlaying = false
      }
    }
  }
}

const onMore = () => {
  userAudioPopupRef.value.onOpen(audioItem.value)
}

const onSubmit = (obj) => {
  const i = audioList.value.findIndex(item => item.id === obj.id)
  currentPlayingIndex.value = i
  audioItem.value = obj
}

defineExpose({
  getCurrentItem,
  stopAudio,
})
</script>

<style scoped>

</style>

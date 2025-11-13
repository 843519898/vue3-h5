<template>
  <van-popup v-model:show="show" position="bottom" round :safe-area-inset-bottom="false">
    <div class="bg-#262626">
      <div class="relative h-48 flex items-center justify-center">
        <span class="text-16 text-#E5E6EB font-500">人声</span>
        <img src="@cdn?f5d63e0e2791" class="absolute right-16 top-12 h-24 w-24" @click="onSubmit">
      </div>
      <div class="h-0.5 bg-#FFF opacity-10" />
      <div class="px-12 py-24">
        <div class="container-x-scroll flex items-center">
          <div v-for="(item, index) in typeList" :key="index" class="mr-24 flex-shrink-0 text-14 text-#86909C" :class="[typeId === item.id ? 'text-#FFF font-500' : 'font-400']" @click="onTypeItem(item, index)">
            {{ item.name }}
          </div>
        </div>
        <div class="grid grid-cols-5 h-280 gap-15 overflow-y-auto pt-12">
          <div v-for="(item, index) in listenList" :key="index" @click="onAudio(item)">
            <div>
              <div class="relative h-56 w-56">
                <img v-if="item.cover_path" :src="item.cover_path" class="h-56 w-56 rounded-4">
                <div v-else class="h-56 w-56 flex items-center justify-center rounded-4 bg-#38393B">
                  <img src="@cdn?e455f894fe79" class="h-28 w-28">
                </div>
                <div v-if="audioId === item.id" class="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center border-2 border-#8ED600 rounded-4 border-solid" style="background: rgba(0, 0, 0, 0.75)">
                  <img src="@cdn?dec2f0368362" class="h-17 w-26">
                </div>
              </div>
              <div class="ellipsis-1 mt-4 text-center text-11 text-#86909C" :class="[audioId === item.id ? 'text-#FFF' : '']">
                {{ item.name }}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="h-30" />
    </div>
    <audio
      ref="audioElement"
      preload="auto"
    >
      <source :src="currentAudioSrc" type="audio/mpeg">
      <source :src="currentAudioSrc" type="audio/wav">
      <p>您的浏览器不支持音频播放</p>
    </audio>
  </van-popup>
</template>

<script setup>
import { getAudioCategoryList, getOssVoiceList } from '@/api/kuai-jian.js'
import { onBeforeUnmount, watch } from 'vue'

const emit = defineEmits(['onSubmit'])
const show = ref(false)
const typeList = ref([])
const typeId = ref(1)
const listenList = ref([])
const audioId = ref(0)
const audioItem = ref({})
const audioElement = ref(null)
const currentAudioSrc = ref('')
const currentAudio = ref(null)

onMounted(() => {
  getTypeList()
})

const onOpen = (item) => {
  audioItem.value = item
  audioId.value = item.id
  getListenList()
  show.value = true
}

const onClose = () => {
  show.value = false
}

const onStopAudio = () => {
  // 停止当前播放
  if (audioElement.value) {
    audioElement.value.pause()
    audioElement.value.currentTime = 0
  }

  // 停止通过new Audio()创建的音频实例
  if (currentAudio.value) {
    currentAudio.value.pause()
    currentAudio.value = null
  }

  // 重置当前音频源
  currentAudioSrc.value = ''

  // 重置列表中所有音频的播放状态
  listenList.value.forEach((item) => {
    item.isPlaying = false
  })

  console.log('音频播放已停止')
}

const onTypeItem = (item) => {
  // 停止当前播放
  if (audioId.value !== 0 && audioElement.value) {
    audioElement.value.pause()
    audioElement.value.currentTime = 0
  }

  typeId.value = item.id
  getListenList()
}

const onAudio = (item) => {
  onStopAudio()
  audioItem.value = item
  console.log('点击音频项:', item)

  // 停止之前的音频播放
  if (audioElement.value) {
    audioElement.value.pause()
    audioElement.value.currentTime = 0
  }

  // 设置新的音频ID
  audioId.value = item.id

  // 创建新的Audio对象 (不依赖DOM)
  const audio = new Audio()
  audio.src = item.audition_path
  audio.volume = 1.0
  currentAudio.value = audio

  audio.onloadeddata = () => {
    console.log('新音频已加载')
  }

  audio.onplay = () => {
    console.log('新音频开始播放')
  }

  audio.onerror = (e) => {
    console.error('新音频加载错误:', e)
  }

  // 尝试播放
  audio.play().then(() => {
    console.log('播放成功')
  }).catch((err) => {
    console.error('播放失败:', err)
  })
}

const onSubmit = () => {
  emit('onSubmit', audioItem.value)
  onClose()
}

const getTypeList = async () => {
  const { data: { data } } = await getAudioCategoryList({
    category_type: '1',
  })
  typeList.value = data
}

const getListenList = async () => {
  const { data: { data } } = await getOssVoiceList({
    category_id: typeId.value,
    size: 100,
  })
  listenList.value = data?.list || []
  listenList.value.forEach((item) => {
    item.isPlaying = false
  })
}

// 在组件卸载时清理音频播放
onBeforeUnmount(() => {
  if (audioElement.value) {
    audioElement.value.pause()
  }
})

// 当弹窗关闭时停止播放
watch(show, (newVal) => {
  if (!newVal && audioElement.value) {
    audioElement.value.pause()
    audioElement.value.currentTime = 0
    audioId.value = 0
  }
})

defineExpose({
  onOpen,
})
</script>

<style scoped>

</style>

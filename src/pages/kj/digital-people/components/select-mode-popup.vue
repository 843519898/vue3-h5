<template>
  <van-config-provider :theme-vars="popupThemeVars">
    <van-popup v-model:show="showPopup" safe-area-inset-bottom round position="bottom" @close="onClose">
      <!-- 数字人选择区域 -->
      <div class="h-380 w-full bg-#262626">
        <!-- 标题 -->
        <div
          class="relative mb-20 w-full flex items-center justify-center py-13 text-16 text-#E5E6EB"
          style="border-bottom: 0.5px solid rgba(255, 255, 255, 0.10);"
        >
          模式选择
          <img src="@cdn?27225d794448" class="absolute right-16 h-22 w-22" @click="onConfirm">
        </div>

        <!-- 数字人网格 -->
        <van-config-provider :theme-vars="themeVars">
          <van-grid direction="horizontal" :border="false" :column-num="3">
            <van-grid-item v-for="(item, index) in modeList" :key="index" @click="selectModeItem(index)">
              <div class="relative h-172 w-106 flex flex-col rounded-8 p-8" :class="{ 'selected-item': selectedIndex === index }">
                <img :src="item.image" class="h-full w-full">
                <div class="mb-4 mt-8 w-full text-center text-16 text-#fff font-500 line-height-22">
                  {{ item.name }}
                </div>
                <div class="w-full text-center text-10 text-#999">
                  {{ item.desc }}
                </div>
              </div>
            </van-grid-item>
          </van-grid>
        </van-config-provider>
      </div>
    </van-popup>
  </van-config-provider>
</template>

<script setup>
import image1 from '@cdn?38d4501c0f15'
import image2 from '@cdn?40728ec004c9'
import image3 from '@cdn?32c95eceb213'

const emit = defineEmits(['confirm'])
const popupThemeVars = {
  popupBackground: '#262626',
}
const showPopup = ref(false)
const selectedIndex = ref(-1) // 选中的数字人索引
const modeList = ref([
  {
    name: '混剪',
    image: image1,
    code: 'VIDEO_EDITING',
    desc: '将数字人和带货视频片段混剪拼接成片',
  },
  {
    name: '溶图',
    image: image2,
    code: 'IMAGE_MIXING',
    desc: '将带货和数字人视频融合到一个画面',
  },
  {
    name: '溶图+混剪',
    image: image3,
    code: 'IMAGE_MIXING_AND_VIDEO_EDITING',
    desc: '将溶图的视频和带货视频混剪成片',
  },
])
const themeVars = {
  gridItemContentPadding: '0px',
  gridItemContentBackground: '#262626',
}
const onClose = () => {
  showPopup.value = false
}

const onOpen = (mode) => {
  showPopup.value = true
  selectedIndex.value = mode
}

const onConfirm = () => {
  showPopup.value = false
  emit('confirm', selectedIndex.value)
}

const selectModeItem = (index) => {
  selectedIndex.value = index
}

defineExpose({
  open: onOpen,
})
</script>

<style lang="scss" scoped>
.selected-item {
  background: #38393b;
}
</style>

<template>
  <div @click="onJumpCj">
    <img src="@cdn?c3c1d5e35a8d" class="h-32 w-190">
  </div>
</template>

<script setup>
import { onJumpCasToken } from '@/api/tools.js'
import { openFlutterRouteLink } from '@/utils/js-bridge.js'
import { useUserStore } from '@/stores/index.js'

const props = defineProps({
  text: {
    type: String,
    default: () => '',
  },
})

const userStore = useUserStore()

const onJumpCj = async () => {
  const { data: res } = await onJumpCasToken()
  openFlutterRouteLink(userStore, `kjapp://wxmini?path=subPackages/pages/create-video/create/index?id=gh_2de1185f519b&castoken=${res?.data}&text=${props.text}`)
}
</script>

<style scoped lang="scss">
.line-bg {
  background: linear-gradient(20deg, #ff5628, #4355ff);
}
.text-line {
  background-image: linear-gradient(to right, #b846a1, #614bdb); /* 设置线性渐变背景 */
  -webkit-background-clip: text; /* 设置背景裁剪为文字 */
  color: transparent; /* 将文字颜色设为透明 */
}
</style>

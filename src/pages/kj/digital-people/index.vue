<template>
  <div class="digital-people-select">
    <div :style="{ height: `${appStatusHeight}px` }" />
    <div class="relative h-44 flex items-center justify-center">
      <img src="@cdn?22510a6ce643" class="absolute left-0 h-24 w-24" @click="onBack">
      <div class="text-18 text-white">
        数字人
      </div>
    </div>
    <!-- <div class="digital-people-select-item bg-url('@cdn?5c3493f1ea06')">
      <div class="digital-people-select-item-title">
        带货数字人
      </div>
      <div class="digital-people-select-item-desc">
        生成数字人带货视频，可与混剪内容拼接、溶图，带货视频更具吸引力,提升转化效果。
      </div>
      <div class="digital-people-select-item-btn mt-16" @click="goToSelectDigital(true)">
        制作视频
        <img src="@cdn?038512687e18" class="ml-8 h-16 w-16">
      </div>
    </div> -->
    <img src="@cdn?6e4e1bb54d48" class="my-12 h-full w-full rounded-16" @click="goToSelectDigital(true)">
    <img src="@cdn?0d05addd627d" class="h-full w-full rounded-16" @click="goToSelectDigital(false)">
    <!-- <div class="digital-people-select-item item-url">
      <div class="digital-people-select-item-title">
        口播数字人
      </div>
      <div class="digital-people-select-item-desc">
        生成纯数字人口播视频，适用于内容创作
      </div>
      <div class="digital-people-select-item-btn mt-16" @click="goToSelectDigital(false)">
        制作视频
        <img src="@cdn?038512687e18" class="ml-8 h-16 w-16">
      </div>
    </div> -->
  </div>
</template>

<script setup>
import { getCXH5Url } from '@/utils/tools.js'
import { useUserStore } from '@/stores/index.js'
import { backPages, openRouteLink } from '@/utils/js-bridge.js'

const userStore = useUserStore()
const router = useRouter()

const appStatusHeight = userStore.env.statusBarHeight

const onBack = () => {
  backPages(userStore)
}

const goToSelectDigital = (isGoods = false) => {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/digital-people/select?is_goods=${isGoods ? 1 : 0}&is_navi=0`)
  }
  else {
    openRouteLink(userStore, `${getCXH5Url()}/h5/kj/digital-people/select?is_goods=${isGoods ? 1 : 0}&is_navi=0`)
  }
}
</script>

<style lang="scss" scoped>
.digital-people-select {
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 12px;
  background: #1c1c1e;
  min-height: 100vh;

  &-item {
    width: 100%;
    padding: 16px;
    height: 180px;
    border-radius: 8px;
    background: #17171a;
    position: relative;
    margin-bottom: 12px;
    background: url('@cdn?5c3493f1ea06') no-repeat center center;
    background-size: cover;
    &-title {
      color: #fff;
      font-weight: 500;
      font-size: 18px;
    }
    &-desc {
      width: 200px;
      height: 66px;
      color: #fff;
      font-size: 14px;
      margin-top: 8px;
      line-height: 22px;
      margin-top: 8px;
    }
    &-btn {
      width: 112px;
      height: 32px;
      background: #22262c;
      border-radius: 8px;
      color: #a1f74a;
      font-size: 14px;
      font-weight: 500;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  .item-url {
    background: url('@cdn?0dec362d17d9') no-repeat center center;
    background-size: cover;
  }
}
</style>

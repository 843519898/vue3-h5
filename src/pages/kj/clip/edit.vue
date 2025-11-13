<template>
  <div>
    <div :style="{ height: `${appStatusHeight}px` }" class="bg-#FFF" />
    <div v-if="showMaterialDom" class="flex items-center justify-between bg-#FFF px-12 py-12">
      <div class="flex items-center">
        <img src="@cdn?bdcc4b2e295c" class="h-24 w-24" @click="onBack">
        <div v-if="state.materialList.length" class="ml-8 flex items-center" @click="getMaterial">
          <div v-for="(item, index) in take(3)(state.materialList)" :key="index" class="mr-4">
            <img v-if="item.type !== 3 && item.type !== 4" :src="item.cover_url" class="h-40 w-40 rounded-4">
            <div v-else class="h-40 w-40 flex items-center justify-center rounded-4 bg-#E5E6EB">
              <img src="@cdn?2fc738b768f7" class="h-24 w-24">
            </div>
          </div>
          <div class="ml-4 text-10 text-#86909C">
            {{ state.materialList.length }}个片段
          </div>
        </div>
        <div v-else class="ml-8" @click="getMaterial">
          <div class="text-20 text-#1D2129 font-500">
            未选择素材
          </div>
          <div class="mt-4 text-12 text-#86909C">
            建议片段时长与文案匹配，视频效果更佳
          </div>
        </div>
      </div>
      <div v-if="state.materialList.length" class="flex items-center">
        <van-switch v-if="state.materialList.length" v-model="checked" size="22" active-color="#A5DF2A">
          <template #node>
            <div class="h-full flex items-center justify-center">
              <img v-if="checked" src="@cdn?120c715137c7" class="h-12 w-12">
              <img v-else src="@cdn?b22a942b0d43" class="h-12 w-12">
            </div>
          </template>
        </van-switch>
        <van-button v-if="state.materialList.length" class="!nowrap !ml-8 !h-24 !rounded-8 !border-none !bg-#F2F3F5 !text-12 !text-#4E5969" @click="getMaterial">
          编辑片段
        </van-button>
      </div>
      <div v-else class="text-16 text-#000 font-500" @click="getMaterial">
        添加
      </div>
    </div>
    <div v-else class="bg-#FFF px-12 py-12">
      <div class="relative flex items-center justify-center">
        <img src="@cdn?bdcc4b2e295c" class="absolute left-0 h-24 w-24" @click="onBack">
        <div class="text-16 text-#1D2129">
          编辑页
        </div>
      </div>
    </div>
    <div class="bg-#F7F8FA p-12">
      <div class="rounded-12 bg-#FFF p-12">
        <div>
          <div class="flex items-center justify-between">
            <div>口播文案</div>
            <van-button class="!h-24 !w-80 !rounded-8 !border-none !bg-#F2F3F5 !text-12 !text-#4E5969" @click="onText">
              提取文案
            </van-button>
          </div>
          <div class="relative mt-8 overflow-hidden border-1 border-#E5E6EB rounded-8 border-solid px-12 py-8">
            <div v-if="timeText" class="text-12 text-#999999">
              根据同款视频时长，建议文案字数约{{ timeText }}字
            </div>
            <van-field
              v-model="state.text"
              rows="2"
              autosize
              type="textarea"
              :border="false"
              maxlength="200"
              placeholder="请输入口播文案"
              show-word-limit
            />
            <div v-if="state.text" class="absolute bottom-8 left-12 flex items-center" @click="showBeanPopup = true">
              <img src="@cdn?856911e49b90" class="h-16 w-16">
              <span class="ml-4 mr-4 text-12 text-#22262C font-500">AI润色</span>
            </div>
          </div>
        </div>
        <div>
          <div class="mt-24 text-16 text-#1D2129 font-500">
            字体样式
          </div>
          <div class="mt-8 flex items-center overflow-x-auto p-7">
            <div
              class="relative mr-8 h-37 w-80 flex flex-shrink-0 items-center justify-center rounded-8 bg-#F2F3F5"
              @click="onChoseNoFont(-2)"
            >
              <img src="@cdn?2fc377dfea6a" class="h-20 w-20">
              <div v-if="currentFontIndex === -2" class="absolute border-2 border-#8ED600 rounded-12 border-solid -bottom-5 -left-5 -right-5 -top-5" />
            </div>
            <div
              class="relative mr-8 h-37 w-80 flex flex-shrink-0 items-center justify-center rounded-8 bg-#F2F3F5"
              @click="onChoseNoFont(-1)"
            >
              <span class="text-14">系统</span>
              <div v-if="currentFontIndex === -1" class="absolute border-2 border-#8ED600 rounded-12 border-solid -bottom-5 -left-5 -right-5 -top-5" />
            </div>
            <div
              v-for="(item, index) in fontList" :key="index" class="relative mr-8 h-37 w-80 flex flex-shrink-0 items-center justify-center rounded-8 bg-#F2F3F5"
              @click="onChoseFont(item, index)"
            >
              <img :src="item.texture || item.preview" class="h-16 w-32">
              <div v-if="currentFontIndex === index" class="absolute border-2 border-#8ED600 rounded-12 border-solid -bottom-5 -left-5 -right-5 -top-5" />
            </div>
          </div>
        </div>
        <UserAudio ref="userAudioRef" :audio-list="listenList" />
        <BgAudio ref="bgAudioRef" :bg-audio-list="bgAudioList" />
        <div>
          <div class="mt-24 text-16 text-#1D2129 font-500">
            发布标题
          </div>
          <div class="mt-8 overflow-hidden border-1 border-#E5E6EB rounded-8 border-solid px-12 py-8">
            <van-field
              v-model="message"
              rows="2"
              autosize
              type="textarea"
              maxlength="100"
              placeholder="请输入发布标题"
              show-word-limit
            />
          </div>
        </div>
      </div>
    </div>
    <div class="h-70" />
    <div class="fixed bottom-0 left-0 right-0 h-68 flex items-center bg-#FFF px-10">
      <van-button
        type="primary" class="!h-48 !flex-1 !rounded-8 !border-none !bg-#22262C !text-16 !text-#A1F74A !font-600"
        :disabled="isDisabledButton"
        @click="onVideo"
      >
        <div class="flex items-center justify-center">
          <span>生成预览视频</span>
        </div>
      </van-button>
    </div>
    <SayTextPopup ref="sayTextPopupRef" @on-select-text="onSelectText" />

    <CostBeanPopup
      v-model:show-bean-popup="showBeanPopup"
      title="确定进行AI润色?"
      confirm-text="立即生成"
      :total-rest-num="0"
      :const-bean="requiredBeans"
      :remaining-downloads="0"
      :cost-desc="costDesc"
      @confirm="onChangeText"
    />
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/index.js'
import {
  chatForGenerateTools,
  getAllDigitalFonts,
  getGenerateTools,
  getOssBgmList,
  getOssResourceList,
  getOssVoiceList,
} from '@/api/kuai-jian.js'
import BgAudio from '@/pages/kj/clip/components/bg-audio.vue'
import UserAudio from '@/pages/kj/clip/components/user-audio.vue'
import SayTextPopup from '@/pages/kj/clip/components/say-text-popup.vue'
import { backPages, getAppMaterials, openRouteLink, saveGenerateVideo } from '@/utils/js-bridge.js'
import { take } from 'ramda'
import { promiseTimeout } from '@vueuse/core'
import { showLoadingToast } from 'vant'
import { sls } from '@/utils/storage.js'
import { getCXH5Url } from '@/utils/tools.js'
import { getDetailInfo } from '@/api/goods-detail.js'
import { onBeforeUnmount } from 'vue'
import { AICopywriting } from '@/pages/kj/enum/code'
import CostBeanPopup from '@/pages/kj/components/cost-bean-popup.vue'

const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight
const text = ref('')
const message = ref('')
const fontList = ref([])
const listenList = ref([])
const bgAudioList = ref([])
const sayTextPopupRef = ref()
const currentFontIndex = ref(1)
const textGenerateData = ref()
const duration = ref(0)
const userAudioRef = ref()
const bgAudioRef = ref()
const showMaterialDom = ref(true)
const isDigitalPeople = ref(false)
const route = useRoute()
const router = useRouter()
const product_id = ref(route.query?.product_id ?? '')
const isGoods = ref(true)
const checked = ref(true)
const showBeanPopup = ref(false)
const clipScene = ref('SameStyleCut')
const state = reactive({
  materialList: [],
  text: '',
  goodsDetail: {},
})

const timeText = computed(() => {
  return Math.round(duration.value * 5 || 0)
})

const isDisabledButton = computed(() => {
  if (!showMaterialDom.value) {
    return !state.text
  }
  return state.materialList.length === 0 || !state.text
})

const requiredBeans = computed(() => {
  return userStore.getBeanQuantityByCode(AICopywriting)
})

// 消耗描述
const costDesc = computed(() => {
  return `AI润色将会消耗 ${requiredBeans.value} 蝉豆`
})

onMounted(() => {
  clipScene.value = route.query?.clipScene ?? 'SameStyleCut'
  isGoods.value = +route.query.is_goods === 1
  isDigitalPeople.value = +route.query?.is_digital_people === 1
  // 剪数字人不选商品 传本地进入编辑页面默认打开并激活本地素材上传tab
  const isShowMaterial = route.query?.is_select_local === 'true' && +route.query?.is_goods === 1
  if (isDigitalPeople.value) {
    showMaterialDom.value = +route.query?.is_goods === 1
  }
  else {
    showMaterialDom.value = true
  }
  if (route.query?.isFrom === 'splitScreen') {
    setTimeout(() => {
      getMaterial()
    }, 1500)
  }
  getFontList()
  getListenList()
  getBgAudioList()
  nextTick(async () => {
    // 数字人场景：只在需要展示素材时获取素材
    if (isDigitalPeople.value && showMaterialDom.value) {
      if (product_id.value) {
        await getGoodsDetail()
        product_id.value = state.goodsDetail?.product_id_ori
      }
      await getMaterial()
    }
    // 非数字人场景：有商品ID时先获取商品详情再获取素材
    else if (!isDigitalPeople.value && product_id.value) {
      await getGoodsDetail()
      await getMaterial()
    }
  })
})

const getFontList = async () => {
  const fetchFunc = isDigitalPeople.value ? getAllDigitalFonts : getOssResourceList
  const params = {}
  if (!isDigitalPeople.value) {
    params.type = 1
  }
  const { data: { data } } = await fetchFunc(params)
  fontList.value = data
}

const getListenList = async () => {
  const { data: { data } } = await getOssVoiceList({
    category_id: 1,
    size: 100,
  })
  listenList.value = data?.list || []
  listenList.value.forEach((item) => {
    item.isPlaying = false
  })
}

const getBgAudioList = async () => {
  const { data: { data } } = await getOssBgmList({
    category_id: 5,
    size: 100,
  })
  bgAudioList.value = data?.list || []
  bgAudioList.value.forEach((item) => {
    item.isPlaying = false
  })
}

const onText = () => {
  sayTextPopupRef.value.onOpen()
}

const onChoseFont = (item, index) => {
  currentFontIndex.value = index
}

const onChoseNoFont = (index) => {
  currentFontIndex.value = index
}

const onSelectText = (text) => {
  state.text = text
}

const onVideo = async () => {
  stopAudio()
  const l = {
    oralText: state.text,
    title: message.value,
    list: state.materialList,
    font: currentFontIndex.value === -2 ? {} : currentFontIndex.value === -1 ? { type: '系统', id: 0 } : fontList.value[currentFontIndex.value],
    listen: userAudioRef.value.getCurrentItem(),
    bgAudio: bgAudioRef.value.getCurrentItem(),
    product: state.goodsDetail,
    isAudio: !checked.value,
    product_id: product_id.value,
    clipScene: clipScene.value,
  }
  sls('appVideoData', l)
  // 非数字人讲手动创作参数传给客户端生成
  const queryStr = Object.keys(route.query).map(v => `${v}=${route.query[v]}`).join('&')
  let path = `${getCXH5Url()}/h5/kj/loading?${queryStr}&is_navi=0&clipScene=${clipScene.value}`
  if (!isDigitalPeople.value) {
    await saveGenerateVideo(l)
    path += '&fromPage=edit'
  }
  else {
    path += '&fromPage=digital_people_edit'
  }
  if (userStore?.env.platform === 'web') {
    router.push(path.replace(`${getCXH5Url()}/h5`, ''))
  }
  else {
    openRouteLink(userStore, path)
  }
}

const getMaterial = async () => {
  const { data } = await getAppMaterials({
    suggestTime: Math.round(state.text.length / 5),
    list: state.materialList,
    product: state.goodsDetail,
    product_id: product_id.value,
    is_upload_oss: isDigitalPeople.value,
  })
  console.log(data, 'getAppMaterials回调')
  state.materialList = data?.list
  duration.value = data?.duration
}

const toast1 = ref()
const onChangeText = async () => {
  toast1.value = showLoadingToast({
    message: '替换中...',
    duration: 0,
    forbidClick: true,
  })
  const { data: { data, code, errMsg } } = await chatForGenerateTools({
    text: state.text,
  })
  if (code !== 0) {
    showToast(errMsg)
    return
  }
  textGenerateData.value = data
  await funcTimeText()
}

const funcTimeText = async () => {
  const { data: { data, code } } = await getGenerateTools({
    session_id: textGenerateData.value,
  })
  if (code === 0) {
    state.text = data?.res
    toast1.value.close()
  }
  else {
    await promiseTimeout(1000)
    await funcTimeText()
  }
}

async function getGoodsDetail() {
  try {
    const params = { product_id: product_id.value }
    const {
      data: { data },
    } = await getDetailInfo(params)
    state.goodsDetail = data
  }
  catch (e) {
    console.log(e)
  }
}

const onBack = () => {
  stopAudio()
  backPages(userStore)
}

onBeforeUnmount(() => {
  stopAudio()
})

const stopAudio = () => {
  // 安全地调用组件方法
  if (bgAudioRef.value)
    bgAudioRef.value.stopAudio()
  if (userAudioRef.value)
    userAudioRef.value.stopAudio()

  // 增加额外处理以解决iOS中的音频问题
  try {
    // 使用 document.querySelectorAll 获取所有音频元素，不依赖于引用
    const audios = document.querySelectorAll('audio')
    audios.forEach((audio) => {
      // 先暂停播放
      audio.pause()
      // 清空源
      audio.src = ''
      // 调用load()强制释放资源（对iOS尤其重要）
      audio.load()
    })
  }
  catch (e) {
    console.error('停止音频时出错:', e)
  }
}
</script>

<style lang="scss" scoped>
::v-deep .van-cell {
  padding: 0;
}
::v-deep .van-switch {
  border-radius: 8px;
  .van-switch__node {
    border-radius: 8px;
  }
}
</style>

<template>
  <div class="min-h-100vh bg-#22262C">
    <div :style="{ height: `${appStatusHeight}px` }" />
    <div class="h-44 flex items-center pl-16">
      <img src="@cdn?ad1331241686" class="h-24 w-24" @click="onBack(true)">
    </div>
    <div v-if="!route.query.digital_model_id" class="absolute left-0 right-0 flex justify-center">
      <div class="h-32 w-144 flex items-center justify-center rounded-4" style="background: rgba(60, 60, 60, 0.85)">
        <img src="@cdn?57a99c6c0ec0" class="h-16 w-16">
        <span class="ml-4 text-12 text-#FFF">返回将取消合成视频</span>
      </div>
    </div>
    <div v-if="route.query.digital_model_id" class="absolute bottom-100 left-0 right-0 flex justify-center">
      <div
        class="h-48 w-240 flex items-center justify-center rounded-8 text-16 text-#C9CDD4" style="background: rgba(60, 60, 60, 0.85)"
        @click="onBack(true)"
      >
        稍后再看
      </div>
    </div>
    <div class="flex flex-col items-center justify-center pt-200">
      <div class="loader">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div class="flex flex-col">
        <div class="nowrap mb-8 mt-24 text-16 text-#FFF">
          一键成片中...{{ state.progress }}%
        </div>
        <div class="task-list-container">
          <TransitionGroup name="task-transition">
            <div
              v-for="item in state.visibleTasks"
              :key="item.id"
              class="task-item mt-4 flex items-center pl-26"
            >
              <van-loading v-if="!item.isLoading" color="#A1F74A" size="14" />
              <img v-else src="@cdn?5f36f7dede89" class="mr-2 h-12 w-12">
              <span class="ml-4 text-12 text-#CCCCCC">{{ item.name }}</span>
            </div>
          </TransitionGroup>
        </div>
      </div>
    </div>
    <TipPopup ref="tipPopupRef" />

    <CostBeanPopup
      v-model:show-bean-popup="showBeanPopup"
      title="确定生成数字人视频?"
      confirm-text="立即生成"
      :total-rest-num="0"
      :const-bean="requiredBeans"
      :remaining-downloads="0"
      :cost-desc="costDesc"
      @confirm="onConfirmDigitalPeople"
      @close="backPages(userStore)"
    />

    <!-- 返回确认弹窗 -->
    <van-popup v-model:show="showBackPopup" :close-on-click-overlay="false" position="center" round>
      <div class="flex flex-col items-center justify-center p-24">
        <div class="text-18 text-#111 font-500">
          确认退出？
        </div>
        <div v-if="!route.query.digital_model_id" class="mt-8 text-14 text-#999">
          退出后视频将不会继续生成
        </div>
        <div v-else class="mt-8 text-center text-14 text-#999">
          数字人正在成片中，<br>
          退出后可在我的「创作记录」中查看
        </div>
        <div class="flex items-center justify-center">
          <div
            class="mt-24 h-48 w-263 flex flex-col items-center justify-center rounded-8 bg-#22262C text-16 text-#22262C text-#A1F74A font-500"
            @click="onSubmitBack"
          >
            确定
          </div>
        </div>
        <div class="mt-20 flex items-center justify-center text-16 text-#7F7F7F" @click="closeBack">
          取消
        </div>
      </div>
    </van-popup>

    <!-- 是否购买蝉豆完成弹窗 -->
    <van-popup v-model:show="showJudgeBuyPopup" :close-on-click-overlay="false" position="center" round>
      <div class="flex flex-col items-center justify-center p-24">
        <div class="text-16 text-#111 font-500">
          是否完成购买?
        </div>
        <div class="flex items-center justify-center">
          <div
            class="download-btn mt-16 h-40 w-263 flex flex-col items-center justify-center rounded-8 text-16 text-#22262C font-500"
            @click="onConfirmBuy"
          >
            确定
          </div>
        </div>
        <div class="mt-10 flex items-center justify-center text-16 text-#7F7F7F" @click="onCancelBuy">
          取消
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/index.js'
import {
  createDigitalLive,
  createDigitalSales,
  getDigitalSalesTaskDetail,
  getOssBgmList,
  getVideoAndMaterial,
} from '@/api/kuai-jian.js'
import { backPages, editVideo, generateVideo, openDigitalPeopleVideo, openExampleVideo, openVipBuyPage } from '@/utils/js-bridge.js'
import { promiseTimeout } from '@vueuse/core'
import { gls } from '@/utils/storage.js'
import { showToast } from 'vant'
import { getDetailInfo } from '@/api/goods-detail.js'
import TipPopup from './components/tip-popup.vue'
import { filterEmoji } from '@/utils/tools.js'
import CostBeanPopup from '@/pages/kj/components/cost-bean-popup.vue'
import { DigitalPersonCut } from '@/pages/kj/enum/code'

const route = useRoute()
const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight
const aweme_id = ref()
const aweme_type = ref()
const tipPopupRef = ref()
const clipScene = ref('SameStyleCut')
const showBeanPopup = ref(false)
const isDigitalClip = ref(false)
const showBackPopup = ref(false)

const state = reactive({
  isActive: false,
  progress: 0, // 初始进度
  list: [
    {
      id: 1,
      name: '口播文案',
      isLoading: false,
      isVisible: true, // 只有第一个任务初始可见
    },
    {
      id: 2,
      name: '口播音色',
      isLoading: false,
      isVisible: false,
    },
    {
      id: 3,
      name: '配音合成',
      isLoading: false,
      isVisible: false,
    },
    {
      id: 4,
      name: '视频素材',
      isLoading: false,
      isVisible: false,
    },
    {
      id: 5,
      name: '字幕样式',
      isLoading: false,
      isVisible: false,
    },
    {
      id: 6,
      name: '背景音乐',
      isLoading: false,
      isVisible: false,
    },
    {
      id: 7,
      name: '视频标题',
      isLoading: false,
      isVisible: false,
    },
    {
      id: 8,
      name: '视频合成',
      isLoading: false,
      isVisible: false,
    },
  ],
  progressTimer: null, // 添加存储定时器的变量
  finalTimer: null, // 添加存储最终定时器的变量
  visibleTasks: [], // 将visibleTasks作为state的一部分
})

const costTextLength = ref(0)
const digitalFetchData = ref({})
const showJudgeBuyPopup = ref(false)

const onConfirmBuy = async () => {
  showJudgeBuyPopup.value = false
  await userStore.getBenefitInfo()
  onConfirmDigitalPeople()
}

const onCancelBuy = () => {
  showJudgeBuyPopup.value = false
  backPages(userStore)
}

// 更新可见任务的函数
const updateVisibleTasks = () => {
  // 找出所有可见任务
  const allVisible = state.list.filter(item => item.isVisible)

  // 如果少于等于3个，全部显示
  if (allVisible.length <= 3) {
    state.visibleTasks = allVisible
  }
  else {
    // 否则只显示最后3个
    state.visibleTasks = allVisible.slice(allVisible.length - 3)
  }
}

// 在任务状态改变时更新可见任务
watch(() => state.list.map(item => item.isVisible), () => {
  updateVisibleTasks()
}, { deep: true })

const onBack = (isManualClick = false) => {
  // 数字人返回首次需要提示任务列表可查看
  showBackPopup.value = true
  // if (route.query.digital_model_id && isManualClick) {
  //   const isShowTip = !gls(`${userStore.getH5Token()}_JOB_TIP_KEY`)
  //   if (isShowTip) {
  //     tipPopupRef.value.onOpen()
  //   }
  //   else {
  //     backPages(userStore)
  //   }
  //   return
  // }
}

const onSubmitBack = () => {
  backPages(userStore)
}

const closeBack = () => {
  showBackPopup.value = false
}

onMounted(async () => {
  try {
    if (isDigitalClip.value) {
      await userStore.getBenefitInfo()
    }
  }
  catch (error) {
    console.log(error, 'error')
  }
  clipScene.value = route.query?.clipScene ?? 'SameStyleCut'
  // eventBus.on('editVideoCallback', handleCallback)
  // 非数字人合成 需要去重步骤
  isDigitalClip.value = !!route.query.digital_model_id // 是否数字人
  // if (!route.query.digital_model_id) {
  //   state.list.push({
  //     id: 9,
  //     name: '视频去重中',
  //     isLoading: false,
  //     isVisible: false,
  //   })
  // }
  state.isActive = true
  initApi()

  // 控制进度条的变量
  const fastProgressLimit = 80 // 快速增长到80%
  const slowProgressLimit = 95 // 慢速增长到95%
  const ultraSlowProgressLimit = 99 // 超慢速增长到99%
  const updateInterval = 200 // 更新频率更快一些

  // 更新任务完成和任务显示的进度点 - 匹配8个任务
  const taskCompletionPoints = [10, 20, 30, 40, 50, 60, 70, 80] // 各任务完成的进度点
  const taskVisibilityPoints = [0, 10, 20, 30, 40, 50, 60, 70] // 各任务显示的进度点

  let currentProgress = 0
  let lastCompletedTask = -1
  let lastVisibleTask = 0
  let apiCompleted = false // 标记API是否已经完成

  // 创建全局变量以便在API返回后控制进度
  window.progressController = {
    complete: () => {
      // 防止多次调用
      if (apiCompleted)
        return

      apiCompleted = true

      // 清除现有定时器
      if (state.progressTimer) {
        clearInterval(state.progressTimer)
        state.progressTimer = null
      }

      if (state.finalTimer) {
        clearInterval(state.finalTimer)
        state.finalTimer = null
      }

      // 确保所有任务都显示出来并标记为已完成
      for (let i = 0; i < state.list.length; i++) {
        state.list[i].isVisible = true
        state.list[i].isLoading = true
      }

      // 立即将进度设置为100%
      currentProgress = 100
      state.progress = 100
    },
  }

  // 创建一个定时器逐渐增加进度
  state.progressTimer = setInterval(() => {
    if (!apiCompleted) {
      if (currentProgress < fastProgressLimit) {
        // 快速增长阶段（0-80%）
        currentProgress += (fastProgressLimit - currentProgress) / 40 + 0.5
      }
      else if (currentProgress < slowProgressLimit) {
        // 慢速增长阶段（80-95%）
        currentProgress += 0.1
      }
      else if (currentProgress < ultraSlowProgressLimit) {
        // 超慢速增长阶段（95-99%）
        currentProgress += 0.01
      }

      // 确保不超过超慢速进度限制
      if (currentProgress >= ultraSlowProgressLimit) {
        currentProgress = ultraSlowProgressLimit
      }

      // 更新显示的进度值（取整）
      state.progress = Math.floor(currentProgress)

      // 在进度达到80%时显示最后一个任务
      if (currentProgress >= fastProgressLimit && !state.list[state.list.length - 1].isVisible) {
        state.list[state.list.length - 1].isVisible = true
        updateVisibleTasks()
      }

      // 检查是否有任务需要显示
      for (let i = lastVisibleTask + 1; i < state.list.length - 1; i++) { // 不含最后一个任务
        if (i < taskVisibilityPoints.length && currentProgress >= taskVisibilityPoints[i]) {
          state.list[i].isVisible = true
          lastVisibleTask = i

          // 触发计算属性更新
          updateVisibleTasks()
        }
      }

      // 检查是否有任务需要标记为完成
      for (let i = lastCompletedTask + 1; i < state.list.length - 1; i++) { // 不含最后一个任务
        if (i < taskCompletionPoints.length && currentProgress >= taskCompletionPoints[i]) {
          state.list[i].isLoading = true
          lastCompletedTask = i
        }
      }

      // 控制最后一个任务的加载状态
      const lastTask = state.list[state.list.length - 1]
      if (lastTask.isVisible) {
        lastTask.isLoading = false // 确保最后一个任务显示加载中状态
      }
    }
  }, updateInterval)

  updateVisibleTasks()
})

onUnmounted(() => {
  // eventBus.off('editVideoCallback', handleCallback)
})

// 添加清除定时器的生命周期钩子
onBeforeUnmount(() => {
  state.isActive = false
  // 清除进度条定时器
  if (state.progressTimer) {
    clearInterval(state.progressTimer)
    state.progressTimer = null
  }

  // 清除最终阶段定时器
  if (state.finalTimer) {
    clearInterval(state.finalTimer)
    state.finalTimer = null
  }

  // 清除window上的全局对象
  if (window.progressController) {
    window.progressController = null
  }
})

const initApi = async () => {
  // 非数字人手动创作
  if (route.query?.fromPage === 'edit') {
    await sendAppVideoList()
    return
  }
  if (route.query?.fromPage === 'digital_people_edit') {
    // 数字人手动创作
    const localData = gls('appVideoData')
    costTextLength.value = (filterEmoji(localData.oralText) || '').length
    // 非会员不提示
    showBeanPopup.value = isDigitalClip.value && costTextLength.value > 0 && !userStore.benefitInfo?.free
    if (!showBeanPopup.value) {
      onConfirmDigitalPeople()
    }
    return
  }
  if (route.query?.aweme_id) {
    aweme_id.value = route.query?.aweme_id
    aweme_type.value = route.query?.aweme_type - 0
  }
  await timeVideo()
}

const timeVideo = async () => {
  const { data: { data, code, errMsg } } = await getVideoAndMaterial({
    aweme_id: aweme_id.value,
    product_id: route.query?.product_id ?? '',
  })
  if (code !== 0 && code !== 90009) {
    showToast(errMsg)
    await promiseTimeout(2000)
    onSubmitBack()
    return
  }
  if (data?.demo_url) {
    const res = await openExampleVideo(data)
    handleCallback(res)
    return
  }
  if (code === 0) {
    // 获取到数据后立即调用complete方法
    // window.progressController.complete()

    if (route.query.type === 'createPeopleSale' || route.query.type === 'createPeopleLive') {
      costTextLength.value = filterEmoji(data.text).length
      digitalFetchData.value = data
      showBeanPopup.value = isDigitalClip.value && costTextLength.value > 0 && !userStore.benefitInfo?.free
    }
    else {
      const res = await editVideo({
        ...data,
        clipScene: clipScene.value,
        callback: 'editVideoCallback', // 添加回调标识
      })
      console.log(res, 'editVideo回调了')
      handleCallback(res)
    }
  }
  else {
    await promiseTimeout(1000)
    await timeVideo()
  }
}

const handleCallback = (data) => {
  console.log(data, '回调拉')
  window.progressController.complete()
  // if (data?.errCode === 0) {
  //   window.progressController.complete()
  // }
  // else {
  //   console.error('生成失败:', data)
  // }
}

const sendAppVideoList = async () => {
  const res = await generateVideo(gls('appVideoData'))
  handleCallback(res)
}

const getFirstBgAudioUrl = async () => {
  const { data: { data } } = await getOssBgmList({
    category_id: 5,
    size: 100,
  })
  return data?.list.length > 0 ? data?.list[0]?.oss_url : ''
}

const createTaskPeopleSales = async (awemeData) => {
  try {
    const bgAudioUrl = await getFirstBgAudioUrl()
    const params = {
      text: filterEmoji(awemeData.text),
      material_awesome: awemeData.material?.map((v) => {
        return {
          // id: v.material_id,
          url: v.video_url,
          duration: v.video_duration,
          type: v.material_type || v.type,
        }
      }),
      figure: route.query?.figure,
      digital_model_id: route.query.digital_model_id,
      task_type: route.query.task_type,
      generate_mode: route.query.generate_mode,
      aweme_id: route.query.aweme_id,
      bg_music: awemeData.bgAudio?.oss_url || (awemeData.isDigitalPeopleEdit ? '' : bgAudioUrl),
      voice_id: awemeData.listen?.id || '',
      title: awemeData.title || '',
      font_id: awemeData.font?.id || 1,
      product_id: route.query?.product_id || '',
      silent: awemeData.isAudio,
    }
    const { data: { data, code, msg } } = await createDigitalSales(params)
    if (code === 0) {
      pollPeopleTask(data)
    }
    else {
      showToast(msg)
      await promiseTimeout(2000)
      // onBack()
      onSubmitBack()
    }
  }
  catch (error) {
    setTimeout(() => {
      if ([4001, 4002].includes(+error.response.data.code)) {
        const url = error.response.data.code === 4001 ? '/vip' : '/chandou_center'
        showJudgeBuyPopup.value = true
        openVipBuyPage(url)
      }
    }, 2000)
  }
}

const createTaskPeopleLive = async (awemeData) => {
  try {
    const bgAudioUrl = await getFirstBgAudioUrl()
    const params = {
      figure: route.query?.figure,
      digital_model_id: route.query.digital_model_id,
      aweme_id: route.query.aweme_id,
      text: filterEmoji(awemeData.text),
      task_type: route.query.task_type,
      bg_music: awemeData.bgAudio?.oss_url || (awemeData.isDigitalPeopleEdit ? '' : bgAudioUrl),
      title: awemeData.title || '',
      voice_id: awemeData.listen?.id || '',
      font_id: awemeData.font?.id || 1,
      silent: awemeData.isAudio,
    }
    const { data: { data, code, msg } } = await createDigitalLive(params)
    if (code === 0) {
      pollPeopleTask(data)
    }
    else {
      showToast(msg)
      await promiseTimeout(2000)
      // onBack()
      onSubmitBack()
    }
  }
  catch (error) {
    setTimeout(() => {
      if ([4001, 4002].includes(+error.response.data.code)) {
        const url = error.response.data.code === 4001 ? '/vip' : '/chandou_center'
        showJudgeBuyPopup.value = true
        openVipBuyPage(url)
      }
    }, 2000)
  }
}

const pollPeopleTask = async (taskId) => {
  while (state.isActive) {
    await promiseTimeout(3000)
    try {
      const { data: { data, code, msg } } = await getDigitalSalesTaskDetail(taskId)
      if (code === 0) {
        if (data.status === 'WAIT') {
          continue
        }
        else if (data.status === 'RUNNING') {
          continue
        }
        else if (data.status === 'TIME_OUT') {
          showToast('任务超时')
          await promiseTimeout(2000)
          // onBack()
          onSubmitBack()
          break
        }
        else if (data.status === 'COMPLETED') {
          if (!data.video_url) {
            showToast('数字人生成失败，请重新生成')
            await promiseTimeout(2000)
            // onBack()
            onSubmitBack()
            return
          }
          // 数字人合成成功
          const params = {
            video_url: data.video_url,
            title: data.title,
            can_back_last_page: false,
          }
          console.log('product_id', route.query.product_id)
          if (route.query.product_id && route.query.product_id !== '' && route.query.product_id !== 'null') {
            const goodInfo = await getGoodsDetail(route.query.product_id)
            params.good_info = goodInfo
          }
          await openDigitalPeopleVideo({
            ...params,
            clipScene: clipScene.value,
          })
          window.progressController.complete()
          break
        }
        else {
          break
        }
      }
      else {
        showToast(msg)
        await promiseTimeout(2000)
        // onBack()
        onSubmitBack()
        break
      }
    }
    catch (e) {
      console.error(e)
    }
  }
}

async function getGoodsDetail(product_id) {
  try {
    const params = { product_id }
    const {
      data: { data },
    } = await getDetailInfo(params)
    return data
  }
  catch (e) {
    console.log(e)
  }
}

// 从路由参数中获取数字人相关信息
const isDigitalPeople = computed(() => {
  return route.query.is_digital_people === 'true'
})

// 计算所需蝉豆数量
const requiredBeans = computed(() => {
  if (!isDigitalClip.value)
    return 0
  const cost = userStore.getBeanQuantityByCode(DigitalPersonCut) || 0
  return cost * Math.ceil(costTextLength.value / 6)
})

// 消耗描述
const costDesc = computed(() => {
  return `生成数字人预估将会消耗 ${requiredBeans.value} 蝉豆`
})

const onConfirmDigitalPeople = async () => {
  // 数字人手动创作
  if (route.query?.fromPage === 'digital_people_edit' && costTextLength.value > 0) {
    const localData = gls('appVideoData')
    const funcFunc = route.query.type === 'createPeopleSale' ? createTaskPeopleSales : createTaskPeopleLive
    await funcFunc({
      text: localData.oralText,
      material: localData.list,
      font: localData.font,
      listen: localData.listen,
      bgAudio: localData.bgAudio,
      title: localData.title,
      isAudio: localData.isAudio,
      isDigitalPeopleEdit: true,
    })
  }
  else {
    const fetchFunc = route.query.type === 'createPeopleSale' ? createTaskPeopleSales : createTaskPeopleLive
    await fetchFunc(digitalFetchData.value)
  }
}
</script>

<style scoped lang="scss">
.loader {
  position: relative;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(#ee280e, #15a0f7, #6ed15a);
  animation: animate7712 1.2s linear infinite;
}

@keyframes animate7712 {
  0% {
    transform: rotate(0deg) scale(1);
  }
  40% {
    transform: rotate(150deg) scale(1.4);
  }
  60% {
    transform: rotate(200deg) scale(1.2);
  }
  100% {
    transform: rotate(360deg) scale(1);
  }
}

.loader span {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(#15a0f7, #45f780, #ff7424);
}

.loader:after {
  content: '';
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  bottom: 10px;
  border-radius: 50%;
}

.loader span:nth-child(1) {
  filter: blur(5px);
}

.loader span:nth-child(2) {
  filter: blur(10px);
}

.loader span:nth-child(3) {
  filter: blur(25px);
}

.loader span:nth-child(4) {
  filter: blur(50px);
}

/* 添加任务列表容器和过渡动画样式 */
.task-list-container {
  position: relative;
  height: 120px; /* 调整为适当的高度以容纳3个任务项 */
  width: 100%;
  overflow: hidden;
}

.task-item {
  transition: all 0.5s ease;
}

.task-transition-enter-from {
  opacity: 0;
  transform: translateY(30px);
}

.task-transition-leave-to {
  opacity: 0;
  transform: translateY(-30px);
}

.task-transition-leave-active {
  position: absolute;
}
.download-btn {
  background: linear-gradient(90deg, #c2f60e 35.51%, #7affdf 165.31%);
  &:active {
    opacity: 0.8;
  }
}
</style>

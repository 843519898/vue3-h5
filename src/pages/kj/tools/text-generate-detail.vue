<template>
  <div class="min-h-[100vh] bg-[#fff] pb-75" :style="{ '--status-bar-height': `${appStatusHeight}px` }">
    <div
      :style="{ height: `${appStatusHeight}px` }"
      class="fixed left-0 right-0 top-0 w-full bg-#fff"
    />
    <van-config-provider :theme-vars="themeVars">
      <van-nav-bar
        :title="state.isGenerating ? '文案生成中' : '文案详情'"
        :border="false"
        left-arrow
        placeholder
        fixed
        @click-left="backPages(userStore)"
      />
    </van-config-provider>
    <div :style="{ height: `${appStatusHeight}px` }" />
    <div v-if="state.isGenerating" class="h-full">
      <div
        class="box-border h-full w-full flex flex-col items-center border-t-[1px] border-t-[#f2f2f2] border-t-solid pt-100"
      >
        <div class="spinner" />
        <div class="mt-12 text-12 text-[#999]">
          {{ state.stage === 1 ? '商品信息整理中...' : '文案生成中...' }}
        </div>
        <div v-if="state.count > 0" class="mt-12 text-18 text-[#333]">
          {{ state.count }}s
        </div>
        <div
          class="flex-center mt-32 h-40 w-170 rounded-40 text-14 text-[#333] font-600"
          style="border: 1px solid #ccc"
          @click="onCancelGenerate"
        >
          取消生成
        </div>
      </div>
    </div>
    <div v-else>
      <text-expandsion :text="state.titleText" />
      <div class="h-20 w-full bg-[#f4f4f4] -mb-8" />
      <div class="box-border w-full rounded-t-8 bg-[#fff] px-12 pb-12 pt-16">
        <div class="text-12 text-[#999]">
          点击下方文本直接编辑
        </div>
      </div>
      <div class="box-border w-full px-12">
        <div class="rounded-8 bg-[#f8f8f8] py-12">
          <div class="mb-12 pl-12 pr-12">
            <JumpCjCommon :text="state.copywriting" />
          </div>
          <van-field
            v-model="state.copywriting"
            type="textarea"
            placeholder=""
            :autosize="{ minHeight: 255 }"
            class="custom-textarea"
            :class="{ 'transparent-bg': state.isFocus }"
            :disabled="state.isRendering"
            @focus="state.isFocus = true"
            @blur="state.isFocus = false"
            @input="updataText"
          />
        </div>
      </div>
      <div class="pl-15 pr-10 pt-35">
        <div>
          <img src="@cdn?ec96ec216585" class="h-14 w-120">
        </div>
        <div class="mt-15 flex justify-between">
          <div class="flex items-center" @click="changeEvaluate(1)">
            <div class="z-1 h-40 w-40 flex items-center justify-center rounded-full bg-[#F7F8FA]">
              <img v-if="state.evaluateStatus === 1" src="@cdn?b8042b1c2b5a" class="h-32 w-32">
              <img v-else src="@cdn?91e80f486226" class="h-32 w-32">
            </div>
            <div
              class="relative box-border h-32 w-140 flex items-center justify-center rounded-full bg-[#F7F8FA] pl-15 text-12 -left-25"
              :class="[state.evaluateStatus === 1 ? 'text-[#1D2129] font-500' : 'text-[#4E5969]']"
            >
              哇！对我有帮助
            </div>
          </div>
          <div class="flex items-center" @click="changeEvaluate(2)">
            <div class="z-1 h-40 w-40 flex items-center justify-center rounded-full bg-[#F7F8FA]">
              <img v-if="state.evaluateStatus === 2" src="@cdn?7ad088e9f427" class="h-28 w-28">
              <img v-else src="@cdn?b579a6b500d7" class="h-28 w-28">
            </div>
            <div
              class="relative box-border h-32 w-140 flex items-center justify-center rounded-full bg-[#F7F8FA] pl-15 text-12 text-[#4E5969] -left-25"
              :class="[state.evaluateStatus === 2 ? 'text-[#1D2129] font-500' : 'text-[#4E5969]']"
            >
              额～对我没啥用
            </div>
          </div>
        </div>
      </div>
      <div class="safe-padding-bottom pages-foot z-3 flex items-center justify-between bg-[#fff] px-16">
        <div class="flex flex-col items-center pb-9" @click="showBeanPopup = true">
          <img src="@cdn?1f0731659328" class="h-24 w-24">
          <span class="text-12 text-[#4E5969]">重新生成</span>
        </div>
        <div class="pb-9">
          <van-button
            class="add-btn bg-btn"
            round
            color="#007AFF"
            @click="onCopy"
          >
            复制文案
          </van-button>
        </div>
      </div>
    </div>
    <CostBeanPopup
      v-model:show-bean-popup="showBeanPopup"
      title="确定重新生成?"
      confirm-text="立即生成"
      :total-rest-num="0"
      :const-bean="requiredBeans"
      :remaining-downloads="0"
      :cost-desc="costDesc"
      @confirm="reGenerate"
    />
  </div>
</template>

<script setup>
import { backPages, copy2Clipboard } from '@/utils/js-bridge.js'
import { debounce, timeout } from '@/utils/tools.js'
import { chatForGenerateTools, getGenerateTools, stopGenerateTools, updateGenerateText, votesByGenerate } from '@/api/tools.js'
import textExpandsion from './components/text-expandsion.vue'
import JumpCjCommon from './components/jump-cj-common.vue'
import { onBeforeUnmount, onMounted, reactive } from 'vue'
import { showDialog, showToast } from 'vant'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/index.js'
import CostBeanPopup from '@/pages/kj/components/cost-bean-popup.vue'
import { AICopywriting } from '@/pages/kj/enum/code'

const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight

const BE_POINTS_INVITE_CODE = 'bePointsInviteCode'
// 定义Vant组件的主题变量
const themeVars = {
  navBarIconColor: '#525252',
  navBarArrowSize: '20px',
}

const router = useRouter()
const route = useRoute()
const state = reactive({
  titleText: '',
  isOpenTitle: false,
  evaluateStatus: 0, // 评价状态 0未评价 1好评 2差评
  copywriting: '',
  isGenerating: false,
  stage: 1,
  count: 5,
  timer: null,
  txtTimer: null,
  isRendering: false,
  session_id: '',
  next_id: '',
  todayUsage: 0,
  isCanceling: false,
  isFocus: false,
  isDestroyed: false,
})

const showBeanPopup = ref(false)
// 计算所需蝉豆数量
const requiredBeans = computed(() => {
  return userStore.getBeanQuantityByCode(AICopywriting)
})

// 消耗描述
const costDesc = computed(() => {
  return `AI文案将会消耗 ${requiredBeans.value} 蝉豆`
})

onMounted(() => {
  const options = route?.query
  state.todayUsage = Number(options?.todayUsage) ?? 0
  if (options.titleText) {
    state.titleText = `${options?.titleText}` ?? ''
    chatForGenerate()
  }
  else if (options.item) {
    const info = JSON.parse(decodeURIComponent(options?.item))
    state.titleText = info.input ?? ''
    state.copywriting = info.output ?? ''
    state.session_id = info.session_id ?? ''
    state.next_id = info.next_id ?? ''
    state.evaluateStatus = info.evaluate ?? 0
  }
})

onBeforeUnmount(() => {
  state.isDestroyed = true
  if (state.timer) {
    clearTimeout(state.timer)
  }
  if (state.txtTimer) {
    clearTimeout(state.txtTimer)
  }
})

// 请求文本接口
async function chatForGenerate(isRetry = false) {
  try {
    state.isGenerating = true
    state.stage = 1
    state.count = 5
    reduceCount()
    const { data: response } = await chatForGenerateTools({
      text: state.titleText,
    })
    if (response.errCode === 0) {
      state.session_id = response.data
      getGenerate()
    }
    else {
      showToast(response.msg)
    }
  }
  catch (error) {
    console.error('文案生成失败', error)
  }
}

// 轮询获取文本
async function getGenerate() {
  if (!state.isGenerating || state.isCanceling || state.isDestroyed) {
    return
  }
  const pointsObj = {}
  if (localStorage.getItem(BE_POINTS_INVITE_CODE)) {
    pointsObj.invite_code = localStorage.getItem(BE_POINTS_INVITE_CODE)
  }
  const { data: response } = await getGenerateTools({
    session_id: state.session_id,
    ...pointsObj,
  })
  const { errCode, msg, data } = response
  if (errCode === 98776) {
    await timeout(2000)
    getGenerate()
  }
  else if (errCode === 0) {
    state.todayUsage++
    state.isGenerating = false
    clearTimeout(state.timer)
    state.copywriting = ''
    splitText(data?.res)
  }
  else {
    showToast(msg)
    await timeout(2000)
    clearTimeout(state.timer)
    backPages(userStore)
  }
}

// 更新文本
function updataText() {
  debounce(async () => {
    await updateGenerateText({
      session_id: state.session_id,
      text: state.copywriting,
    })
  }, 1000)
}

// 取消生成
function onCancelGenerate() {
  showDialog({
    title: '提示',
    message: '确认要取消文案生成吗?',
    confirmButtonColor: '#007AFF',
  }).then(async () => {
    const { data: response } = await stopGenerateTools({
      session_id: state.session_id,
    })
    if (response?.errCode === 0) {
      state.isCanceling = true
      showToast('取消成功')
      await timeout(500)
      state.isGenerating = false
      backPages(userStore)
    }
  }).catch(() => {
    // Dialog was canceled
  })
}

// 评价
async function changeEvaluate(i) {
  state.evaluateStatus = state.evaluateStatus === i ? 0 : i
  const { data: response } = await votesByGenerate({
    session_id: state.session_id,
    evaluate: state.evaluateStatus,
  })
  if (response?.errCode === 0) {
    showToast('评价成功')
  }
}

// 倒计时
function reduceCount() {
  if (state.count <= 0) {
    if (state.stage === 1) {
      state.stage = 2
      state.count = 30
      reduceCount()
      return
    }
    else {
      clearTimeout(state.timer)
      return
    }
  }
  state.timer = setTimeout(() => {
    state.count--
    reduceCount()
  }, 1000)
}

// 模仿gpt打印效果
function splitText(txt) {
  state.txtTimer = setTimeout(() => {
    if (state.copywriting.length >= txt.length) {
      clearTimeout(state.txtTimer)
      state.isRendering = false
      return
    }
    state.isRendering = true
    state.copywriting = state.copywriting + txt[state.copywriting.length]
    splitText(txt)
  }, 50)
}

function reGenerate() {
  chatForGenerate(true)
  state.evaluateStatus = 0
}
async function onCopy() {
  if (!state.copywriting) {
    showToast('没有内容可复制')
    return
  }
  await copy2Clipboard(state.copywriting, userStore?.env.platform === 'flutter', userStore)
  showToast('文案复制成功')
}
</script>

<style scoped lang="scss">
/* 动态设置固定导航栏的top值 */
:deep(.van-nav-bar--fixed) {
  top: var(--status-bar-height, 0px) !important;
  z-index: 999;
}
.pages-foot {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  padding-top: 9px;
  background-color: #fff;
  border-top: 1px solid #c9cdd4;

  .add-btn {
    width: 128px;
    height: 40px;
    font-size: 14px;
    line-height: 40px;
  }

  .plain-btn {
    color: #007aff;
    background: #fff;
    border: 1px solid #007aff;
  }
}

.flex-center {
  display: flex;
  justify-content: center;
  align-items: center;
}

.custom-textarea {
  :deep(.van-field__control) {
    min-height: 255px; /* Half of 510 */
    color: #333;
    font-size: 13px; /* Half of 26 */
    line-height: 22px; /* Half of 44rpx */
  }

  &.transparent-bg :deep(.van-field__control) {
    background-color: transparent;
  }
}

.spinner {
  display: grid;
  width: 28px; /* Half of 56px */
  height: 28px; /* Half of 56px */
  border: 2px solid #0000; /* Half of 4.5px */
  border-color: #ffcabc #0000;
  border-radius: 50%;
  animation: spinner-e04l1k 1s infinite linear;
}

.spinner::before,
.spinner::after {
  margin: 1px; /* Half of 2.2px */
  border: inherit;
  border-radius: 50%;
  content: '';
  grid-area: 1/1;
}

.spinner::before {
  border-color: #007aff #ffebe3;
  animation: inherit;
  animation-duration: 0.5s;
  animation-direction: reverse;
}

.spinner::after {
  margin: 4.5px; /* Half of 8.9px */
}

@keyframes spinner-e04l1k {
  100% {
    transform: rotate(1turn);
  }
}

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>

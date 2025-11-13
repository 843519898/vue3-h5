<template>
  <div class="safe-padding-bottom text-generate-page">
    <div :style="{ height: `${appStatusHeight}px` }" />
    <GoldenTabs :current="2" />
    <div class="overflow-hidden">
      <div class="relative box-border bg-[#fff] px-12">
        <div
          class="relative box-border w-full rounded-8 bg-#f8f8f8 pb-27 pt-12"
        >
          <van-field
            ref="textareaRef"
            v-model="state.copywriting"
            type="textarea"
            placeholder=""
            :autosize="{ minHeight: 200 }"
            :maxlength="500"
            class="custom-textarea transparent"
            :style="{ lineHeight: '18px', fontSize: '12px', background: '#f8f8f8', padding: '0px 16px' }"
            @blur="onTextBlur"
          />
          <div v-if="state.copywriting.length" class="absolute bottom-6 right-6 text-12 text-[#999]">
            {{ state.copywriting.length }}/500
          </div>
          <div
            v-if="state.showText && !state.copywriting"
            class="absolute bottom-0 left-0 right-0 top-0 p-12 text-13 text-[#999]"
            @click.stop="onClickHover"
          >
            请输入商品名称和卖点，或直接输入商品标题 如<span class="text-#007AFF" @click.stop="onClickText">"妙脆虾片，吃起来脆酥爽口，虾味浓郁，20包只要9块9"</span>
          </div>
        </div>
      </div>
      <div class="flex-center flex-col bg-[#fff] px-12 py-20">
        <van-button
          type="primary"
          round
          class="h-40 w-full rounded-40 text-14 font-600"
          :class="{ 'opacity-50': state.copywriting.length === 0 || state.todayUsage >= 10 }"
          :disabled="state.copywriting.length === 0 || state.todayUsage >= 10"
          color="#1C1C1E"
          @click="generateText"
        >
          <div class="flex items-center justify-center">
            <img src="@cdn?850a013666e0" class="mr-4 h-14 w-14">
            <span class="mr-4 text-#fff">{{ requiredBeans }}</span>
            <span>生成文案</span>
          </div>
        </van-button>
        <!-- <div class="mt-12 text-12 text-[#999] font-400">
          每天免费生成10次/已使用<span class="text-#007AFF">{{ state.todayUsage }}</span>次
        </div> -->
      </div>
      <div class="box-border h-45 w-full flex items-center bg-[#F6F6F6] p-12">
        <span class="text-16 text-[#333] font-600">生成文案记录</span>
        <span class="ml-4 text-12 text-[#999]">({{ state.copywritingList.length }}/30)</span>
        <img src="@cdn?7e19cc927b74" class="ml-4 h-15 w-15" @click="onOpenResidue">
      </div>
      <div v-if="state.copywritingList.length === 0" class="w-full px-12 pt-40 text-center">
        <van-empty
          description="暂无数据"
          image="https://cdn-static.chanmama.com/sub-module/static-file/3/7/41ff90e9b8"
          image-size="80"
        />
      </div>
      <div v-else class="px-12">
        <van-list
          v-model:loading="state.loading"
          :finished="state.finished"
          finished-text="没有更多了"
          loading-text="加载中..."
          @load="onLoadMore"
        >
          <div
            v-for="item in state.copywritingList"
            :key="item.id"
            class="z-3 mb-12 box-border w-full"
            @click="goTextDetail(item)"
          >
            <div class="box-border w-full rounded-8 bg-[#fff] px-12 py-15">
              <div class="line-clamp-1 text-14 text-[#333] font-500">
                {{ item.input }}
              </div>
              <div class="line-clamp-2 mt-8 text-12 text-[#999]">
                {{ item.output }}
              </div>
              <div class="my-12 h-1 w-full bg-[#f1f1f1]" />
              <div class="text-10 text-[#babbbc]">
                生成时间 {{ formatTime(item.created_at) }}
              </div>
            </div>
          </div>
        </van-list>
      </div>
    </div>
  </div>
</template>

<script setup>
import GoldenTabs from './components/golden-tabs.vue'
import { checkGenerateUsage, findAllGenerate } from '@/api/tools.js'
import { checkfilename, formatTime, getCXH5Url } from '@/utils/tools.js'
import { nextTick, onMounted, reactive, ref } from 'vue'
import { showDialog, showToast } from 'vant'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/index.js'
import { openFlutterRouteLink, openKjBeanBuyPopup } from '@/utils/js-bridge'
import { AICopywriting } from '@/pages/kj/enum/code'
import { getBeanBalance } from '@/api/kuai-jian.js'

const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

const textareaRef = ref(null)
const appStatusHeight = userStore.env.statusBarHeight

const state = reactive({
  copywriting: '',
  copywritingList: [],
  todayUsage: 0, // 今日已使用次数
  showText: true,
  page: 1,
  size: 10,
  loading: false,
  finished: false,
  total: 0,
})

// 计算所需蝉豆数量
const requiredBeans = computed(() => {
  return userStore.getBeanQuantityByCode(AICopywriting)
})

onMounted(() => {
  try {
    state.copywriting = decodeURIComponent(route.query?.text ?? '') || ''
    nextTick(() => {
      // 将滚动条回到顶部
      window.scrollTo({
        top: 0,
      })
    })
  }
  catch {
    state.copywriting = decodeURIComponent(checkfilename(route.query?.text ?? '')) || ''
  }
  nextTick(() => {
    // getTodayUsage()
    findAllGenerateData(false)
  })
})

const goToUrl = (path, query = {}) => {
  if (userStore?.env.platform === 'web') {
    router.push({
      path: `/${path}`,
      query,
    })
  }
  else {
    const queryString = Object.entries(query)
      .map(([key, value]) => {
        if (typeof value === 'object') {
          return `${key}=${encodeURIComponent(JSON.stringify(value))}`
        }
        return `${key}=${encodeURIComponent(value)}`
      })
      .join('&')

    const fullUrl = queryString ? `${path}?${queryString}` : path
    openFlutterRouteLink(userStore, `${getCXH5Url()}/h5/${fullUrl}`)
  }
}

function onClickText() {
  state.showText = true
  state.copywriting = '妙脆虾片，吃起来脆酥爽口，虾味浓郁，20包只要9块9'
}

function onTextBlur() {
  state.showText = true
}

function onClickHover() {
  state.showText = false
  // Focus the textarea after a short delay to allow the UI to update
  setTimeout(() => {
    if (textareaRef.value) {
      textareaRef.value.focus()
    }
  }, 50)
}

// 获取今日使用次数
async function getTodayUsage() {
  const { data: response } = await checkGenerateUsage({})
  if (response.code !== 0) {
    return
  }
  state.todayUsage = response.data ?? 0
}

// 获取文案列表，支持分页
async function findAllGenerateData(isLoadMore = false) {
  if (!isLoadMore) {
    // 首次加载或刷新，重置分页参数
    state.page = 1
    state.copywritingList = []
    state.finished = false
  }

  state.loading = true

  try {
    const { data: response } = await findAllGenerate({
      page: state.page,
      size: state.size,
    })

    if (response.code !== 0) {
      state.loading = false
      return
    }

    const list = response.data?.list ?? []
    state.total = response.data?.total ?? 0

    // 追加数据而不是替换
    state.copywritingList = [...state.copywritingList, ...list]

    // 判断是否已加载完全部数据
    state.finished = state.copywritingList.length >= state.total
    state.page++
  }
  catch (error) {
    console.error('加载文案列表失败', error)
  }
  finally {
    state.loading = false
  }
}

// 点击生成文案按钮
async function generateText() {
  if (!state.copywriting) {
    showToast('请输入文案')
    return
  }

  const { data: totalBean } = await getBeanBalance()
  if (+totalBean.total < +requiredBeans.value) {
    showToast('蝉豆余额不足')
    await openKjBeanBuyPopup(userStore)
    return
  }

  goToUrl('kj/text-generate-detail', {
    todayUsage: state.todayUsage,
    titleText: state.copywriting,
  })
}

// 跳转文案详情页
function goTextDetail(item) {
  goToUrl('kj/text-generate-detail', {
    todayUsage: state.todayUsage,
    item: JSON.stringify(item),
  })
}

function onOpenResidue() {
  showDialog({
    title: '功能说明',
    message: '只保存7天30条生成文案记录',
    showCancelButton: false,
    confirmButtonText: '我知道了',
    confirmButtonColor: '#007AFF',
  })
}

// 上拉加载更多
function onLoadMore() {
  if (state.finished) {
    return
  }

  // 调用分页加载函数，传入true表示加载更多而不是刷新
  findAllGenerateData(true)
}
</script>

<style scoped lang="scss">
.text-generate-page {
  width: 100%;
  background: url('~@cdn?18dfb8cd6214');
  background-repeat: no-repeat;
  background-size: 100% 100vh;
  min-height: 100vh;
}

.textarea-border {
  border: 1px solid #e3e4e5;
}

.flex-center {
  display: flex;
  justify-content: center;
  align-items: center;
}

.custom-textarea {
  :deep(.van-field__control) {
    min-height: 200px;
    color: #333;
    font-size: 12px;
  }

  &.transparent {
    :deep(.van-field__control) {
      background-color: transparent;
    }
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

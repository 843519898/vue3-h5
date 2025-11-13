<template>
  <div class="mb-12 box-border w-full flex rounded-8 bg-#fff p-10">
    <!-- 加载状态 -->
    <template v-if="!isDataLoaded">
      <!-- 商品图片骨架屏 -->
      <div class="mr-10 flex shrink-0 items-center justify-center rounded-6 bg-#f0f0f0" :style="imgStyle || { width: '110px', height: '110px' }">
        <van-loading color="#ddd" size="24px" />
      </div>

      <!-- 商品信息骨架屏 -->
      <div class="flex flex-1 flex-col justify-between py-2">
        <!-- 上部信息：标题和价格 -->
        <div>
          <!-- 标题 -->
          <div class="mb-6 h-18 w-90% rounded-2 bg-#f0f0f0" />

          <!-- 价格区域 -->
          <div class="mt-6 flex items-center">
            <div class="mr-6 h-16 w-60 rounded-2 bg-#f0f0f0" />
            <div class="h-16 w-80 rounded-2 bg-#f0f0f0" />
          </div>
        </div>

        <!-- 下部信息：佣金和操作 -->
        <div class="flex items-end justify-between">
          <!-- 佣金信息 -->
          <div class="flex-1">
            <div class="flex items-center">
              <div class="mr-6 h-14 w-70 rounded-2 bg-#f0f0f0" />
            </div>
            <div class="mt-6 flex items-center">
              <div class="mr-5 h-20 w-100 rounded-4 bg-#f0f0f0" />
            </div>
          </div>

          <!-- 按钮 -->
          <div class="h-28 w-80 rounded-20 bg-#f0f0f0" />
        </div>
      </div>
    </template>

    <!-- 实际内容 -->
    <template v-else>
      <img :src="item.cover" class="mr-10 h-100 w-100 shrink-0 cursor-pointer rounded-6" :style="imgStyle" @click="goCXprogram">
      <div class="flex flex-col justify-between">
        <div class="cursor-pointer" @click="goCXprogram">
          <div class="line-clamp-1 text-14 c-#333">
            {{ item.title }}
          </div>
          <div v-if="isShowRecommend" class="mt-6 flex items-center text-12">
            <div
              v-if="item.jx_material_status === 2"
              class="mr-4 h-16 w-44 flex shrink-0 items-center justify-center rounded-2 bg-#f8f8f8 c-#333"
            >
              免费素材
            </div>
            <div v-if="item.author_count" class="mr-4 h-16 flex shrink-0 items-center justify-center rounded-4 bg-#f8f8f8 px-4 c-#999">
              创作灵感{{ item.author_count > 99 ? '99+' : item.author_count }}
            </div>
            <div
              v-if="item.recommend_reason"
              class="h-16 flex items-center rounded-4 bg-#f8f8f8 px-4 c-#999"
            >
              {{ item.recommend_reason.length > 15 ? `${item.recommend_reason.slice(0, 15)}...` : item.recommend_reason }}
            </div>
          </div>
        </div>
        <div class="flex items-end justify-between">
          <div class="flex-1" @click="goCXprogram">
            <div class="flex items-center">
              <div class="num-font-light mr-6 text-14 c-#111">
                ¥<span class="text-14">{{ getNumberShow(item.price / 100) }}</span>
              </div>
              <template v-if="item.day7_volume">
                <div class="mr-3 text-12 c-#999">
                  近7日售
                </div>
                <div class="num-font mr-4 text-12 c-#333 font-600">
                  {{ item.day7_volume > 0 ? getNumberShow(item.day7_volume) : '-' }}
                </div>
              </template>

              <Chart v-if="hasPath(['info30_list'], item)" class="uni-ec-canvas" canvas-id="uni-ec-canvas" :option="setData" :style="{ height: '40px' }" />
            </div>
            <div class="flex items-center">
              <div
                v-if="item.activity_cos_ratio"
                class="mr-6 box-border h-22 flex items-center justify-center whitespace-nowrap rounded-4 from-[#FFABAA] to-[#FF5628] bg-gradient-to-r px-8"
              >
                <span class="whitespace-nowrap text-12 c-#fff">蝉选高佣</span>
                <span class="ml-2 text-12 c-#fff font-500">{{ item.activity_cos_ratio }}%</span>
              </div>
              <div
                v-else
                class="mr-6 h-19 flex items-center justify-center rounded-4 bg-#f8f8f8 px-6 c-#333"
              >
                <span class="mr-2 text-12">公开佣金</span>
                <span class="num-font text-12 font-500">{{ item.cos_ratio }}<span class="text-12">%</span></span>
              </div>
              <div class="h-19 flex items-center justify-center rounded-4 bg-[rgba(255,221,245,0.5)] px-6 c-#eb3d3c">
                <span class="mr-2 text-12 c-#111">赚</span>
                <span class="num-font text-12 font-500"><span class="text-12">¥</span>{{
                  (item.activity_cos_fee || item.cos_fee) / 100
                }}</span>
              </div>
            </div>
          </div>
          <div
            class="add-border flex items-center justify-center rounded-56 bg-#007AFF px-20 py-6 text-12 text-#fff font-600"
            @click.stop="openCase($event)"
          >
            加橱窗
          </div>
        </div>
      </div>
    </template>
    <add-showcase-popup ref="addShowcasePopupRef" />
  </div>
</template>

<script setup>
import { hasPath, takeLast } from 'ramda'
import { echartOption } from './line-chart-option'
import { getCXH5Url, getNumberShow } from '@/utils/tools.js'
import addShowcasePopup from '@/pages/kj/components/dou-showcase-popup.vue'
import { openFlutterRouteLink } from '@/utils/js-bridge'

const props = defineProps({
  item: {
    type: Object,
    default: () => {},
  },
  imgStyle: {
    type: [Object, String],
    default: () => ({}),
  },
})

const { item } = toRefs(props)

const router = useRouter()

// 判断商品数据是否已加载完成
const isDataLoaded = computed(() => {
  return !!item.value && !!item.value.title && item.value.price !== undefined
})

const isShowRecommend = computed(() => {
  return item.value.jx_material_status === 2 || item.value.author_count || item.value.recommend_reason
})

const setData = computed(() => {
  return echartOption(takeLast(7, item.value.info30_list))
})

function goCXprogram() {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/goods-detail?product_id=${props.item.product_id}`)
  }
  else {
    openFlutterRouteLink(userStore, `${getCXH5Url()}/h5/kj/goods-detail?product_id=${props.item.product_id}`)
  }
}

const addShowcasePopupRef = ref()
function openCase(event) {
  event.stopPropagation()
  addShowcasePopupRef.value.onOpen([{ product_id: item.value.product_id }])
}
</script>

<style scoped lang="scss">
.add-border {
  border: 1rpx solid #ff5628;
}

.skeleton-line,
.skeleton-box {
  position: relative;
  overflow: hidden;
  background-color: #f5f5f5;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0) 0%,
      rgba(255, 255, 255, 0.4) 50%,
      rgba(255, 255, 255, 0) 100%
    );
    animation: shimmer 1.5s infinite;
  }
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}
</style>

<template>
  <div v-if="isShowMaterial || isShowModule" class="m-8 rounded-10 bg-#FFF px-15 py-12">
    <div v-if="isShowMaterial">
      <div class="flex items-center text-16 text-#333 font-600">
        蝉选免费素材
        <div class="flex-1" />
        <div class="flex items-center justify-center" @click="onMore">
          <span class="mr-6 text-12 text-#333">更多</span>
          <img src="@cdn?4073d6643bf6" class="h-10 w-6">
        </div>
      </div>
      <div class="flex justify-between pb-20 pt-15">
        <div
          v-for="(item, index) in take(4)(state.materialInfo.covers)"
          :key="index"
          class="relative h-80 w-60 flex-shrink-0 rounded-4 bg-[#F5F5F5]"
        >
          <img :src="item.cover_url" class="h-80 w-60 rounded-4">
          <div class="absolute h-14 w-14 flex items-center justify-center rounded-2 bg-[#000000]" style="bottom: 3px; left: 3px">
            <img v-if="item.material_type === 1" src="@cdn?ab6b4728da2e" class="h-14 w-14">
            <img v-else src="@cdn?6942ddf9694d" class="h-6 w-5">
          </div>
        </div>
        <div class="h-80 w-60 flex flex-shrink-0 flex-col items-center justify-center rounded-4 bg-[#F5F5F5] text-11 text-#666">
          <div>{{ state.materialInfo.video_count }}视频</div>
          <div>{{ state.materialInfo.photo_count }}图片</div>
        </div>
      </div>
    </div>
    <div v-if="isShowHotVideo" class="text-16 text-#333 font-600">
      热门视频
    </div>
    <div v-if="isShowHotVideo" class="mt-15">
      <div v-if="state.hotVideoObj.aweme_info.create_time" class="flex" @click="onDetail">
        <van-image
          :src="state.hotVideoObj.aweme_info.aweme_cover"
          class="h-93 w-75 flex-shrink-0 overflow-hidden rounded-8"
          fit="cover"
        />
        <div class="ml-8 flex-1">
          <div class="flex">
            <div class="must-icon-box hot flex-shrink-0">
              最热
            </div>
            <div class="ellipsis-1 ml-4 text-13 text-#333 font-400 leading-[20px]">
              {{ state.hotVideoObj.aweme_info.aweme_title }}
            </div>
          </div>
          <div class="mt-8 flex items-center justify-between">
            <div class="flex items-center">
              <img
                :src="state.hotVideoObj.author_info.avatar"
                style="border: 1px solid #f2f2f2"
                class="fit-cover h-20 w-20 rounded-full"
              >
              <div class="ellipsis-1 ml-5 w-91 text-12 text-#999 font-400 leading-[20px]">
                {{ state.hotVideoObj.author_info.nickname }}
              </div>
            </div>
            <div class="text-12 text-#999 font-400">
              {{ formatUnixTime(state.hotVideoObj.aweme_info.create_time, 'YYYY/MM/DD') }} 发布
            </div>
          </div>
          <div class="mt-12 flex items-center justify-between">
            <div class="flex">
              <div class="w-65">
                <div class="text-11 text-#999 font-400">
                  总销量
                </div>
                <div class="lh1 mcds-font mt-5 text-14 text-#333">
                  {{ getNumberShow(state.hotVideoObj.product_info.volume) }}
                </div>
              </div>
              <div class="w-65">
                <div class="text-11 text-#999 font-400">
                  总点赞
                </div>
                <div class="mcds-font lh1 mt-5 text-14 text-#333">
                  {{ getNumberShow(state.hotVideoObj.aweme_info.digg_count) }}
                </div>
              </div>
            </div>
            <div v-if="goodsDetail?.tag_list?.some(tag => tag.id === 'custom-39')" class="hot-video-copy" @click.stop="onMasterial(state.hotVideoObj.aweme_info.aweme_id, 1)">
              一键快剪
            </div>
          </div>
        </div>
      </div>
      <div
        v-if="state.hotVideoObj.aweme_info.create_time && state.newVideoObj.aweme_info.create_time"
        class="split-line mb-25 mt-25"
      />
      <div v-if="state.newVideoObj.aweme_info.create_time" class="flex" @click="onDetailNew">
        <van-image
          :src="state.newVideoObj.aweme_info.aweme_cover"
          class="h-93 w-75 flex-shrink-0 overflow-hidden rounded-8"
          fit="cover"
        />
        <div class="ml-9 flex-1">
          <div class="flex">
            <div class="must-icon-box new flex-shrink-0">
              最新
            </div>
            <div class="ellipsis-1 ml-4 text-13 text-#333 font-400 leading-[20px]">
              {{ state.newVideoObj.aweme_info.aweme_title }}
            </div>
          </div>
          <div class="mt-8 flex items-center justify-between">
            <div class="flex items-center">
              <img
                :src="state.newVideoObj.author_info.avatar"
                style="border: 1px solid #f2f2f2"
                class="fit-cover h-20 w-20 rounded-full"
              >
              <div class="ml-5 text-12 text-#999 font-400">
                {{ state.newVideoObj.author_info.nickname }}
              </div>
            </div>
            <div class="text-12 text-#999 font-400">
              {{ formatUnixTime(state.newVideoObj.aweme_info.create_time, 'YYYY/MM/DD') }} 发布
            </div>
          </div>
          <div class="mt-12 flex items-center justify-between">
            <div class="flex">
              <div class="w-65">
                <div class="text-11 text-#999 font-400">
                  总销量
                </div>
                <div class="mcds-font lh1 mt-5 text-14 text-#333">
                  {{ getNumberShow(state.newVideoObj.product_info.volume) }}
                </div>
              </div>
              <div class="w-65">
                <div class="text-11 text-#999 font-400">
                  总点赞
                </div>
                <div class="mcds-font lh1 mt-5 text-14 text-#333">
                  {{ getNumberShow(state.newVideoObj.aweme_info.digg_count) }}
                </div>
              </div>
            </div>
            <div v-if="goodsDetail?.tag_list?.some(tag => tag.id === 'custom-39')" class="hot-video-copy" @click.stop="onMasterial(state.newVideoObj.aweme_info.aweme_id, 1)">
              一键快剪
            </div>
          </div>
        </div>
      </div>
    </div>
    <!--    <div v-if="state.liveList.length > 0" class="text-16 text-#333 font-600" :class="{ mt25: isShowHotVideo }"> -->
    <!--      热门直播 -->
    <!--    </div> -->
    <!--    <div v-if="state.liveList.length > 0" class="mt-15"> -->
    <!--      <div v-for="(item, index) in state.liveList" :key="index"> -->
    <!--        <div class="flex"> -->
    <!--          <van-image :src="item.live_cover" class="h-93 w-75 flex-shrink-0 overflow-hidden rounded-8" fit="cover" /> -->
    <!--          <div class="ml-9 flex-1"> -->
    <!--            <div class="flex"> -->
    <!--              <div class="ellipsis-1 ml-4 text-13 text-#333 font-400 leading-[20px]"> -->
    <!--                {{ item.room_title }} -->
    <!--              </div> -->
    <!--            </div> -->
    <!--            <div class="mt-8 flex items-center justify-between"> -->
    <!--              <div class="flex items-center"> -->
    <!--                <img :src="item.avatar" style="border: 1px solid #f2f2f2" class="fit-cover h-20 w-20 rounded-full"> -->
    <!--                <div class="ellipsis-1 ml-5 w-91 text-12 text-#999 font-400"> -->
    <!--                  {{ item.nickname }} -->
    <!--                </div> -->
    <!--              </div> -->
    <!--              <div class="flex-shrink-0 text-12 text-#999 font-400"> -->
    <!--                {{ formatUnixTime(item.begin_time, 'YYYY/MM/DD') }} 开播 -->
    <!--              </div> -->
    <!--            </div> -->
    <!--            <div class="mt-12 flex items-center justify-between"> -->
    <!--              <div class="flex"> -->
    <!--                <div class="w-85"> -->
    <!--                  <div class="text-11 text-#999 font-400"> -->
    <!--                    讲解时长 -->
    <!--                  </div> -->
    <!--                  <div class="lh1 mt-5 flex items-end"> -->
    <!--                    <div v-if="item.liveM" class="mcds-font text-14 text-#333"> -->
    <!--                      {{ item.liveM }} -->
    <!--                    </div> -->
    <!--                    <div v-if="item.liveM" class="text-10 text-#333"> -->
    <!--                      分 -->
    <!--                    </div> -->
    <!--                    <div class="mcds-font text-14 text-#333"> -->
    <!--                      {{ item.liveS }} -->
    <!--                    </div> -->
    <!--                    <div class="text-10 text-#333"> -->
    <!--                      秒 -->
    <!--                    </div> -->
    <!--                  </div> -->
    <!--                </div> -->
    <!--                <div class="w-85"> -->
    <!--                  <div class="text-11 text-#999 font-400"> -->
    <!--                    总销量 -->
    <!--                  </div> -->
    <!--                  <div class="mcds-font mt-5 text-14 text-#333"> -->
    <!--                    {{ getNumberShow(item.volume) }} -->
    <!--                  </div> -->
    <!--                </div> -->
    <!--              </div> -->
    <!--              <div class="hot-video-copy" @click="onMasterial(item.room_id, 2)"> -->
    <!--                前往观看 -->
    <!--              </div> -->
    <!--            </div> -->
    <!--          </div> -->
    <!--        </div> -->
    <!--        <div v-if="index !== state.liveList.length - 1" class="split-line mb-25 mt-25" /> -->
    <!--      </div> -->
    <!--    </div> -->
  </div>
</template>

<script setup>
import { getProductMaterialBrief, hotAwemes, hotRooms } from '@/api/goods-detail.js'
import { take } from 'ramda'
import { formatUnixTime, getNumberShow } from '@/utils/tools.js'
import { lastNDay, secondToHourMinuteSecond } from '@/utils/date'
import { useUserStore } from '@/stores/index.js'
import { openFlutterRouteLink, openOutLink, openRouteLink } from '@/utils/js-bridge.js'

const props = defineProps({
  goodsDetail: {
    type: Object,
    default: () => {},
  },
  productId: {
    type: String,
    default: () => '',
  },
  productIdOri: {
    type: String,
    default: () => '',
  },
})

const isShowMaterial = computed(() => {
  return state.materialInfo?.covers?.length > 0
})

const router = useRouter()
const userStore = useUserStore()

const state = reactive({
  materialInfo: {
    covers: [],
  },
  liveList: [],
  hotVideoObj: {
    author_info: {},
    aweme_info: {
      create_time: 0,
    },
    product_info: {},
  },
  newVideoObj: {
    author_info: {},
    aweme_info: {
      create_time: 0,
    },
    product_info: {},
  },
})

onMounted(() => {
  nextTick(() => {
    getMaterialListData()
    getHotVideoList()
    getHotLiveList()
  })
})

const isShowModule = computed(() => {
  return (
    state.liveList.length > 0
    || !!state.hotVideoObj.aweme_info.create_time
    || !!state.newVideoObj.aweme_info.create_time
  )
})

const isShowHotVideo = computed(() => {
  return !!state.hotVideoObj.aweme_info.create_time || !!state.newVideoObj.aweme_info.create_time
})

const onDetail = () => {
  openOutLink(userStore, `https://m.douyin.com/share/video/${state.hotVideoObj.aweme_info.aweme_id}`)
}

const onDetailNew = () => {
  openOutLink(userStore, `https://m.douyin.com/share/video/${state.newVideoObj.aweme_info.aweme_id}`)
}

const getMaterialListData = async () => {
  try {
    const {
      data: { data },
    } = await getProductMaterialBrief({
      product_id: props.productId,
    })
    state.materialInfo = data
  }
  catch (e) {
    console.log(e)
  }
}

const getHotVideoList = async () => {
  const {
    data: { data, errCode },
  } = await hotAwemes({
    product_id: props.productId,
  })
  if (!errCode) {
    state.hotVideoObj = data.hottest
    state.newVideoObj = data.newest
  }
}

const getHotLiveList = async () => {
  const start_date = lastNDay(30)[0]
  const end_date = lastNDay(30)[1]
  const {
    data: { data, errCode },
  } = await hotRooms({
    product_id: props.productId,
    start_date,
    end_date,
    order_column: 'amount',
  })
  if (!errCode) {
    liveOpera(data)
  }
}

const liveOpera = (data) => {
  if (!data.first_hot.room_id)
    return false
  const firstObjtimes = secondToHourMinuteSecond(data.first_hot.introduce_duration, false)
  const { first_total } = data
  const list = [
    {
      ...data.first_hot,
      liveH: firstObjtimes.h,
      liveM: firstObjtimes.m,
      liveS: firstObjtimes.s,
      total: first_total,
    },
  ]
  if (data.snd_hot.room_id) {
    const secondObjimes = secondToHourMinuteSecond(data.snd_hot.introduce_duration, false)
    const { snd_total } = data
    list.push({
      ...data.snd_hot,
      liveH: secondObjimes.h,
      liveM: secondObjimes.m,
      liveS: secondObjimes.s,
      total: snd_total,
    })
  }
  state.liveList = list || []
}

const onMasterial = (aweme_id) => {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/loading?aweme_id=${aweme_id ?? ''}`)
  }
  else {
    openRouteLink(userStore, `kjFlutter://loading?aweme_id=${aweme_id ?? ''}&clipScene=VideoCut&product_id=${props.productIdOri}`)
  }
}

const onMore = () => {
  // openRouteLink(userStore, `/Materials`)
  openFlutterRouteLink(userStore, `/Materials`)
  // openRouteLink(userStore, `kjapp://wxmini?path=/pagesA/query/index?searchType=1&keyword=${encodeURIComponent(props.goodsDetail.product_id_ori)}&id=gh_31dc613661b0`)
}
</script>

<style lang="scss" scoped>
.must-icon-box {
  width: 34px;
  height: 17px;
  font-family: PingFangSC-Regular, 'PingFang SC';
  font-size: 10px;
  font-weight: 400;
  line-height: 17px;
  text-align: center;
  border-radius: 4px;

  &.hot {
    color: #ff5550;
    background: #ffecea;
  }

  &.new {
    color: #08a07f;
    background: #c6f3eb;
  }
}

.hot-video-copy {
  height: 28px;
  padding: 0 10px;
  font-size: 12px;
  font-weight: 500;
  line-height: 28px;
  color: #fff;
  text-align: center;
  background: #1c1c1e;
  border-radius: 14px;
}

.split-line {
  height: 1px;
  background: #f1f1f1;
}
</style>

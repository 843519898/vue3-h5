<template>
  <div class="material-item" @click.stop="onClickItem(item)">
    <div class="image-container">
      <van-image
        :src="solveCdnImgUrlResize(200, item.video_cover_url)"
        width="90px"
        height="130px"
        radius="12px"
        class="cover-image"
      />
      <div class="image-bottom">
        <template v-if="currentType === 0">
          {{ item.video_count > 0 ? `${item.video_count}个视频` : '0个视频' }}
        </template>
        <template v-else-if="currentType === 1">
          {{ item.photo_count > 0 ? `${item.photo_count}张图片` : '0张图片' }}
        </template>
        <template v-else>
          {{ item.video_count > 0 ? `${item.video_count}个视频 ` : ''
          }}{{ item.photo_count > 0 ? `${item.photo_count}张图片 ` : '' }}
        </template>
      </div>
      <div v-if="item.download_permission !== 1" class="image-top">
        {{ formatTime(item.download_start_time, 'MM.DD') }} 发布
      </div>
      <div
        v-if="isHasMaterialBelong"
        class="material-tag" :class="[
          item.material_belong === 1 ? 'orange-tag' : 'green-tag',
        ]"
      >
        <span>{{ item.material_belong === 1 ? '蝉选原创' : '商家自制' }}</span>
      </div>
    </div>
    <div class="content-container">
      <div class="product-section" @click.stop="onClickGoods(item)">
        <div class="product-info">
          <van-image
            :src="formatProductImage(item)"
            width="44px"
            height="44px"
            radius="4px"
            class="product-image"
          />
          <div class="product-details">
            <div class="product-title">
              {{ formatProductTitle(item) }}
            </div>
            <div class="product-price flex items-center">
              ¥<span>{{ formatPrice(item) }}</span>
            </div>
          </div>
        </div>
        <div class="commission-info mt-6">
          <div v-if="formatCommissionRate(item)" class="commission-tag mr-4 border-0.5 border-#FF6B15 border-style-solid bg-[#FFF5ED] text-11 text-#FF6B15">
            <!-- {{ item.product_info?.jx_status === 2 ? '高佣' : '公开' }} -->
            高佣
            <span class="ml-2 text-11 text-#FF6B15 font-bold">
              {{ formatCommissionRate(item) }}%
            </span>
          </div>
          <div v-if="formatCommissionAmount(item) !== '0.00'" class="commission-tag border-0.5 border-#FF4F4F border-style-solid bg-[#FFEFEF] text-11 text-#FF4F4F">
            赚
            <span class="ml-2 text-11 text-#FF4F4F font-bold">
              ¥{{ formatCommissionAmount(item) }}
            </span>
          </div>
        </div>
      </div>
      <div class="action-section">
        <div
          v-if="item.download_permission === 1 || item.download_permission === 4"
          class="countdown-container"
        >
          <div class="countdown-text">
            <van-count-down
              :time="forMartTime(item)"
              format="HH:mm:ss"
              class="countdown-timer"
              @finish="onFinishTime"
            />
            <span class="countdown-label">后开放下载</span>
          </div>
          <div
            class="subscribe-button"
            :class="{ subscribed: item.subscribe_status === 1 }"
            @click.stop="onSubscribe(item)"
          >
            {{ item.subscribe_status === 1 ? '已订阅' : '订阅' }}
          </div>
        </div>
        <div v-else class="download-section">
          <div class="author-avatars flex flex-col">
            <div class="avatar-list">
              <div
                v-for="(itemImg, index) in item.lingqu_authors"
                :key="index"
                class="avatar-item"
                :style="{
                  transform: `translateX(${-index * 10}px)`,
                  zIndex: 100 - index,
                }"
              >
                <van-image
                  :src="solveCdnImgUrlResize(40, itemImg.avatar)"
                  width="20px"
                  height="20px"
                  radius="50%"
                />
              </div>
            </div>
            <span
              v-if="item.lingqu_authors.length !== 0"
              class="author-count"
            >
              {{ item.lingqu_author_count }}个达人已领取
            </span>
          </div>
          <div
            v-if="item.lingqu_status === 2"
            class="download-button"
          >
            <span>下载</span>
          </div>
          <div
            v-if="item.lingqu_status === 1"
            class="download-button"
          >
            <span>已下载</span>
          </div>
          <div
            v-if="item.lingqu_status === 3"
            class="download-button disabled"
          >
            <span>不可下载</span>
            <div class="disabled-overlay" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { hasPath } from 'ramda'
import { useUserStore } from '@/stores'
import { formatTime, getCXH5Url, solveCdnImgUrlResize } from '@/utils/tools'
import { openFlutterRouteLink } from '@/utils/js-bridge'
import { getHasSubscribe, setMasterialSubscribe } from '@/api/material'
import { showConfirmDialog, showToast } from 'vant'

const props = defineProps({
  item: {
    type: Object,
    default: () => ({}),
  },
  isHasMaterialBelong: {
    type: Boolean,
    default: true,
  },
  currentType: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['onFinishTime', 'onResetPage', 'onClickDetail', 'onOpenPopup'])
const router = useRouter()
const userStore = useUserStore()

// 计算属性
const token = computed(() => userStore.token)
const userInfo = computed(() => userStore.info)

function formatProductImage(item) {
  return hasPath(['product_info', 'cover'], item) ? solveCdnImgUrlResize(84, item.product_info.cover) : ''
}

function formatProductTitle(item) {
  return hasPath(['product_info', 'title'], item) ? item.product_info.title : '--'
}

function formatPrice(item) {
  if (hasPath(['product_info', 'price'], item)) {
    return item.product_info.jx_status === 2
      ? (item.product_info.activity_price / 100).toFixed(2)
      : (item.product_info.price / 100).toFixed(2)
  }
  return '--'
}

function formatCommissionRate(item) {
  return item.product_info?.jx_status === 2
    ? item.product_info.activity_cos_ratio
    : item.product_info.cos_ratio
}

function formatCommissionAmount(item) {
  return item.product_info?.jx_status === 2
    ? (item.product_info.activity_cos_fee / 100).toFixed(2)
    : (item.product_info.cos_fee / 100).toFixed(2)
}

function forMartTime({ download_start_time }) {
  if (download_start_time) {
    const timestamp = Date.now()
    const startTime = new Date(download_start_time).getTime()
    return Math.max(0, startTime - timestamp)
  }
  return 0
}

// 事件处理方法
async function onSubscribe({ subscribe_status, tg_id, product_id, material_id }) {
  if (subscribe_status === 1) {
    // 已订阅状态，提示是否取消订阅
    try {
      showConfirmDialog({
        title: '订阅通知',
        message: '是否取消订阅消息',
        confirmButtonColor: '#00c6a5',
      }).then(async () => {
        try {
          const response = await setMasterialSubscribe({
            tg_id,
            wx_status: 2,
          })
          const { data, errCode, errMsg } = response.data

          if (errCode !== 0) {
            showToast(errMsg)
            return
          }

          showToast('取消订阅成功')
          emit('onResetPage')
        }
        catch (e) {
          console.error(e)
        }
      })
    }
    catch (err) {
      console.error('Dialog error:', err)
    }
  }
  else {
    // 未订阅状态，提示是否订阅
    try {
      showConfirmDialog({
        title: '订阅通知',
        message: '订阅后，您将第一时间收到推送视频开放下载消息',
        confirmButtonColor: '#00c6a5',
      }).then(async () => {
        try {
          const response = await getHasSubscribe()
          const { data, errMsg, errCode } = response.data
          if (!errCode) {
            if (data.hasUnionId === false) {
              const confirmResult = await showConfirmDialog({
                message: '你还未进行微信授权登录，请先退出登录使用微信授权登录',
                confirmButtonText: '去登录',
              })

              if (confirmResult) {
                await confirmOut()
              }
              return
            }
            else if (data.step === 1) {
              emit('onOpenPopup')
              return
            }
          }

          const subscribeResponse = await setMasterialSubscribe({
            tg_id,
            wx_status: 1,
          })

          const { errCode: subErrCode, errMsg: subErrMsg } = subscribeResponse.data

          if (subErrCode !== 0) {
            showToast(subErrMsg)
            return
          }

          showToast('订阅成功')
          emit('onResetPage')
        }
        catch (e) {
          console.error(e)
        }
      })
    }
    catch (err) {
      console.error('Dialog error:', err)
    }
  }
}

// 点击商品详情方法
async function onClickItem(item) {
  try {
    emit('onClickDetail', item)
  }
  catch (e) {
    console.error(e)
  }
}

// 点击商品详情方法
function onClickGoods({ material_id, product_id, product_info }) {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/goods-detail?product_id=${product_id}`)
  }
  else {
    openFlutterRouteLink(userStore, `${getCXH5Url()}/h5/kj/goods-detail?product_id=${product_id}`)
  }
}

// 倒计时结束回调
function onFinishTime() {
  emit('onFinishTime', props.item)
}
</script>

<style lang="scss" scoped>
.material-item {
  margin-bottom: 12px;
  padding: 12px;
  background-color: #fff;
  border-radius: 18px;
  display: flex;
}

.image-container {
  position: relative;
  width: 90px;
  height: 130px;
  flex-shrink: 0;
}

.cover-image {
  width: 100%;
  height: 100%;
}

.image-bottom {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 10;
  height: 38px;
  padding-left: 8px;
  display: flex;
  align-items: center;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000 100%);
  border-radius: 8px;
  opacity: 0.8;
  color: #fff;
  font-size: 10px;
}

.image-top {
  position: absolute;
  top: 4px;
  left: 4px;
  z-index: 10;
  height: 20px;
  padding: 0 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  border-radius: 10px;
  color: #fff;
  font-size: 10px;
  font-weight: 400;
  white-space: nowrap;
  min-width: fit-content;
}

.material-tag {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 10;
  width: 22px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  border-radius: 0 8px 0 0;
  line-height: 12px;

  span {
    color: #fff;
    font-size: 10px;
    font-weight: 500;
  }
}

.orange-tag {
  background-color: #ff5628;
}

.green-tag {
  background-color: #00c6a5;
}

.content-container {
  margin-left: 8px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1;
  min-width: 0; /* 防止flex子项超出容器 */
  width: calc(100% - 8px); /* 减去margin-left的值 */
  overflow: hidden; /* 确保内容不会溢出 */
}

.product-section {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-info {
  display: flex;
}

.product-image {
  flex-shrink: 0;
}

.product-details {
  margin-left: 5px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0; /* 防止flex子项超出容器 */
  width: calc(100% - 8px); /* 减去margin-left的值 */
  overflow: hidden; /* 确保内容不会溢出 */
}

.product-title {
  color: #333;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  display: inline-block;
  line-height: 1;
}

.product-price {
  color: #333;
  font-size: 14px;
  font-weight: 600;
}

.commission-info {
  display: flex;
  justify-content: start;
}

.commission-tag {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 18px;
  padding: 0px 4px;
  border-radius: 4px;
  font-weight: normal;
  word-break: keep-all;
}

.action-section {
  width: 100%;
  margin-top: 24px;
}

.countdown-container {
  height: 32px;
  background: #f6f6f6;
  border-radius: 32px;
  display: flex;
  align-items: center;
  padding-left: 12px;
  justify-content: space-between;
  overflow: hidden;
}

.countdown-text {
  display: flex;
  align-items: center;
  font-size: 12px;
}

.countdown-timer {
  font-size: 12px;
  font-weight: 400;
  color: #636366;
}

.countdown-label {
  margin-left: 4px;
  font-size: 10px;
  color: #333;
}

.subscribe-button {
  width: 52px;
  height: 32px;
  background: rgba(0, 122, 255, 0.1);
  border-radius: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #007aff;
  font-weight: 500;
  font-size: 14px;
  flex-shrink: 0;
}

.download-section {
  display: flex;
  width: 100%;
  position: relative;
}

.author-avatars {
  display: flex;
  align-items: flex-end;
  position: relative;
}

.avatar-list {
  display: flex;
  align-items: flex-end;
  min-width: 10px;
}

.avatar-item {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background-color: #fff;
  border-radius: 50%;
  width: 25px;
  height: 25px;
}

.author-count {
  font-size: 10px;
  color: #636366;
  position: relative;
  white-space: nowrap;
  margin-top: 2px;
  left: -8px;
}

.download-button {
  height: 32px;
  background-color: #1c1c1e;
  border-radius: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #fff;
  font-weight: 500;
  position: relative;
  margin-left: auto;
  margin-right: 10px;
  padding: 0 15px;
}

.disabled {
  position: relative;
}

.disabled-overlay {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  opacity: 0.5;
  background-color: #fff;
}
</style>

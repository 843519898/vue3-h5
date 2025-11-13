<template>
  <div class="goods-item" @click="gotoDetail">
    <div class="item-container">
      <div class="image-container">
        <van-image
          :src="item.aweme_info.aweme_cover"
          width="120px"
          height="160px"
          radius="8px"
        />
        <div class="video-info-box">
          <van-icon name="play-circle-o" class="play-icon" />
          <div class="duration">
            {{ sec2Time(item.aweme_info.duration) }}
          </div>
        </div>
      </div>
      <div class="content-container">
        <div class="title-box">
          {{ item.aweme_info.aweme_title }}
        </div>
        <div class="author-info">
          <div class="author-name">
            {{ item.author_info.nickname }}
          </div>
          <div class="follower-count">
            粉丝{{ getNumberShow(item.author_info.follower_count) }}
          </div>
        </div>
        <div class="stats-container">
          <div
            class="stat-item"
            :class="{
              'margin-right-small':
                !isWhiteUser
                && item.aweme_info.product_volume_value
                && item.aweme_info.product_volume_value.length > 5,
            }"
          >
            <div class="stat-label">
              销量
            </div>
            <div class="stat-value">
              {{
                isWhiteUser ? getNumberShow(item.aweme_info.product_volume) : item.aweme_info.product_volume_value
              }}
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-label">
              点赞
            </div>
            <div class="stat-value">
              {{ getNumberShow(item.aweme_info.digg_count) }}
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-label">
              评论
            </div>
            <div class="stat-value">
              {{ getNumberShow(item.aweme_info.comment_count) }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div
      v-if="item.product_info.title.length > 0"
      class="product-info"
      @click.stop="gotoProductDetail"
    >
      <van-icon name="shopping-cart-o" class="product-icon" />
      <div class="product-title">
        {{ item.product_info.title }}
      </div>
      <van-icon name="arrow" class="arrow-icon" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores'
import { getNumberShow, sec2Time } from '@/utils/tools'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const router = useRouter()
const userStore = useUserStore()

// 计算属性
const isWhiteUser = computed(() => userStore.isWhiteUser)

// 方法
function gotoDetail() {
  router.push(`/kj/material-detail?aweme_id=${props.item.aweme_info.aweme_id}`)
}

function gotoProductDetail() {
  router.push(`/kj/goods-detail?product_id=${props.item.product_info.promotion_id}`)
}
</script>

<style scoped lang="scss">
.goods-item {
  position: relative;
  z-index: 2;
  padding: 12px;
  background-color: #fff;
  border-radius: 12px;
  margin-top: 12px;
}

.item-container {
  width: 100%;
  display: flex;
}

.image-container {
  position: relative;
  width: 120px;
  height: 160px;
}

.video-info-box {
  position: absolute;
  bottom: 6px;
  left: 6px;
  width: 108px;
  height: 32px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 6px;
}

.play-icon {
  color: #fff;
  font-size: 16px;
}

.duration {
  color: #fff;
  font-size: 12px;
}

.content-container {
  margin-left: 8px;
  flex: 1;
  width: 0;
}

.title-box {
  color: #333;
  font-size: 16px;
  font-weight: 600;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.author-info {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
}

.author-name {
  color: #666;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.follower-count {
  color: #666;
  font-size: 13px;
  margin-left: 12px;
}

.stats-container {
  display: flex;
  align-items: center;
  margin-top: 52px;
}

.stat-item {
  flex: 1;
}

.margin-right-small {
  margin-right: 5px;
}

.stat-label {
  color: #666;
  font-size: 12px;
}

.stat-value {
  color: #333;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.product-info {
  width: 100%;
  height: 36px;
  background: rgba(254, 182, 125, 0.1);
  border-radius: 8px;
  margin-top: 12px;
  display: flex;
  align-items: center;
}

.product-icon {
  margin-left: 10px;
  margin-right: 10px;
  font-size: 16px;
  color: #ff5628;
}

.product-title {
  flex: 1;
  box-sizing: border-box;
  padding-right: 5px;
  color: #333;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.arrow-icon {
  margin-right: 6px;
  font-size: 14px;
  color: #333;
}
</style>

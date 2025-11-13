<template>
  <div v-if="state.total !== 0" class="m-8 rounded-10 bg-#FFF px-15 py-12">
    <div class="flex justify-between" @click="toEvaluateDetails">
      <div class="text-16 text-#333 font-600">
        商品评价({{ state.total }})
      </div>
      <van-icon name="arrow" color="#000000" class="title-arrow" />
    </div>
    <div class="text-12">
      <cx-empty v-if="state.dataList.length === 0" title="暂无评价" />
      <template v-else>
        <div v-for="(item, index) in state.dataList" :key="index" class="mt-11">
          <div class="flex items-center">
            <div class="image-avater flex items-center justify-center">
              <!-- 头像 -->
              <van-image :src="item.user_image" class="h-36 w-36" fit="cover" round />
            </div>
            <div class="ml-5 text-11 text-#999">
              {{ item.user_name }}
            </div>
          </div>
          <div class="mt-10 text-14 text-#333">
            {{ item.context }}
          </div>
          <div v-if="item.images?.length > 0" class="image-list mt-10">
            <van-image
              v-for="(img, indexImg) in take(4)(item.images)"
              :key="indexImg"
              class="evaluate-img"
              fit="cover"
              :src="img.url"
            >
              <template #error>
                <div class="text-12">
                  加载失败
                </div>
              </template>
            </van-image>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { commentsList } from '@/api/goods-detail.js'
import { take } from 'ramda'
import { getCXH5Url } from '@/utils/tools.js'

const props = defineProps({
  productId: {
    type: String,
    default: () => '',
  },
})

const state = reactive({
  dataList: [],
  total: 0,
})

onMounted(() => {
  getComment()
})

const getComment = async () => {
  try {
    const {
      data: { data },
    } = await commentsList({ product_id: props.productId })
    state.total = data.length
    state.dataList = take(1)(data)
  }
  catch (e) {
    console.log(e)
  }
}

const toEvaluateDetails = () => {
  window.location.href = `${getCXH5Url()}/goods/evaluate?product_id=${props.productId}`
}
</script>

<style scoped>
.title-arrow {
  display: flex;
  margin-left: 4px;
  font-size: 16px;
  opacity: 0.5;
  transform: scale(0.5);
  align-items: center;
  justify-content: center;
}

.image-avater {
  width: 36px;
  height: 36px;
  overflow: hidden;
  border-radius: 50%;

  ::v-deep .van-image {
    width: 16px;
    height: 16px;
  }
}

.image-list {
  display: grid;
  overflow: hidden;
  border-radius: 12px;
  grid-template-columns: repeat(4, 1fr);
  grid-gap: 10px;
}

.evaluate-img {
  width: 100%;
  height: 80px;
  overflow: hidden;
  border-radius: 6px;
}
</style>

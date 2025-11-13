<template>
  <div v-if="state.topicList.length > 0" class="m-8 rounded-10 bg-#FFF px-15 py-12">
    <div class="mt-15 text-16 text-#333 font-600">
      热门话题TOP10
    </div>
    <div class="mt-20">
      <table class="cx-table">
        <tbody>
          <tr>
            <th>话题名称</th>
            <th>关联视频</th>
            <th>占比</th>
          </tr>
          <tr v-for="(item, index) in state.topicList" :key="index" class="cx-table-body">
            <td>
              <div class="ellipsis-1 topic10-title">
                {{ item.text }}
              </div>
            </td>
            <td>{{ getNumberShow(item.aweme_count) }}</td>
            <td>
              <van-progress
                class="topic10-progress"
                :percentage="item.rate * 100"
                :show-pivot="false"
                color="#19be6b"
                track-color="#ECEDEE"
              />
              <span class="ml-5">{{ Math.round(item.rate * 100) }}%</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { getHotTopic } from '@/api/goods-detail.js'
import { getNumberShow } from '@/utils/tools.js'

const props = defineProps({
  productId: {
    type: String,
    default: () => '',
  },
})

const state = reactive({
  topicList: [],
})

onMounted(() => {
  getGetTopic()
})

const getGetTopic = async () => {
  try {
    const {
      data: { data },
    } = await getHotTopic({
      product_id: props.productId,
    })
    state.topicList = data
  }
  catch (e) {
    console.log(e)
  }
}
</script>

<style scoped>
.topic10-title {
  width: 75px;
}

.topic10-progress {
  width: 45px;
  height: 8px;
  overflow: hidden;
  border-radius: 8px;
}
</style>

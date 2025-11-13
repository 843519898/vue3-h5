<template>
  <div v-if="state.hotPersonList.length > 0" class="m-8 rounded-10 bg-#FFF px-15 py-12">
    <div class="text-16 text-#333 font-600">
      30天热推达人
    </div>
    <div class="mt20">
      <table class="cx-table">
        <tbody>
          <tr>
            <th>达人名称</th>
            <th>预估销量</th>
            <th>预估销售额</th>
          </tr>
          <tr v-for="(item, index) in state.hotPersonList" :key="index" class="cx-table-body">
            <td>
              <img :src="item.avatar" class="fit-cover h-22 w-22 rounded-full">
              <div class="ellipsis-1 ml-3 w-75">
                {{ item.nickname }}
              </div>
            </td>
            <td>{{ getNumberShow(item.volume) }}</td>
            <td>{{ getNumberShow(keepTwoFloat(item.amount)) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { getIntelligentPerson } from '@/api/goods-detail.js'
import { lastNDay } from '@/utils/date.js'
import { getNumberShow, keepTwoFloat } from '@/utils/tools.js'

const props = defineProps({
  productId: {
    type: String,
    default: () => '',
  },
})

const state = reactive({
  hotPersonList: [],
})

onMounted(() => {
  getIntelligentPersonApi()
})

const getIntelligentPersonApi = async () => {
  try {
    const { start_date, end_date } = {
      start_date: lastNDay(30)[0],
      end_date: lastNDay(30)[1],
    }
    const {
      data: { data },
    } = await getIntelligentPerson({
      product_id: props.productId,
      start_date,
      end_date,
    })
    state.hotPersonList = data.list ?? []
  }
  catch (e) {
    console.log(e)
  }
}
</script>

<style scoped>

</style>

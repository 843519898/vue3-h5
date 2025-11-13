<template>
  <div>
    <div class="flex justify-center">
      <img src="@cdn?26333195d98c" class="h-27">
    </div>
    <div class="relative mt-16 h-106 rounded-12 from-#6C78FF to-#96CAFD bg-gradient-to-r p-16">
      <img src="@cdn?a34d2f7d9a00" class="absolute right-0 top-0 h-106">
      <div class="pt-8">
        <span class="text-12 text-#FFF font-300">可提现金额</span>
      </div>
      <div class="mt-10 flex items-center justify-between">
        <div class="flex items-center">
          <span class="relative mr-4 text-14 text-#FFF font-600 -bottom-3">¥</span>
          <span class="num-font text-24 text-#FFF font-600">{{ withdrawable_amount }}</span>
        </div>
        <div class="relative z-10 h-28 w-80 flex items-center justify-center rounded-full bg-#1C1C1E text-12 text-#FFF font-500" @click="onCode">
          立即提现
        </div>
      </div>
    </div>
    <div v-if="list.length !== 0" class="mt-16 overflow-hidden rounded-12 bg-#FFF">
      <div class="h-40 flex items-center bg-#E7F2FE text-12 text-#1C1C1E">
        <div class="flex-1 pl-8">
          邀请好友
        </div>
        <div class="w-77 flex-shrink-0 pl-8">
          注册时间
        </div>
        <div class="w-77 flex-shrink-0 pl-8">
          付费时间
        </div>
        <div class="w-80 flex flex-shrink-0 justify-end pr-8">
          付费金额
        </div>
      </div>
      <div class="h-230 overflow-y-auto">
        <van-list
          v-model:loading="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="onLoad"
        >
          <div v-for="item in list" :key="item" class="h-38 flex items-center border-b-1 border-#F2F3F5 border-b-solid text-10 text-#636366">
            <div class="flex-1 pl-8">
              {{ item.user_id }}
            </div>
            <div class="w-77 flex-shrink-0 pl-8">
              {{ item.register_time }}
            </div>
            <div class="w-77 flex-shrink-0 pl-8">
              {{ item.paid_time }}
            </div>
            <div class="w-80 flex flex-shrink-0 justify-end pr-8">
              ¥{{ item.amount || '-' }}
            </div>
          </div>
        </van-list>
      </div>
    </div>
    <div v-else class="flex flex-col items-center pb-40 pt-56">
      <img src="@cdn?c4450d54d69c" class="h-80 w-80 rounded-full">
      <div class="mt-12 text-12 text-#86909C">
        暂无记录，快去分享赚返现
      </div>
    </div>
    <CodePopup ref="codePopupRef" />
  </div>
</template>

<script setup>
import CodePopup from '@/pages/kj/login/components/code-popup.vue'
import { getPromotionsCode, getPromotionsInvitations } from '@/api/kuai-jian.js'

const list = ref([])
const loading = ref(false)
const finished = ref(false)
const codePopupRef = ref()
const withdrawable_amount = ref()
const pageInfo = reactive({
  page: 1,
  size: 10,
  total_pages: 0,
})

onMounted(() => {
  onLoad()
  getApiCode()
})

const onLoad = async () => {
  await getApiList()
}

const getApiCode = async () => {
  const { data: { data } } = await getPromotionsCode()
  withdrawable_amount.value = data?.withdrawable_amount ?? ''
}

const getApiList = async () => {
  try {
    loading.value = true
    const { data: { data } } = await getPromotionsInvitations({
      page: pageInfo.page,
      size: pageInfo.size,
    })
    list.value.push(...data?.list)
    if (data?.total_pages <= pageInfo.page || data?.total_pages === 0) {
      finished.value = true
      return
    }
    pageInfo.page++
  }
  catch (e) {
    finished.value = true
    console.log(e)
  }
  finally {
    loading.value = false
  }
}

const onCode = () => {
  codePopupRef.value.onOpen('扫码添加客服提现')
}
</script>

<style scoped lang="scss">

</style>

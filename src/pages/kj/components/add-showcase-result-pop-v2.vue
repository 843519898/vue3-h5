<template>
  <div>
    <van-popup v-model:show="state.show" position="bottom" round safe-area-inset-bottom>
      <div class="relative pl-16 pr-16 pt-16">
        <div class="relative pb-30">
          <!-- 头部 -->
          <img src="@cdn?0ab140cda14f" class="absolute right-0 top-0 h-16 w-16" alt="" @click="onClose">
          <!-- 多商品失败 -->
          <div v-if="state.failProductList.length > 1">
            <div class="text-center text-17 text-[#333] font-600">
              添加橱窗失败
            </div>
            <div class="relative mt-16 w-full flex overflow-y-auto">
              <div
                v-for="item in state.failProductList"
                :key="item.product_id"
                class="product-item"
                :class="{ check: item.product_id_enc === state.currentProductId }"
                @click="productChoose(item)"
              >
                <div class="br-12 pb-12 pl-12 pr-12 pt-10">
                  <div class="justify-content-center flex">
                    <img :src="item.product_cover" class="block h-56 w-56 rounded-8" alt="">
                  </div>
                  <div class="ellipsis-2 activity-table mt-5 text-align-center text-12">
                    {{ item.product_name }}
                  </div>
                </div>
              </div>
            </div>
            <div class="mb-20 mt-20 h-1 w-full bg-[#f1f1f1]" />
          </div>
          <!-- 部分成功部分黑白 -->
          <div v-if="state.currentSuccessList.length > 0" class="align-items-center flex">
            <div class="text-14 text-[#333]">
              商品已添加橱窗至
            </div>
            <div class="ml-10 flex">
              <div v-for="(item, index) in state.currentSuccessList" :key="index" class="success-icon" :style="[iconNumClass(index)]">
                <img :src="item.info.avatar_medium" class="block h-24 w-24 rounded-full" alt="">
              </div>
            </div>
          </div>
          <!-- 单商品全部失败 -->
          <div v-if="state.currentSuccessList.length === 0 && state.failProductList.length === 1">
            <div class="flex justify-center">
              <img src="@cdn?6076f56cf21b" class="block h-100 w-100" alt="">
            </div>
            <div class="mt-16 flex items-center justify-center text-22 c-#333 font-600">
              添加橱窗失败
            </div>
            <div class="mt-2 flex items-center justify-center text-12 c-#999">
              建议调整后重试
            </div>
          </div>
          <div v-if="state.failProductList.length <= 1" class="mt-20 h-1 w-full bg-[#f1f1f1]" />
          <!-- 达人错误区域 -->
          <div
            v-if="
              state.failProductList.length === 1 && state.currentSuccessList.length !== 0 && state.currentFailAuthorList.length > 0
            "
            class="fs-12 mt-20 text-[#999]"
          >
            以下抖音号添加橱窗失败，建议调整后重试
          </div>

          <div style="max-height: 50vh" class="overflow-y-auto">
            <div v-for="(item, index) in state.currentFailAuthorList" :key="index" class="relative mt-16">
              <!--     !单个失败且是过期授权并且成功的列表为0        -->
              <div
                v-if="
                  item.error_code === 5111115
                    && !(state.currentFailAuthorList.length === 1 && state.currentSuccessList.length === 0)
                "
                class="flex items-center justify-between rounded-8 bg-#F2F3F5 py-16 pl-16 pr-10"
              >
                <div class="flex items-center">
                  <img class="h-38 w-38 rounded-1/2" :src="item.avatar" alt="">
                  <div class="ml-10 flex flex-col">
                    <div class="text-16 c-#333 font-500">
                      {{ item.author_name }}
                    </div>
                    <div class="mt-3 text-12 c-#999">
                      粉丝数：{{ item.total_fans_cnt }}
                    </div>
                  </div>
                </div>
                <div class="flex items-center text-12" @click="addUser">
                  授权过期，<span class="c-#FF5628">点击授权</span>
                  <div class="ml-2">
                    <img class="h-10 w-10" src="@cdn?80df54f2e0ae" alt="">
                  </div>
                </div>
              </div>
              <template v-else>
                <div class="flex items-center">
                  <img :src="item.avatar" class="block h-26 w-26 rounded-full" alt="">
                  <div class="ml-8 text-14 text-[#333] font-500">
                    {{ item.author_name }}
                  </div>
                </div>
                <div class="mt-10">
                  <div class="rounded-8 bg-[#F2F3F5] p-12 text-12 text-[#333]">
                    <div v-html="item.error_msg" />
                  </div>
                </div>
              </template>
            </div>
            <div
              v-if="state.currentFailAuthorList.length === 0 && state.failProductList.length > 1"
              class="pb-40 pt-40 text-center text-[#999]"
            >
              该商品添加橱窗正常
            </div>
          </div>
          <div class="mt-25 h-1 w-150% bg-#E3E4E5 -ml-16" />
          <div class="mt-12 w-full flex items-center justify-center py-10" @click="openCustomerService">
            <img class="h-14 w-14" src="@cdn?659e9621d393" alt="">
            <div class="ml-4 text-12 c-#FF5628">
              联系小蝉同学求助
            </div>
          </div>
        </div>
      </div>
    </van-popup>
    <van-overlay :show="state.successShow" :z-index="99" @click="state.successShow = false">
      <div class="z-99 h-full w-full flex items-center justify-center">
        <div
          class="h-160 w-160 flex items-center justify-center overflow-hidden rounded-24 bg-[#333]"
        >
          <img src="@cdn?d21a6d71a960" class="block h-93 w-77" alt="">
        </div>
      </div>
    </van-overlay>
    <AddShowcaseCustomerCode ref="addShowcaseCustomerCodeRef" />
  </div>
</template>

<script setup>
import AddShowcaseCustomerCode from '@/pages/kj/components/add-showcase-customer-code.vue'

const emit = defineEmits(['success'])
const addShowcaseCustomerCodeRef = ref()
const state = reactive({
  show: false,
  successShow: false,
  myAuthorList: [],
  addUserIdList: [],
  failProductList: [],
  currentProductId: '',
  currentFailAuthorList: [],
  currentSuccessList: [],
  oneProductSuccessAuthorList: [],
})

const onOpen = (data, myAuthorList = [], addAuthors = []) => {
  if (data.add_fail_v2 === null) {
    state.successShow = true
    setTimeout(() => {
      state.successShow = false
      emit('success')
    }, 3000)
    return false
  }
  state.myAuthorList = myAuthorList
  state.addUserIdList = addAuthors
  state.failProductList = data?.add_fail_v2 ?? []
  let failItem = {}
  if (state.failProductList.length > 0)
    failItem = state.failProductList[0]
  productChoose(failItem)
  state.show = true
}

const onClose = () => {
  state.oneProductSuccessAuthorList.length = 0
  state.currentFailAuthorList.length = 0
  state.currentProductId = ''
  state.currentSuccessList.length = 0
  state.addUserIdList.length = 0
  state.show = false
}

const productChoose = (item) => {
  state.currentProductId = item?.product_id_enc ?? ''
  state.currentFailAuthorList = item?.fail_author_list ?? []
  state.currentFailAuthorList.forEach((item) => {
    item.error_msg = item.error_msg
      .replace(/(必修学习任务)/g, '<span style="font-weight: 500;">\$1</span>')
      .replace(/(1000个)/g, '<span style="font-weight: 500;">\$1</span>')
  })
  // this.currentFailAuthorList[0].error_code = 51111110
  const failIdList = state.currentFailAuthorList.map(item => item.access_id)
  state.currentSuccessList = state.myAuthorList.filter(
    item => !failIdList.includes(item.access_id) && state.addUserIdList.includes(item.access_id),
  )
}

const addUser = () => {}

const openCustomerService = () => {
  addShowcaseCustomerCodeRef.value.onOpen()
}

const iconNumClass = (num) => {
  return {
    zIndex: `${100 - num};`,
  }
}

defineExpose({
  onOpen,
})
</script>

<style scoped>

</style>

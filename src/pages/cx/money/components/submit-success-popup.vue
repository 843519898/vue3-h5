<template>
  <van-popup v-model:show="showCenter" round position="center">
    <div class="w-311 flex flex-col items-center p-24">
      <div class="flex items-center text-16 text-#1D2129 font-500">
        <img src="@cdn?8d880b611f4f" class="mr-8 h-20 w-20">
        提现申请已提交
      </div>
      <div class="mt-24 flex text-#4E5969">
        <div class="ml-6 mr-6">
          •
        </div>
        <div class="text-14 leading-20">
          提现审核中，预计48小时内到账，节假日顺延至72小时。
        </div>
      </div>
      <div class="mt-6 flex">
        <div class="ml-6 mr-6">
          •
        </div>
        <div class="text-14 leading-20">
          若支付宝信息填写错误，导致提现失败，资金将自动退还至您的钱包。
        </div>
      </div>
      <div class="mt-24 w-100% flex items-center">
        <div v-if="userStore.env.platform === 'wxMini'" class="h-40 flex flex-1 items-center justify-center rounded-full bg-#F2F3F5 text-14 text-#4E5969 font-500" @click="onDetail">
          查看提现明细
        </div>
        <div class="ml-16 h-40 flex flex-1 items-center justify-center rounded-full bg-#FF5628 text-14 text-#FFFFFF font-500" @click="onDel">
          返回首页
        </div>
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { navigateToMiniProgram } from '@/utils/wx-sdk.js'
import { useUserStore } from '@/stores/index.js'

const emit = defineEmits(['onReset'])
const showCenter = ref(false)
const state = reactive({
  walletType: '',
})
const userStore = useUserStore()

const onOpen = (item) => {
  state.walletType = item
  showCenter.value = true
}

const onClose = () => {
  showCenter.value = false
}

const onDetail = async () => {
  onClose()
  if (userStore?.env.platform === 'wxMini') {
    // 通过小程序 API 跳转到新页面
    try {
      let url = `/pagesB/mine/reflect/detail?type=${state.walletType}&current=1`
      if (state.walletType === 'section_wallet') {
        url = '/pagesB/mine/qp-wallet/detail'
      }
      await navigateToMiniProgram(url)
    }
    catch (error) {
      console.error('微信小程序跳转失败:', error)
    }
  }
  else {
    // router.push(`/cx/account`)
  }
}

const onDel = async () => {
  onClose()
}

defineExpose({
  onOpen,
})
</script>

<style scoped lang="scss">

</style>

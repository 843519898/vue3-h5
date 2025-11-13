<template>
  <van-popup v-model:show="showCenter" round position="center">
    <div class="w-311 flex flex-col items-center p-24">
      <div class="text-16 text-#1D2129 font-500">
        申请提现
      </div>
      <div class="mt-40 w-100%">
        <div class="flex items-center justify-between">
          <div class="text-14 text-#4E5969">
            提现金额
          </div>
          <div class="num-font-light relative flex items-center text-14 text-#1D2129 -bottom-1">
            ¥ {{ state.item.original_pay_money }}
          </div>
        </div>
        <div class="mt-12 flex items-center justify-between">
          <div class="flex items-center text-14 text-#4E5969" @click="onOpenTitle">
            <span>提现手续费及预扣税费</span>
            <img src="@cdn?6b0aa0827b2c" class="ml-4 h-16 w-16">
          </div>
          <div class="num-font-light relative flex items-center text-14 text-#1D2129 -bottom-1">
            ¥ {{ state.item.total_tax_and_service_charge }}
          </div>
        </div>
        <div class="my-24 h-1 bg-#E5E6EB" />
        <div class="flex items-center justify-between">
          <div class="flex items-center text-14 text-#1D2129 font-500">
            <span>到账金额(预估)</span>
            <img src="@cdn?6b0aa0827b2c" class="ml-4 h-16 w-16" @click="showYuguDialog = true">
          </div>
          <div class="num-font text-18 text-#1D2129 font-600">
            ¥ {{ state.item.actual_release_money }}
          </div>
        </div>
      </div>
      <div class="mt-40 w-100% flex items-center">
        <div class="h-40 flex flex-1 items-center justify-center rounded-full bg-#F2F3F5 text-14 text-#4E5969 font-500" @click="onClose">
          取消
        </div>
        <div class="ml-16 h-40 flex flex-1 items-center justify-center rounded-full bg-#FF5628 text-14 text-#FFFFFF font-500" @click="onSubmit">
          确认提现
        </div>
      </div>
    </div>
  </van-popup>
  <PhoneVerifyPopup ref="phoneVerifyPopupRef" :wallet-type="props.walletType" />
  <MoneyTitlePopup ref="moneyTitlePopupRef" :wallet-type="props.walletType" />
  <!-- 到账金额说明弹窗 -->
  <van-popup v-model:show="showYuguDialog" round :close-on-click-overlay="false">
    <div class="popup-content">
      <div class="popup-text">
        实际到账金额可能因为"个税"累进计算而与预估到账金额存在出入，请以实际到账金额为准
      </div>
      <div class="popup-btn" @click="showYuguDialog = false">
        我知道了
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { createWithdrawalFetchLabor } from '@/api/money.js'
import MoneyTitlePopup from '@/pages/cx/money/components/money-title-popup.vue'
import PhoneVerifyPopup from '@/pages/cx/money/components/phone-verify-popup.vue'

const props = defineProps({
  walletType: {
    type: [String, Number],
    default: '',
  },
})

const showCenter = ref(false)
const showYuguDialog = ref(false)
const moneyTitlePopupRef = ref()
const phoneVerifyPopupRef = ref()
const state = reactive({
  item: {},
  currentAccount: {},
})

const onOpen = (currentAccount, pay_money) => {
  state.currentAccount = currentAccount ?? {}
  getApiDetail(currentAccount, pay_money)
  showCenter.value = true
}

const onClose = () => {
  showCenter.value = false
}

const getApiDetail = async (currentAccount, pay_money) => {
  try {
    const {
      data: { data, code, msg },
    } = await createWithdrawalFetchLabor({
      uuid: currentAccount?.uuid,
      pay_money: pay_money - 0 ?? 0,
    })
    if (code !== 0) {
      showToast(msg)
      return
    }
    state.item = data
  }
  catch (e) {
    console.log(e)
  }
}

const onSubmit = () => {
  onClose()
  phoneVerifyPopupRef.value.onOpen(state.currentAccount, state.item)
}

const onOpenTitle = () => {
  moneyTitlePopupRef.value.onOpen()
}

const onOpenPopup = () => {
  moneyTitlePopupRef.value.onOpen()
}

defineExpose({
  onOpen,
})
</script>

<style scoped lang="scss">
// 弹窗样式
.popup-content {
  width: 310px;
  padding: 24px;
  background-color: #fff;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.popup-text {
  font-size: 14px;
  line-height: 24px;
  color: #1d2129;
  text-align: center;
  margin-bottom: 24px;
  word-break: break-all;
}

.popup-btn {
  width: 100%;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(90deg, #ff6a3c 0%, #ff4826 100%);
  border-radius: 48px;
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  cursor: pointer;
  user-select: none;

  &:active {
    opacity: 0.8;
  }
}
</style>

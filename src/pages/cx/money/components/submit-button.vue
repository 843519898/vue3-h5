<template>
  <div class="fixed bottom-0 left-0 right-0 bg-#FFF">
    <div class="h-60 flex items-center justify-center px-16">
      <van-button class="bottom-button-2" :disabled="isDisable" block @click="() => openShortMsg(1)">
        申请提现
      </van-button>
    </div>
    <div class="safe-area-bottom" />
    <WithdrawMsgPopup ref="withdrawMsgPopupRef" :wallet-type="props.walletType" />
  </div>
</template>

<script setup>
import WithdrawMsgPopup from '@/pages/cx/money/components/withdraw-msg-popup.vue'

const props = defineProps({
  takeMoney: {
    type: [String, Number],
    default: '',
  },
  currentAccount: {
    type: Object,
    // eslint-disable-next-line vue/require-valid-default-prop
    default: {},
  },
  walletType: {
    type: [String, Number],
    default: '',
  },
  moneyInfo: {
    type: Object,
    // eslint-disable-next-line vue/require-valid-default-prop
    default: {},
  },
})
const withdrawMsgPopupRef = ref()
const state = reactive({
  isDisable: true,
  withdrawStatusObj: {
    0: '每日可提现1次，审核成功后预估30分钟到账',
    1: '您有一笔提现待审核订单，暂不可进行提现',
    2: '您有一笔提现审核不通过，快去提现明细看看吧',
    3: '您有一笔待打款订单，暂不可进行提现',
    4: '您今天已成功提现，每日只可提现一次',
    5: '您有一笔提现打款失败，快去提现明细看看吧',
    11: '本月提现金额已超过98000元',
  },
})

const isDisable = computed(() => {
  return !(!!props.takeMoney && !!props.currentAccount?.name)
})

const openShortMsg = () => {
  if (!props?.moneyInfo?.is_withdraw && props?.walletType !== 'section_wallet') {
    showToast(state.withdrawStatusObj[props.moneyInfo?.withdraw_status])
    return
  }
  withdrawMsgPopupRef.value.onOpen(props.currentAccount, props.takeMoney)
}
</script>

<style scoped lang="scss">
.bottom-button-2 {
  display: flex;
  height: 42px;
  font-size: 14px;
  color: #fff;
  background: #ff5628;
  border: none;
  border-radius: 40px;
  flex: 1;
  align-items: center;
  justify-content: center;

  &::after {
    display: none;
  }
}
</style>

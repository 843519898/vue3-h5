<template>
  <van-popup v-model:show="state.showPopup" round :close-on-click-overlay="false" teleport="#app" class="popup-box pb20">
    <div class="relative">
      <div class="close-icon">
        <img src="@cdn?faa9a0ed4d80" style="width: 13px; height: 13px" @click="onCloseDialog">
      </div>
      <div class="flex items-center justify-center pt20 text-16 text-#333">
        短信验证
      </div>
      <!-- 短信验证码 -->
      <div class="px-30 pt-20">
        <div class="mb-20 text-14 text-#666">
          <span>手机号码</span>
          <span class="ml8">{{ phone }}</span>
        </div>
        <div class="mb-20 flex items-center rounded-8 pr-12 text-#333" style="height: 45px; background: #f9f9f9">
          <van-field
            v-model="state.code"
            size="small"
            type="number"
            maxlength="6"
            placeholder="请输入验证码"
            class="code-input flex-1"
          />
          <div class="phone-code flex items-center justify-center" style="min-width: 70px">
            <span
              v-if="state.num === 60"
              class="text-14"
              :class="!state.isLoading ? 'text-#FF5628' : 'text-#999'"
              @click="onSendCode"
            >
              {{ state.isFirstSend ? '获取验证码' : '重新发送' }}
            </span>
            <span v-else class="text-14 text-#999">{{ state.num }}s</span>
          </div>
        </div>
        <van-button class="confirm-btn" block @click.stop="isSubmit">
          确定
        </van-button>
      </div>
    </div>
  </van-popup>
  <SubmitSuccessPopup ref="submitSuccessPopupRef" />
</template>

<script setup>
import { codeValidate, send_sms, walletDoukeWithdrawal, walletWithdrawal } from '@/api/money.js'
import { computed } from 'vue'
import { useUserStore } from '@/stores/index.js'
import SubmitSuccessPopup from '@/pages/cx/money/components/submit-success-popup.vue'

const props = defineProps({
  walletType: {
    type: [String, Number],
    default: '',
  },
})
const userStore = useUserStore()
const submitSuccessPopupRef = ref()
const phone = computed(() => userStore.userInfo?.phone)

const state = reactive({
  showPopup: false,
  isWithdrawal: false,
  isFirstSend: true,
  num: 60,
  countDownMet: undefined,
  isLoading: false,
  code: '',
  currentAccount: {},
  number: '',
  moneyItem: {},
})

const onOpen = (currentAccount, moneyItem) => {
  state.currentAccount = currentAccount
  state.moneyItem = moneyItem
  state.num = 60
  clearInterval(state.countDownMet)
  state.countDownMet = undefined
  state.isWithdrawal = true
  state.isFirstSend = true
  state.showPopup = true
}
const onSendCode = async () => {
  if (state.isLoading)
    return
  state.isLoading = true
  let isStartCount = false
  if (state.num === 60) {
    const {
      data: { data, errCode },
    } = await send_sms()
    state.number = data ?? ''
    isStartCount = errCode === 0
    state.isLoading = false
    // this.$emit('formNumberFun', data)
    // if (state.isWithdrawal) {
    //
    // }
    // else {
    //   const {
    //     data: { data, errCode },
    //   } = await sendUpdateInfo({
    //     mobile: this.userinfo.phone,
    //   })
    //   isStartCount = errCode == 0
    //   state.isLoading = false
    //   if (!isStartCount)
    //     return
    //   this.$emit('formNumberFun', data)
    // }
  }
  if (isStartCount) {
    state.num -= 1
    state.countDownMet = setInterval(() => {
      if (state.num === 1) {
        clearInterval(state.countDownMet)
        state.num = 60
        state.countDownMet = undefined
        isStartCount = false
      }
      else {
        state.isFirstSend = false
        state.num -= 1
      }
    }, 1000)
  }
}

const getWithdrawalApi = async () => {
  const {
    data: { data, code, msg },
  } = await walletDoukeWithdrawal({
    account: state.currentAccount?.phone,
    amount: state.moneyItem?.actual_release_money - 0,
    code: state.code,
    name: state.currentAccount?.name,
    number: state.number,
    original_amount: state.moneyItem?.original_pay_money,
    service_charge: state.moneyItem?.service_charge,
    wd_uuid: state.currentAccount?.uuid,
  })
  onCloseDialog()
  if (code !== 0) {
    showToast(msg)
    return
  }
  submitSuccessPopupRef.value?.onOpen(props?.walletType === 'pangolin_wallet' ? '/wx/withdraw/withdraw-detail' : props?.walletType === '/wx/qp-wallet/list' ? 'qp' : 'jx')
}

const getDoukeWithdrawalApi = async () => {
  const {
    data: { data, code, msg },
  } = await walletWithdrawal({
    wallet_type: props?.walletType,
    withdrawal_type: 'personal',
    account: state.currentAccount?.phone,
    amount: state.moneyItem?.actual_release_money - 0,
    code: state.code,
    name: state.currentAccount?.name,
    number: state.number,
    original_amount: state.moneyItem?.original_pay_money,
    service_charge: state.moneyItem?.service_charge,
    wd_uuid: state.currentAccount?.uuid,
  })
  onCloseDialog()
  if (code !== 0) {
    showToast(msg)
    return
  }
  submitSuccessPopupRef.value?.onOpen()
}

const isSubmit = async () => {
  if (state.num === 60) {
    showToast('请先发送验证码！')
    return false
  }
  if (!state.code) {
    showToast('请输入验证码')
    return false
  }
  try {
    // 调用验证码校验接口
    const { data } = await codeValidate({
      code: state.code,
      number: state.number,
    })

    if (data.code === 0) {
      await confirmSms()
      return true
    }
    else {
      showToast(data.errMsg || '验证码错误')
      return false
    }
  }
  catch (error) {
    showToast('验证码校验失败，请稍后重试')
    return false
  }
  // confirmSms()

  // if (state.isWithdrawal) {
  //   // this.$emit('goWithdraw', this.code)
  // }
  // else {
  //   confirmSms()
  // }
}
const confirmSms = async () => {
  // const {
  //   data: { errCode, errMsg },
  // } = await verifyUpdateInfo({
  //   mobile: phone.value,
  //   code: state.code,
  //   number: state.number,
  // })
  // if (errCode !== 0) {
  //   showToast(errMsg)
  //   return
  // }
  if (props?.walletType === 'pangolin_wallet') {
    await getDoukeWithdrawalApi()
  }
  else if (props?.walletType === 'section_wallet') {
    console.log('切片流程')
    await getDoukeWithdrawalApi()
  }
  else {
    await getWithdrawalApi()
  }
  // this.$emit('setAccount')
}
const onCloseDialog = () => {
  state.showPopup = false
}

defineExpose({
  onOpen,
})
</script>

<style lang="scss" scoped>
.cff5628 {
  color: #ff5628;
}

.popup-box {
  width: 90%;
  // height: 230px;
}

.close-icon {
  position: absolute;
  top: 18px;
  right: 18px;
}

.code-input {
  background: #f9f9f9;
  border-radius: 8px;
}

.phone-code {
  position: relative;

  &::before {
    position: absolute;
    top: 50%;
    left: -12px;
    display: block;
    width: 1px;
    height: 20px;
    background: #ebebeb;
    content: '';
    transform: translateY(-50%);
  }
}

.confirm-btn {
  width: 100%;
  height: 45px;
  color: #fff;
  background: #ff5628;
  border-radius: 8px;
  border: none;
}
</style>

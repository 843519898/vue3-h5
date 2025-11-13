<template>
  <div class="pb-100">
    <!--    <van-sticky v-if="userStore.env.platform !== 'wxMini'"> -->
    <!--      <div class="sticky left-0 right-0 top-0 bg-#FFFFFF"> -->
    <!--        &lt;!&ndash;        <div :style="{ height: `${appStatusHeight}px` }" /> &ndash;&gt; -->
    <!--        <div class="relative h-44 flex items-center justify-center text-18 text-#1D2129 font-500"> -->
    <!--          <img src="@cdn?09c9ddd01821" class="absolute left-12 top-10 h-24 w-24" @click="onBack"> -->
    <!--          提现 -->
    <!--        </div> -->
    <!--      </div> -->
    <!--    </van-sticky> -->

    <div class="p-12">
      <!-- 提现金额 -->
      <div class="rounded-8 bg-#FFFFFF p-16">
        <div class="text-16 text-#1D2129 font-500">
          提现金额
        </div>
        <div class="mt-15">
          <div class="flex">
            <div class="flex flex-1 items-center text-26">
              <span class="num-font text-26 text-#333">￥</span>
              <van-field
                v-model="state.takeMoney"
                class="text-26"
                type="number"
                clearable
                placeholder="输入提现金额"
                @input="inputMoney"
              />
            </div>
          </div>
          <div class="w100p mt-3" style="height: 1px; background: #f5f5f5" />
          <div class="mt-12 flex items-center justify-between">
            <div class="text-14 text-#999">
              可提现金额：￥{{ state.moneyInfo.balance.toFixed(2) }}
            </div>
            <div class="text-12 text-#FF5628" @click="takeAllMoney">
              全部提现
            </div>
          </div>
        </div>
      </div>

      <MoneyUser ref="moneyUserRef" :wallet-type="state.walletType" />

      <!-- 提现规则 -->
      <Rules :wallet-type="state.walletType" :is-qp="false" />
    </div>

    <!-- 申请提现 -->
    <SubmitButton :wallet-type="state.walletType" :take-money="state.takeMoney" :money-info="state.moneyInfo" :current-account="currentAccount" />
  </div>
</template>

<script setup>
import { getUserFaceVerify, payAccount, personalWallet, walletInfo } from '@/api/money.js'
import { useUserStore } from '@/stores/index.js'
import Rules from '@/pages/cx/money/components/rules.vue'
import SubmitButton from '@/pages/cx/money/components/submit-button.vue'
import MoneyUser from '@/pages/cx/money/components/money-user.vue'
import { backPages, setTitle } from '@/utils/js-bridge.js'

const route = useRoute()
const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight
const moneyUserRef = ref()
const state = reactive({
  takeMoney: '',
  walletType: '', // pangolin_wallet这个是抖客的值
  moneyInfo: {
    balance: 0,
    is_withdraw: true,
    withdraw_status: 1,
  },
  form: {
    account: '',
    name: '',
    code: '',
    number: '',
  },
  payAccountFace: {},
  userFace: {},
})
onMounted(() => {
  setTitle('提现')
  state.walletType = route.query.walletType ?? ''
  state.walletType ? getOtherMoney() : getApiMoney()
  getPayAccountInfo()
  getUserFaceVerifyApi()
})

const currentAccount = computed(() => {
  return moneyUserRef.value?.getCurrentAccount() ?? {}
})

const getOtherMoney = async () => {
  const {
    data: { data },
  } = await walletInfo({ wallet_type: state.walletType })
  state.moneyInfo.balance = Number(data.balance)
  state.moneyInfo.is_withdraw = data.is_withdraw
  state.moneyInfo.withdraw_status = data.withdraw_status
}

const getApiMoney = async () => {
  const {
    data: { data },
  } = await personalWallet()
  state.moneyInfo.balance = data.Balance
  state.moneyInfo.is_withdraw = data.IsWithdraw
  state.moneyInfo.withdraw_status = data.WithdrawStatus
}

const getPayAccountInfo = async () => {
  try {
    const {
      data: { data, errCode, errMsg },
    } = await payAccount()
    if (errCode !== 0) {
      return
    }
    if (data) {
      state.form.account = data.pay_account
      state.form.name = data.name
      state.form.id = data.id
      state.payAccountFace = data ?? {}
    }
  }
  catch (e) {
    console.log(e)
  }
}

const getUserFaceVerifyApi = async () => {
  try {
    const {
      data: { data },
    } = await getUserFaceVerify()
    state.userFace = data ?? {}
  }
  catch (e) {
    console.log(e)
  }
}

const takeAllMoney = () => {
  if (state.moneyInfo.balance <= 0)
    return
  if (state.moneyInfo.balance > 10000) {
    state.takeMoney = 10000
    showToast('单笔最高可提现金额为\n1万元')
    return
  }
  state.takeMoney = state.moneyInfo.balance
}

const onBack = () => {
  backPages(userStore)
}

const inputMoney = () => {}
</script>

<style scoped lang="scss">
::v-deep .van-cell {
  .van-field__control {
    font-size: 26px;
  }
}
</style>

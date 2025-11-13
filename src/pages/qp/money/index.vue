<template>
  <div id="qpMoneyPage" class="withdraw-page min-h-100vh bg-#f5f5f5">
    <!-- 标签页切换 -->
    <van-tabs v-model="activeTab" sticky>
      <van-tab title="企业提现">
        <EnterpriseWithdraw :available-amount="availableAmount" />
      </van-tab>

      <van-tab title="个人提现">
        <PersonalWithdraw />
      </van-tab>
    </van-tabs>
  </div>
</template>

<script>
import { walletInfo } from '@/api/money.js'
import EnterpriseWithdraw from './components/EnterpriseWithdraw.vue'
import PersonalWithdraw from '@/pages/qp/money/components/PersonalWithdraw.vue'
import { setTitle } from '@/utils/js-bridge.js'

/**
 * 提现页面
 */
export default defineComponent({
  name: 'WithdrawPage',
  components: {
    PersonalWithdraw,
    EnterpriseWithdraw,
  },
  setup() {
    const state = reactive({
      activeTab: 0, // 默认选中企业提现
      availableAmount: 0, // 可提现金额
    })
    // 处理标签切换
    const handleSwitchTab = (tabIndex) => {
      state.activeTab = tabIndex
    }

    const getWalletInfo = async () => {
      try {
        const { data } = await walletInfo({ wallet_type: 'section_wallet' })
        if (data.errCode === 0) {
          // 保存钱包信息
          state.availableAmount = Number(data.data.balance)
        }
      }
      catch (error) {
        console.error('获取钱包信息失败:', error)
        showToast('获取钱包信息失败，请稍后重试')
      }
    }

    getWalletInfo()

    onMounted(() => {
      document.title = '钱包提现'
      setTitle('钱包提现')
    })

    return {
      ...toRefs(state),
      handleSwitchTab,
    }
  },
})
</script>

<style lang="scss" scoped>
.withdraw-page {
  :deep(.van-tabs) {
    .van-tab--active {
      font-weight: 500;
      color: #ff5628;
    }

    .van-tabs__line {
      background-color: #ff5628;
    }
  }
}
</style>

<style scoped>
/* 主页面样式，组件内部样式已移至各自组件中 */
</style>

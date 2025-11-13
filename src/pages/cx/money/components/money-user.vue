<template>
  <div class="mt-12 rounded-8 bg-#FFF px-12 py-16">
    <div class="text-16 text-#1D2129 font-500">
      选择提现账户
    </div>
    <div v-if="state.list.length === 0" class="flex flex-col items-center justify-center pb-22 pt-36" @click="onAddUser">
      <div>
        <img src="@cdn?6fa20e19fd8f" class="h-80 w-80 rounded-full">
      </div>
      <div class="mt-14 flex items-center">
        <img src="@cdn?09cd8b94d80e" class="h-14 w-14">
        <span class="ml-4 text-12 text-#FF5628">添加提现账户</span>
      </div>
    </div>
    <div v-else class="mt-16">
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <div class="w-72 text-14 text-#86909C">
            账户名称
          </div>
          <div class="ml-8 text-14 text-#1D2129">
            {{ state.currentAccount.name }}
          </div>
        </div>
        <div class="flex items-center" @click="onChangeAccount">
          <img src="@cdn?7a2b42833d97" class="h-12 w-12">
          <div class="ml-2 text-12 text-#FF5628">
            更换
          </div>
        </div>
      </div>
      <div class="mt-10 flex items-center">
        <div class="w-72 text-14 text-#86909C">
          支付宝账号
        </div>
        <div class="ml-8 text-14 text-#1D2129">
          {{ state.currentAccount.pay_account }}
        </div>
      </div>
    </div>
    <SelectAccountPopup ref="selectAccountPopupRef" :wallet-type="props.walletType" :current-account="state.currentAccount" @on-change-data="onChangeData" />
  </div>
</template>

<script setup>
import { getWithdrawalAccountList } from '@/api/money.js'
import SelectAccountPopup from '@/pages/cx/money/components/select-account-popup.vue'
import { useUserStore } from '@/stores/index.js'
import { navigateToMiniProgram } from '@/utils/wx-sdk'
import { gls, sls } from '@/utils/storage.js'

const props = defineProps({
  walletType: {
    type: [String, Number],
    default: '',
  },
})

const router = useRouter()
const selectAccountPopupRef = ref()

const state = reactive({
  list: [],
  currentAccount: {},
})

onMounted(() => {
  nextTick(() => {
    getUserList()
  })
})

const getUserList = async () => {
  try {
    const {
      data: { data, errCode, errMsg },
    } = await getWithdrawalAccountList({
      business_line: props?.walletType === 'pangolin_wallet' ? 'dk' : props?.walletType === 'section_wallet' ? 'qp' : 'jx',
    })
    state.list = data?.list ?? []

    // 智能选择默认账户
    selectDefaultAccount()
  }
  catch (e) {
    console.log(e)
  }
}

const userStore = useUserStore()

// 获取本地存储的key，根据业务线区分
const getStorageKey = () => {
  const businessLine = props?.walletType === 'pangolin_wallet' ? 'dk' : props?.walletType === 'section_wallet' ? 'qp' : 'jx'
  return `last_selected_account_${businessLine}`
}

// 智能选择默认账户
const selectDefaultAccount = () => {
  if (state.list.length === 0) {
    state.currentAccount = {}
    return
  }

  // 1. 筛选出已实名认证的账户（verify_status === 3）
  const verifiedAccounts = state.list.filter(account => account.verify_status === 3)

  // 2. 如果没有已实名认证的账户，不选择任何账户
  if (verifiedAccounts.length === 0) {
    state.currentAccount = {}
    return
  }

  // 3. 优先选择后端标记为默认的账户（is_default === true）
  const defaultAccount = verifiedAccounts.find(account => account.is_default)
  if (defaultAccount) {
    state.currentAccount = defaultAccount
    return
  }

  // 4. 获取上次选择的账户UUID
  const lastSelectedUuid = gls(getStorageKey())

  // 5. 如果有上次选择的账户记录，尝试找到对应的账户
  if (lastSelectedUuid) {
    const lastSelectedAccount = verifiedAccounts.find(account => account.uuid === lastSelectedUuid)
    if (lastSelectedAccount) {
      state.currentAccount = lastSelectedAccount
      return
    }
  }

  // 6. 如果没有找到上次选择的账户，选择排序第一的已实名账户
  state.currentAccount = verifiedAccounts[0]
}

const onAddUser = async () => {
  if (userStore?.env.platform === 'wxMini') {
    // 通过小程序 API 跳转到新页面
    try {
      await navigateToMiniProgram(`/pagesB/mine/reflect/account?walletType=${props?.walletType}`)
    }
    catch (error) {
      console.error('微信小程序跳转失败:', error)
      router.push(`/cx/account`) // 出错时降级处理
    }
  }
  else {
    router.push(`/cx/account?walletType=${props?.walletType}`)
  }
}

const onChangeData = (item) => {
  if (item?.name) {
    state.currentAccount = item
    // 保存用户选择的账户到本地存储
    sls(getStorageKey(), item.uuid)
  }
  else {
    state.currentAccount = {}
    state.list = []
    // 清除本地存储的选择记录
    sls(getStorageKey(), null)
  }
}

const onChangeAccount = () => {
  selectAccountPopupRef.value.onOpen()
}

const getCurrentAccount = () => {
  return state.currentAccount
}

defineExpose({
  getCurrentAccount,
})
</script>

<style scoped lang="scss">

</style>

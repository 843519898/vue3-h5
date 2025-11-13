<template>
  <van-popup v-model:show="show" position="bottom" round>
    <div class="relative pt-24">
      <img src="@cdn?66bb0123493c" class="absolute right-12 top-12 h-24 w-24" @click="onClose">
      <div class="mb-12 flex items-center justify-center text-16 text-#1D2129 font-500">
        更换提现账户
      </div>
      <div class="h-400 overflow-y-auto">
        <div v-for="(item, index) in state.list" :key="index" class="px-15" :class="[item.uuid === props.currentAccount.uuid ? 'bg-#FFF6F0' : '']" @click.stop="onItem(item)">
          <div class="h-76 flex items-center justify-between border-b-0.5 border-b-#E5E6EB border-b-solid">
            <div class="flex items-center">
              <img :src="item.verify_status === 3 ? resolveCDN('@cdn?c675f730dd0a') : resolveCDN('@cdn?da229e0f0dfe')" class="h-40 w-40">
              <div class="ml-8 h-44 flex flex-col justify-between">
                <div class="flex items-center">
                  <div class="text-14 font-500" :class="[item.verify_status === 3 ? 'text-#1D2129' : 'text-#C9CDD4']">
                    {{ item.name }}
                  </div>
                  <img v-if="item.verify_status === 3" src="@cdn?fb1bbd50d493" class="ml-8 h-16 w-16">
                  <div v-else class="ml-8 h-22 w-48 flex items-center justify-center rounded-4 bg-#FFECE8 text-12 text-#F53F3F">
                    待实名
                  </div>
                </div>
                <div class="text-12" :class="[item.verify_status === 3 ? 'text-#86909C' : 'text-#C9CDD4']">
                  {{ item.pay_account }}
                </div>
              </div>
            </div>
            <div class="flex items-center">
              <div v-if="item.verify_status === 3" class="text-12 text-#4E5969" @click.stop="onClickSee(item)">
                查看
              </div>
              <div v-else class="text-12 text-#FF5628" @click.stop="onGoAccount(item)">
                去实名认证
              </div>
              <div class="mx-16 h-12 w-0.5 bg-#E5E6EB" />
              <div class="text-12 text-#4E5969" @click.stop="onClickDel(item)">
                删除
              </div>
            </div>
          </div>
        </div>
        <div v-if="state.list.length < 5" class="px-15" @click="onClickAdd">
          <div class="h-76 flex items-center border-b-0.5 border-b-#E5E6EB border-b-solid">
            <img src="@cdn?3289deecb721" class="mr-8 h-40 w-40">
            <div class="text-14 text-#4E5969 font-500">
              添加提现账户
            </div>
          </div>
        </div>
      </div>
      <div class="safe-area-bottom" />
    </div>
    <SeeAccountPopup ref="seeAccountPopupRef" />
    <DelAccountPopup ref="delAccountPopupRef" @on-reset="onReset" />
  </van-popup>
</template>

<script setup>
import { getWithdrawalAccountList } from '@/api/money.js'
import { getCXH5Url, resolveCDN } from '@/utils/tools.js'
import SeeAccountPopup from '@/pages/cx/money/components/see-account-popup.vue'
import DelAccountPopup from '@/pages/cx/money/components/del-account-popup.vue'
import { navigateToMiniProgram } from '@/utils/wx-sdk.js'
import { useUserStore } from '@/stores/index.js'
import { getTempRedirectTokenAPI } from '@/api/user.js'

const props = defineProps({
  walletType: {
    type: [String, Number],
    default: '',
  },
  currentAccount: {
    type: Object,
    default: () => {
      return {
        uuid: '',
      }
    },
  },
})

const emit = defineEmits(['onChangeData'])
const show = ref(false)
const seeAccountPopupRef = ref()
const delAccountPopupRef = ref()
const userStore = useUserStore()
const state = reactive({
  list: [],
})
const router = useRouter()
const onOpen = () => {
  getUserList()
  show.value = true
}

const onClose = () => {
  show.value = false
}

const getUserList = async () => {
  try {
    const {
      data: { data, errCode, errMsg },
    } = await getWithdrawalAccountList({
      business_line: props?.walletType === 'pangolin_wallet' ? 'dk' : props?.walletType === 'section_wallet' ? 'qp' : 'jx',
    })
    state.list = data?.list ?? []
    if (state.list.length === 0) {
      onItem({})
    }
  }
  catch (e) {
    console.log(e)
  }
}

const onGoAccount = async (item) => {
  if (userStore?.env.platform === 'wxMini') {
    // 通过小程序 API 跳转到新页面
    try {
      await navigateToMiniProgram(`/pagesB/mine/reflect/account?uuid=${item.uuid}&walletType=${props?.walletType}`)
    }
    catch (error) {
      console.error('微信小程序跳转失败:', error)
      router.push(`/cx/account?uuid=${item.uuid}`)
    }
  }
  else {
    const {
      data: { data, errCode, errMsg },
    } = await getTempRedirectTokenAPI()
    window.location.href = `${getCXH5Url()}/face-recognition?uuid=${item.uuid}&cx-temp-token=${data}`
    // router.push(`/cx/account?uuid=${item.uuid}&walletType=${props?.walletType}`)
  }
}

const onClickSee = (item) => {
  seeAccountPopupRef.value.onOpen(item)
}

const onClickDel = (item) => {
  delAccountPopupRef.value.onOpen(item)
}

const onItem = (item) => {
  if (item.verify_status !== 3) {
    return
  }
  emit('onChangeData', item)
  onClose()
}

const onClickAdd = async () => {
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

const onReset = (item) => {
  getUserList()
  if (item?.uuid === props?.currentAccount?.uuid) {
    emit('onChangeData', {})
  }
}

defineExpose({
  onOpen,
})
</script>

<style scoped lang="scss">

</style>

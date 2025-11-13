<template>
  <div class="mx-12 rounded-8 bg-#FFF px-15 py-40">
    <div class="text-center text-16 text-#1D2129 font-500">
      已新增提现账户
    </div>
    <div class="mt-16 rounded-8 bg-#F7F8FA py-24 pl-48">
      <div class="flex items-center">
        <div class="w-84 text-14 text-#86909C">
          真实姓名：
        </div>
        <div class="flex items-center">
          <div class="text-14 text-#1D2129 font-500">
            {{ state.item.name }}
          </div>
          <div class="ml-8 h-22 w-64 flex items-center justify-center rounded-4 bg-#E8FFEA">
            <img src="@cdn?46272cc4a127" class="h-12 w-12">
            <span class="ml-4 text-12 text-#00B42A font-500">已认证</span>
          </div>
          <!--          <div v-else class="ml-8 h-22 w-48 flex items-center justify-center rounded-4 bg-#FFECE8 text-12 text-#F53F3F"> -->
          <!--            待实名 -->
          <!--          </div> -->
        </div>
      </div>
      <div class="mt-16 flex items-center">
        <div class="w-84 text-14 text-#86909C">
          身份证号：
        </div>
        <div class="text-14 text-#1D2129 font-500">
          {{ state.item.id_card }}
        </div>
      </div>
      <div class="mt-16 flex items-center">
        <div class="w-84 text-14 text-#86909C">
          支付宝账号：
        </div>
        <div class="text-14 text-#1D2129 font-500">
          {{ state.item.pay_account }}
        </div>
      </div>
      <div class="mt-16 flex items-center">
        <div class="w-84 text-14 text-#86909C">
          手机号：
        </div>
        <div class="text-14 text-#1D2129 font-500">
          {{ state.item.phone }}
        </div>
      </div>
    </div>
    <div class="fixed bottom-0 left-0 right-0 bg-#FFF px-16">
      <div class="h-60 flex items-center">
        <div class="relative h-44 w-100% flex items-center justify-center rounded-full bg-#FF5628 text-14 text-#FFF" @click="onStep">
          完成
        </div>
      </div>
      <div class="safe-area-bottom" />
    </div>
  </div>
</template>

<script setup>
import { getWithdrawalAccountDetail } from '@/api/money.js'
import { navigateBackMiniProgram } from '@/utils/wx-sdk.js'
import { useUserStore } from '@/stores/index.js'

const props = defineProps({
  uuid: {
    type: String,
    default: '',
  },
})
const router = useRouter()
const userStore = useUserStore()

const state = reactive({
  item: {},
})

onMounted(() => {
  getApiDetail()
})

const getApiDetail = async () => {
  const {
    data: { data, code, msg },
  } = await getWithdrawalAccountDetail({
    uuid: props?.uuid,
  })
  state.item = data ?? {}
}

const onStep = async () => {
  // 判断是否为微信小程序环境
  if (userStore?.env.platform === 'wxMini') {
    try {
      // 使用微信小程序API返回上一级
      await navigateBackMiniProgram(1)
    }
    catch (error) {
      console.error('微信小程序返回失败:', error)
      // 如果小程序返回失败，降级使用路由返回
      router.go(-1)
    }
  }
  else {
    // 非微信小程序环境，使用路由返回
    router.go(-1)
  }
}
</script>

<style scoped lang="scss">

</style>

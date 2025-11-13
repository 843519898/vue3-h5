<template>
  <div class="min-h-100vh bg-#F6F6F6">
    <!--    <van-sticky v-if="userStore.env.platform !== 'wxMini'"> -->
    <!--      <div class="sticky left-0 right-0 top-0 bg-#FFFFFF"> -->
    <!--        &lt;!&ndash;        <div :style="{ height: `${appStatusHeight}px` }" /> &ndash;&gt; -->
    <!--        <div class="relative h-44 flex items-center justify-center text-17 text-#1D2129 font-500"> -->
    <!--          <img src="@cdn?09c9ddd01821" class="absolute left-12 top-10 h-24 w-24" @click="onBack"> -->
    <!--          添加提现账户 -->
    <!--        </div> -->
    <!--      </div> -->
    <!--    </van-sticky> -->
    <div class="relative">
      <div
        class="absolute left-0 right-0 z-1 h-344"
        :style="{
          background: 'linear-gradient(to bottom, #FEF6F0, #F6F6F6)',
        }"
      />
      <div class="relative z-10">
        <AccountStep :active="active" />
        <AccountFirst v-if="active === 1" ref="accountFirstRef" :wallet-type="walletType" @on-step-success="(id) => onSuccessStep(id)" />
        <AccountSecond v-if="active === 2" :uuid="uuid" @on-step-success="() => onSuccessSecond()" />
        <AccountThird v-if="active === 3" :uuid="uuid" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/index.js'
import AccountStep from '@/pages/cx/money/components/account-step.vue'
import AccountFirst from '@/pages/cx/money/components/account-first.vue'
import AccountSecond from '@/pages/cx/money/components/account-second.vue'
import AccountThird from '@/pages/cx/money/components/account-third.vue'
import { getCXH5Url } from '@/utils/tools.js'
import { getTempRedirectTokenAPI } from '@/api/user.js'
import { setTitle } from '@/utils/js-bridge.js'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const appStatusHeight = userStore.env.statusBarHeight

const accountFirstRef = ref()
const active = ref(1)
const uuid = ref('')
const walletType = ref('')

onMounted(() => {
  setTitle('添加提现账号')
  console.log(route.query?.uuid)
  if (route.query?.uuid ?? false) {
    uuid.value = route.query?.uuid ?? ''
    active.value = 2
  }
  if (route.query?.walletType) {
    walletType.value = route.query?.walletType ?? ''
  }
})

const onBack = () => {
  router.go(-1)
}

const onSuccessStep = async (uuidStr) => {
  uuid.value = uuidStr
  if (userStore.env.platform !== 'wxMini') {
    const {
      data: { data, errCode, errMsg },
    } = await getTempRedirectTokenAPI()
    window.location.href = `${getCXH5Url()}/face-recognition?uuid=${uuid.value}&cx-temp-token=${data}`
    return
  }
  active.value++
}

const onSuccessSecond = () => {
  active.value++
}
</script>

<style scoped lang="scss">

</style>

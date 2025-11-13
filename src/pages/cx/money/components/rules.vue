<template>
  <div class="mt-12 rounded-8 bg-#FFF p-16">
    <div class="text-16 text-#1D2129 font-500">
      提现须知
    </div>
    <div class="mt-16 text-14 text-#4E5969">
      <div class="text-#1D2129 font-500">
        提现规则
      </div>
      <div class="mt-4 flex">
        <div class="ml-6 mr-6">
          •
        </div>
        <div class="text-12 leading-20">
          根据国家要求，单笔最高可提现金额为1万元，单笔最低可提现金额为1.00元，<span class="text-#FF5628">每次提现系统将根据新的个税计税申报规则预扣个税及收取6.5%的提现手续费。</span>
        </div>
      </div>
      <div class="mt-6 flex">
        <div class="ml-6 mr-6">
          •
        </div>
        <div class="text-12 leading-20">
          每个蝉选账号每个自然月总提现金额不能超过98000元，并且每天仅可提现1次。
        </div>
      </div>
      <div class="mt-6 flex">
        <div class="ml-6 mr-6">
          •
        </div>
        <div v-if="walletType !== 'pangolin_wallet'" class="text-12 leading-20">
          办理个体工商户提供增值税专用发票可走线下提现免手续费{{ !isQp ? '（抖客钱包仅支持6%增值税专用发票提现）' : '' }}，点击查看<span class="text-#FF5628" @click="onClickToUrl">《个体如何办理个体工商户》</span>或
          <span class="text-#FF5628" @click="onContact">联系小蝉同学</span>。
        </div>
        <div v-else class="text-12 leading-20">
          企业用户提供增值税专用发票可走线下提现免手续费（抖客钱包仅支持6%增值税专用发票提现），如有疑问请<span class="text-#FF5628" @click="onContact">联系小蝉同学</span>。
        </div>
      </div>
    </div>
    <div class="mt-16 text-12 text-#4E5969">
      <div class="text-14 text-#1D2129 font-500">
        资金安全提示
      </div>
      <div class="mt-4">
        为了您资金安全，需完成实名认证后才能提现佣金。
      </div>
    </div>
    <div class="mt-16 text-12 text-#4E5969">
      <div class="text-14 text-#1D2129 font-500">
        到账时间
      </div>
      <div class="mt-4">
        提现申请成功后，预计48小时内到账，节假日顺延至72小时。
      </div>
    </div>
    <AddShowcaseCustomerCode ref="addShowcaseCustomerCodeRef" />
  </div>
</template>

<script setup>
import AddShowcaseCustomerCode from '@/pages/cx/money/components/add-showcase-customer-code.vue'

defineProps({
  isQp: {
    type: Boolean,
    default: false,
  },
  walletType: {
    type: String,
    default: '',
  },
})

const addShowcaseCustomerCodeRef = ref()

const onClickToUrl = () => {
  window.location.href = 'https://fhvv444021.feishu.cn/docx/RHVMdcI8GoF036xZFqEc50XunHh'
}

const onContact = () => {
  console.log(addShowcaseCustomerCodeRef.value)
  addShowcaseCustomerCodeRef.value.onOpen()
}
</script>

<style scoped lang="scss">

</style>

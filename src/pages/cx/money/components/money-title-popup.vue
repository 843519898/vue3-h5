<template>
  <van-popup v-model:show="state.show" position="center" round @close="onClose">
    <div class="w-311">
      <div class="flex flex-col items-center justify-center overflow-x-auto p-24 leading-20">
        <div class="text-16 text-#1D2129 font-500">
          《国家税务总局关于互联网平台企业报送涉税信息有关事项的公告》
        </div>
        <div class="mt-8 text-12 text-#4E5969">
          尊敬的用户：<br>
          根据<span class="text-#FF5628">《国家税务总局关于互联网平台企业报送涉税信息有关事项的公告》</span>要求，为配合税务机关做好税收征管工作，确保平台的税务合规性，本平台将按规定向税务机关定期报送平台内的涉税信息数据。
        </div>
        <div class="mt-16 text-12 text-#4E5969">
          平台更新了提现规则，具体如下：<br>
          <div class="flex">
            <div class="ml-6 mr-6">
              •
            </div>
            <div class="text-12 leading-20">
              根据国家要求，单笔最高可提现金额为1万元，单笔最低可提现金额为1.00元，<span class="text-#FF5628">每次提现系统将根据新的个税计税申报规则预扣个税及收取6.5%的提现手续费。</span>
            </div>
          </div>
          <div class="flex">
            <div class="ml-6 mr-6">
              •
            </div>
            <div class="text-12 leading-20">
              为了您的资金安全及税务合规要求，提现账户需完成实名认证后才可发起提现。
            </div>
          </div>
          <div class="flex">
            <div class="ml-6 mr-6">
              •
            </div>
            <div class="text-12 leading-20">
              每个蝉选账号每个自然月总提现金额不能超过98000元，并且每天仅可提现1次。
            </div>
          </div>
          <div class="flex">
            <div class="ml-6 mr-6">
              •
            </div>
            <div class="text-12 leading-20">
              企业提现（公司/个体工商户），<span class="text-#FF5628">提供增值税专用发票免手续费</span>。
            </div>
          </div>
        </div>
        <div class="mt-16 text-12 text-#4E5969">
          感谢各位用户的理解与配合，平台将持续为大家提供合规合法的经营支持，共同维护良好的市场秩序。如有任何疑问，可随时联系平台运营！
        </div>
      </div>
      <div class="px-24 pb-24" @click="onKnow">
        <div class="h-40 flex items-center justify-center rounded-full bg-#FF5628 text-14 text-#FFF font-500">
          我知道了
        </div>
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { onCheckShow, onMarkRead } from '@/api/money.js'

const props = defineProps({
  walletType: {
    type: [String, Number],
    default: '',
  },
})

const state = reactive({
  show: false,
})

onMounted(() => {
  nextTick(() => {
    onCheckPopup()
  })
})

const onOpen = () => {
  state.show = true
}
const onClose = () => {
  state.show = false
}

const onCheckPopup = async () => {
  const { data: { data, code, errMsg } } = await onCheckShow({
    popup_code: props.walletType === 'pangolin_wallet' ? 'dk_tax' : props.walletType === 'section_wallet' ? 'qp_tax' : 'jx_tax',
  })
  if (code !== 0) {
    showToast(errMsg)
    return
  }
  if (data?.should_show) {
    onOpen()
  }
}

const onKnow = async () => {
  await onMarkRead({
    popup_code: props.walletType === 'pangolin_wallet' ? 'dk_tax' : props.walletType === 'section_wallet' ? 'qp_tax' : 'jx_tax',
  })
  onClose()
}

defineExpose({
  onOpen,
  onClose,
})
</script>

<style scoped lang="scss">

</style>

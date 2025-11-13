<template>
  <div class="mx-12 rounded-8 bg-#FFF">
    <van-form ref="formRef" @submit="onSuccess">
      <van-cell-group inset>
        <van-field
          v-model="state.form.name"
          label="真实姓名"
          label-width="72"
          name="name"
          placeholder="请输入您的真实姓名"
          :rules="[{ required: true, message: '请填写真实姓名' }]"
        />
        <van-field
          v-model="state.form.id_card"
          label="身份证号"
          label-width="72"
          name="id_card"
          placeholder="请输入您的身份证号"
          :rules="[{ required: true, message: '身份证号' }]"
        />
        <van-field
          v-model="state.form.pay_account"
          label="支付宝账号"
          label-width="72"
          name="pay_account"
          placeholder="请输入本人支付宝账号（手机/邮箱）"
          :rules="[{ required: true, message: '请输入本人支付宝账号（手机/邮箱）' }]"
        />
        <van-field
          v-model="state.form.phone"
          label="手机号"
          label-width="72"
          name="phone"
          placeholder="请输入您支付宝绑定的手机号"
          :rules="[{ required: true, message: '请输入您支付宝绑定的手机号' }]"
        />
      </van-cell-group>
    </van-form>
    <div class="fixed bottom-0 left-0 right-0 bg-#FFF px-16 pt-16">
      <div class="flex">
        <div class="relative mr-8 w-18 -bottom-2">
          <van-checkbox v-model="checked" icon-size="14" checked-color="#FF5628" />
        </div>
        <div class="text-12 text-#4E5969">
          本人承若已阅读并同意<span class="text-#FF5628" @click.stop="onAgreementUrl">《经营服务合作协议》</span>，本人按协议内容向贵公司相应服务
        </div>
      </div>
      <div class="mt-16 h-60 flex items-center">
        <div class="relative h-44 w-100% flex items-center justify-center rounded-full bg-#FF5628 text-14 text-#FFF" @click="onStep">
          下一步
          <div v-if="buttonDisable" class="absolute bottom-0 left-0 right-0 top-0" style="background: rgba(255, 255, 255, 0.6)" />
        </div>
      </div>
      <div class="safe-area-bottom" />
    </div>
  </div>
</template>

<script setup>
import { createWithdrawalAccount, getAgreementConfigs } from '@/api/money.js'
import { useRouter } from 'vue-router'

const props = defineProps({
  walletType: {
    type: [String, Number],
    default: '',
  },
})
const emit = defineEmits(['onStepSuccess'])
const checked = ref(false)
const router = useRouter()

const state = reactive({
  form: {
    name: '',
    id_card: '',
    pay_account: '',
    phone: '',
  },
  agreement_config_id: 1,
  agreement_url: '',
})
const buttonDisable = computed(() => {
  return (getValidation() ?? true) || !checked.value
})

onMounted(() => {
  nextTick(() => {
    getConfig()
  })
})

const formRef = ref()
const submitFrom = () => {
  formRef.value.submit()
}

const onSuccess = async () => {
  await onCreatAccount()
}

const getValidation = () => {
  const res = formRef.value?.getValidationStatus()
  console.log(res)
  let isSuccess = false
  for (const key in res) {
    if (res[key] !== 'passed') {
      isSuccess = true
    }
  }
  return isSuccess
}

const onCreatAccount = async () => {
  try {
    const {
      data: { data, code, msg },
    } = await createWithdrawalAccount({
      business_line: props?.walletType === 'pangolin_wallet' ? 'dk' : props?.walletType === 'section_wallet' ? 'qp' : 'jx',
      agreement_config_id: state.agreement_config_id,
      ...state.form,
    })
    if (code !== 0) {
      showToast(msg)
      return
    }
    emit('onStepSuccess', data?.uuid)
  }
  catch (e) {
    console.log(e)
  }
}

const getConfig = async () => {
  const {
    data: { data, code, msg },
  } = await getAgreementConfigs({
    business_line: props?.walletType === 'pangolin_wallet' ? 'dk' : props?.walletType === 'section_wallet' ? 'qp' : 'jx',
  })
  state.agreement_config_id = data?.list[0]?.id ?? 1
  state.agreement_url = data?.list[0]?.agreement_url ?? ''
}

const onStep = async () => {
  if (buttonDisable.value)
    return
  submitFrom()
}

const onAgreementUrl = async () => {
  // window.location.href = state.agreement_url
  router.push(`/cx/agreement`)
}

defineExpose({
  submitFrom,
  getValidation,
})
</script>

<style scoped lang="scss">
::v-deep .van-form {
  .van-cell {
    padding-top: 16px;
    padding-bottom: 16px;
  }
  .van-field__control {
    color: #1d2129;
    font-weight: 400;
    font-size: 14px;
  }
  input::placeholder {
    font-size: 14px;
    font-weight: 400;
    color: #86909c;
  }
  .van-field__label {
    label {
      font-size: 14px !important;
      font-weight: 400 !important;
      color: #4e5969 !important;
    }
  }
}
</style>

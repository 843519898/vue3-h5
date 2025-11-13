<template>
  <van-popup v-model:show="showCenter" round position="center">
    <div class="w-311 flex flex-col items-center p-24">
      <div class="flex items-center text-16 text-#1D2129 font-500">
        <img src="@cdn?3fc2e3ac3f2a" class="mr-8 h-20 w-20">
        确认删除提现账户
      </div>
      <div class="mt-24 w-100% rounded-8 bg-#F7F8FA px-18 py-24">
        <div class="flex items-center">
          <div class="w-84 text-14 text-#86909C">
            真实姓名：
          </div>
          <div class="flex items-center">
            <div class="text-14 text-#1D2129 font-500">
              {{ state.item.name }}
            </div>
            <div v-if="state.item.verify_status === 3" class="ml-8 h-22 w-64 flex items-center justify-center rounded-4 bg-#E8FFEA">
              <img src="@cdn?46272cc4a127" class="h-12 w-12">
              <span class="ml-4 text-12 text-#00B42A font-500">已认证</span>
            </div>
            <div v-else class="ml-8 h-22 w-48 flex items-center justify-center rounded-4 bg-#FFECE8 text-12 text-#F53F3F">
              待实名
            </div>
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
      <div class="mt-24 w-100% flex items-center">
        <div class="h-40 flex flex-1 items-center justify-center rounded-full bg-#F2F3F5 text-14 text-#4E5969 font-500" @click="onClose">
          取消
        </div>
        <div class="ml-16 h-40 flex flex-1 items-center justify-center rounded-full bg-#FF5628 text-14 text-#FFFFFF font-500" @click="onDel">
          确认删除
        </div>
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { deleteWithdrawalAccount } from '@/api/money.js'

const emit = defineEmits(['onReset'])
const showCenter = ref(false)
const state = reactive({
  item: {},
})

const onOpen = (item) => {
  state.item = item
  showCenter.value = true
}

const onClose = () => {
  showCenter.value = false
}

const onDel = async () => {
  try {
    const { data: { data, code, errMsg } } = await deleteWithdrawalAccount({
      uuid: state.item.uuid ?? '',
    })
    if (code !== 0) {
      showToast(errMsg)
      return
    }
    showToast('删除成功')
    emit('onReset', state.item)
    onClose()
  }
  catch (e) {
    console.log(e)
  }
}

defineExpose({
  onOpen,
})
</script>

<style scoped lang="scss">

</style>

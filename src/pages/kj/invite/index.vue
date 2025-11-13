<template>
  <div>
    <div class="flex justify-center pt-100 text-24 text-#000000 font-500">
      <div class="w-291">
        请输入您的邀请码
      </div>
    </div>
    <div class="mt-24 flex justify-center">
      <div class="w-291 border-1 border-#E5E6EB rounded-8 border-solid">
        <van-field v-model="keyword" :border="false" placeholder="请输入6位邀请码" class="!bg-transparent" />
      </div>
    </div>
    <div class="mt-40 flex flex-col items-center justify-center">
      <van-button type="primary" class="!h-48 !w-291 !rounded-8 !border-none !bg-#22262C !text-16 !text-#A1F74A" @click="onSubmit">
        确定
      </van-button>
      <!--      <van-button type="primary" class="!mt-12 !h-48 !w-291 !rounded-8 !border-none !bg-transparent !text-16 !text-#86909C"> -->
      <!--        取消 -->
      <!--      </van-button> -->
    </div>
    <div class="mt-250 flex justify-center">
      <img src="@cdn?db493feb27c0" class="h-20 w-67">
    </div>
  </div>
</template>

<script setup>
import { invitationVerifyAndUse } from '@/api/kuai-jian.js'
import { getDeviceId, verifySuccess } from '@/utils/js-bridge.js'
import { promiseTimeout } from '@vueuse/core'

const keyword = ref('')

const onSubmit = async () => {
  const { data } = await getDeviceId()
  const res = await invitationVerifyAndUse({
    invitation_code: `${keyword.value}`,
    device_id: `${data}`,
  })
  if (res.data.code !== 0) {
    showToast(res.data.errMsg)
    return
  }
  if (res.data.data) {
    showToast('邀请码验证成功')
    await promiseTimeout(2000)
    await verifySuccess({
      isSuccess: true,
      code: `${keyword.value}`,
    })
  }
  else {
    showToast('邀请码验证失败或者被使用，请重试')
  }
}
</script>

<style scoped>

</style>

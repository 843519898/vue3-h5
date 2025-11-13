<template>
  <van-popup v-model:show="show" round class="verify-popup" teleport="#qpMoneyPage" @click-overlay="handleClose">
    <div class="p-16 pb-24">
      <div class="flex items-center justify-between pb-16">
        <div class="text-16 font-600">
          身份验证
        </div>
        <van-icon name="cross" @click="handleClose" />
      </div>
      <div class="verify-content">
        <div class="mb-16 text-14 text-#666">
          账户绑定的手机号 {{ maskedPhone }}
        </div>
        <div class="mb-16">
          <van-field
            v-model="code"
            type="digit"
            maxlength="6"
            placeholder="输入验证码"
            class="verify-code-input"
            :border="false"
          >
            <template #button>
              <div
                class="cursor-pointer text-#FF5628"
                tabindex="0"
                role="button"
                aria-label="发送验证码"
                @click="handleSendCode"
              >
                {{ seconds === 60 ? '发送验证码' : `${seconds}秒后重发` }}
              </div>
            </template>
          </van-field>
        </div>
        <van-button
          type="primary"
          block
          class="confirm-btn"
          tabindex="0"
          role="button"
          aria-label="确认提现"
          @click="handleConfirm"
        >
          确认提现
        </van-button>
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { codeValidate, send_sms } from '@/api/money.js'
import { useUserStore } from '@/stores/modules/user.js'

// 定义props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
})

// 定义emits
const emit = defineEmits(['update:visible', 'send-code', 'confirm', 'close'])

// 使用Pinia store
const userStore = useUserStore()

// 响应式数据
const code = ref('')
const show = ref(props.visible)
const seconds = ref(60) // 倒计时秒数
const timeOut = ref(null) // 倒计时定时器
const smsNumber = ref('') // 短信流水号

// 计算属性 - 获取掩码后的手机号
const maskedPhone = computed(() => {
  const phoneNumber = userStore.userInfo?.mobile || ''
  if (!phoneNumber)
    return ''
  if (phoneNumber.length >= 11) {
    return `${phoneNumber.substring(0, 3)}****${phoneNumber.substring(7)}`
  }
  return phoneNumber
})

// 监听器
watch(() => props.visible, (val) => {
  show.value = val
})

watch(show, (val) => {
  emit('update:visible', val)
  if (!val) {
    // 关闭弹窗时重置验证码
    code.value = ''
  }
})

// 组件卸载时清除定时器，防止内存泄漏
onBeforeUnmount(() => {
  if (timeOut.value) {
    clearTimeout(timeOut.value)
    timeOut.value = null
  }
})

// 倒计时逻辑
const startCountdown = () => {
  seconds.value--
  if (seconds.value <= 0) {
    seconds.value = 60
    if (timeOut.value) {
      clearTimeout(timeOut.value)
      timeOut.value = null
    }
    return
  }
  timeOut.value = setTimeout(() => {
    startCountdown()
  }, 1000)
}

// 发送验证码
const handleSendCode = async () => {
  // 如果倒计时未结束，不允许重复发送
  if (seconds.value !== 60)
    return

  try {
    // 开始倒计时
    startCountdown()

    // 调用发送验证码接口
    const { data } = await send_sms({ phone: userStore.userInfo?.mobile })
    if (data.code === 0 && data.data) {
      smsNumber.value = data.data // 保存短信流水号
      showToast('验证码发送成功')
      // 通知父组件验证码已发送
      // eslint-disable-next-line vue/custom-event-name-casing
      emit('send-code', smsNumber.value)
    }
    else {
      showToast(data.message || '验证码发送失败')
      // 发送失败时重置倒计时
      seconds.value = 60
      if (timeOut.value) {
        clearTimeout(timeOut.value)
        timeOut.value = null
      }
    }
  }
  catch (error) {
    console.error('发送验证码失败:', error)
    showToast('验证码发送失败，请稍后重试')
    // 发送失败时重置倒计时
    seconds.value = 60
    if (timeOut.value) {
      clearTimeout(timeOut.value)
      timeOut.value = null
    }
  }
}

// 验证码校验
const validateCode = async () => {
  if (!code.value) {
    showToast('请输入验证码')
    return false
  }

  // 验证码必须是6位数字
  if (!/^\d{6}$/.test(code.value)) {
    showToast('请输入6位数字验证码')
    return false
  }

  try {
    // 调用验证码校验接口
    const { data } = await codeValidate({
      code: code.value,
      number: smsNumber.value,
    })

    if (data.code === 0) {
      return true
    }
    else {
      showToast(data.errMsg || '验证码错误')
      return false
    }
  }
  catch (error) {
    console.error('验证码校验失败:', error)
    showToast('验证码校验失败，请稍后重试')
    return false
  }
}

// 确认提现
const handleConfirm = async () => {
  // 先校验验证码
  const isValid = await validateCode()
  if (!isValid)
    return

  // 验证通过，触发确认事件
  emit('confirm', code.value)
}

// 关闭弹窗
const handleClose = () => {
  emit('close')
  show.value = false
  // 不再清除倒计时定时器，确保倒计时持续运行
}
</script>

<style scoped>
.verify-popup {
  width: 80%;
  border-radius: 8px;
}

.verify-code-input {
  border-bottom: 1px solid #eee;
  margin-bottom: 24px;
}

.confirm-btn {
  height: 40px;
  border-radius: 4px;
  background-color: #ff5628;
  border-color: #ff5628;
}
</style>

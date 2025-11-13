<template>
  <CxPopup :show="show" title="短信验证" @change="(v) => show = v">
    <div class="box">
      <div class="phone-number">
        手机号：{{ phoneNumber }}
      </div>
      <div class="field-box">
        <van-field v-model="smsCode" center clearable placeholder="请输入验证码">
          <template #button>
            <div class="send-button" :disabled="isDisabledSend" @click="sendMsg">
              <span v-show="!isDisabledSend"> {{ resend ? '重新发送' : '发送验证码' }} </span>
              <span v-show="isDisabledSend"> {{ timeCount }}s </span>
            </div>
          </template>
        </van-field>
      </div>
      <div class="button" @click="onConfirm">
        确定注销
      </div>
    </div>
  </CxPopup>
</template>

<script>
import CxPopup from '@/components/common/cx-popup.vue'
import { timeout } from '@/utils/timeout'
import { deleteAccountApi, sendMessageApi } from '@/api/user'

export default {
  name: 'SendMessagePopup',
  components: {
    CxPopup,
  },
  props: {
    phoneNumber: {
      type: String,
      default: '',
    },
  },
  emits: ['onOk'],
  data() {
    return {
      show: false,
      timeCount: 0,
      smsCode: '',
      smsNumber: '',
      resend: false,
      sendLoading: false,
    }
  },
  computed: {
    isDisabledSend() {
      return this.timeCount > 0
    },
  },
  methods: {
    async sendMsg() {
      if (this.isDisabledSend || this.sendLoading)
        return
      this.sendLoading = true
      try {
        const {
          data: { data, errCode, errMsg },
        } = await sendMessageApi({ scene: 'delete_account' })
        if (errCode === 0) {
          this.smsNumber = data
          this.timeCount = 60
          this.countDown()
          this.resend = true
        }
        else {
          this.$toast.fail(errMsg)
        }
      }
      catch (e) {
        this.$toast.fail('发送失败')
      }
      finally {
        this.sendLoading = false
      }
    },
    async countDown() {
      this.timeCount--
      await timeout(1000)
      if (this.timeCount > 0) {
        this.countDown()
      }
    },
    checkParams() {
      if (!this.smsCode) {
        return Promise.reject('请输入短信验证码')
      }
      if (!this.smsNumber) {
        return Promise.reject('请发送验证码')
      }
    },
    async handelCancellation() {
      const {
        data: { data, errCode, errMsg },
      } = await deleteAccountApi({
        code: this.smsCode,
        number: this.smsNumber,
      })
      if (errCode === 0) {
        this.show = false
        this.$emit('onOk', data)
      }
      else {
        return Promise.reject(errMsg)
      }
    },
    async onConfirm() {
      try {
        await this.checkParams()
        await this.handelCancellation()
      }
      catch (e) {
        showToast(e)
      }
    },
    onOpen() {
      this.show = true
    },
  },
}
</script>

<style lang="scss" scoped>
.phone-number {
  font-size: 12px;
  line-height: 18px;
  color: #999;
}

.field-box {
  height: 45px;
  background: #f9f9f9;
  border-radius: 8px;
}

::v-deep .van-cell {
  padding: 12px 0 12px 12px;
  margin-top: 16px;
  background: transparent;
}

.send-button {
  width: 95px;
  font-size: 14px;
  line-height: 20px;
  color: #ff5628;
  text-align: center;
  border-left: 1px solid #d1d1d1;
}

.button {
  display: flex;
  height: 45px;
  margin-top: 20px;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  color: #fff;
  text-align: center;
  background: #ff5628;
  border-radius: 8px;
  box-shadow: 0 5px 20px rgb(96 82 255 / 10%);
  align-items: center;
  justify-content: center;
}
</style>

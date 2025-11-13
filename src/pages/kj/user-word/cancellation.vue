<template>
  <div class="page-account-cancellation">
    <div class="box">
      <div class="title">
        申请注销账号
      </div>
      <div class="phone-number">
        {{ phoneNumber }}
      </div>
      <div class="subtitle">
        一经注销以下权限和资产将失效
      </div>
      <div class="list">
        <div v-for="(i, index) in state.list" :key="index" class="list-item">
          <img class="list-icon" src="@cdn?12ea5b6406eb">
          <span class="list-desc">{{ i }}</span>
        </div>
      </div>
      <div class="ok-button" @click="onCancellation">
        确认注销
      </div>
    </div>
    <div class="footer safe-area-inset-bottom">
      <van-checkbox v-model="state.agreement" checked-color="#FF7344" class="c999 fs12 afreement-box" shape="round">
        <div>同意</div>
      </van-checkbox>
      <span class="agreement-btn" @click="goAgreement"> 《蝉快剪账号注销协议》 </span>
    </div>
    <SendMessagePopup ref="sendMsgPop" :phone-number="phoneNumber" @on-ok="onOk" />
    <CancellationSuccessPopup ref="tipsPop" />
  </div>
</template>

<script setup>
import SendMessagePopup from './components/send-message-popup.vue'
import CancellationSuccessPopup from './components/cancellation-success-popup.vue'
import { useUserStore } from '@/stores/index.js'
import {openFlutterRouteLink, openWebPage} from '@/utils/js-bridge.js'
import { getCXH5Url } from '@/utils/tools.js'

const sendMsgPop = ref()
const tipsPop = ref()
const userStore = useUserStore()
const router = useRouter()

const phoneNumber = computed(() => userStore.userInfo?.phone)

const state = reactive(
  {
    agreement: false,
    list: [
      '我的抖音号',
      '历史生成纪录',
      '账号所关联的订单及带货数据将无法查询与召回',
      '会员权益',
    ],
  },
)

const onCancellation = () => {
  if (state.agreement) {
    sendMsgPop.value.onOpen()
  }
  else {
    showToast('请先阅读并同意注销协议')
  }
}

function goAgreement() {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/cancellation-agreement`)
  }
  else {
    openWebPage(`${getCXH5Url()}/h5/kj/cancellation-agreement`)
  }
}

const onOk = (time) => {
  tipsPop?.value.onOpen(time)
}
</script>

<style lang="scss" scoped>
.page-account-cancellation {
  display: flex;
  min-height: 100vh;
  padding: 30px 27px;
  flex-direction: column;
}

.box {
  flex: 1;
}

.title {
  font-size: 14px;
  line-height: 20px;
  color: #999;
}

.phone-number {
  margin-top: 12px;
  font-family: MCDS;
  font-size: 20px;
  font-style: normal;
  font-weight: 600;
  line-height: 33px;
  color: #333;
}

.subtitle {
  margin-top: 40px;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  color: #999;
  text-align: justify;
}

.list {
  margin-top: 24px;
}

.list-item {
  display: flex;

  &:not(:first-child) {
    margin-top: 20px;
  }

  .list-icon {
    width: 18px;
    height: 18px;
  }

  .list-desc {
    margin-left: 8px;
    font-size: 14px;
    line-height: 20px;
    color: #333;
  }
}

.ok-button {
  display: flex;
  height: 45px;
  margin-top: 68px;
  margin-bottom: 68px;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  color: #fff;
  text-align: center;
  background: #ff5628;
  border-radius: 8px;
  box-shadow: 0 5px 20px rgb(255 82 82 / 10%);
  align-items: center;
  justify-content: center;
}

.footer {
  display: flex;
  justify-content: center;

  ::v-deep .van-checkbox__icon {
    height: auto;

    .van-icon {
      width: 16px;
      height: 16px;
      line-height: 16px;
    }
  }

  ::v-deep .van-checkbox__label {
    margin-left: 11px;
  }
}

.agreement-box {
  font-size: 12px;
  line-height: 16px;
  color: #babbbc;
}

.agreement-btn {
  color: rgb(255 86 40);
}
</style>

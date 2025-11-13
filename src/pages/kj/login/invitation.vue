<template>
  <div class="min-h-100vh bg-top">
    <!-- 悬浮头部 -->
    <div class="fixed left-0 right-0 top-0 z-50 bg-#6170fd backdrop-blur-sm">
      <div :style="{ height: `${appStatusHeight}px` }" />
      <div class="relative h-44 flex items-center justify-center">
        <img src="@cdn?0b97922c34e9" class="absolute left-12 top-10 h-24 w-24" @click="onBack">
        <span class="text-18 color-white font-500">邀请有礼</span>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div :style="{ paddingTop: `${appStatusHeight + 44}px` }">
      <img src="@cdn?8073fc2d60c3" class="w-100%">
      <div class="transform pl-12 pr-12 -translate-y-80px">
        <div class="border-1 border-#FFF rounded-16 border-solid bg-#FFF pb-20 pt-20 bg-opacity-80!">
          <div class="flex justify-center">
            <img src="@cdn?24fa1285572e" class="h-32">
          </div>
          <div class="mt-16 flex justify-center">
            <img src="@cdn?436f046d5604" class="h-120">
          </div>
          <div class="mt-16 flex justify-center">
            <div
              class="button-sha relative h-48 w-255 flex items-center justify-center border-3 border-#FFF rounded-full border-solid from-#26AFFE to-#6937FF bg-gradient-to-r"
              @click="onGoCode()"
            >
              <div class="bg-grad-FFF absolute left-11 right-11 top-5 h-25 rounded-full pl-13 pr-13">
                <div class="bg-grad-FFF h-25 rounded-full" />
              </div>
              <img src="@cdn?8e6b2e093404" class="h-18">
            </div>
          </div>
        </div>
        <div class="mt-16 border-1 border-#FFF rounded-16 border-solid bg-#FFF pb-20 pl-12 pr-12 pt-20 bg-opacity-80!">
          <InvitationRecord />
        </div>
        <div class="mt-32">
          <div class="text-16 text-#1C1C1E font-500">
            活动规则：
          </div>
          <div class="mt-12 text-12 text-#1C1C1E font-500">
            一、参与条件
          </div>
          <div class="mt-4 text-12 text-#636366 font-400 leading-20">
            1.邀请人必须为蝉快剪会员用户。<br>
            2.被邀请人须为从未在蝉快剪注册的用户。
          </div>
          <div class="mt-12 text-12 text-#1C1C1E font-500">
            二、邀请规则
          </div>
          <div class="mt-4 text-12 text-#636366 font-400 leading-20">
            <div class="flex">
              <div>1.</div>
              <div>邀请者通过APP分享邀请链接或者邀请码，成功邀请新用户注册后30天内购买蝉快剪会员，邀请者可获得返现奖励。</div>
            </div>
            2.邀请者获得返现奖励为新用户购买金额的40%。<br>
            3.返现金额次月可提现，进入返现页面可操作，联系客服同学；<br>
          </div>
          <div class="mt-12 text-12 text-#1C1C1E font-500">
            三、活动声明
          </div>
          <div class="mt-4 text-12 text-#636366 font-400 leading-20">
            <div class="flex">
              <div>1.</div>
              <div>凡参加本次活动，即表示您完全且无条件接受本条款与条件并同意受其约束，您必须遵守活动的相关规则，不得使用任何包括但不限于舞弊、扰乱系统、侵犯第三方合法权益等手段以谋求获得奖励。若发现您在活动中使用任何不正当的手段参加活动（包括但不限于通过退款套利），一经证实作弊，我们将限制账号登录，返现清零，亦有权追回用户已领取的奖励。</div>
            </div>
            <div class="flex">
              <div>2.</div>
              <div>活动主办方不对因网络传输或用户硬件原因而导致参与者信息错误或延误承担任何责任。</div>
            </div>
            <div class="flex">
              <div>3.</div>
              <div>如遇不可抗力（包括但不限于活动中存在大面积舞弊行为、活动遭受严重网络攻击或因系统故障导致活动奖励大批量出错，活动不能正常进行），活动主办方有权取消、修改或暂停本活动。</div>
            </div>
            4.本活动最终解释权归主办方蝉快剪所有。<br>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/index.js'
import { backPages, openRouteLink } from '@/utils/js-bridge.js'
import InvitationRecord from '@/pages/kj/login/components/invitation-record.vue'
import { getCXH5Url } from '@/utils/tools.js'

const router = useRouter()
const userStore = useUserStore()

const appStatusHeight = userStore.env.statusBarHeight

const onBack = () => {
  backPages(userStore)
}

const onGoCode = () => {
  if (userStore?.env.platform === 'web') {
    router.push(`/kj/invitationCode`)
  }
  else {
    openRouteLink(userStore, `${getCXH5Url()}/h5/kj/invitationCode`)
  }
}
</script>

<style scoped lang="scss">
.bg-top {
  background: radial-gradient(158.01% 92.86% at 50% 100%, #c5e1ff 500px, #6170fd 100%);
}
.button-sha {
  box-shadow:
    0px 4px 8px 0px #4b7ad96e,
    inset 27px 18px 40.7px 0px #26affe;
}
.bg-grad-FFF {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0) 100%);
}
</style>

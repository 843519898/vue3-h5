/* eslint-disable */
<template>
  <div class="page relative flex flex-col items-center">
    <!--    <div class="title-bar c333 fs17 font-weight-500">下载蝉选app</div>-->
    <div class="relative flex flex-col items-center min-h-85vh">
      <img src="@cdn?e3aebe728ce6" class="bg absolute" />
      <img src="@cdn?458c637bf6f2" class="w-210 h-90 mt-170" />
      <div class="text-14 text-#636366">剪辑上快剪 创作快人一步</div>
      <div class="download-btn z-3" @click="onClickDownload">立即下载</div>
    </div>
    <div class="relative mt-10 box-border w-full px-30 pb-50 -pt-50">
      <div class="border-t-1 border-t-#E3E4E580 border-t-solid pb-30"></div>
      <div class="w-full flex flex items-center items-center justify-between">
        <div class="text-10 font-300 text-#999">应用名称：蝉快剪APP</div>
        <div @click="onGotoPrivacyAgreement">
          <span class="text-10 font-300 text-#999">隐私政策：</span>
          <span class="text-10 font-300 text-#999 underline">查看详情</span>
        </div>
      </div>
      <div class="w-full flex flex items-center items-center justify-between">
        <div class="text-10 font-300 text-#999">应用版本：{{ currentVersion }}</div>
        <div @click="onGotoUserAgreement">
          <span class="text-10 font-300 text-#999">用户权限：</span>
          <span class="text-10 font-300 text-#999 underline">查看详情</span>
        </div>
      </div>
      <div class="w-full flex flex items-center items-center justify-between">
        <div class="text-10 font-300 text-#999">开发者：厦门蝉客网络科技有限公司</div>
<!--        <div @click="onGotoProductAgreement">-->
<!--          <span class="text-10 font-300 text-#999">产品功能：</span>-->
<!--          <span class="text-10 font-300 text-#999 underline">查看详情</span>-->
<!--        </div>-->
      </div>
    </div>
    <van-overlay :show="show" z-index="999" @click="show = false">
      <img src="@cdn?6db82b9fde66" class="open-browser-tips" />
    </van-overlay>
  </div>
</template>
<script setup>
import {changeTitle, getCXH5Url, setHrefAdapterIframe} from '@/utils/tools.js'
import { getAppVersion } from '@/api/kuai-jian.js'
import {trackEvent} from "@/utils/track-event.js";

const show = ref(false)
const currentVersion = ref('')

onMounted(() => {
  getAppVersionData()
  changeTitle('下载蝉快剪app')
  console.log('mounted', isWechatClient(), androidSystem(), iosSystem(), isPc())
  trackEvent('CKJAPPDownloadPage', 'View')
})

const onGotoProductAgreement = () => {
  showToast('待确认内容')
  // this.$router.push({ path: '/agreement/product' })
}

const onGotoUserAgreement = () => {
  window.location.href = `${getCXH5Url()}/h5/kj/user`
}

const onGotoPrivacyAgreement = () => {
  window.location.href = `${getCXH5Url()}/h5/kj/privacy`
}

// 是否在微信客户端 （真机有效）
const isWechatClient = () => {
  return (
    navigator.userAgent.toLowerCase().includes('micromessenger') ||
    navigator.userAgent.toLowerCase().match(/MicroMessenger/i) === 'micromessenger'
  )
}

// 安卓系统
const androidSystem = () => {
  let ua = navigator.userAgent
  return ua.indexOf('Android') > -1 || ua.indexOf('Adr') > -1
}

// ios系统
const iosSystem = () => {
  let ua = navigator.userAgent
  return !!ua.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)
}

// 判断是否是pc
const isPc = () => {
  let ua = navigator.userAgent.toLowerCase()
  return !/ipad|iphone|midp|rv:1.2.3.4|ucweb|android|windows ce|windows mobile/.test(ua)
}

const onClickDownload = () => {
  trackEvent('CKJAPPDownloadPage', 'Click')
  console.log('download', iosSystem(), androidSystem(), isWechatClient())
  if (isWechatClient()) {
    show.value = true
    return
  }
  const href = iosSystem()
    ? 'https://itunes.apple.com/app/id6743525954'
    : 'https://cdn-static.chanmama.com/jx/app/chankuaijian.apk'

  if (self === top) {
    location.href = href
  } else {
    setHrefAdapterIframe(href)
  }
}

const getAppVersionData = async () => {
  const res = await getAppVersion()
  if (res.data.code === 0) {
    currentVersion.value = res.data.data.current_version || 'v2.0.0'
  }
}
</script>

<style lang="scss" scoped>
.page {
  //height: 812px; //900 - 44 -44
  background: #fff;

  .title-bar {
    position: fixed;
    top: 0;
    z-index: 2;
    display: flex;
    width: 100%;
    height: 44px;
    background: #fff;
    justify-content: center;
    align-items: center;
  }

  .bg {
    top: 120px;
    left: 64%;
    transform: translateX(-50%);
    width: max-content;
    height: 60%;
  }

  .logo {
    width: 75px;
    height: 115px;
    margin-top: 174px;
  }

  .tips-img {
    position: absolute;
    top: 343px;
    left: 191px;
    width: 116px;
    height: 26px;
  }

  .download-btn {
    display: flex;
    width: 238px;
    height: 46px;
    margin-top: 24px;
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    border-radius: 8px;
    box-shadow: 0 5px 20px rgb(96 82 255 / 10%);
    justify-content: center;
    align-items: center;
    background: #1C1C1E;
  }

  .icon-box {
    width: 100%;
    height: 400px;

    .icon {
      width: 62px;
      height: 62px;
    }

    .box-1 {
      top: 105px;
      left: 40px;
    }

    .box-2 {
      top: 71px;
      left: 255px;
    }

    .box-3 {
      top: 184px;
      left: 157px;
    }
  }

  .open-browser-tips {
    position: absolute;
    top: 9px;
    right: 26px;
    width: 147px;
    height: 81px;
  }
}
</style>

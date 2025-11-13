<template>
  <CxPopup :show="show" title="注销成功" :disable-close="true">
    <div class="box">
      <div class="desc">
        {{ tips }}
      </div>
      <div class="button" @click="onClose">
        我知道了
      </div>
    </div>
  </CxPopup>
</template>

<script>
import CxPopup from '@/components/common/cx-popup.vue'
import { onCancellationSuccess } from '@/utils/js-bridge'
import { useUserStore } from '@/stores/index.js'

export default {
  name: 'CancellationSuccessPopup',
  components: {
    CxPopup,
  },
  data() {
    return {
      show: false,
      tips: '',
    }
  },
  methods: {
    onClose() {
      const userStore = useUserStore()
      userStore.clearToken()
      onCancellationSuccess()
    },
    onOpen(tips) {
      this.tips = tips
      this.show = true
    },
  },
}
</script>

<style lang="scss" scoped>
.desc {
  font-family: 'PingFang HK';
  font-size: 14px;
  line-height: 22px;
  color: #666;
}

.button {
  display: flex;
  height: 45px;
  margin-top: 20px;
  font-family: 'PingFang HK';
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

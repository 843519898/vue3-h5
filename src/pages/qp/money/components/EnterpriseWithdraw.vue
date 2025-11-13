<template>
  <div class="p-16">
    <!-- 提现到账户信息 -->
    <div class="relative mb-12 rounded-8 bg-white p-16">
      <template v-if="hasWithdrawAccount">
        <div class="mb-12 text-14 text-#333 font-600">
          提现至
        </div>
        <div>
          <div class="mb-8 text-16 font-600">
            {{ withdrawAccount.name }}
          </div>
          <div class="text-14 text-#666">
            <div>银行卡号：{{ withdrawAccount.cardNumber }}</div>
            <div>开户行信息：{{ withdrawAccount.bankName }}</div>
          </div>
        </div>
        <div class="absolute right-16 top-16 text-14 text-#FF5628" @click="showAccountDialog = true">
          更换
        </div>
      </template>
      <template v-else>
        <div class="flex items-center justify-between py-24">
          <div class="text-16 text-#333 font-600">
            请设置提现账户
          </div>
          <div class="text-14 text-#FF5628" @click="showAccountDialog = true">
            设置
          </div>
        </div>
      </template>
    </div>

    <!-- 提现金额 -->
    <div class="mb-12 rounded-8 bg-white p-16">
      <div class="mb-12 text-14 text-#333 font-600">
        提现金额
      </div>
      <div class="mb-8 flex items-center">
        <span class="mr-8 text-24 font-bold">¥</span>
        <van-field
          v-model="withdrawAmount"
          type="number"
          placeholder=""
          class="withdraw-input flex-1 text-24 font-bold"
          :class="{ 'exceed-amount': isAmountExceeded }"
        />
        <span class="text-14 text-#FF5628" @click="handleWithdrawAll">全部提现</span>
      </div>
      <div class="text-14 text-#666">
        可提现金额：¥{{ availableAmount }}
      </div>
    </div>

    <!-- 提供发票 -->
    <div class="mb-12 rounded-8 bg-white p-16">
      <div class="mb-12 text-14 text-#333 font-600">
        提供发票
      </div>
      <div class="mb-16">
        <div class="mb-12 text-14 text-#666 font-600">
          发票类型
        </div>
        <div class="flex gap-12">
          <div
            class="h-44 flex flex-1 items-center justify-center rounded-4 text-14"
            :class="
              invoiceType === 'electron' ? 'bg-#FF5628 text-white' : 'border border-solid border-#ddd text-#333'
            "
            @click="handleSetInvoiceType('electron')"
          >
            电子发票
          </div>
          <div
            class="h-44 flex flex-1 items-center justify-center rounded-4 text-14"
            :class="
              invoiceType === 'paper' ? 'bg-#FF5628 text-white' : 'border border-solid border-#ddd text-#333'
            "
            @click="handleSetInvoiceType('paper')"
          >
            纸质发票
          </div>
        </div>
      </div>

      <!-- 电子发票上传区域 -->
      <div class="mb-12">
        <div class="mb-12 text-14 text-#333 font-600">
          上传发票
        </div>
        <div>
          <van-uploader
            v-model="invoiceFiles"
            :max-count="5"
            :after-read="handleAfterReadFile"
            :before-read="handleBeforeReadFile"
            :accept="acceptFileTypes"
          >
            <div
              class="upload-box relative h-80 w-80 flex items-center justify-center border border-#ddd rounded-4 border-dashed"
            />
          </van-uploader>
        </div>
      </div>

      <div v-if="invoiceType === 'electron'" class="mb-8 text-12 text-#666">
        电子发票请上传PDF或OFD格式文件，最多支持5张
      </div>

      <!-- 纸质发票区域 -->
      <template v-if="invoiceType === 'paper'">
        <div class="mb-12">
          <div class="mb-12 text-14 text-#333 font-600">
            请将发票原件寄到
          </div>
          <div class="flex items-center">
            <div class="text-14 text-#FF5628" @click="showAddressPopup = true">
              查看寄件地址»
            </div>
          </div>
        </div>
      </template>

      <div class="mb-12">
        <span
          class="cursor-pointer text-12 text-#FF5628"
          tabindex="0"
          role="link"
          aria-label="查看开票资料信息及发票示例"
          @click="handleNavigateToInvoiceGuide"
        >开票资料信息及发票示例»</span>
      </div>

      <div class="text-12 text-#666">
        <span>个人办理个体工商户进行企业提现<span class="font-600">无需手续费</span></span>
        <span class="ml-4 text-#FF5628" @click="handleOpenWechatArticle">《个人如何办理工商户》</span>
      </div>
    </div>

    <!-- 提示信息 -->
    <div class="mb-24 px-16 font-600">
      <div class="mb-8 text-14 text-#333">
        提示：
      </div>
      <div class="mb-4 text-12 text-#666">
        1、根据国家要求单笔最低可提现金额为1.00元，每天仅可提现1次。
      </div>
      <div class="mb-4 text-12 text-#666">
        2、成功申请提现后7个工作日内到账；
      </div>
    </div>

    <!-- 提现按钮 -->
    <div class="mb-24">
      <van-button type="primary" block class="withdraw-button h-44 text-16" @click="handleSubmitWithdraw">
        申请提现
      </van-button>
    </div>

    <!-- 设置提现账户弹窗 -->
    <van-popup v-model:show="showAccountDialog" teleport="#qpMoneyPage" position="bottom" round>
      <div class="p-16 pb-0">
        <div class="mb-16 flex items-center justify-between">
          <div class="text-16 font-600">
            设置提现账户
          </div>
          <van-icon name="cross" @click="showAccountDialog = false" />
        </div>
      </div>
      <div class="p-16">
        <van-form @submit="handleSaveAccount">
          <van-cell-group inset>
            <van-field
              v-model="accountForm.name"
              name="name"
              label="账户名称"
              placeholder="请输入账户名称"
              :rules="[{ required: true, message: '请输入账户名称' }]"
            />
            <van-field
              v-model="accountForm.cardNumber"
              name="cardNumber"
              label="银行卡号"
              placeholder="请输入银行卡号"
              :rules="[{ required: true, message: '请输入银行卡号' }]"
            />
            <van-field
              v-model="accountForm.bankName"
              name="bankName"
              label="开户行"
              placeholder="请输入开户行信息"
              :rules="[{ required: true, message: '请输入开户行信息' }]"
            />
          </van-cell-group>
          <div class="mt-24 px-16">
            <van-button round block type="primary" native-type="submit">
              保存
            </van-button>
          </div>
        </van-form>
      </div>
    </van-popup>

    <!-- 发票寄件地址弹窗 -->
    <van-popup v-model:show="showAddressPopup" teleport="#qpMoneyPage" round position="center">
      <div class="p-16">
        <div class="flex items-center justify-between pb-16">
          <div class="text-16 font-600">
            发票寄件地址
          </div>
          <van-icon name="cross" @click="showAddressPopup = false" />
        </div>
        <div class="address-content">
          <div class="mb-12">
            <div class="mb-8 text-14">
              联系人：李程辉
            </div>
            <div class="mb-8 text-14">
              联系方式：15160095535
            </div>
            <div class="mb-8 text-14">
              地址：厦门市思明区软件园二期望海路14号楼 之一101室，蝉妈妈
            </div>
          </div>
          <div class="mt-16">
            <van-button block type="primary" @click="handleCopyAddress">
              复制寄件地址
            </van-button>
          </div>
        </div>
      </div>
    </van-popup>

    <!-- 身份验证弹窗 -->
    <VerifyDialog
      :visible="showVerifyDialog"
      @update:visible="(val) => (showVerifyDialog = val)"
      @send-code="handleSendVerifyCode"
      @confirm="handleConfirmWithdraw"
      @close="showVerifyDialog = false"
    />
  </div>
</template>

<script>
import { useClipboard } from '@vueuse/core'
import { openWebPage } from '@/utils/js-bridge'
import { computed, defineComponent, onMounted, reactive, toRefs } from 'vue'
import { closeToast, showLoadingToast, showToast } from 'vant'

// 接口
import { bindEnterpriseBank, getEnterpriseBank, postAdditionalImg, walletWithdrawal } from '@/api/money.js'

// 组件
import VerifyDialog from './VerifyDialog.vue'
import { judgeClient } from '@/utils/tools.js'

export default defineComponent({
  name: 'EnterpriseWithdraw',
  components: {
    VerifyDialog,
  },
  props: {
    availableAmount: {
      type: Number,
      default: 0,
    },
  },
  setup(props) {
    const route = useRoute()
    const state = reactive({
      withdrawAmount: '', // 提现金额
      availableAmount: 0, // 可提现金额
      invoiceType: 'electron', // 发票类型：electron-电子发票，paper-纸质发票
      invoiceFiles: [], // 上传的发票文件（界面展示用）
      electronInvoiceUrls: [], // 电子发票文件路径（接口返回的，用于提交接口）
      paperInvoiceUrls: [], // 纸质发票文件路径（接口返回的，用于提交接口）
      hasWithdrawAccount: false, // 是否有提现账户信息
      withdrawAccount: {
        name: '',
        cardNumber: '',
        bankName: '',
      },
      showAccountDialog: false, // 是否显示设置账户弹窗
      showAddressPopup: false, // 是否显示寄件地址弹窗
      showVerifyDialog: false, // 是否显示身份验证弹窗
      verifyCode: '', // 验证码
      smsNumber: '', // 短信验证码流水号
      accountForm: {
        name: '',
        cardNumber: '',
        bankName: '',
      },
    })

    // 全部提现
    const handleWithdrawAll = () => {
      state.withdrawAmount = state.availableAmount
    }

    // 设置发票类型
    const handleSetInvoiceType = (type) => {
      // 如果发票类型变化，清空已上传的文件
      if (state.invoiceType !== type) {
        state.invoiceFiles = []
        // 不清空后台保存的URL数组，因为用户可能会切换回来
      }
      state.invoiceType = type
    }

    // 验证文件格式
    const handleBeforeReadFile = (file) => {
      // 获取文件名和扩展名
      const fileName = file.name || ''
      const fileExt = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase()

      // 根据发票类型检查文件格式
      if (state.invoiceType === 'electron') {
        // 电子发票只能上传PDF或OFD格式
        if (['pdf', 'ofd'].indexOf(fileExt) === -1) {
          showToast('电子发票只能上传PDF或OFD格式的文件')
          return false
        }
      }
      else if (state.invoiceType === 'paper') {
        // 纸质发票可以上传图片格式
        if (['jpg', 'jpeg', 'png'].indexOf(fileExt) === -1) {
          showToast('纸质发票请上传图片格式文件')
          return false
        }
      }

      return true
    }

    // 上传文件后的回调
    const handleAfterReadFile = async (file) => {
      try {
        // 创建FormData对象
        const formData = new FormData()
        formData.append('img', file.file)

        const toast = showLoadingToast({
          duration: 0,
          forbidClick: true,
          message: '正在上传...',
        })

        // 调用文件上传接口
        const { data } = await postAdditionalImg(formData)

        if (data.code === 0 && data.data && data.data.file) {
          // 保存接口返回的文件路径
          if (state.invoiceType === 'electron') {
            // 当前为电子发票，保存到电子发票URL数组
            state.electronInvoiceUrls.push(data.data.file)
          }
          else {
            // 当前为纸质发票，保存到纸质发票URL数组
            state.paperInvoiceUrls.push(data.data.file)
          }

          closeToast()
          showToast('文件上传成功')
        }
        else {
          // 失败时删除界面上的文件
          const index = state.invoiceFiles.findIndex(item => item.file === file.file)
          if (index !== -1) {
            state.invoiceFiles.splice(index, 1)
          }
          closeToast()
          showToast(data.message || '文件上传失败')
        }
      }
      catch (error) {
        console.error('文件上传错误:', error)
        // 失败时删除界面上的文件
        const index = state.invoiceFiles.findIndex(item => item.file === file.file)
        if (index !== -1) {
          state.invoiceFiles.splice(index, 1)
        }
        closeToast()
        showToast('文件上传失败，请重试')
      }
    }

    // 提交提现申请
    const handleSubmitWithdraw = () => {
      if (!state.withdrawAmount) {
        showToast('请输入提现金额')
        return
      }

      if (Number(state.withdrawAmount) <= 0) {
        showToast('提现金额必须大于0')
        return
      }

      if (Number(state.withdrawAmount) > Number(state.availableAmount)) {
        showToast('提现金额不能超过可提现金额')
        return
      }

      // 检查发票文件
      const invoiceUrlsToUse
        = state.invoiceType === 'electron' ? state.electronInvoiceUrls : state.paperInvoiceUrls
      if (invoiceUrlsToUse.length === 0) {
        showToast('请上传发票')
        return
      }

      // 显示身份验证弹窗
      state.showVerifyDialog = true
    }

    // 确认提现
    const handleConfirmWithdraw = async (code) => {
      if (!code) {
        showToast('请输入验证码')
        return
      }

      try {
        // 根据发票类型选择相应的发票URL数组
        const invoiceUrlsToUse
          = state.invoiceType === 'electron' ? state.electronInvoiceUrls : state.paperInvoiceUrls

        // 准备提现参数
        const params = {
          original_amount: Number(state.withdrawAmount),
          code,
          number: state.smsNumber,
          wallet_type: 'section_wallet', // 钱包类型：section_wallet
          withdrawal_type: 'enterprise', // 提现类型：企业
          invoice_type: state.invoiceType, // 发票类型：electron 或 paper
          // 使用接口返回的文件路径数组
          invoice_address: invoiceUrlsToUse,
        }

        // 调用提现接口
        const { data } = await walletWithdrawal(params)

        if (data.code === 0) {
          // 关闭弹窗
          state.showVerifyDialog = false
          showToast('提现申请已提交，请等待审核')

          // 清空提现金额和发票文件
          state.withdrawAmount = ''
          state.invoiceFiles = []
          state.electronInvoiceUrls = []
          state.paperInvoiceUrls = []
        }
        else {
          showToast(data.msg || '提现申请提交失败')
        }
      }
      catch (error) {
        console.error('提交提现申请失败:', error)
        // Toast.fail('提交提现申请失败，请稍后重试')
      }
    }

    // 发送验证码
    const handleSendVerifyCode = (smsNumber) => {
      state.smsNumber = smsNumber
      showToast('验证码已发送')
    }

    // 获取提现账户信息
    const fetchWithdrawAccount = async () => {
      try {
        // 调用获取企业银行卡信息接口
        const { data } = await getEnterpriseBank()

        if (data.code === 0 && data.data && data.data.is_bind) {
          // 有账户信息
          state.hasWithdrawAccount = true
          state.withdrawAccount = {
            uuid: data.data.uuid || '',
            name: data.data.account_name || '',
            cardNumber: data.data.card_number || '',
            bankName: data.data.opening_bank || '',
          }
        }
        else {
          // 没有账户信息
          state.hasWithdrawAccount = false
          state.withdrawAccount = {
            uuid: '',
            name: '',
            cardNumber: '',
            bankName: '',
          }
        }
      }
      catch (error) {
        console.error('获取企业银行卡信息失败:', error)
        // 出错时设置默认空账户
        state.hasWithdrawAccount = false
        state.withdrawAccount = {
          uuid: '',
          name: '',
          cardNumber: '',
          bankName: '',
        }
      }
    }

    // 保存提现账户信息
    const handleSaveAccount = async (values) => {
      try {
        // 准备请求参数
        const params = {
          account_name: values.name, // 账户名称
          card_number: values.cardNumber, // 银行卡号
          opening_bank: values.bankName, // 开户行信息
        }

        // 调用绑定企业银行卡接口
        const { data } = await bindEnterpriseBank(params)

        if (data.code === 0) {
          // 保存成功，更新账户信息
          state.withdrawAccount = {
            ...values,
            uuid: data.data?.uuid || '',
          }
          state.hasWithdrawAccount = true
          state.showAccountDialog = false
          showToast('账户信息保存成功')

          // 重新获取提现账户信息
          fetchWithdrawAccount()
        }
        else {
          showToast(data.message || '账户信息保存失败')
        }
      }
      catch (error) {
        console.error('保存账户信息失败:', error)
      }
    }

    watch(
      () => props.availableAmount,
      (newVal) => {
        state.availableAmount = newVal
      },
      {
        immediate: true,
      },
    )

    onMounted(() => {
      // 页面加载时获取提现账户信息
      fetchWithdrawAccount()
    })

    // 复制寄件地址
    const handleCopyAddress = () => {
      const { copy } = useClipboard()
      const address = '厦门市思明区软件园二期望海路14号楼 之一101室，蝉妈妈'
      copy(address)
      showToast('寄件地址已复制')
      state.showAddressPopup = false
    }

    // 计算提现金额是否超出可提现金额
    const isAmountExceeded = computed(() => {
      if (!state.withdrawAmount)
        return false
      return Number(state.withdrawAmount) > Number(state.availableAmount)
    })

    // 根据发票类型返回允许的文件格式
    const acceptFileTypes = computed(() => {
      return state.invoiceType === 'electron' ? '.pdf,.ofd' : '.jpg,.jpeg,.png'
    })

    // 跳转到公众号文章
    const handleOpenWechatArticle = () => {
      const platform = judgeClient()
      const url = 'https://mp.weixin.qq.com/s/1l8uI0s_UqM_tFtDKr9pkw'
      if (platform === 'iOS') {
        openWebPage(url)
      }
      else {
        window.open(url, '_blank')
      }
    }

    // 导航到开票指南页面
    const handleNavigateToInvoiceGuide = () => {
      window.location.href = '/wx/qp-wallet/invoice-guide'
    }

    return {
      ...toRefs(state),
      isAmountExceeded,
      acceptFileTypes,
      handleWithdrawAll,
      handleSetInvoiceType,
      handleBeforeReadFile,
      handleAfterReadFile,
      handleSubmitWithdraw,
      handleConfirmWithdraw,
      handleSendVerifyCode,
      handleSaveAccount,
      handleCopyAddress,
      handleOpenWechatArticle,
      handleNavigateToInvoiceGuide,
    }
  },
})
</script>

<style scoped>
.withdraw-button {
  background: #ff5628 !important;
  border-color: #ff5628 !important;
  border-radius: 20px !important;
}

.withdraw-account-popup {
  height: 45%;
  max-height: 360px;
  overflow-y: auto;
}

.address-popup {
  width: 80%;
  border-radius: 8px;
}

.verify-popup {
  width: 80%;
  border-radius: 8px;
}

.verify-code-input {
  margin-bottom: 24px;
  border-bottom: 1px solid #eee;
}

.copy-btn,
.confirm-btn {
  height: 40px;
  border-radius: 4px;
}

.upload-box::before,
.upload-box::after {
  position: absolute;
  background-color: #ddd;
  content: '';
}

.upload-box::before {
  top: 50%;
  left: 50%;
  width: 2px;
  height: 40px;
  transform: translate(-50%, -50%);
}

.upload-box::after {
  top: 50%;
  left: 50%;
  width: 40px;
  height: 2px;
  transform: translate(-50%, -50%);
}

/* 隐藏表单错误信息，保留校验功能 */
.withdraw-account-popup :deep(.van-field__error-message) {
  display: none !important;
}

/* 超出金额限制时的输入框样式 */
.exceed-amount :deep(.van-field__control) {
  color: #ff4d4f !important;
}
</style>

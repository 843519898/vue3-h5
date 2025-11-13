<template>
  <div>
    <van-popup v-model:show="state.show" position="bottom" round safe-area-inset-bottom>
      <div class="relative flex flex-col">
        <div>
          <div style="height: 13px" />
          <img
            src="@cdn?2992383be4ef"
            class="absolute"
            width="12"
            height="12"
            style="top: 18px; right: 12px"
            @click="onClose"
          >
          <div class="w100p text-center text-16 text-#333 font-500">
            选择添加橱窗的抖音号
          </div>
          <div style="height: 13px" />
          <div class="w-full flex items-center justify-between px-16 text-12">
            <div
              class="flex-center rounded-25 px-15 py-6 c-#FF5628 font-600"
              style="border: 1px solid #ff5628"
              @click="onAddDou"
            >
              新增抖音号
            </div>
            <div class="text-12 c-#979797">
              支持多选，最多10个
            </div>
          </div>
          <div class="h-500 overflow-y-scroll">
            <van-checkbox-group v-model="state.selectedIds" checked-color="#ff5628" icon-size="23">
              <div v-for="(item, index) in state.dyAccountList" :key="item.access_id" @click="onClickItem(item)">
                <div class="mb-19 mt-15 flex items-center justify-between pl-15 pr-15">
                  <div class="flex items-center">
                    <img :src="item.info.avatar_medium" class="h-38 w-38 rounded-1/2">
                    <div class="ml-12">
                      <div class="text-16 text-#333">
                        {{ item.info.nickname }}
                      </div>
                      <div class="text-12 text-#999">
                        粉丝数:{{ item.info.total_fans_cnt }}
                      </div>
                    </div>
                  </div>
                  <div class="relative">
                    <div class="absolute bottom-0 left-0 right-0 top-0 z-100" />
                    <van-checkbox :name="item.access_id" />
                  </div>
                </div>
                <div v-if="index !== state.dyAccountList.length - 1" class="line ml-15" />
              </div>
            </van-checkbox-group>
          </div>
        </div>
        <div class="bottom-view flex-1">
          <div class="bottom-line mb-11" />
          <van-button loading-text="确认添加" :loading="state.confirmLoading" class="confirm-btn" @click="onConfirm">
            确认添加
          </van-button>
          <div class="safe-area-bottom" />
        </div>
      </div>
    </van-popup>
    <AuthDouPopup ref="authDouPopupRef" @success="onResetList" />
    <AddShowcaseResultPopV2 ref="addShowcaseResultPopV2Ref" @success="onClose" />
  </div>
</template>

<script setup>
import { addIndex, clone, filter, map, pluck } from 'ramda'
import { addMoreStoreWithMoreAuthorV2, getAuthorList } from '@/api/goods-detail.js'
import AuthDouPopup from '@/pages/kj/components/auth-dou-popup.vue'
import AddShowcaseResultPopV2 from '@/pages/kj/components/add-showcase-result-pop-v2.vue'

const authDouPopupRef = ref()
const addShowcaseResultPopV2Ref = ref()
const state = reactive({
  product_list: [],
  show: false,
  listLoading: false,
  dyAccountList: [],
  confirmLoading: false,
  selectedIds: [],
})

const onOpen = (product_list) => {
  state.product_list = product_list
  state.show = true
  getDyAccountList()
}

const onClose = () => {
  state.show = false
}

const getDyAccountList = async () => {
  state.listLoading = true
  try {
    const {
      data: { data, errCode, errMsg },
    } = await getAuthorList({ all: true, sort_column: 'auth_type' })
    if (errCode !== 0) {
      showToast(errMsg)
      return
    }
    const { list } = data
    const mapIndexed = addIndex(map)
    state.dyAccountList = mapIndexed((item, index) => {
      item.show = index === 0
      return item
    })(filter(n => n.access_id !== 0 && n.access_id !== '' && n.author_id !== '')(list))

    state.selectedIds = state.dyAccountList
      .filter(item => item.show)
      .map(item => item.access_id)
  }
  catch (e) {
    console.log(e)
  }
  finally {
    state.listLoading = false
  }
}

const onResetList = () => {
  getDyAccountList()
}

const onAddDou = () => {
  authDouPopupRef.value.onOpen()
}

const onClickItem = (item) => {
  const index = state.selectedIds.indexOf(item.access_id)
  if (index > -1) {
    state.selectedIds.splice(index, 1)
    item.show = false
  }
  else {
    state.selectedIds.push(item.access_id)
    item.show = true
  }
}

const onConfirm = async () => {
  const ids = pluck('access_id')(filter(n => n.show)(state.dyAccountList))
  if (ids.length === 0) {
    showToast('请选择抖音号')
    return
  }
  state.confirmLoading = true
  try {
    const {
      data: { data, errCode, errMsg },
    } = await addMoreStoreWithMoreAuthorV2({
      products: state.product_list,
      nedd_hide: true,
      access_ids: ids,
      add_source: 140,
      cmm_userid: 0,
      from_index: '',
    })
    if (errCode !== 0) {
      showToast(errMsg)
      return
    }
    onClose()
    addShowcaseResultPopV2Ref.value.onOpen(data, clone(state.dyAccountList), ids)
  }
  catch (e) {
    console.log(e)
  }
  finally {
    state.confirmLoading = false
  }
}

defineExpose({
  onOpen,
})
</script>

<style lang="scss" scoped>
.add-dy-btn {
  display: flex;
  width: 100px;
  height: 28px;
  font-size: 12px;
  font-weight: 600;
  color: #ff5628;
  border: 1px solid #ff5628;
  border-radius: 25px;
  justify-content: center;
  align-items: center;
}

.line {
  width: 345px;
  height: 1px;
  background: #f1f1f1;
}

.bottom-view {
  margin-bottom: 15mvh;
  padding-bottom: 15px;

  .bottom-line {
    width: 375px;
    height: 1px;
    background: #f1f1f1;
  }

  .confirm-btn {
    display: flex;
    width: 345px;
    height: 42px;
    margin-left: 15px;
    font-size: 17px;
    font-weight: 600;
    color: #fff;
    background: #ff5628;
    border-radius: 25px;
    justify-content: center;
    align-items: center;
  }
}
</style>

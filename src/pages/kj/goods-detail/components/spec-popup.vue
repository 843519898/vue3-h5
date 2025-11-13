<template>
  <van-popup v-model:show="show" round position="bottom" safe-area-inset-bottom>
    <div class="picker-body">
      <div class="flex">
        <img :src="dataInfo.cover" class="fit-cover h-80 w-80 flex-shrink-0 rounded-6">
        <div class="flex flex-col justify-between">
          <div class="ml-8 text-12 text-#999">
            总库存
            <span class="ml-8 text-#666">{{ formatNumber(totalStockNum) }}</span>
          </div>
          <div class="ml-8 flex items-end pl-1">
            <div>
              <div class="text-12 text-#999 font-400">
                到手价
              </div>
              <div class="mt-3 flex items-end" style="transform: translateY(2px)">
                <div class="num-font mr-1 pb-1 text-12 text-#333 font-600">
                  ¥
                </div>
                <div class="num-font text-20 text-#333 font-600" style="line-height: 1">
                  {{ currentPrice }}
                </div>
              </div>
            </div>
            <div class="ml-30 text-primary">
              <div class="text-12 font-400">
                预估每单赚
              </div>
              <div class="mt-3 flex items-end" style="transform: translateY(2px)">
                <div class="num-font mr-1 pb-1 text-12 font-600">
                  ¥
                </div>
                <div class="num-font text-20 font-600" style="line-height: 1">
                  {{ currentFeePrice }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="mb-12 mt-18 border-b-1 border-b-#f1f1f1 border-b-solid" />
      <div v-if="isShowInventoryUpdate !== 1" class="spec-list">
        <div v-for="(ProductItem, n) in skuSpecs" :key="n">
          <div class="mt-8 text-14 text-#333 font-600">
            {{ ProductItem.name }}
          </div>
          <div class="lu clearfix product-footerlist mt-12">
            <div v-for="(oItem, index) in ProductItem.spec_items" :key="index" class="list-item flex">
              <div
                class="li cursor-pointer"
                :class="[oItem.isShow ? '' : 'none-active', subIndex[n] === index ? 'product-active' : '']"
                @click="specificationBtn(oItem.id, n, $event, index)"
              >
                {{ oItem.name }}
              </div>
            </div>
          </div>
          <div
            v-if="n !== skuSpecs.length - 1"
            class="mb-12 mt-20 border-b-1 border-b-#f1f1f1 border-b-solid"
          />
        </div>
        <van-empty v-if="skuSpecs.length === 0" description="暂无数据" />
      </div>
      <div v-else class="h-350 flex flex-col items-center justify-center">
        <img src="@cdn?6076f56cf21b" class="empty-icon" alt="">
        <div class="fs12 empty-text text-#333 font-400">
          未获取商品规格信息
        </div>
        <div class="upd-btn bg-#ff5628 text-#fff font-500" @click="toUpdateProductInfo">
          更新数据
        </div>
      </div>
      <div class="safe-area-inset-bottom picker-footer flex flex-col items-center justify-center">
        <div v-if="currentStockNum" class="mb-8 text-12 text-#999">
          库存
          <span class="ml-4 text-#666">{{ formatNumber(currentStockNum) }}</span>
        </div>
        <div class="cancel-btn" @click="onSubmit">
          关闭
        </div>
      </div>
    </div>
    <img src="@cdn?a7cb8e752b90" class="absolute right-12 top-12 h-16 w-16" @click="onClose">
  </van-popup>
</template>

<script>
import { getShopDetail, productSku } from '@/api/goods-detail.js'
import { formatNumber } from '@/utils/tools.js'

export default {
  name: 'SpecPopup',
  props: {
    productId: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      dataInfo: {},
      shopInfo: {},
      show: false,
      skuSpecs: [],
      selectArr: [], // 存放被选中的值
      shopItemInfo: {},
      subIndex: [],
      currentPrice: 0,
      currentFeePrice: 0,
      num: 1,
      numberBoxRender: false,
      totalStockNum: 0,
      currentStockNum: 0,
      isShowInventoryUpdate: 0,
    }
  },
  methods: {
    formatNumber,
    toUpdateProductInfo() {
      this.onClose()
      this.$emit('toUpdateProductInfo')
    },
    async getSku() {
      try {
        const {
          data: { data },
        } = await productSku({
          product_id: this.productId,
        })
        this.skuSpecs = data.specs ?? []
        this.shopItemInfo = data.skus ?? {}
        this.limitInfo = data.limit_info
        this.totalStockNum = data.total_stock_num
        this.isShowInventoryUpdate = data?.show_hand_update
        // eslint-disable-next-line
        this.$emit('showHandUpdate', data)
        this.checkItem()
      }
      catch (e) {
        console.log(e)
        this.$toast({
          message: '网络错误',
        })
      }
    },
    async onOpen(dataInfo) {
      Object.assign(this.$data, this.$options.data())
      this.show = true
      this.dataInfo = dataInfo
      await Promise.all([this.getSku(dataInfo.product_id), this.getShopDetail(dataInfo.product_id)])
      this.reset() // 初始化默认值
      this.selectArr = [...this.selectArr]
      this.checkItem()
    },
    onClose() {
      this.show = false
    },
    reset() {
      if (this.subIndex.length > 0)
        return
      this.skuSpecs.forEach((i, index) => {
        // eslint-disable-next-line
        i.spec_items.some((t, index1) => {
          for (const key in this.shopItemInfo) {
            if (t.id === key.split(';')[index]) {
              this.subIndex[index] = index1
              this.selectArr[index] = t.id
              return true
            }
          }
        })
      })
    },
    specificationBtn(item, n, event, index) {
      // eslint-disable-next-line
      const self = this
      if (self.selectArr[n] !== item) {
        self.selectArr[n] = item
        self.subIndex[n] = index
      }
      else {
        self.selectArr[n] = ''
        self.subIndex[n] = -1 // 去掉选中的颜色
      }
      self.selectArr = [...self.selectArr]
      self.checkItem()
    },
    checkItem() {
      // eslint-disable-next-line
      const self = this
      const option = self.skuSpecs

      const result = [] // 定义数组存储被选中的值
      for (const i in option) {
        result[i] = self.selectArr[i] ? self.selectArr[i] : ''
      }
      for (const i in option) {
        const last = result[i] // 把选中的值存放到字符串last去
        for (const k in option[i].spec_items) {
          result[i] = option[i].spec_items[k].id // 赋值，存在直接覆盖，不存在往里面添加id
          option[i].spec_items[k].isShow = self.isMay(result) // 在数据里面添加字段isShow来判断是否可以选择
        }
        result[i] = last // 还原，目的是记录点下去那个值，避免下一次执行循环时避免被覆盖
      }
      self.isMoney(result)
      self.$forceUpdate() // 重绘
    },
    isMay(result) {
      for (const i in result) {
        if (result[i] === '') {
          return true // 如果数组里有为空的值，那直接返回true
        }
      }
      return !!this.shopItemInfo[result.join(';')]
    },
    isMoney(result) {
      const productRate = this.dataInfo.jx_status === 2 ? this.dataInfo.activity_cos_ratio : this.dataInfo.cos_ratio
      for (const i in result) {
        if (result[i] === '') {
          this.currentPrice = (this.dataInfo.activity_price ?? 0) / 100
          this.currentFeePrice = Math.floor(Math.round(this.currentPrice * 100 * productRate) / 100) / 100
          return // 如果数组里有为空的值直接返回
        }
      }
      if (result.length > 0) {
        this.currentPrice = (this.shopItemInfo[result.join(';')].price ?? 0) / 100
      }
      else {
        this.currentPrice = this.dataInfo.activity_price / 100
        // return // 如果数组里有为空的值直接返回
      }
      this.currentFeePrice = Math.floor(Math.round(this.currentPrice * 100 * productRate) / 100) / 100
      this.currentStockNum = this.shopItemInfo[result.join(';')]?.stock_num ?? 0
    },
    valChange(val) {
      this.num = val.value
    },
    onSubmit() {
      this.onClose()
    },
    async getShopDetail(product_id) {
      try {
        const {
          data: { data },
        } = await getShopDetail({
          product_id,
        })
        this.shopInfo = data
      }
      catch (e) {
        console.log(e)
      }
    },
  },
}
</script>

<style scoped>
.picker-body {
  z-index: 9999;
  padding: 15px;
  padding-bottom: 79px;

  .product-footerlist {
    border-radius: 4px;

    .list-item {
      &:not(:last-child) {
        margin-bottom: 10px;
      }
    }
  }

  .product-footerlist .li {
    padding: 6px 15px;
    font-size: 12px;
    color: #333;
    text-align: center;
    background: #fff;
    background: #f8f8f8;
    border-radius: 4px;
  }

  .product-footerlist .li.product-active {
    color: #ff5628;
    background: #ffebe3;
  }

  .product-footerlist .li.none-active {
    color: #ccc;
    pointer-events: none;
    border-radius: 2px;
  }

  .picker-footer {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    padding-top: 9px;
    background: #fff;

    .cancel-btn {
      width: 351px;
      height: 43px;
      margin-bottom: 10px;
      line-height: 43px;
      color: #fff;
      text-align: center;
      background: #ff5628;
      border-radius: 22px;
    }
  }
}

.image-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 16px;
  height: 16px;
  background: url('~@cdn?a7cb8e752b90') no-repeat;
  background-size: cover;
}

.spec-list {
  height: 350px;
  overflow: auto;
}

.height-350 {
  height: 350px;
}

.empty-icon {
  width: 99px;
  height: 99px;
}

.empty-text {
  margin-top: 16px;
  font-size: 14px;
}

.upd-btn {
  width: 96px;
  height: 36px;
  margin-top: 24px;
  line-height: 36px;
  text-align: center;
  border-radius: 36px;
}
</style>

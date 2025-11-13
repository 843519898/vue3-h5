<template>
  <van-popup
    v-model:show="show"
    position="bottom"
    round
    :overlay-style="{
      zIndex: 12000,
    }"
    :z-index="12001"
    @close="onClose"
  >
    <div class="filtrate-box">
      <div class="filtrate-title">
        筛选
      </div>
      <div class="filtrate-content">
        <div class="section">
          <div class="section-title">
            商品类目
          </div>
          <div class="category-grid">
            <div
              v-for="(item, index) in categoryList"
              :key="index"
              class="category-item"
              :class="{ 'active-item': currentCategory === index }"
              @click="changeService(index)"
            >
              {{ item.name }}
            </div>
          </div>
        </div>
        <div class="section">
          <div class="section-title">
            素材类型
          </div>
          <div class="category-grid">
            <div
              v-for="(item, index) in typeList"
              :key="index"
              class="category-item"
              :class="{ 'active-item': currentType === index }"
              @click="changeMaterial(index)"
            >
              {{ item.name }}
            </div>
          </div>
        </div>
        <div class="section">
          <div class="section-title">
            排序
          </div>
          <div class="category-grid">
            <div
              v-for="(item, index) in sortList"
              :key="index"
              class="category-item"
              :class="{ 'active-item': currentSort === index }"
              @click="changeSort(item, index)"
            >
              {{ item.name }}
            </div>
          </div>
        </div>
      </div>
      <div class="action-buttons">
        <van-button class="reset-button" round @click="onReset">
          重置
        </van-button>
        <van-button class="confirm-button" round type="danger" @click="onConfirm">
          确定
        </van-button>
      </div>
    </div>
    <van-icon name="cross" class="close-icon" @click="onClose" />
  </van-popup>
</template>

<script setup>
import { defineEmits, defineExpose, ref } from 'vue'

const emit = defineEmits(['confirmParams'])

// 状态变量
const show = ref(false)
const currentCategory = ref(-1)
const currentType = ref(-1)
const currentSort = ref(-1)

// 数据源
const categoryList = [
  {
    name: '食品饮料',
    category: '食品饮料',
    isSelected: false,
  },
  {
    name: '日用百货',
    category: '日用百货',
    isSelected: false,
  },
  {
    name: '美妆护肤',
    category: '美妆护肤',
    isSelected: false,
  },
  {
    name: '母婴用品',
    category: '母婴用品',
    isSelected: false,
  },
  {
    name: '其他',
    category: '其他',
    isSelected: false,
  },
]

const typeList = [
  {
    name: '视频',
    isSelected: false,
    material_type: 2,
  },
  {
    name: '图片',
    isSelected: false,
    material_type: 3,
  },
]

const sortList = [
  {
    name: '上架时间降序',
    isSelected: false,
    sort_field: 'download_start_time',
    sort_type: 'desc',
  },
  {
    name: '上架时间升序',
    isSelected: false,
    sort_field: 'download_start_time',
    sort_type: 'asc',
  },
  {
    name: '下载人数降序',
    isSelected: false,
    sort_field: 'lingqu_author_count',
    sort_type: 'desc',
  },
  {
    name: '下载人数升序',
    isSelected: false,
    sort_field: 'lingqu_author_count',
    sort_type: 'asc',
  },
  {
    name: '佣金率降序',
    isSelected: false,
    sort_field: 'cos_ratio',
    sort_type: 'desc',
  },
  {
    name: '佣金率升序',
    isSelected: false,
    sort_field: 'cos_ratio',
    sort_type: 'asc',
  },
]

// 方法
function changeService(index) {
  if (currentCategory.value === index) {
    currentCategory.value = -1
  }
  else {
    currentCategory.value = index
  }
}

function changeMaterial(index) {
  if (currentType.value === index) {
    currentType.value = -1
  }
  else {
    currentType.value = index
  }
}

function changeSort(item, index) {
  if (currentSort.value === index) {
    currentSort.value = -1
  }
  else {
    currentSort.value = index
  }
}

function onReset() {
  currentCategory.value = -1
  currentType.value = -1
  currentSort.value = -1
}

function onConfirm() {
  const category = categoryList[currentCategory.value]?.category ?? ''
  const obj = {
    ...sortList[currentSort.value],
    material_type: typeList[currentType.value]?.material_type ?? '',
    category,
  }
  emit('confirmParams', obj, true)
  onClose()
}

function onOpen(type = -1, category = -1) {
  currentType.value = type
  currentCategory.value = category
  show.value = true
}

function onClose() {
  show.value = false
}

// 暴露方法给父组件
defineExpose({
  onOpen,
  onClose,
  show,
})
</script>

<style lang="scss" scoped>
.filtrate-box {
  padding-bottom: 60px;
  position: relative;
  max-height: 80vh;
}

.filtrate-title {
  text-align: center;
  padding-top: 15px;
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.filtrate-content {
  margin: 15px 15px 0;
  max-height: calc(80vh - 120px);
  overflow-y: auto;
}

.section {
  padding-bottom: 20px;

  .section-title {
    margin-bottom: 10px;
    font-size: 14px;
    font-weight: 500;
    color: #333;
  }
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.category-item {
  display: flex;
  height: 32px;
  font-size: 14px;
  color: #333;
  background: #f6f6f6;
  border-radius: 25px;
  border: 1px solid transparent;
  justify-content: center;
  align-items: center;
}

.active-item {
  color: #ff5628;
  background: #fff6f3;
  border: 1px solid #ff5628;
}

.action-buttons {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  background: #fff;
  box-shadow: 0 -3px 11px -5px rgba(147, 147, 147, 0.15);
}

.reset-button {
  flex: 1;
  margin-right: 10px;
  height: 40px;
  font-size: 14px;
  color: #333;
  background: #fff;
  border: 1px solid #e3e4e5;
}

.confirm-button {
  flex: 1;
  height: 40px;
  font-size: 14px;
  color: #fff;
  background: #ff5628;
  border: none;
}

.close-icon {
  position: absolute;
  top: 12px;
  right: 12px;
  font-size: 18px;
  color: #999;
  z-index: 9999;
}
</style>

<template>
  <div class="select-box relative mt-6 pb-12" :class="isSticky ? 'bg-#ffffff' : 'bg-transparent'">
    <div class="category-container">
      <div class="scroll-container">
        <div class="category-list">
          <div class="segmented-container flex bg-#F6F6F6">
            <!-- 滑块指示器 -->
            <div
              class="slider-indicator"
              :style="{ transform: `translateX(${currentType * 100}%)` }"
            />
            <div
              v-for="(item, index) in list"
              :key="index"
              class="segmented-tab flex-1 text-center text-14"
              :class="{ 'active-tab': currentType === index }"
              @click="change(index)"
            >
              {{ item.name }}
            </div>
          </div>
          <div class="mx-8 h-12 w-1 flex-shrink-0" style="background: rgba(84, 84, 86, 0.18)" />
          <div
            v-for="(item, index) in categoryList"
            :key="index"
            class="category-item"
            :class="{ 'active-item': currentCategory !== '' && currentCategory === index }"
            @click="onClickCategory(index)"
          >
            {{ item.name }}
          </div>
        </div>
      </div>
      <div
        class="h-full w-62 flex flex-shrink-0 items-center justify-center text-14 text-#333"
        style="background: transparent"
        @click="onClickSelect"
      >
        <img src="@cdn?31b5f84f015e" class="mr-4 h-16 w-16">
        <span>筛选</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineEmits, defineExpose, ref } from 'vue'

// props
const props = defineProps({
  isSticky: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['onClickQuery', 'onClickSelect'])

// 状态变量
const currentType = ref(0)
const currentCategory = ref(-1)

// 数据源
const list = [
  {
    name: '视频',
    isSelected: true,
    material_type: 2,
    key: Date.now() + Math.random(),
  },
  {
    name: '图片',
    isSelected: false,
    material_type: 3,
    key: Date.now() + Math.random(),
  },
]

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

// 方法
function setSelect(obj) {
  // 使用更直接的循环查找匹配，避免Ramda可能的类型匹配问题
  if (obj?.category) {
    // 查找分类
    let found = false
    for (let i = 0; i < categoryList.length; i++) {
      if (categoryList[i].category === obj.category) {
        currentCategory.value = i
        found = true
        break
      }
    }
    if (!found) {
      currentCategory.value = ''
    }
  }
  else if (obj?.category === '') {
    currentCategory.value = ''
  }

  if (obj?.material_type) {
    // 查找类型，支持字符串和数字的比较
    for (let i = 0; i < list.length; i++) {
      if (String(list[i].material_type) === String(obj.material_type)) {
        currentType.value = i
        break
      }
    }
  }
}

function change(index) {
  if (currentType.value === index)
    return // 如果点击的是当前选中的类型，不做任何操作

  currentType.value = index
  emit('onClickQuery', {
    material_type: list[currentType.value]?.material_type ?? '',
  })
}

function onClickSelect() {
  emit('onClickSelect', currentType.value, currentCategory.value)
}

function onClickCategory(index) {
  // 如果点击当前激活的分类，则取消选择
  if (currentCategory.value === index) {
    currentCategory.value = ''
  }
  else {
    currentCategory.value = index
  }

  // 发送事件时，如果currentCategory为空字符串，则category也为空字符串
  const category = currentCategory.value === '' ? '' : (categoryList[currentCategory.value]?.category ?? '')
  emit('onClickQuery', { category })

  // 滚动到选中的分类标签
  scrollToCategory(index)
}

// 滚动到指定分类标签
function scrollToCategory(index) {
  const scrollContainer = document.querySelector('.scroll-container')
  if (!scrollContainer)
    return

  const categoryItems = document.querySelectorAll('.category-item')
  if (!categoryItems[index])
    return

  const clickedItem = categoryItems[index]
  const containerRect = scrollContainer.getBoundingClientRect()
  const itemRect = clickedItem.getBoundingClientRect()

  // 计算需要滚动的距离，使标签居中显示
  const scrollLeft = scrollContainer.scrollLeft
  const itemLeft = itemRect.left - containerRect.left + scrollLeft
  const itemWidth = itemRect.width
  const containerWidth = containerRect.width

  // 计算目标滚动位置，让标签居中
  const targetScrollLeft = itemLeft - (containerWidth - itemWidth) / 2

  scrollContainer.scrollTo({
    left: targetScrollLeft,
    behavior: 'smooth',
  })
}

// 暴露方法给父组件
defineExpose({
  setSelect,
  currentType,
  currentCategory,
})
</script>

<style scoped lang="scss">
.type-tabs {
  :deep(.van-tabs__wrap) {
    height: 44px;
  }

  :deep(.van-tab) {
    flex: 0 0 auto;
    padding: 0 16px;
  }

  :deep(.van-tabs__line) {
    background-color: #ff5628;
  }
}

.category-container {
  display: flex;
  align-items: center;
  height: 32px;
  position: relative;
}

.scroll-container {
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none; /* Firefox */

  &::-webkit-scrollbar {
    display: none; /* Chrome, Safari */
  }
}

.category-list {
  display: flex;
  align-items: center;
  padding: 0 12px;
}

.category-item {
  flex-shrink: 0;
  height: 28px;
  padding: 0 12px;
  margin-right: 8px;
  font-size: 12px;
  color: #8e8e93;
  background: #f6f6f6;
  border-radius: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0.5px solid transparent;
  transition: all 0.2s ease;
}

.active-item {
  font-weight: 500;
  color: #000;
  background: #fff;
  border-color: #000;
}

.active-type {
  font-weight: 500;
  color: #000;
}

.filter-btn {
  flex-shrink: 0;
  width: 70px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #333;
  background: linear-gradient(180deg, #fdfdfd 0%, #f8f8f8 100%);
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.05);
  z-index: 1;

  .filter-icon {
    margin-right: 4px;
  }
}
.segmented-container {
  height: 30px;
  padding: 3px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  position: relative;

  .slider-indicator {
    position: absolute;
    top: 3px;
    left: 3px;
    width: calc(50% - 3px);
    height: 24px;
    background-color: white;
    border-radius: 6px;
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 1;
  }

  .segmented-tab {
    height: 22px;
    width: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    color: #8e8e93;
    transition: color 0.3s ease;
    cursor: pointer;
    word-break: keep-all;
    border-radius: 6px;
    position: relative;
    z-index: 2;

    &.active-tab {
      color: #000;
      font-weight: 500;
      background-color: transparent;
    }
  }
}
</style>

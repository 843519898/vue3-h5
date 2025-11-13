<template>
  <van-popup
    v-model:show="show"
    position="top"
    round
    :style="{ paddingTop: topPx }"
    @close="onClose"
  >
    <div class="category-container">
      <div class="category-content">
        <div class="nav-container">
          <div
            ref="navScrollRef"
            class="nav-scroll"
          >
            <div
              v-for="(item, index) in categoryList"
              :id="`id${index}`"
              :key="item.id"
              class="nav-item" :class="[
                {
                  'active': active === index,
                  'before-active': active === index - 1,
                  'after-active': active === index + 1,
                },
              ]"
              @click="changeNav(index)"
            >
              <div v-if="active === index + 1" class="arrow-top" />
              <div v-if="active === index - 1" class="arrow-bottom" />
              <div v-if="active === index" class="active-indicator" />

              <!-- 处理UI滚动到上方时的切图缺陷 -->
              <div
                v-if="active === index + 1"
                class="patch-bottom"
              />
              <div
                v-if="active === index - 1"
                class="patch-top"
              />

              <div class="nav-item-text" :class="[{ 'active-text': active === index }]">
                {{ item.cat_name }}
              </div>
            </div>
            <div class="nav-footer" />
          </div>
        </div>

        <div class="subcategory-container">
          <div class="subcategory-content">
            <div class="subcategory-items">
              <div
                class="subcategory-item"
                :class="{ 'active-item': active_child === -2 }"
                @click="oAllCategory"
              >
                全部
              </div>
              <div
                v-for="(item, index) in subCategories"
                :key="item.id"
                class="subcategory-item"
                :class="{ 'active-item': active_child === index }"
                @click="onConfirmCategory(index)"
              >
                {{ item.cat_name }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </van-popup>
</template>

<script setup>
import { computed, defineEmits, defineProps, nextTick, ref } from 'vue'

const props = defineProps({
  categoryList: {
    type: Array,
    default: () => [],
  },
  top: {
    type: [String, Number],
    default: '258',
  },
})

const emit = defineEmits(['changeCategory', 'change'])

// 状态变量
const show = ref(false)
const scrollTop = ref(0)
const height = ref(51)
const active = ref(0) // 二级类目选中的tab
const active_child = ref(0) // 三级类目选中的tab
const initScroll = ref('')
const c1 = ref('')
const c2 = ref('')
const c1Index = ref(0)
const c2Index = ref(0)
const navScrollRef = ref(null)

// 将rpx转换为px
const topPx = computed(() => {
  const topValue = typeof props.top === 'string' ? parseInt(props.top) : props.top
  return `${topValue / 2}px` // 假设1rpx = 0.5px
})

// 计算属性
const subCategories = computed(() => {
  return props.categoryList[active.value]?.sub_categories ?? []
})

// 方法
function reset() {
  changeNav(0)
}

function changeCategory() {
  emit('changeCategory')
}

function onOpen(e) {
  // 进入页面后跳转
  initScroll.value = ''

  emit('change', 'category', true)
  show.value = true

  nextTick(() => {
    // 使用DOM API来获取元素高度
    if (navScrollRef.value) {
      const navItem = navScrollRef.value.querySelector('.nav-item')
      if (navItem) {
        height.value = navItem.offsetHeight
      }
      jumpToSelectCategory()
    }
  })
}

function onClose() {
  emit('change', 'category', false)
  show.value = false
}

function jumpToSelectCategory() {
  const selectedC1 = c1.value
  const selectedC2 = c2.value
  console.log('jumpToSelectCategory', selectedC1, selectedC2)

  if (!selectedC1.length)
    return

  // 使用Array.findIndex代替管道操作符
  const selectedC1Index = props.categoryList.findIndex(item => item.id === selectedC1)

  if (selectedC1Index !== -1) {
    const selectedC2Index = props.categoryList[selectedC1Index].sub_categories.findIndex(
      item => item.id === selectedC2,
    )

    c1Index.value = selectedC1Index
    c2Index.value = selectedC2Index
    changeNav(selectedC1Index)
    active_child.value = selectedC2Index
    initScroll.value = `id${selectedC1Index > 2 ? selectedC1Index - 2 : 0}`
  }
}

function changeNav(index) {
  if (props.categoryList[index].id !== c1.value) {
    active_child.value = -1
  }
  else {
    active_child.value = c2Index.value
  }

  active.value = index

  nextTick(() => {
    scrollTop.value = height.value * (index - 2)
  })
}

function onConfirmCategory(k) {
  active_child.value = k
  const selectedC1 = props.categoryList[active.value]
  emit('changeCategory', { c1: selectedC1, c2: selectedC1?.sub_categories[k] })
  onClose()
}

function oAllCategory() {
  console.log(props.categoryList[active.value])
  active_child.value = -2
  const selectedC1 = props.categoryList[active.value]
  emit('changeCategory', { c1: selectedC1 })
  onClose()
}

// 暴露方法给父组件调用
defineExpose({
  onOpen,
  onClose,
  show,
  reset,
  c1,
  c2,
})
</script>

<style scoped lang="scss">
.category-container {
  width: 100%;
}

.category-content {
  display: flex;
  width: 100%;
  height: 450px;
}

.nav-container {
  position: relative;
  width: 110px;
  height: 100%;
  overflow: hidden;
}

.nav-scroll {
  height: 100%;
  overflow-y: auto;
  background-color: #f8f8f8;
}

.nav-item {
  position: relative;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;

  &.active {
    background-color: #fff;
  }

  &.before-active {
    border-bottom-right-radius: 15px;
    background-color: #f8f8f8;
  }

  &.after-active {
    border-top-right-radius: 15px;
    background-color: #f8f8f8;
  }
}

.active-indicator {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 16px;
  background-color: #ff5501;
  border-radius: 0 4px 4px 0;
}

.arrow-top {
  position: absolute;
  top: 0;
  right: 6px;
  width: 15px;
  height: 15px;
  background-color: #fff;
  transform: rotate(45deg);
  border-radius: 2px;
}

.arrow-bottom {
  position: absolute;
  bottom: 0;
  right: 6px;
  width: 15px;
  height: 15px;
  background-color: #fff;
  transform: rotate(45deg);
  border-radius: 2px;
}

.patch-bottom {
  position: absolute;
  right: 0;
  bottom: 0;
  z-index: 999;
  width: 6px;
  height: 15px;
  background: #f8f8f8;
  border-radius: 8px;
}

.patch-top {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 999;
  width: 6px;
  height: 15px;
  background: #f8f8f8;
  border-radius: 8px;
}

.nav-item-text {
  padding: 0 8px;
  font-size: 14px;
  color: #333;
  text-align: center;

  &.active-text {
    color: #ff5501;
    font-weight: 500;
  }
}

.nav-footer {
  width: 110px;
  height: 35px;
  background: #fff;
}

.subcategory-container {
  flex: 1;
  height: 100%;
  overflow: hidden;
}

.subcategory-content {
  height: 100%;
  padding-left: 16px;
  padding-top: 8px;
  overflow-y: auto;
}

.subcategory-items {
  display: flex;
  flex-wrap: wrap;
}

.subcategory-item {
  height: 32px;
  line-height: 32px;
  padding: 0 12px;
  margin-right: 8px;
  margin-bottom: 12px;
  background-color: #f5f5f5;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
  text-align: center;

  &.active-item {
    background-color: #fff0e5;
    color: #ff5501;
  }
}
</style>

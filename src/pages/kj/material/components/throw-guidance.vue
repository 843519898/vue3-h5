<template>
  <!-- 骨架屏加载状态 -->
  <div v-if="loading" class="throw-guidance-container">
    <!-- 投放人群参考部分骨架屏 -->
    <div class="section mt-10">
      <div class="section-title flex items-center justify-between">
        <div class="skeleton-text h-16px w-100px" />
      </div>
      <div class="mt-6 flex flex-wrap">
        <div v-for="i in 4" :key="i" class="skeleton-bg people-tag" />
      </div>
    </div>

    <!-- 性别分布部分骨架屏 -->
    <div class="section">
      <div class="section-title">
        <div class="skeleton-text h-16px w-80px" />
      </div>
      <div class="mt-5 flex items-center justify-between">
        <div class="skeleton-text h-14px w-40px" />
        <div class="mx-4 flex-1">
          <div class="skeleton-bar" />
        </div>
        <div class="skeleton-text h-14px w-40px" />
      </div>
    </div>

    <!-- 年龄分布部分骨架屏 -->
    <div class="section">
      <div class="section-title">
        <div class="skeleton-text h-16px w-80px" />
      </div>
      <div class="mt-5 h-50">
        <div class="age-chart">
          <div v-for="i in 5" :key="i" class="age-bar-container">
            <div class="age-bar-wrapper">
              <div class="skeleton-bar age-skeleton" :style="{ height: `${15 + i * 10}%` }" />
            </div>
            <div class="age-label">
              <div class="skeleton-text h-12px w-40px" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 地域分布部分骨架屏 -->
    <div class="section">
      <div class="flex items-center justify-between">
        <div class="section-title">
          <div class="skeleton-text h-16px w-80px" />
        </div>
        <div class="segmented-container flex bg-#F6F6F6">
          <div class="skeleton-bg segmented-tab flex-1" />
          <div class="segmented-tab skeleton-bg flex-1" />
        </div>
      </div>
      <div class="area-box mt-6">
        <div v-for="i in 10" :key="i" class="area-item">
          <div class="name truncate">
            <div class="skeleton-text h-12px w-40px" />
          </div>
          <div class="process-box">
            <div class="skeleton-bar" :style="{ width: `${20 + i * 5}%` }" />
          </div>
          <div class="flex-1 text-right">
            <div class="skeleton-text float-right h-10px w-30px" />
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 实际数据显示 -->
  <div v-else-if="hasMeaningfulData" class="throw-guidance-container">
    <!-- 投放人群参考部分 -->
    <div class="section mt-10">
      <div class="section-title flex items-center justify-between">
        <div>投放人群参考</div>
      </div>
      <div class="mt-6 flex flex-wrap">
        <div v-if="femaleMale" class="people-tag">
          {{ femaleMale }}
        </div>
        <div v-if="ageRanking" class="people-tag">
          {{ ageRanking }}
        </div>
        <div v-if="provinceRanking" class="people-tag">
          {{ provinceRanking }}
        </div>
        <div v-if="cityRanking" class="people-tag">
          {{ cityRanking }}
        </div>
      </div>
    </div>

    <!-- 性别分布部分 -->
    <div v-if="gender.female > 0 || gender.male > 0" class="section">
      <div class="section-title">
        性别分布
      </div>
      <div class="mt-5 flex items-center justify-between">
        <div class="font-weight-600 text-14" style="color: #3f92fe">
          {{ gender.male }}%
        </div>
        <div class="flex">
          <img v-for="item in maleNum" :key="`${item}d`" src="@cdn?656d9bf36cc8" class="people-img" alt="">
          <div class="female-bg people-icon relative">
            <div class="overflow-hidden" :style="{ width: `${peoplePercentage}%` }">
              <img src="@cdn?656d9bf36cc8" class="people-img">
            </div>
          </div>
          <img v-for="item in femaleNum" :key="item" src="@cdn?f858c3104f3b" class="people-img" alt="">
        </div>
        <div class="font-weight-600 text-14" style="color: #f71d64">
          {{ gender.female }}%
        </div>
      </div>
    </div>

    <!-- 年龄分布部分 -->
    <div v-if="ageList.length > 0" class="section">
      <div class="section-title">
        年龄分布
      </div>
      <div class="mt-5 h-50">
        <div class="age-chart">
          <div v-for="(item, index) in ageList" :key="index" class="age-bar-container">
            <div class="age-bar-wrapper">
              <div class="age-bar" :style="{ height: `${item.rate}%` }">
                <div class="age-value">
                  {{ item.rate }}%
                </div>
              </div>
            </div>
            <div class="age-label">
              {{ item.title }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 地域分布部分 -->
    <div v-if="provinceList.length > 0" class="section">
      <div class="flex items-center justify-between">
        <div class="section-title">
          地域分布
        </div>
        <div class="segmented-container flex bg-#F6F6F6">
          <div
            v-for="(item, index) in cityAndProList"
            :key="index"
            class="segmented-tab flex-1 text-center text-14"
            :class="{ 'active-tab': proOrCity === index }"
            @click="proOrCity = index"
          >
            {{ item }}
          </div>
        </div>
      </div>
      <div class="area-box mt-6">
        <template v-if="proOrCity === 0">
          <div v-for="(item, index) in provinceList" :key="index" class="area-item">
            <div class="name truncate">
              {{ item.title }}
            </div>
            <div class="process-box">
              <div class="process-article" :style="{ width: `${item.rate}%` }" />
            </div>
            <div class="flex-1 text-right text-10" style="color: #202629">
              {{ item.rate }}%
            </div>
          </div>
        </template>
        <template v-else>
          <div v-for="(item, index) in cityList" :key="index" class="area-item">
            <div class="name truncate">
              {{ item.title }}
            </div>
            <div class="process-box">
              <div class="process-article" :style="{ width: `${item.rate}%` }" />
            </div>
            <div class="flex-1 text-right text-10" style="color: #202629">
              {{ item.rate }}%
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>

  <!-- 空数据状态 -->
  <div v-else class="throw-guidance-container">
    <div class="empty-state flex flex-col items-center justify-center py-40">
      <img src="@cdn?05dfff74e227" class="mb-16 w-120" alt="暂无数据">
      <p class="text-center text-16 text-#999">
        暂无投流指导数据
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watchEffect } from 'vue'

const props = defineProps({
  fansDataAnalyseData: {
    type: Object,
    default: () => ({}),
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

// 使用API数据
const ageList = ref([])
const cityList = ref([])
const provinceList = ref([])
const gender = ref({
  female: 0,
  male: 0,
})

// 判断是否有有意义的数据显示
const hasMeaningfulData = computed(() => {
  return (
    gender.value.female > 0
    || gender.value.male > 0
    || ageList.value.length > 0
    || provinceList.value.length > 0
  )
})

// 监听组件props加载状态变化
watchEffect(() => {
  // 当loading由true变为false时，添加小延迟提供平滑过渡
  if (props.loading === false) {
    // 确保数据已准备好再显示
    setTimeout(() => {
      // 数据已在watchEffect中初始化好，延迟只是为了过渡效果
    }, 300)
  }
})

// 监听API数据变化并更新本地状态
watchEffect(() => {
  if (props.fansDataAnalyseData && props.fansDataAnalyseData.age) {
    ageList.value = props.fansDataAnalyseData.age.map(item => ({
      title: item.title === '\u003E50' ? '50+' : item.title,
      rate: parseFloat(item.rate.toFixed(1)),
    }))
  }

  if (props.fansDataAnalyseData && props.fansDataAnalyseData.city) {
    // 只取前10个城市数据
    cityList.value = props.fansDataAnalyseData.city
      .slice(0, 10)
      .map(item => ({
        title: item.title,
        rate: parseFloat(item.rate.toFixed(1)),
      }))
  }

  if (props.fansDataAnalyseData && props.fansDataAnalyseData.province) {
    // 只取前10个省份数据
    provinceList.value = props.fansDataAnalyseData.province
      .slice(0, 10)
      .map(item => ({
        title: item.title,
        rate: parseFloat(item.rate.toFixed(1)),
      }))
  }

  if (props.fansDataAnalyseData && props.fansDataAnalyseData.gender) {
    gender.value = {
      female: parseFloat(props.fansDataAnalyseData.gender.female.toFixed(1)),
      male: parseFloat(props.fansDataAnalyseData.gender.male.toFixed(1)),
    }
  }
})
const cityAndProList = ['省份', '城市']
const proOrCity = ref(0)

// 计算属性
const femaleMale = computed(() => {
  if (gender.value.female > 0 || gender.value.male > 0) {
    if (gender.value.female >= 55)
      return '女性最多'
    if (gender.value.male >= 55)
      return '男性最多'
    return '男女粉丝平均'
  }
  return ''
})

const ageRanking = computed(() => {
  if (ageList.value.length > 0) {
    const sortedList = [...ageList.value]
      .sort((a, b) => b.rate - a.rate)
      .filter(item => item.rate > 0)
      .slice(0, 2)
      .map(item => item.title)
    return `${sortedList.join('、')}岁 居多`
  }
  return ''
})

const provinceRanking = computed(() => {
  if (provinceList.value.length > 0) {
    const sortedList = [...provinceList.value]
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 3)
      .map(item => item.title)
    return `${sortedList.join('、')}省 居多`
  }
  return ''
})

const cityRanking = computed(() => {
  if (cityList.value.length > 0) {
    const sortedList = [...cityList.value]
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 3)
      .map(item => item.title)
    return `${sortedList.join('、')}市 居多`
  }
  return ''
})

const maleNum = computed(() => {
  return Math.floor(gender.value.male / 10)
})

const femaleNum = computed(() => {
  return Math.floor(gender.value.female / 10)
})

const peoplePercentage = computed(() => {
  return gender.value.male * 10 - Math.floor(gender.value.male / 10) * 100
})

// 方法
const onClickRoi = () => {
  console.log('计算ROI保本值')
}
</script>

<style lang="scss" scoped>
.throw-guidance-container {
  background-color: white;
  padding: 0 16px 16px;
}

.section {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f1f1f1;

  &:last-child {
    padding-bottom: 0;
    border-bottom: none;
  }
}

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 10px;
}

.people-tag {
  height: 24px;
  padding: 0 8px;
  margin-right: 5px;
  margin-bottom: 7px;
  line-height: 24px;
  color: #8f959e;
  text-align: center;
  background: #f5f6f7;
  border-radius: 12px;
  font-size: 12px;
}

.people-img {
  width: 16px;
  height: 27px;

  &:not(:last-child) {
    margin-right: 8rpx;
  }

  &.feman-bg {
    background: url('~@cdn?f858c3104f3b') 100%/100% 100% no-repeat;
  }
}

.age-chart {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 100%;

  .age-bar-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    height: 100%;

    .age-bar-wrapper {
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: center;
      width: 20px;
    }

    .age-bar {
      width: 16px;
      background: linear-gradient(180deg, #ff7752 0%, #ff5628 100%);
      border-radius: 4px 4px 0 0;
      position: relative;
      transition: height 0.3s ease;
      display: flex;
      justify-content: center;

      .age-value {
        position: absolute;
        top: -20px;
        font-size: 10px;
        color: #333;
        white-space: nowrap;
      }
    }

    .age-label {
      margin-top: 8px;
      font-size: 12px;
      color: #666;
      white-space: nowrap;
    }
  }
}

.segmented-container {
  width: 120px;
  height: 30px;
  padding: 3px;
  border-radius: 6px;
  overflow: hidden;

  .segmented-tab {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    color: #999;
    transition: all 0.2s ease;
    cursor: pointer;

    &.active-tab {
      background-color: white;
      border-radius: 6px;
      color: #333;
      font-weight: 500;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }
  }
}

.area-box {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 19px 32px;
}

.area-item {
  display: flex;
  align-items: center;

  .name {
    width: 40px;
    font-size: 12px;
    color: #666;
  }

  .process-box {
    position: relative;
    width: 73px;
    height: 8px;
    margin: 0 5px;
    overflow: hidden;
    background: #ecedee;
    border-radius: 6px;

    .process-article {
      height: 100%;
      background: linear-gradient(270deg, #5adfca 0%, #2cb9a2 100%);
      border-radius: 6px;
    }
  }
}

/* 骨架屏样式 */
.skeleton-text {
  background-color: #f2f2f2;
  border-radius: 4px;
  display: inline-block;
}

.skeleton-bg {
  background-color: #f2f2f2 !important;
  color: transparent !important;
}

.skeleton-bar {
  background-color: #f2f2f2;
  border-radius: 6px;
  height: 8px;
  animation: pulse 1.5s infinite;
}

.age-skeleton {
  width: 16px;
  height: 100%;
  border-radius: 4px 4px 0 0;
}

@keyframes pulse {
  0% {
    opacity: 0.6;
  }
  50% {
    opacity: 0.8;
  }
  100% {
    opacity: 0.6;
  }
}
</style>

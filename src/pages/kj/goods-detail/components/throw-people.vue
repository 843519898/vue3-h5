<template>
  <div
    v-if="state.gender.female > 0 || state.gender.male > 0 || state.ageList.length > 0 || state.provinceList.length > 0"
    class="m-8 rounded-10 bg-#FFF px-15 py-12"
  >
    <div class="text-16 text-#333 font-600">
      投放人群参考
    </div>
    <div class="mt-15 flex flex-wrap text-14">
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
    <template v-if="state.gender.female > 0 || state.gender.male > 0">
      <div class="split-line mb-15 mt-20" />
      <div class="text-16 text-#333 font-600">
        性别分布
      </div>
      <div class="mt-12 flex items-center justify-between">
        <div class="text-14 text-#3f92fe font-600">
          {{ state.gender.male }}%
        </div>
        <div class="flex">
          <img v-for="item in maleNum" :key="`${item}d`" src="@cdn?656d9bf36cc8" class="people-img" alt="">
          <div class="people-img feman-bg relative">
            <div class="overflow-hidden" :style="{ width: `${peoplePercentage}%` }">
              <img src="@cdn?656d9bf36cc8" class="people-img">
            </div>
          </div>
          <img v-for="item in femaleNum" :key="item" src="@cdn?f858c3104f3b" class="people-img" alt="">
        </div>
        <div class="text-14 font-600" style="color: #f71d64">
          {{ state.gender.female }}%
        </div>
      </div>
    </template>
    <template v-if="state.ageList.length > 0">
      <div class="split-line mb-15 mt-20" />
      <div class="text-16 text-#333 font-600">
        年龄分布
      </div>
      <div class="mt-10 h-200 w-full">
        <Chart :option="refScoreOption" :style="{ height: '200px' }" />
      </div>
    </template>
    <template v-if="state.provinceList.length > 0">
      <div class="split-line mb-15 mt-20" />
      <div class="flex items-center justify-between">
        <div class="text-16 text-#333 font-600">
          地域分布
        </div>
        <div>
          <cx-subsection :list="state.cityAndProList" :current="0" @change="cityOrProChoose" />
        </div>
      </div>
      <div class="area-box mt-15">
        <template v-if="state.proOrCity === 0">
          <div v-for="(item, index) in state.provinceList" :key="index" class="area-item">
            <div class="ellipsis-1 name">
              {{ item.title }}
            </div>
            <div class="process-box">
              <div class="process-article" :style="{ width: `${item.rate}%` }" />
            </div>
            <div class="flex-1 text-right text-12" style="color: #202629">
              {{ item.rate }}%
            </div>
          </div>
        </template>
        <template v-if="state.proOrCity === 1">
          <div v-for="(item, index) in state.cityList" :key="index" class="area-item">
            <div class="name ellipsis-1">
              {{ item.title }}
            </div>
            <div class="process-box">
              <div class="process-article" :style="{ width: `${item.rate}%` }" />
            </div>
            <div class="flex-1 text-right text-12" style="color: #202629">
              {{ item.rate }}%
            </div>
          </div>
        </template>
      </div>
    </template>
  </div>
</template>

<script setup>
import { fansDataAnalyse } from '@/api/goods-detail.js'

const props = defineProps({
  productId: {
    type: String,
    default: () => '',
  },
})

const state = reactive({
  ageList: [],
  cityList: [],
  gender: {
    female: 0,
    male: 0,
  },
  provinceList: [],
  cityAndProList: [
    { name: '省份', key: 1 },
    { name: '城市', key: 2 },
  ],
  proOrCity: 0,
})

onMounted(() => {
  getFansData()
})

const femaleMale = computed(() => {
  if (state.gender.female > 0 || state.gender.male > 0) {
    if (state.gender.female >= 55)
      return '女性最多'
    if (state.gender.male >= 55)
      return '男性最多'
    return '男女粉丝平均'
  }
  return ''
})
const ageRanking = computed(() => {
  if (state.ageList.length > 0) {
    const ageList = [...state.ageList]
    const ageSortList = ageList
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 2)
      .map(i => i.title)
      .join('、')
    return `${ageSortList}居多`
  }
  return ''
})
const provinceRanking = computed(() => {
  if (state.provinceList.length > 0) {
    const provinceList = [...state.provinceList]
    const provinceSortList = provinceList
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 3)
      .map(i => i.title)
      .join('、')
    return `${provinceSortList}居多`
  }
  return ''
})
const cityRanking = computed(() => {
  if (state.provinceList.length > 0) {
    const provinceList = [...state.cityList]
    const provinceSortList = provinceList
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 3)
      .map(i => i.title)
      .join('、')
    return `${provinceSortList}居多`
  }
  return ''
})
const maleNum = computed(() => {
  return Math.floor(state.gender.male / 10)
})
const femaleNum = computed(() => {
  return Math.floor(state.gender.female / 10)
})
const peoplePercentage = computed(() => {
  return state.gender.male * 10 - Math.floor(state.gender.male / 10) * 100
})

const getFansData = async () => {
  try {
    const {
      data: { data, errCode },
    } = await fansDataAnalyse({ promotion_id: props.productId })
    if (!errCode) {
      state.ageList = reteINT(data.age)
      state.cityList = reteINT(data.city).slice(0, 10)
      if (data.gender.female > 0) {
        state.gender.female = Math.round(data.gender.female * 10) / 10
        state.gender.male = Math.round((100 - state.gender.female) * 10) / 10
      }
      state.provinceList = reteINT(data.province).slice(0, 10)
    }
  }
  catch (e) {
    console.log(e)
  }
}

const cityOrProChoose = (val) => {
  state.proOrCity = val
}

const reteINT = (list) => {
  return list.map((item) => {
    return {
      ...item,
      rate: Math.round(item.rate * 10) / 10,
    }
  })
}

const barOption = {
  title: {
    text: '',
    left: 'center',
  },
  tooltip: {
    trigger: 'axis',
    formatter: '{b}: {c}%',
  },
  xAxis: {
    type: 'category',
    data: [],
    axisLabel: {
      interval: 0,
      rotate: 0,
    },
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: '{value}%',
    },
  },
  series: [
    {
      name: '比例',
      type: 'bar',
      data: [],
      itemStyle: {
        color: '#FF5628',
      },
      label: {
        show: true,
        position: 'top',
        formatter: '{c}%',
      },
      barWidth: '40%',
    },
  ],
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: '5%',
    containLabel: true,
  },
}

const refScoreOption = ref(barOption)

// 监听 ageList 变化，更新图表配置
watch(() => state.ageList, (newAgeList) => {
  if (newAgeList && newAgeList.length > 0) {
    const titles = newAgeList.map(item => item.title)
    const rates = newAgeList.map(item => item.rate)

    refScoreOption.value = {
      ...barOption,
      xAxis: {
        ...barOption.xAxis,
        data: titles,
      },
      series: [
        {
          ...barOption.series[0],
          data: rates,
        },
      ],
    }
  }
}, { immediate: true })
</script>

<style scoped>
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
}
.split-line {
  height: 1px;
  background: #f1f1f1;
}
.people-img {
  width: 16px;
  height: 27px;

  &:not(:last-child) {
    margin-right: 4px;
  }

  &.feman-bg {
    background: url('https://cdn-static.chanmama.com/sub-module/static-file/f/8/58c3104f3b') 100%/100% 100% no-repeat;
  }
}
.area-box {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 19px 32px;

  .area-item {
    display: flex;
    align-items: center;

    .name {
      width: 40px;
      font-size: 12px;
      font-weight: 400;
      color: #666;
    }

    .process-box {
      position: relative;
      width: 73px;
      height: 8px;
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
}
</style>

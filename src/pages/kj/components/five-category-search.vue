<template>
  <div>
    <div class="bg-#FFF px-12 pb-8">
      <div class="h-34 flex items-center overflow-hidden rounded-full bg-#F7F8FA px-12">
        <img src="@cdn?18f34aedb314" class="h-16 w-16">
        <van-field
          v-model="keyword"
          placeholder="搜索您想要的商品类目"
          :border="false"
          @update:model-value="onSearch"
          @focus="onFocusSearch"
          @keyup.enter="onCustomSearch"
        />
      </div>
      <!--      <van-search -->
      <!--        class="van-search-ui" -->
      <!--        placeholder="搜索您想要的商品类目" -->
      <!--        action-text="取消" -->
      <!--        shape="round" -->
      <!--        :animation="!showSearch" -->
      <!--        @search="onCustomSearch" -->
      <!--      /> -->
    </div>
    <div v-if="showSearch && !keyword" class="h-450">
      <div v-if="historyList.length > 0" class="flex items-center justify-between pl-12 pr-12 pt-9">
        <div class="text-14 text-#333 font-500">
          搜索历史
        </div>
        <div class="text-14 text-#999" @click="onClear">
          清除
        </div>
      </div>
      <div class="flex flex-wrap pl-12 pr-4 pt-12">
        <div
          v-for="(item, index) in historyList"
          :key="index"
          class="box mb-8 mr-8 rounded-15 px-12 pb-5 pt-5 text-14 text-#666"
          @click="onHistroy(item)"
        >
          {{ getHistoryTake(item) }}
        </div>
      </div>
    </div>
    <div v-if="keyword && showSearch">
      <div class="h-450 overflow-y-auto">
        <div class="h-12 bg-#f5f5f5" />
        <div v-if="categoryList.length === 0" class="p-24 text-14">
          暂无匹配类目
        </div>
        <div
          v-for="(item, index) in categoryList"
          :key="index"
          class="h-44 flex items-center pl-12 text-14 text-#333"
          @click="onClickList(item)"
        >
          <div v-html="getNodes(item)" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { gls, rls, sls } from '@/utils/storage'
import { searchFuzzyCategory } from '@/api/kuai-jian.js'
import { take } from 'ramda'
import { useDebounceFn } from '@vueuse/core'

export default {
  name: 'FiveCategorySearch',
  props: {
    showSearch: {
      type: Boolean,
      default: () => false,
    },
  },
  data() {
    return {
      keyword: '',
      historyList: [],
      categoryList: [],
    }
  },
  mounted() {
    this.historyList = gls('historyCategoryList') ?? []
    this.debouncedSearch = useDebounceFn(this.handleSearch, 500)
  },
  methods: {
    onHistroy(item) {
      this.keyword = item
      this.onSearch()
    },
    onClear() {
      this.historyList = []
      rls('historyCategoryList', this.historyList)
    },
    onFocusSearch() {
      this.$emit('onFocusSearch')
    },
    onCustomSearch() {
      this.$emit('onCustomSearch')
    },
    onSearch() {
      this.debouncedSearch()
    },
    async handleSearch() {
      if (!this.keyword)
        return
      try {
        this.historyList.unshift(this.keyword)
        this.historyList = [...new Set(this.historyList)]
        this.historyList = take(10)(this.historyList)
        sls('historyCategoryList', this.historyList)
        const {
          data: { data, errCode },
        } = await searchFuzzyCategory({
          keyword: this.keyword || '食品',
          deep: 2,
        })
        this.categoryList = data
      }
      catch (e) {
        console.log(e)
      }
    },
    getNodes({ label_path }) {
      return label_path.replace(
        new RegExp(this.keyword || '食品', 'g'),
        `<span class="text-#ff5628">${this.keyword || '食品'}</span>`,
      )
    },
    onClickList(item) {
      console.log(item)
      this.keyword = ''
      this.categoryList = []
      this.$emit('onSearchCategory', item)
    },
    getHistoryTake(str) {
      return `${str.substring(0, 20)}${str.length > 20 ? '...' : ''}`
    },
  },
}
</script>

<style lang="scss" scoped>
.box {
  background: #ebebeb;
}
::v-deep .van-cell {
  background: #f7f8fa;
  padding: 0 8px;
}
</style>

<template>
  <van-popup
    :show="show"
    position="bottom"
    round
    safe-area-inset-bottom
    @close="onClose"
  >
    <div class="flex items-center justify-between p-16">
      <span class="text-18 text-#333 font-500">商品类目</span>
      <img src="@cdn?0d6e33b999d5" class="h-24 w-24" @click="onClose">
    </div>
    <FiveCategorySearch
      :show-search="showSearch"
      is-scroll-height
      @on-focus-search="onFocusSearch"
      @on-custom-search="showSearch = false"
      @on-search-category="onSearchCategory"
    />
    <template v-if="!showSearch">
      <div class="h-12 bg-#f5f5f5" />
      <div class="h-50 overflow-x-auto">
        <div class="nowrap flex p-12" style="border-bottom: 1px solid #f2f2f2">
          <div
            v-for="(item, index) in tabList"
            :key="index"
            class="relative mr-12 text-14 text-#999 font-500"
            @click="onClickTab(item, index)"
          >
            {{ item.cat_name }}
            <img src="@cdn?2dd921a02333" class="ml-5 h-8 w-5">
          </div>
          <div class="relative mr-12 text-14 text-#333 font-500">
            {{ getTabLastName }}
            <div
              class="absolute rounded-2 bg-#A5DF2A"
              style="bottom: -12px; left: 50%; width: 30px; height: 4px; transform: translateX(-50%)"
            />
          </div>
        </div>
      </div>
      <div class="h-400 overflow-y-auto">
        <div
          v-for="item in currentCategory"
          :key="item.id"
          class="relative h-44 flex items-center justify-between pl-12 pr-12"
        >
          <div class="flex flex-shrink-0 items-center" @click="groupChange(item)">
            <CxCheckbox :list="selectCategory" :check-id="item.id" />
            <div class="ml-10 text-14" :class="[isColorActive(item) ? 'text-#A5DF2A' : 'text-#333']">
              {{ item.cat_name }}
            </div>
          </div>
          <div v-if="item.sub_categories.length > 0" class="flex items-center justify-center" @click="onNext(item)">
            <div class="h-20 w-1 bg-#f2f2f2" />
            <div class="ml-10 mr-10 text-14 text-#999">
              下级
            </div>
            <img src="@cdn?2dd921a02333" class="h-8 w-5">
          </div>
        </div>
      </div>
      <div :style="{ height: bottomHeight }" />
      <div id="five-bottom-button" class="bottom-button bg-#FFF">
        <div class="p-12 text-12 text-#babbbc">
          已选：<span class="text-#333">{{ showSelectText || '--' }}</span>
        </div>
        <div class="mt-16 flex px-12 pb-8">
          <van-button type="primary" class="!flex-1 !rounded-8 !border-none !bg-#F2F3F5 !text-#4E5969" @click="onResetData">
            重置
          </van-button>
          <van-button type="primary" class="!ml-8 !flex-1 !rounded-8 !border-none !bg-#22262C" @click="onClickSubmit">
            确定
          </van-button>
        </div>
      </div>
    </template>
  </van-popup>
</template>

<script>
import { filter, flatten, indexOf, join, map, pluck, remove, split, tail, take } from 'ramda'
import CxCheckbox from './cx-checkbox.vue'
import FiveCategorySearch from './five-category-search.vue'

export default {
  name: 'CxFiveCategory',
  components: { FiveCategorySearch, CxCheckbox },
  data() {
    return {
      show: false,
      tabList: [], // 控制类目当前菜单，最后一级不缓存
      categoryList: [], // 缓存5级类目全部数据
      currentCategory: [], // 当前数据展示控制
      selectCategory: [], // 当前选中数据格式（同接口数据格式）
      showSearch: false, // 控制列表展示状态
      idKey: 0,
      search_str: '',
      bottomHeight: '',
    }
  },
  computed: {
    getTabLastName() {
      const j = {
        0: '一级类目',
        1: '二级类目',
        2: '三级类目',
        3: '四级类目',
        4: '五级类目',
      }
      return j[this.tabList.length]
    },
    showSelectText() {
      return join('、')(pluck('cat_name')(this.selectCategory))
    },
  },
  methods: {
    onOpen(category, selectCategory = [], category_id = '') {
      this.categoryList = category
      if (category_id) {
        // 这个判断是通过当只有category_id的时候需要反显数据
        if (!category_id.indexOf('|') === -1) {
          this.funcEditSelect(category_id, 0)
        }
        else {
          this.funcEditMultiple(category_id, 0)
        }
        console.log(this.selectCategory, 'selectCategory')
      }
      else {
        const list = selectCategory[0]?.categoryFatherId ?? []
        if (selectCategory.length === 0) {
          this.currentCategory = category
        }
        else if (list.length === 0) {
          this.currentCategory = category
          selectCategory.forEach((item) => {
            this.groupChange(item)
          })
        }
        else {
          this.funcInitList(0, list, this.categoryList)
          // this.groupChange(selectCategory[0])
          selectCategory.forEach((item) => {
            this.groupChange(item)
          })
        }
      }
      this.show = true
      this.$nextTick(() => {
        // this.getBottomHeight()
      })
    },
    onClose() {
      this.show = false
      this.tabList = []
      this.categoryList = []
      this.currentCategory = []
      this.selectCategory = []
      this.showSearch = false
    },
    funcInitList(index = 0, list, categoryList) {
      categoryList.forEach((item) => {
        if (item.id === list[index]) {
          this.tabList.push(item)
          if (index < list.length - 1) {
            this.funcInitList(index + 1, list, item.sub_categories)
          }
          else {
            this.currentCategory = item.sub_categories
          }
        }
      })
    },
    onClickTab(item, index) {
      console.log(item)
      this.tabList = take(index)(this.tabList)
      this.currentCategory = index === 0 ? this.categoryList : this.tabList[index - 1].sub_categories
    },
    onNext(item) {
      this.tabList.push(item)
      this.currentCategory = item.sub_categories
    },
    groupChange(item) {
      if (this.tabList.length === 0) {
        this.selectCategory = this.selectCategory[this.selectCategory.length - 1]?.id === item.id ? [] : [item]
        return
      }
      const idx = indexOf(item.id)(pluck('id')(this.selectCategory))
      if (idx === -1) {
        // 上面是同级多选
        // this.selectCategory.push({
        //   ...item,
        //   categoryFather: pluck('cat_name')(this.tabList),
        //   categoryFatherId: pluck('id')(this.tabList),
        // })
        // const isEven = n => (indexOf(n.id))(pluck('id')(this.currentCategory)) !== -1
        // this.selectCategory = filter(isEven)(this.selectCategory)
        // 下面是单选
        this.selectCategory = [
          {
            ...item,
            categoryFather: pluck('cat_name')(this.tabList),
            categoryFatherId: pluck('id')(this.tabList),
          },
        ]

        const isEven = n => (indexOf(n.id))(pluck('id')(this.currentCategory)) !== -1
        this.selectCategory = filter(isEven)(this.selectCategory)
        return
      }
      this.selectCategory = remove(idx, 1)(this.selectCategory)
    },
    isColorActive(item) {
      const index = indexOf(item.id)(flatten()(pluck('categoryFatherId')(this.selectCategory)))
      return index !== -1
    },
    onFocusSearch() {
      this.showSearch = true
    },
    onSearchCategory({ id_path }) {
      this.showSearch = false
      this.tabList = []
      this.selectCategory = []
      const arr = map(i => i - 0)(split(',')(id_path))
      this.funcInitCategory(0, this.categoryList, arr)
    },
    funcInitCategory(index, list, arr) {
      list.forEach((item) => {
        if (item.id === arr[index]) {
          if (index === arr.length - 2) {
            this.currentCategory = item.sub_categories
          }
          if (arr.length === 1) {
            this.currentCategory = this.categoryList
          }
          if (index < arr.length - 1) {
            this.tabList.push(item)
            this.funcInitCategory(index + 1, item.sub_categories, arr)
          }
          else {
            this.groupChange(item)
          }
        }
      })
    },
    onResetData() {
      this.selectCategory = []
      this.tabList = []
      this.currentCategory = this.categoryList
    },
    onClickSubmit() {
      this.$emit('ok', this.selectCategory)
      this.onClose()
    },
    getBottomHeight() {
      const element = '#five-bottom-button'
      const query = uni.createSelectorQuery().in(this)
      query.select(element).boundingClientRect()
      query.exec((res) => {
        if (res && res[0]) {
          this.bottomHeight = `${res[0]?.height}px`
        }
      })
    },
    funcInitMultipleCategory(index, list, arr, categoryFather = [], categoryFatherId = []) {
      const idx = map(i => i - 0)(split('、')(arr[index]))
      idx.forEach((tId) => {
        list.forEach((item) => {
          if (item.id === tId) {
            if (index < arr.length - 1) {
              categoryFather.push(item.cat_name)
              categoryFatherId.push(item.id)
              this.funcInitMultipleCategory(index + 1, item.sub_categories, arr, categoryFather)
            }
            else {
              this.selectCategory.push({
                ...item,
                categoryFather,
                categoryFatherId,
              })
            }
          }
        })
      })
    },
    funcEditSelect(category_id = '', id = 0) {
      this.idKey = id ?? 0
      if (!category_id)
        return
      const arr = map(i => i - 0)(tail()(split('、')(category_id)))
      const ids = map(i => i - 0)(split('-')(split('、')(category_id))[0])
      this.funcInitCategory(0, this.categoryList, ids)
      this.currentCategory.forEach((item) => {
        arr.forEach((t) => {
          if (item.id === t) {
            this.groupChange(item)
          }
        })
      })
    },
    funcEditMultiple(category_id = '', id = 0) {
      this.idKey = id ?? 0
      if (!category_id)
        return
      category_id.split('|').forEach((item) => {
        this.funcInitMultipleCategory(0, this.categoryList, split('-')(item), [], [])
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.bottom-button {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  box-shadow: 0 -3px 11px -5px rgb(147 147 147 / 15%);
}
</style>

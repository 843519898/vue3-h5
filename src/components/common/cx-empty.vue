<template>
  <div>
    <div class="flex flex-col text-center" :style="{ 'padding-top': paddingTop }">
      <img class="box-img" src="@cdn?05dfff74e227">
      <div class="mt-12 text-14" :class="subtitle.length ? 'text-#333' : 'text-#999'">
        {{ title }}
      </div>
      <div v-if="subtitle.length" class="mt-8 text-14 text-#999">
        {{ subtitle }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CxEmpty',
  props: {
    title: {
      type: String,
      default: '暂无数据',
    },
    subtitle: {
      type: String,
      default: '',
    },
    paddingTop: {
      type: String,
      default: () => {
        return '60px'
      },
    },
  },
}
</script>

<style lang="scss" scoped>
.box-img {
  width: 100%;
  margin: 0 auto;
}
</style>

<script setup>
import { languageColumns, locale } from '@/utils/i18n'

const { t } = useI18n()

const menuItems = computed(() => ([
  { title: t('menus.mockGuide'), route: 'mock' },
  { title: t('menus.echartsDemo'), route: 'charts' },
  { title: t('menus.unocssExample'), route: 'unocss' },
  { title: t('menus.persistPiniaState'), route: 'counter' },
  { title: t('menus.keepAlive'), route: 'keepalive' },
  { title: t('menus.scrollCache'), route: 'scroll-cache' },
  { title: t('menus.404Demo'), route: 'unknown' },
]))

const showLanguagePicker = ref(false)
const languageValues = ref([locale.value])
const language = computed(() => languageColumns.find(l => l.value === locale.value).text)

function onLanguageConfirm(event) {
  locale.value = event.selectedOptions[0].value
  showLanguagePicker.value = false
}

const checked = ref(isDark.value)

watchEffect(() => {
  checked.value = isDark.value
})

function toggle(val) {
  checked.value = val
  toggleDark()
}
</script>

<template>
  <van-cell-group :title="t('menus.basicSettings')" :border="false" :inset="true">
    <van-cell center :title="t('menus.darkMode')">
      <template #right-icon>
        <van-switch
          v-model="checked"
          size="20px"
          aria-label="on/off Dark Mode"
          @change="toggle"
        />
      </template>
    </van-cell>

    <van-cell
      is-link
      :title="t('menus.language')"
      :value="language"
      @click="showLanguagePicker = true"
    />
  </van-cell-group>

  <van-cell-group :title="t('menus.exampleComponents')" :border="false" :inset="true">
    <template v-for="item in menuItems" :key="item.route">
      <van-cell :title="item.title" :to="item.route" is-link />
    </template>
  </van-cell-group>

  <van-popup v-model:show="showLanguagePicker" position="bottom">
    <van-picker
      v-model="languageValues"
      :columns="languageColumns"
      @confirm="onLanguageConfirm"
      @cancel="showLanguagePicker = false"
    />
  </van-popup>
</template>

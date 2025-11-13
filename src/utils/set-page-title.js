import { appName } from '@/constants'

export default function setPageTitle(title) {
  window.document.title = title ? `${title}` : appName
}

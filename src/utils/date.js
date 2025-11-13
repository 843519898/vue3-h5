import dayjs from 'dayjs'

/***
 * 今天
 * @returns {*[]}
 */
export function todayday() {
  const start = dayjs().format('YYYY-MM-DD')
  const end = dayjs().format('YYYY-MM-DD')
  return [start, end]
}

/***
 * 昨天
 * @returns {*[]}
 */
export function yesterday() {
  const start = dayjs().subtract(1, 'days').format('YYYY-MM-DD')
  const end = dayjs().subtract(1, 'days').format('YYYY-MM-DD')
  return [start, end]
}

/***
 *
 * @param n 最近n天
 * @param today 是否包含今天
 * @returns {*[]}
 */
export function lastNDay(n, today = false, first = true) {
  const end = dayjs()
    .subtract(today ? 0 : 1, 'days')
    .format('YYYY-MM-DD')
  const start = dayjs()
    .add(first ? 0 : 1, 'days')
    .subtract(n, 'days')
    .format('YYYY-MM-DD')
  return [start, end]
}

/***
 *
 * @param n 第n天的第1秒
 * @returns {*[]}
 */
export function startDaySecond(n) {
  const start = dayjs(n).hour(0).minute(0).second(0)
  return start
}

/***
 *
 * @param n 第n天的最后1秒
 * @returns {*[]}
 */
export function endDaySecond(n) {
  const end = dayjs(n).hour(23).minute(59).second(59)
  return end
}

/***
 *
 * @param n 未来近n天
 * @param today 是否包含今天
 * @returns {*[]}
 */
export function featureNDay(n) {
  const end = dayjs().add(n, 'day').format('YYYY-MM-DD HH:mm:ss')
  const start = dayjs().format('YYYY-MM-DD HH:mm:ss')
  return [start, end]
}

export function secondToHourMinuteSecond(sec, hours = true) {
  if (typeof sec == 'number') {
    let hasHour = 0
    let hasMinute = 0
    let remainder = sec
    if (hours) {
      hasHour = Math.floor(sec / 3600)
      remainder = sec - hasHour * 3600
    }
    hasMinute = Math.floor(remainder / 60)
    remainder = remainder - hasMinute * 60
    return {
      h: hasHour,
      m: hasMinute,
      s: remainder,
    }
  }
  return {
    h: 0,
    m: 0,
    s: 0,
  }
}

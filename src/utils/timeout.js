export function timeout(t) {
  return new Promise(function (resolve) {
    setTimeout(resolve, t)
  })
}

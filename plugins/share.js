const cdnRegex = /~?@cdn\?(\w)(\w)(\w+)/g
export const resolveCDN = (
  source,
  baseUrl = 'https://cdn-static.chanmama.com/sub-module/static-file',
  log = false,
) => {
  try {
    const replaced = source.replace(cdnRegex, `${baseUrl}/$1/$2/$3`)

    if (replaced) {
      if (log && cdnRegex.test(source)) {
        console.log(`original value:${source}`)
        console.log(`\x1B[32mreplaced @cdn value:${replaced}\x1B[0m`)
      }
    }

    return replaced
  }
  catch (e) {
    console.log(e)
    return source
  }
}

import request from '@/utils/request.js'

export async function queryProse(): Promise<any> {
  return request('/prose')
}

import request from '@/utils/request.js'

/*
  收藏商品
 */
export function addFav(params) {
  return request('/tool/v1/product/fav/addFav', {
    method: 'GET',
    params,
  })
}

/*
  删除收藏商品
*/
export function delFav(params) {
  return request('/tool/v1/product/fav/delFav', {
    method: 'GET',
    params,
  })
}

/*
  专属链接
 */
export function getProductChain(data) {
  return request('/tool/v1/product/chain_transfer', {
    method: 'POST',
    data,
  })
}

// 商品url转链
export function getCommonUc(data) {
  return request('/tool/v1/common/uc', {
    method: 'POST',
    data,
  })
}

/*
  获取商品详情页面
 */
export function getDetailInfo(data) {
  return request('/tool/v1/product/detail/getDetail', {
    method: 'GET',
    params: {
      ...data,
    },
  })
}
export function getQPGoodsDetails(params) {
  return request('/tool/v1/cooperationProduct/detail', {
    method: 'GET',
    params,
  })
}
// 商品介绍
export function productIntro(data) {
  return request(
    '/tool/v1/product/detail/intro',
    {
      method: 'GET',
      params: {
        ...data,
      },
    },
    { encrypt: true },
  )
}

/*
  获取商品店铺详情信息
 */
export function getShopDetail(data) {
  return request('/tool/v1/product/detail/shopDetail', {
    method: 'GET',
    params: {
      ...data,
    },
  })
}

// 获取商店下的商品信息
export function getAShopGoodsList(data) {
  return request('/tool/v1/shop/getAShopGoodsList', {
    method: 'GET',
    params: {
      ...data,
    },
  })
}

//  热门视频
export function hotAwemes(data) {
  return request('/tool/v1/product/detail/hotAwemes', {
    method: 'GET',
    params: {
      ...data,
    },
  })
}

//  热门视频
export function hotRooms(data) {
  return request('/tool/v1/product/detail/hotRooms', {
    method: 'GET',
    params: {
      ...data,
    },
  })
}

/*
  专属链接
 */
export function media_mp_info(cur_user_id) {
  return request('/tool/v1/jx/staff/media_mp_info', {
    method: 'GET',
    params: {
      cur_user_id,
    },
  })
}

// 商品规格
export function productSku(data) {
  return request('/tool/v1/product/detail/sku', {
    method: 'GET',
    params: {
      ...data,
    },
  })
}

// 热门话题
export function getHotTopic(data) {
  return request('/tool/v1/product/detail/hotTopic', {
    method: 'GET',
    params: {
      ...data,
    },
  })
}

/*
  获取商品达人信息
 */
export function getIntelligentPerson(data) {
  return request('/tool/v1/product/detail/authors', {
    method: 'GET',
    params: {
      ...data,
    },
  })
}

//  粉丝画像
export function fansDataAnalyse(params) {
  return request('/tool/v1/home/fansDataAnalyse', {
    method: 'GET',
    params,
  })
}

// good_id转加密商品id
export function changePebag(data) {
  return request('/tool/v1/common/pebdgi', {
    method: 'POST',
    data,
  })
}

// 获取商品相关素材包简略信息
export function getProductMaterialBrief(data) {
  return request(
    '/v1/material/productMaterialBrief',
    {
      method: 'GET',
      params: {
        ...data,
      },
    },
    {
      serviceType: 4,
    },
  )
}

/*
   更新商品信息
 */
export function getGoodBaseInfoByKafka(params) {
  return request('/tool/v1/home/getGoodBaseInfoByKafka', {
    method: 'POST',
    data: {
      ...params,
    },
  })
}
export function findForPublic(params) {
  return request('/tool/v1/imageSlice/findForPublic', {
    method: 'GET',
    params,
  })
}
export function listByProductId(params) {
  return request(
    '/tool/v1/clip/clip/listByProductId',
    {
      method: 'GET',
      params,
    },
  )
}
//  直播切片讲解时间
export function explanationTime(data) {
  return request(
    '/tool/v1/cooperationProduct/explanationTime',
    {
      method: 'GET',
      params: {
        ...data,
      },
    },
  )
}
//  商品的相似高佣商
export function getSimilarProducts(data) {
  return request('/tool/v1/product/similarProducts', {
    method: 'GET',
    params: {
      ...data,
    },
  })
}
/*
   投流信息接口
 */
export function getFlowRewardInfo(params) {
  return request('/tool/v1/product/detail/flowRewardInfo', {
    method: 'GET',
    params,
  })
}
/*
  获取推广echart数据
 */
export function getSpread(data) {
  return request(
    '/tool/v1/product/detail/promoteSummary',
    {
      method: 'GET',
      params: {
        ...data,
      },
    },
    { encrypt: true },
  )
}
// 评论列表
export function commentsList(data) {
  return request('/tool/v1/product/detail/comments', {
    method: 'GET',
    params: {
      ...data,
    },
  })
}
export function getAuthorList(params) {
  return request('/tool/v1/authormine/auth/listV2', {
    method: 'GET',
    params,
  })
}
export function addMoreStoreWithMoreAuthorV2(data) {
  return request('/tool/v1/store/addMoreStoreWithMoreAuthorV2', {
    method: 'POST',
    data,
  })
}
export function openConnect(params) {
  return request('/tool/v1/dy/open/connect', {
    method: 'GET',
    params,
  }, {
    headers: {
      'X-Client-Id': '2781806596',
      'x-business-code': 'jingxuan',
      'x-platform-code': 'douyin',
    },
  })
}
export function douOpenCheck(params) {
  return request('/tool/v1/dy/open/check', {
    method: 'GET',
    params,
  }, {
    headers: {
      'x-business-code': 'jingxuan',
      'x-platform-code': 'douyin',
    },
  })
}

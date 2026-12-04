// 人才画像接口：GET /talent-profile
// 函数签名对齐 Dashboard.vue / TalentProfile.vue 的调用约定。
import request from './request'

export function getTalentProfile(params) {
  // 对接后端 GET /talent-profile；无后端时由内置数据层提供数据
  return request.get('/talent-profile', { params })
}

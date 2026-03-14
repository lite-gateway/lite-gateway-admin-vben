import type { PageBody, WhiteList } from '@/types/api';

import { requestClient } from './request';

// 白名单管理 API
export const whitelistApi = {
  // 分页查询白名单列表
  getWhitelistPage: (params: {
    pageNum?: number;
    pageSize?: number;
    path?: string;
  }) => {
    return requestClient.get<PageBody<WhiteList>>('/gateway/whitelist/page', {
      params,
    });
  },

  // 获取所有白名单列表
  getWhitelist: (params?: { path?: string }) => {
    return requestClient.get<WhiteList[]>('/gateway/whitelist/list', {
      params,
    });
  },

  // 根据ID获取白名单详情
  getWhitelistById: (id: number) => {
    return requestClient.get<WhiteList>(`/gateway/whitelist/${id}`);
  },

  // 添加白名单
  addWhitelist: (data: Omit<WhiteList, 'createTime' | 'id' | 'updateTime'>) => {
    return requestClient.post('/gateway/whitelist', data);
  },

  // 更新白名单
  updateWhitelist: (id: number, data: Partial<WhiteList>) => {
    return requestClient.put(`/gateway/whitelist/${id}`, data);
  },

  // 删除白名单
  deleteWhitelist: (id: number) => {
    return requestClient.delete(`/gateway/whitelist/${id}`);
  },

  // 批量删除白名单
  batchDeleteWhitelist: (ids: number[]) => {
    return requestClient.delete('/gateway/whitelist/batch', {
      params: { ids },
    });
  },
};

export default whitelistApi;

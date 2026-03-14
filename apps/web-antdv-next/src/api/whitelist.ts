import type { PageBody, WhiteList } from '@/types/api';

import { requestClient } from './request';

// 白名单管理 API
export const whitelistApi = {
  // 分页查询白名单列表
  getWhiteListPage: (params: {
    pageNum?: number;
    pageSize?: number;
    path?: string;
  }) => {
    return requestClient.get<PageBody<WhiteList>>('/gateway/whitelist/page', {
      params,
    });
  },

  // 获取所有白名单列表
  getWhiteList: (params?: { path?: string }) => {
    return requestClient.get<WhiteList[]>('/gateway/whitelist/list', {
      params,
    });
  },

  // 根据ID获取白名单详情
  getWhiteListById: (id: number) => {
    return requestClient.get<WhiteList>(`/gateway/whitelist/${id}`);
  },

  // 添加白名单
  addWhiteList: (data: Omit<WhiteList, 'createTime' | 'id' | 'updateTime'>) => {
    return requestClient.post<void>('/gateway/whitelist', data);
  },

  // 更新白名单
  updateWhiteList: (id: number, data: Partial<WhiteList>) => {
    return requestClient.put<void>(`/gateway/whitelist/${id}`, data);
  },

  // 删除白名单
  deleteWhiteList: (id: number) => {
    return requestClient.delete<void>(`/gateway/whitelist/${id}`);
  },

  // 批量删除白名单
  batchDeleteWhiteList: (ids: number[]) => {
    return requestClient.delete<void>('/gateway/whitelist/batch', {
      params: { ids },
    });
  },
};

export default whitelistApi;

import type { IpBlacklist, PageBody } from '@/types/api';

import { requestClient } from './request';

// IP黑名单管理 API
export const ipBlacklistApi = {
  // 分页查询IP黑名单列表
  getIpBlacklistPage: (params: {
    ip?: string;
    pageNum?: number;
    pageSize?: number;
  }) => {
    return requestClient.get<PageBody<IpBlacklist>>(
      '/gateway/ip-blacklist/page',
      { params },
    );
  },

  // 获取所有IP黑名单列表
  getIpBlacklist: (params?: { ip?: string }) => {
    return requestClient.get<IpBlacklist[]>('/gateway/ip-blacklist/list', {
      params,
    });
  },

  // 根据ID获取IP黑名单详情
  getIpBlacklistById: (id: number) => {
    return requestClient.get<IpBlacklist>(`/gateway/ip-blacklist/${id}`);
  },

  // 添加IP黑名单
  addIpBlacklist: (
    data: Omit<IpBlacklist, 'createTime' | 'id' | 'updateTime'>,
  ) => {
    return requestClient.post<unknown>('/gateway/ip-blacklist', data);
  },

  // 更新IP黑名单
  updateIpBlacklist: (id: number, data: Partial<IpBlacklist>) => {
    return requestClient.put<unknown>(`/gateway/ip-blacklist/${id}`, data);
  },

  // 删除IP黑名单
  deleteIpBlacklist: (id: number) => {
    return requestClient.delete<unknown>(`/gateway/ip-blacklist/${id}`);
  },

  // 批量删除IP黑名单
  batchDeleteIpBlacklist: (ids: number[]) => {
    return requestClient.delete<unknown>('/gateway/ip-blacklist/batch', {
      params: { ids },
    });
  },

  // 检查IP是否在黑名单中
  checkIpInBlacklist: (ip: string) => {
    return requestClient.get<boolean>('/gateway/ip-blacklist/check', {
      params: { ip },
    });
  },
};

export default ipBlacklistApi;

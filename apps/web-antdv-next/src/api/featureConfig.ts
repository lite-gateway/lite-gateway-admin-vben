import type { FeatureConfig, PageBody, PageQuery } from '@/types/api';

import { requestClient } from './request';

// 功能配置管理 API
export const featureConfigApi = {
  // 分页查询功能配置列表
  getFeatureConfigPage: (params: PageQuery & { featureName?: string; enabled?: boolean }) => {
    return requestClient.get<PageBody<FeatureConfig>>(
      '/gateway/feature-config/page',
      { params },
    );
  },

  // 获取所有启用的功能配置
  getAllEnabledFeatureConfigs: () => {
    return requestClient.get<FeatureConfig[]>('/gateway/feature-config/list');
  },

  // 根据ID获取功能配置
  getFeatureConfigById: (id: number) => {
    return requestClient.get<FeatureConfig>(`/gateway/feature-config/${id}`);
  },

  // 根据功能编码获取功能配置
  getFeatureConfigByCode: (featureCode: string) => {
    return requestClient.get<FeatureConfig>(`/gateway/feature-config/code/${featureCode}`);
  },

  // 添加功能配置
  addFeatureConfig: (data: FeatureConfig) => {
    return requestClient.post<unknown>('/gateway/feature-config', data);
  },

  // 更新功能配置
  updateFeatureConfig: (id: number, data: FeatureConfig) => {
    return requestClient.put<unknown>(`/gateway/feature-config/${id}`, data);
  },

  // 删除功能配置
  deleteFeatureConfig: (id: number) => {
    return requestClient.delete<unknown>(`/gateway/feature-config/${id}`);
  },

  // 修改功能配置状态
  updateFeatureConfigStatus: (id: number, enabled: boolean) => {
    return requestClient.patch<unknown>(
      `/gateway/feature-config/${id}/status`,
      null,
      {
        params: { enabled },
      },
    );
  },

  // 批量修改功能配置状态
  batchUpdateStatus: (ids: number[], enabled: boolean) => {
    return requestClient.patch<unknown>(
      '/gateway/feature-config/batch-status',
      { ids, enabled },
    );
  },
};

export default featureConfigApi;

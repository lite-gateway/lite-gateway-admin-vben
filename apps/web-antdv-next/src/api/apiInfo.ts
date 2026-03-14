import type { ApiInfo, PageBody, PageQuery, ServiceInfo } from '@/types/api';

import { requestClient } from './request';

// API管理 API
export const apiInfoApi = {
  // 分页查询API列表
  getApiPage: (params: PageQuery & { path?: string; method?: string; serviceId?: number; status?: number }) => {
    return requestClient.get<PageBody<ApiInfo>>('/gateway/api/page', { params });
  },

  // 查询所有已发布的API
  getPublishedApis: () => {
    return requestClient.get<ApiInfo[]>('/gateway/api/list');
  },

  // 根据服务ID查询API列表
  getApisByServiceId: (serviceId: number) => {
    return requestClient.get<ApiInfo[]>(`/gateway/api/service/${serviceId}`);
  },

  // 根据ID查询API详情
  getApiById: (id: number) => {
    return requestClient.get<ApiInfo>(`/gateway/api/${id}`);
  },

  // 新增API
  addApi: (data: ApiInfo) => {
    return requestClient.post<unknown>('/gateway/api', data);
  },

  // 修改API
  updateApi: (id: number, data: ApiInfo) => {
    return requestClient.put<unknown>(`/gateway/api/${id}`, data);
  },

  // 删除API
  deleteApi: (id: number) => {
    return requestClient.delete<unknown>(`/gateway/api/${id}`);
  },

  // 发布API
  publishApi: (id: number) => {
    return requestClient.post<unknown>(`/gateway/api/${id}/publish`);
  },

  // 下线API
  offlineApi: (id: number) => {
    return requestClient.post<unknown>(`/gateway/api/${id}/offline`);
  },

  // 从Swagger导入API
  importFromSwagger: (swaggerUrl: string, serviceId: number) => {
    return requestClient.post<ApiInfo[]>('/gateway/api/import/swagger', null, {
      params: { swaggerUrl, serviceId },
    });
  },

  // 关联API到路由
  bindRoute: (apiId: number, routeId: number) => {
    return requestClient.post<unknown>(`/gateway/api/${apiId}/bind-route`, null, {
      params: { routeId },
    });
  },

  // 获取服务列表（用于下拉选择）
  getServices: () => {
    return requestClient.get<ServiceInfo[]>('/gateway/api/services');
  },
};

export default apiInfoApi;

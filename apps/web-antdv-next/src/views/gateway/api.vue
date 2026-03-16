<script setup lang="ts">
import type { ApiInfo, PageBody, PageQuery, ServiceInfo } from '@/types/api';

import { h, onMounted, reactive, ref } from 'vue';

import { apiInfoApi, serviceApi } from '@/api';
import {
  Button,
  Card,
  Form,
  FormItem,
  Input,
  message,
  Modal,
  Select,
  Space,
  Table,
  Tag,
} from 'antdv-next';
import { ImportOutlined, PlusOutlined, SearchOutlined } from '@antdv-next/icons';

const loading = ref(false);
const apis = ref<ApiInfo[]>([]);
const services = ref<ServiceInfo[]>([]);
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  onChange: (page: number) => {
    pagination.current = page;
    fetchApis();
  },
});

const searchForm = reactive<
  PageQuery & { path?: string; method?: string; serviceId?: number; status?: number }
>({
  path: '',
  method: '',
  serviceId: undefined,
  status: undefined,
});

// 导入弹窗
const importModalOpen = ref(false);
const importForm = reactive({
  swaggerUrl: '',
  serviceId: undefined as number | undefined,
});

// 编辑弹窗
const editModalOpen = ref(false);
const editModalTitle = ref('新增API');
const form = reactive<ApiInfo>({
  path: '',
  method: 'GET',
  serviceId: undefined,
  serviceName: '',
  version: 'v1',
  title: '',
  description: '',
  status: 0,
  requireAuth: true,
  tags: '',
});

const methodOptions = [
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' },
  { label: 'PUT', value: 'PUT' },
  { label: 'DELETE', value: 'DELETE' },
  { label: 'PATCH', value: 'PATCH' },
];

const statusOptions = [
  { label: '全部', value: undefined },
  { label: '草稿', value: 0 },
  { label: '已发布', value: 1 },
  { label: '已下线', value: 2 },
];

const methodColors: Record<string, string> = {
  GET: 'green',
  POST: 'blue',
  PUT: 'orange',
  DELETE: 'red',
  PATCH: 'purple',
};

const statusColors: Record<number, string> = {
  0: 'default',
  1: 'green',
  2: 'red',
};

const statusLabels: Record<number, string> = {
  0: '草稿',
  1: '已发布',
  2: '已下线',
};

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '方法', dataIndex: 'method', key: 'method', width: 80 },
  { title: '路径', dataIndex: 'path', key: 'path', ellipsis: true },
  { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
  { title: '服务', dataIndex: 'serviceName', key: 'serviceName', width: 150 },
  { title: '版本', dataIndex: 'version', key: 'version', width: 80 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', fixed: 'right', width: 200 },
];

onMounted(() => {
  fetchApis();
  fetchServices();
});

async function fetchApis() {
  loading.value = true;
  try {
    const response: PageBody<ApiInfo> = await apiInfoApi.getApiPage({
      ...searchForm,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    });
    apis.value = response.list;
    pagination.total = response.total;
  } catch (error) {
    console.error('获取API列表失败:', error);
    message.error('获取API列表失败');
  } finally {
    loading.value = false;
  }
}

async function fetchServices() {
  try {
    const response = await serviceApi.getAllOnlineServices();
    services.value = response;
  } catch (error) {
    console.error('获取服务列表失败:', error);
  }
}

function search() {
  pagination.current = 1;
  fetchApis();
}

function resetSearch() {
  searchForm.path = '';
  searchForm.method = '';
  searchForm.serviceId = undefined;
  searchForm.status = undefined;
  pagination.current = 1;
  fetchApis();
}

// 打开导入弹窗
function openImportModal() {
  importForm.swaggerUrl = '';
  importForm.serviceId = undefined;
  importModalOpen.value = true;
}

// 执行Swagger导入
async function handleImport() {
  if (!importForm.swaggerUrl || !importForm.serviceId) {
    message.error('请填写Swagger地址和选择服务');
    return;
  }

  loading.value = true;
  try {
    const result = await apiInfoApi.importFromSwagger(importForm.swaggerUrl, importForm.serviceId);
    message.success(`成功导入${result.length}个API`);
    importModalOpen.value = false;
    fetchApis();
  } catch (error) {
    message.error('导入失败');
  } finally {
    loading.value = false;
  }
}

// 打开编辑弹窗
function openEditModal(api?: ApiInfo) {
  if (api) {
    editModalTitle.value = '编辑API';
    Object.assign(form, api);
  } else {
    editModalTitle.value = '新增API';
    Object.assign(form, {
      path: '',
      method: 'GET',
      serviceId: undefined,
      serviceName: '',
      version: 'v1',
      title: '',
      description: '',
      status: 0,
      requireAuth: true,
      tags: '',
    });
  }
  editModalOpen.value = true;
}

// 选择服务时自动填充服务名
function onServiceChange(serviceId: number) {
  const service = services.value.find(s => s.id === serviceId);
  if (service) {
    form.serviceName = service.serviceName;
  }
}

async function handleEditOk() {
  if (!form.path || !form.method || !form.serviceId) {
    message.error('请填写完整信息');
    return;
  }

  loading.value = true;
  try {
    if (form.id) {
      await apiInfoApi.updateApi(form.id, form);
      message.success('更新API成功');
    } else {
      await apiInfoApi.addApi(form);
      message.success('新增API成功');
    }
    editModalOpen.value = false;
    fetchApis();
  } catch (error) {
    message.error('保存失败');
  } finally {
    loading.value = false;
  }
}

// 发布API - 自动创建路由
async function publishApi(id: number) {
  try {
    await apiInfoApi.publishApi(id);
    message.success('发布成功，路由已自动创建');
    fetchApis();
  } catch (error) {
    message.error('发布失败');
  }
}

// 下线API - 自动禁用路由
async function offlineApi(id: number) {
  Modal.confirm({
    title: '确认下线',
    content: '下线后将自动禁用对应的路由，是否继续？',
    onOk: async () => {
      try {
        await apiInfoApi.offlineApi(id);
        message.success('下线成功，路由已自动禁用');
        fetchApis();
      } catch (error) {
        message.error('下线失败');
      }
    },
  });
}

// 删除API
async function deleteApi(id: number) {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这个API吗？',
    onOk: async () => {
      try {
        await apiInfoApi.deleteApi(id);
        message.success('删除成功');
        fetchApis();
      } catch (error) {
        message.error('删除失败');
      }
    },
  });
}
</script>

<template>
  <div class="api-management">
    <div class="api-header">
      <h1>API管理</h1>
      <Space>
        <Button type="primary" :icon="h(ImportOutlined)" @click="openImportModal">
          Swagger导入
        </Button>
        <Button type="primary" :icon="h(PlusOutlined)" @click="openEditModal()">
          手动新增
        </Button>
      </Space>
    </div>

    <Card class="api-search">
      <Form :model="searchForm" layout="inline">
        <FormItem label="路径">
          <Input
            v-model:value="searchForm.path"
            placeholder="请输入路径"
            style="width: 200px"
          />
        </FormItem>
        <FormItem label="方法">
          <Select
            v-model:value="searchForm.method"
            placeholder="请选择方法"
            :options="methodOptions"
            style="width: 100px"
            allow-clear
          />
        </FormItem>
        <FormItem label="服务">
          <Select
            v-model:value="searchForm.serviceId"
            placeholder="请选择服务"
            :options="services.map(s => ({ label: s.serviceName, value: s.id }))"
            style="width: 150px"
            allow-clear
          />
        </FormItem>
        <FormItem label="状态">
          <Select
            v-model:value="searchForm.status"
            placeholder="请选择状态"
            :options="statusOptions"
            style="width: 100px"
          />
        </FormItem>
        <FormItem>
          <Button type="primary" :icon="h(SearchOutlined)" @click="search">搜索</Button>
          <Button @click="resetSearch">重置</Button>
        </FormItem>
      </Form>
    </Card>

    <Card class="api-table">
      <Table
        :columns="columns as any"
        :data-source="apis"
        :pagination="pagination"
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'method'">
            <Tag :color="methodColors[record.method]">{{ record.method }}</Tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <Tag :color="statusColors[record.status]">
              {{ statusLabels[record.status] }}
            </Tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <Space>
              <Button size="small" type="primary" @click="openEditModal(record as ApiInfo)">
                编辑
              </Button>
              <Button
                v-if="record.status === 0"
                size="small"
                @click="publishApi(record.id)"
              >
                发布
              </Button>
              <Button
                v-if="record.status === 1"
                size="small"
                @click="offlineApi(record.id)"
              >
                下线
              </Button>
              <Button size="small" danger @click="deleteApi(record.id)">
                删除
              </Button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <!-- Swagger导入弹窗 -->
    <Modal
      v-model:open="importModalOpen"
      title="从Swagger导入API"
      @ok="handleImport"
    >
      <Form :model="importForm" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
        <FormItem label="Swagger地址" required>
          <Input
            v-model:value="importForm.swaggerUrl"
            placeholder="如: http://localhost:8080/v2/api-docs"
          />
        </FormItem>
        <FormItem label="选择服务" required>
          <Select
            v-model:value="importForm.serviceId"
            placeholder="请选择所属服务"
            :options="services.map(s => ({ label: s.serviceName, value: s.id }))"
          />
        </FormItem>
      </Form>
    </Modal>

    <!-- 编辑弹窗 -->
    <Modal
      v-model:open="editModalOpen"
      :title="editModalTitle"
      @ok="handleEditOk"
    >
      <Form :model="form" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
        <FormItem label="API路径" required>
          <Input v-model:value="form.path" placeholder="如: /api/users" />
        </FormItem>
        <FormItem label="HTTP方法" required>
          <Select v-model:value="form.method" :options="methodOptions" />
        </FormItem>
        <FormItem label="所属服务" required>
          <Select
            v-model:value="form.serviceId"
            placeholder="请选择服务"
            :options="services.map(s => ({ label: s.serviceName, value: s.id }))"
            @change="onServiceChange"
          />
        </FormItem>
        <FormItem label="版本">
          <Input v-model:value="form.version" placeholder="如: v1" />
        </FormItem>
        <FormItem label="API标题">
          <Input v-model:value="form.title" placeholder="API名称" />
        </FormItem>
        <FormItem label="描述">
          <Input v-model:value="form.description" type="textarea" :rows="2" />
        </FormItem>
        <FormItem label="标签">
          <Input v-model:value="form.tags" placeholder="如: user, order" />
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<style scoped>
.api-management {
  padding: 24px;
}

.api-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.api-header h1 {
  margin: 0;
}

.api-search {
  margin-bottom: 24px;
}
</style>

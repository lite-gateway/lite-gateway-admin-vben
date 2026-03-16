<script setup lang="ts">
import type { PageBody, PageQuery, ServiceInfo, ServiceInstance } from '@/types/api';

import { h, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import { serviceApi } from '@/api';
import {
  Button,
  Card,
  Descriptions,
  Form,
  FormItem,
  Input,
  InputNumber,
  message,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
} from 'antdv-next';
import {
  CloudSyncOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  PoweroffOutlined,
} from '@antdv-next/icons';

const router = useRouter();
const loading = ref(false);
const services = ref<ServiceInfo[]>([]);
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  onChange: (page: number) => {
    pagination.current = page;
    fetchServices();
  },
});

const searchForm = reactive<
  PageQuery & { serviceName?: string; groupName?: string; status?: number }
>({
  serviceName: '',
  groupName: '',
  status: undefined,
});

// 详情弹窗
const detailModalOpen = ref(false);
const currentService = ref<ServiceInfo | null>(null);
const instances = ref<ServiceInstance[]>([]);
const instancesLoading = ref(false);

// 编辑弹窗
const editModalOpen = ref(false);
const editModalTitle = ref('编辑服务');
const form = reactive<ServiceInfo>({
  serviceName: '',
  displayName: '',
  description: '',
  protocol: 'http',
  basePath: '',
  swaggerUrl: '',
});

const statusOptions = [
  { label: '全部', value: undefined },
  { label: '在线', value: 1 },
  { label: '离线', value: 0 },
  { label: '部分离线', value: 2 },
];

const statusColors: Record<number, string> = {
  0: 'red',
  1: 'green',
  2: 'orange',
};

const statusLabels: Record<number, string> = {
  0: '离线',
  1: '在线',
  2: '部分离线',
};

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '服务名', dataIndex: 'serviceName', key: 'serviceName' },
  { title: '显示名称', dataIndex: 'displayName', key: 'displayName' },
  { title: '协议', dataIndex: 'protocol', key: 'protocol', width: 80 },
  { title: '实例数', dataIndex: 'instanceCount', key: 'instanceCount', width: 100 },
  { title: '健康实例', dataIndex: 'healthyInstanceCount', key: 'healthyInstanceCount', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '最后同步', dataIndex: 'lastSyncTime', key: 'lastSyncTime', width: 180 },
  { title: '操作', key: 'action', fixed: 'right', width: 200 },
];

const instanceColumns = [
  { title: '实例ID', dataIndex: 'instanceId', key: 'instanceId', ellipsis: true },
  { title: 'IP', dataIndex: 'ip', key: 'ip', width: 120 },
  { title: '端口', dataIndex: 'port', key: 'port', width: 70 },
  { title: '权重', dataIndex: 'weight', key: 'weight', width: 100 },
  { title: '健康', dataIndex: 'healthy', key: 'healthy', width: 70 },
  { title: '启用', dataIndex: 'enabled', key: 'enabled', width: 70 },
  { title: '集群', dataIndex: 'clusterName', key: 'clusterName', width: 90 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
];

// 权重编辑弹窗
const weightModalOpen = ref(false);
const currentInstance = ref<ServiceInstance | null>(null);
const weightForm = reactive({ weight: 1 });

onMounted(() => {
  fetchServices();
});

async function fetchServices() {
  loading.value = true;
  try {
    const response: PageBody<ServiceInfo> = await serviceApi.getServicePage({
      ...searchForm,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    });
    services.value = response.list;
    pagination.total = response.total;
  } catch (error) {
    console.error('获取服务列表失败:', error);
    message.error('获取服务列表失败');
  } finally {
    loading.value = false;
  }
}

function search() {
  pagination.current = 1;
  fetchServices();
}

function resetSearch() {
  searchForm.serviceName = '';
  searchForm.groupName = '';
  searchForm.status = undefined;
  pagination.current = 1;
  fetchServices();
}

// 从Nacos同步
async function syncFromNacos() {
  try {
    message.loading('正在从Nacos同步服务...', 0);
    await serviceApi.syncFromNacos();
    message.destroy();
    message.success('同步完成');
    fetchServices();
  } catch (error) {
    message.destroy();
    message.error('同步失败');
  }
}

// 查看详情 - 跳转到服务详情页
function viewDetail(service: ServiceInfo) {
  router.push(`/service/detail/${service.id}`);
}

// 同步实例
async function syncInstances() {
  if (!currentService.value) return;

  try {
    await serviceApi.syncServiceInstances(currentService.value.serviceName);
    message.success('实例同步完成');
    // 刷新实例列表
    const response = await serviceApi.getServiceInstances(currentService.value.id!);
    instances.value = response;
  } catch (error) {
    message.error('实例同步失败');
  }
}

// 编辑服务
function openEditModal(service: ServiceInfo) {
  editModalTitle.value = '编辑服务';
  Object.assign(form, service);
  editModalOpen.value = true;
}

async function handleEditOk() {
  loading.value = true;
  try {
    await serviceApi.updateService(form.id!, form);
    message.success('更新服务成功');
    editModalOpen.value = false;
    fetchServices();
  } catch (error) {
    console.error('更新服务失败:', error);
    message.error('更新服务失败');
  } finally {
    loading.value = false;
  }
}

// 更新Swagger URL
async function updateSwaggerUrl(service: ServiceInfo) {
  const url = prompt('请输入Swagger文档地址:', service.swaggerUrl || '');
  if (!url) return;

  try {
    await serviceApi.updateSwaggerUrl(service.id!, url);
    message.success('更新Swagger地址成功');
    fetchServices();
  } catch (error) {
    message.error('更新Swagger地址失败');
  }
}

// 打开权重编辑弹窗
function openWeightModal(instance: ServiceInstance) {
  currentInstance.value = instance;
  weightForm.weight = instance.weight || 1;
  weightModalOpen.value = true;
}

// 保存权重
async function saveWeight() {
  if (!currentInstance.value) return;

  try {
    await serviceApi.updateInstanceWeight(currentInstance.value.id!, weightForm.weight);
    message.success('更新权重成功');
    weightModalOpen.value = false;
    // 刷新实例列表
    if (currentService.value) {
      const response = await serviceApi.getServiceInstances(currentService.value.id!);
      instances.value = response;
    }
  } catch (error) {
    message.error('更新权重失败');
  }
}

// 切换实例启用状态（上下线）
async function toggleInstanceEnabled(instance: ServiceInstance) {
  const newStatus = !instance.enabled;
  const actionText = newStatus ? '上线' : '下线';

  Modal.confirm({
    title: `确认${actionText}`,
    content: `确定要${actionText}实例 ${instance.instanceId} 吗？`,
    onOk: async () => {
      try {
        await serviceApi.updateInstanceEnabled(instance.id!, newStatus);
        message.success(`${actionText}成功`);
        // 刷新实例列表
        if (currentService.value) {
          const response = await serviceApi.getServiceInstances(currentService.value.id!);
          instances.value = response;
        }
      } catch (error) {
        message.error(`${actionText}失败`);
      }
    },
  });
}
</script>

<template>
  <div class="service-management">
    <div class="service-header">
      <h1>服务管理</h1>
      <Space>
        <Button type="primary" :icon="h(CloudSyncOutlined)" @click="syncFromNacos">
          从Nacos同步
        </Button>
      </Space>
    </div>

    <Card class="service-search">
      <Form :model="searchForm" layout="inline">
        <FormItem label="服务名">
          <Input
            v-model:value="searchForm.serviceName"
            placeholder="请输入服务名"
            style="width: 200px"
          />
        </FormItem>
        <FormItem label="分组">
          <Input
            v-model:value="searchForm.groupName"
            placeholder="请输入分组名"
            style="width: 150px"
          />
        </FormItem>
        <FormItem label="状态">
          <Select
            v-model:value="searchForm.status"
            placeholder="请选择状态"
            :options="statusOptions"
            style="width: 120px"
          />
        </FormItem>
        <FormItem>
          <Button type="primary" :icon="h(SearchOutlined)" @click="search">搜索</Button>
          <Button @click="resetSearch">重置</Button>
        </FormItem>
      </Form>
    </Card>

    <Card class="service-table">
      <Table
        :columns="columns as any"
        :data-source="services"
        :pagination="pagination"
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <Tag :color="statusColors[record.status]">
              {{ statusLabels[record.status] }}
            </Tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <Space>
              <Button size="small" type="primary" @click="viewDetail(record as ServiceInfo)">
                详情
              </Button>
              <Button size="small" @click="openEditModal(record as ServiceInfo)">
                编辑
              </Button>
              <Button size="small" @click="updateSwaggerUrl(record as ServiceInfo)">
                Swagger
              </Button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <!-- 服务详情弹窗 -->
    <Modal
      v-model:open="detailModalOpen"
      :title="`服务详情 - ${currentService?.serviceName}`"
      width="900px"
      :footer="null"
    >
      <div v-if="currentService">
        <Descriptions :column="3" bordered size="small">
          <Descriptions.Item label="服务名">{{ currentService.serviceName }}</Descriptions.Item>
          <Descriptions.Item label="显示名称">{{ currentService.displayName }}</Descriptions.Item>
          <Descriptions.Item label="协议">{{ currentService.protocol }}</Descriptions.Item>
          <Descriptions.Item label="实例数">{{ currentService.instanceCount }}</Descriptions.Item>
          <Descriptions.Item label="健康实例">{{ currentService.healthyInstanceCount }}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag :color="statusColors[currentService.status!]">
              {{ statusLabels[currentService.status!] }}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="基础路径">{{ currentService.basePath || '-' }}</Descriptions.Item>
          <Descriptions.Item label="Swagger">
            <a v-if="currentService.swaggerUrl" :href="currentService.swaggerUrl" target="_blank">
              查看文档
            </a>
            <span v-else>-</span>
          </Descriptions.Item>
          <Descriptions.Item label="最后同步">{{ currentService.lastSyncTime || '-' }}</Descriptions.Item>
          <Descriptions.Item label="描述" :span="3">{{ currentService.description || '-' }}</Descriptions.Item>
        </Descriptions>

        <div class="instance-header">
          <h3>实例列表</h3>
          <Button size="small" :icon="h(ReloadOutlined)" @click="syncInstances">
            同步实例
          </Button>
        </div>

        <Table
          :columns="instanceColumns as any"
          :data-source="instances"
          :loading="instancesLoading"
          :pagination="false"
          row-key="id"
          size="small"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'healthy'">
              <Tag :color="record.healthy ? 'green' : 'red'">
                {{ record.healthy ? '健康' : '不健康' }}
              </Tag>
            </template>
            <template v-else-if="column.key === 'enabled'">
              <Tag :color="record.enabled ? 'green' : 'red'">
                {{ record.enabled ? '启用' : '禁用' }}
              </Tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <Space>
                <Button size="small" @click="openWeightModal(record as ServiceInstance)">
                  权重
                </Button>
                <Button
                  size="small"
                  :type="record.enabled ? 'default' : 'primary'"
                  :danger="record.enabled"
                  @click="toggleInstanceEnabled(record as ServiceInstance)"
                >
                  {{ record.enabled ? '下线' : '上线' }}
                </Button>
              </Space>
            </template>
          </template>
        </Table>
      </div>
    </Modal>

    <!-- 编辑服务弹窗 -->
    <Modal
      v-model:open="editModalOpen"
      :title="editModalTitle"
      @ok="handleEditOk"
    >
      <Form :model="form" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
        <FormItem label="服务名">
          <Input v-model:value="form.serviceName" disabled />
        </FormItem>
        <FormItem label="显示名称">
          <Input v-model:value="form.displayName" placeholder="请输入显示名称" />
        </FormItem>
        <FormItem label="协议">
          <Select
            v-model:value="form.protocol"
            :options="[
              { label: 'HTTP', value: 'http' },
              { label: 'HTTPS', value: 'https' },
              { label: 'gRPC', value: 'grpc' },
            ]"
          />
        </FormItem>
        <FormItem label="基础路径">
          <Input v-model:value="form.basePath" placeholder="如: /api" />
        </FormItem>
        <FormItem label="Swagger地址">
          <Input v-model:value="form.swaggerUrl" placeholder="Swagger文档地址" />
        </FormItem>
        <FormItem label="描述">
          <Input v-model:value="form.description" type="textarea" :rows="3" />
        </FormItem>
      </Form>
    </Modal>

    <!-- 权重编辑弹窗 -->
    <Modal
      v-model:open="weightModalOpen"
      title="修改实例权重"
      @ok="saveWeight"
    >
      <Form :model="weightForm" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
        <FormItem label="实例">
          <span>{{ currentInstance?.instanceId }}</span>
        </FormItem>
        <FormItem label="当前IP">
          <span>{{ currentInstance?.ip }}:{{ currentInstance?.port }}</span>
        </FormItem>
        <FormItem label="权重" required>
          <InputNumber
            v-model:value="weightForm.weight"
            :min="0"
            :max="10000"
            :step="0.1"
            style="width: 200px"
          />
          <div class="form-help">权重范围 0-10000，0表示不接收流量</div>
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<style scoped>
.service-management {
  padding: 24px;
}

.service-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.service-header h1 {
  margin: 0;
}

.service-search {
  margin-bottom: 24px;
}

.instance-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 16px 0;
}

.instance-header h3 {
  margin: 0;
}

.form-help {
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}
</style>

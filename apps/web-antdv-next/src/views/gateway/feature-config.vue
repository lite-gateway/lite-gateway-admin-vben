<script setup lang="ts">
import type { FeatureConfig, PageBody, PageQuery } from '@/types/api';

import { onMounted, reactive, ref } from 'vue';

import { featureConfigApi } from '@/api';
import { PlusOutlined, SearchOutlined } from '@antdv-next/icons';
import {
  Button,
  Card,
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
  TextArea,
} from 'antdv-next';

const loading = ref(false);
const featureConfigs = ref<FeatureConfig[]>([]);
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  onChange: (page: number) => {
    pagination.current = page;
    fetchFeatureConfigs();
  },
  onShowSizeChange: (page: number, pageSize: number) => {
    pagination.current = page;
    pagination.pageSize = pageSize;
    fetchFeatureConfigs();
  },
});

const searchForm = reactive<
  PageQuery & { enabled?: boolean; featureName?: string }
>({
  featureName: '',
  enabled: undefined,
});

const modalOpen = ref(false);
const modalTitle = ref('新增功能配置');
const form = reactive<FeatureConfig>({
  featureCode: '',
  featureName: '',
  enabled: true,
  priority: 100,
  configJson: '{}',
});

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '功能编码', dataIndex: 'featureCode', key: 'featureCode' },
  { title: '功能名称', dataIndex: 'featureName', key: 'featureName' },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 100 },
  { title: '状态', dataIndex: 'enabled', key: 'enabled', width: 100 },
  {
    title: '描述',
    dataIndex: 'description',
    key: 'description',
    ellipsis: true,
  },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  {
    title: '操作',
    key: 'action',
    fixed: 'right',
    width: 200,
  },
];

onMounted(() => {
  fetchFeatureConfigs();
});

async function fetchFeatureConfigs() {
  loading.value = true;
  try {
    const response: PageBody<FeatureConfig> =
      await featureConfigApi.getFeatureConfigPage({
        ...searchForm,
        pageNum: pagination.current,
        pageSize: pagination.pageSize,
      });
    featureConfigs.value = response.list;
    pagination.total = response.total;
  } catch (error) {
    console.error('获取功能配置列表失败:', error);
    message.error('获取功能配置列表失败');
  } finally {
    loading.value = false;
  }
}

function search() {
  pagination.current = 1;
  fetchFeatureConfigs();
}

function resetSearch() {
  searchForm.featureName = '';
  searchForm.enabled = undefined;
  pagination.current = 1;
  fetchFeatureConfigs();
}

function openAddModal() {
  modalTitle.value = '新增功能配置';
  Object.assign(form, {
    featureCode: '',
    featureName: '',
    enabled: true,
    priority: 100,
    configJson: '{}',
    routePatterns: '',
    description: '',
  });
  modalOpen.value = true;
}

function openEditModal(config: FeatureConfig) {
  modalTitle.value = '编辑功能配置';
  Object.assign(form, config);
  modalOpen.value = true;
}

async function handleOk() {
  loading.value = true;
  try {
    if (form.id) {
      await featureConfigApi.updateFeatureConfig(form.id, form);
      message.success('更新功能配置成功');
    } else {
      await featureConfigApi.addFeatureConfig(form);
      message.success('新增功能配置成功');
    }
    modalOpen.value = false;
    fetchFeatureConfigs();
  } catch (error) {
    console.error('保存功能配置失败:', error);
    message.error('保存功能配置失败');
  } finally {
    loading.value = false;
  }
}

function handleCancel() {
  modalOpen.value = false;
}

async function updateStatus(id: number, enabled: boolean) {
  try {
    await featureConfigApi.updateFeatureConfigStatus(id, enabled);
    message.success('更新状态成功');
    fetchFeatureConfigs();
  } catch (error) {
    console.error('更新状态失败:', error);
    message.error('更新状态失败');
  }
}

async function deleteFeatureConfig(id: number) {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这个功能配置吗？',
    onOk: async () => {
      try {
        await featureConfigApi.deleteFeatureConfig(id);
        message.success('删除功能配置成功');
        fetchFeatureConfigs();
      } catch (error) {
        console.error('删除功能配置失败:', error);
        message.error('删除功能配置失败');
      }
    },
  });
}
</script>

<template>
  <div class="feature-config-management">
    <div class="feature-config-header">
      <h1>功能配置管理</h1>
      <Button type="primary" @click="openAddModal">
        <template #icon>
          <PlusOutlined />
        </template>
        新增配置
      </Button>
    </div>

    <Card class="feature-config-search">
      <Form :model="searchForm" layout="inline">
        <FormItem label="功能名称">
          <Input
            v-model:value="searchForm.featureName"
            placeholder="请输入功能名称或编码"
          />
        </FormItem>
        <FormItem label="状态">
          <Select
            v-model:value="searchForm.enabled"
            placeholder="请选择状态"
            :options="[
              { label: '全部', value: undefined },
              { label: '启用', value: true },
              { label: '禁用', value: false },
            ]"
          />
        </FormItem>
        <FormItem>
          <Button type="primary" @click="search">
            <template #icon>
              <SearchOutlined />
            </template>
            搜索
          </Button>
          <Button @click="resetSearch">重置</Button>
        </FormItem>
      </Form>
    </Card>

    <Card class="feature-config-table">
      <Table
        :columns="columns as any"
        :data-source="featureConfigs"
        :pagination="pagination"
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'enabled'">
            <Switch
              :checked="record.enabled"
              @change="(checked: boolean) => updateStatus(record.id, checked)"
            />
          </template>
          <template v-else-if="column.key === 'action'">
            <Space>
              <Button
                size="small"
                type="primary"
                @click="openEditModal(record as FeatureConfig)"
              >
                编辑
              </Button>
              <Button
                size="small"
                danger
                @click="deleteFeatureConfig(record.id)"
              >
                删除
              </Button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <!-- 新增/编辑功能配置弹窗 -->
    <Modal
      v-model:open="modalOpen"
      :title="modalTitle"
      @ok="handleOk"
      @cancel="handleCancel"
      width="700px"
    >
      <Form :model="form" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
        <FormItem label="功能编码" :required="true">
          <Input
            v-model:value="form.featureCode"
            placeholder="如: sensitive_data_masking"
          />
        </FormItem>
        <FormItem label="功能名称" :required="true">
          <Input
            v-model:value="form.featureName"
            placeholder="请输入功能名称"
          />
        </FormItem>
        <FormItem label="优先级">
          <InputNumber
            v-model:value="form.priority"
            :min="0"
            :max="1000"
            placeholder="越小优先级越高"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="路由匹配模式">
          <Input
            v-model:value="form.routePatterns"
            placeholder="如: route1,route2 或 route*"
          />
          <div class="form-help">
            支持通配符，多个路由用逗号分隔，留空表示匹配所有
          </div>
        </FormItem>
        <FormItem label="配置JSON">
          <TextArea
            v-model:value="form.configJson"
            :rows="5"
            placeholder="{&quot;fields&quot;: [&quot;password&quot;], &quot;rules&quot;: {...}}"
          />
          <div class="form-help">功能特定的配置参数，JSON格式</div>
        </FormItem>
        <FormItem label="描述">
          <TextArea
            v-model:value="form.description"
            :rows="2"
            placeholder="请输入描述"
          />
        </FormItem>
        <FormItem label="状态">
          <Switch v-model:checked="form.enabled" />
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<style scoped>
.feature-config-management {
  padding: 24px;
}

.feature-config-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.feature-config-header h1 {
  margin: 0;
}

.feature-config-search {
  margin-bottom: 24px;
}

.feature-config-table {
  margin-top: 24px;
}

.form-help {
  margin-top: 4px;
  font-size: 12px;
  color: #999;
}
</style>

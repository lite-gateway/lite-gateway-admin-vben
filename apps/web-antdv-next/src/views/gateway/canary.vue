<script setup lang="ts">
import type { CanaryRule, PageBody, PageQuery, RouteVO } from '@/types/api';

import { onMounted, reactive, ref } from 'vue';

import { canaryApi, routeApi } from '@/api';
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
} from 'antdv-next';

const loading = ref(false);
const canaryRules = ref<CanaryRule[]>([]);
const routes = ref<RouteVO[]>([]);
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  onChange: (page: number) => {
    pagination.current = page;
    fetchCanaryRules();
  },
  onShowSizeChange: (page: number, pageSize: number) => {
    pagination.current = page;
    pagination.pageSize = pageSize;
    fetchCanaryRules();
  },
});

const searchForm = reactive<PageQuery & { ruleName?: string; routeId?: string; enabled?: boolean }>({
  ruleName: '',
  routeId: undefined,
  enabled: undefined,
});

const modalOpen = ref(false);
const modalTitle = ref('新增灰度规则');
const form = reactive<CanaryRule>({
  ruleName: '',
  canaryWeight: 10,
  canaryVersion: 'v2',
  stableVersion: 'v1',
  matchType: 'weight',
  enabled: true,
});

const matchTypeOptions = [
  { label: '权重分配', value: 'weight' },
  { label: 'Header匹配', value: 'header' },
  { label: 'Cookie匹配', value: 'cookie' },
  { label: 'Query参数', value: 'query' },
  { label: '用户特征', value: 'user' },
];

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '规则名称', dataIndex: 'ruleName', key: 'ruleName' },
  { title: '路由ID', dataIndex: 'routeId', key: 'routeId' },
  { title: '灰度版本', dataIndex: 'canaryVersion', key: 'canaryVersion' },
  { title: '权重(%)', dataIndex: 'canaryWeight', key: 'canaryWeight', width: 100 },
  { title: '匹配类型', dataIndex: 'matchType', key: 'matchType' },
  { title: '状态', dataIndex: 'enabled', key: 'enabled', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  {
    title: '操作',
    key: 'action',
    fixed: 'right',
    width: 200,
  },
];

onMounted(() => {
  fetchCanaryRules();
  fetchRoutes();
});

async function fetchCanaryRules() {
  loading.value = true;
  try {
    const response: PageBody<CanaryRule> = await canaryApi.getCanaryPage({
      ...searchForm,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    });
    canaryRules.value = response.list;
    pagination.total = response.total;
  } catch (error) {
    console.error('获取灰度规则列表失败:', error);
    message.error('获取灰度规则列表失败');
  } finally {
    loading.value = false;
  }
}

async function fetchRoutes() {
  try {
    const response = await routeApi.getRoutePage({
      pageNum: 1,
      pageSize: 1000,
    });
    routes.value = response.list;
  } catch (error) {
    console.error('获取路由列表失败:', error);
  }
}

function search() {
  pagination.current = 1;
  fetchCanaryRules();
}

function resetSearch() {
  searchForm.ruleName = '';
  searchForm.routeId = undefined;
  searchForm.enabled = undefined;
  pagination.current = 1;
  fetchCanaryRules();
}

function openAddModal() {
  modalTitle.value = '新增灰度规则';
  Object.assign(form, {
    ruleName: '',
    routeId: '',
    canaryWeight: 10,
    canaryVersion: 'v2',
    stableVersion: 'v1',
    matchType: 'weight',
    matchConfig: '',
    headerName: '',
    headerValue: '',
    cookieName: '',
    queryParam: '',
    enabled: true,
  });
  modalOpen.value = true;
}

function openEditModal(rule: CanaryRule) {
  modalTitle.value = '编辑灰度规则';
  Object.assign(form, rule);
  modalOpen.value = true;
}

async function handleOk() {
  loading.value = true;
  try {
    if (form.id) {
      await canaryApi.updateCanary(form.id, form);
      message.success('更新灰度规则成功');
    } else {
      await canaryApi.addCanary(form);
      message.success('新增灰度规则成功');
    }
    modalOpen.value = false;
    fetchCanaryRules();
  } catch (error) {
    console.error('保存灰度规则失败:', error);
    message.error('保存灰度规则失败');
  } finally {
    loading.value = false;
  }
}

function handleCancel() {
  modalOpen.value = false;
}

async function updateStatus(id: number, enabled: boolean) {
  try {
    await canaryApi.updateCanaryStatus(id, enabled);
    message.success('更新状态成功');
    fetchCanaryRules();
  } catch (error) {
    console.error('更新状态失败:', error);
    message.error('更新状态失败');
  }
}

async function deleteCanary(id: number) {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这个灰度规则吗？',
    onOk: async () => {
      try {
        await canaryApi.deleteCanary(id);
        message.success('删除灰度规则成功');
        fetchCanaryRules();
      } catch (error) {
        console.error('删除灰度规则失败:', error);
        message.error('删除灰度规则失败');
      }
    },
  });
}
</script>

<template>
  <div class="canary-management">
    <div class="canary-header">
      <h1>灰度规则管理</h1>
      <Button type="primary" @click="openAddModal">
        <template #icon>
          <PlusOutlined />
        </template>
        新增规则
      </Button>
    </div>

    <Card class="canary-search">
      <Form :model="searchForm" layout="inline">
        <FormItem label="规则名称">
          <Input
            v-model:value="searchForm.ruleName"
            placeholder="请输入规则名称"
          />
        </FormItem>
        <FormItem label="关联路由">
          <Select
            v-model:value="searchForm.routeId"
            placeholder="请选择路由"
            style="width: 200px"
            :options="routes.map(r => ({ label: r.name + ' (' + r.routeId + ')', value: r.routeId }))"
            allow-clear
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

    <Card class="canary-table">
      <Table
        :columns="columns as any"
        :data-source="canaryRules"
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
          <template v-else-if="column.key === 'matchType'">
            {{ matchTypeOptions.find(o => o.value === record.matchType)?.label || record.matchType }}
          </template>
          <template v-else-if="column.key === 'action'">
            <Space>
              <Button size="small" type="primary" @click="openEditModal(record as CanaryRule)">
                编辑
              </Button>
              <Button size="small" danger @click="deleteCanary(record.id)">
                删除
              </Button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <!-- 新增/编辑灰度规则弹窗 -->
    <Modal
      v-model:open="modalOpen"
      :title="modalTitle"
      @ok="handleOk"
      @cancel="handleCancel"
      width="700px"
    >
      <Form :model="form" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
        <FormItem label="规则名称" :required="true">
          <Input v-model:value="form.ruleName" placeholder="请输入规则名称" />
        </FormItem>
        <FormItem label="关联路由">
          <Select
            v-model:value="form.routeId"
            placeholder="请选择路由"
            :options="routes.map(r => ({ label: r.name + ' (' + r.routeId + ')', value: r.routeId }))"
            allow-clear
          />
        </FormItem>
        <FormItem label="灰度版本">
          <Input v-model:value="form.canaryVersion" placeholder="如: v2" />
        </FormItem>
        <FormItem label="稳定版本">
          <Input v-model:value="form.stableVersion" placeholder="如: v1" />
        </FormItem>
        <FormItem label="灰度权重(%)" :required="true">
          <InputNumber
            v-model:value="form.canaryWeight"
            :min="0"
            :max="100"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="匹配类型" :required="true">
          <Select
            v-model:value="form.matchType"
            :options="matchTypeOptions"
          />
        </FormItem>
        <FormItem v-if="form.matchType === 'header'" label="Header名称">
          <Input v-model:value="form.headerName" placeholder="如: X-Canary-User" />
        </FormItem>
        <FormItem v-if="form.matchType === 'header'" label="Header值">
          <Input v-model:value="form.headerValue" placeholder="匹配的值" />
        </FormItem>
        <FormItem v-if="form.matchType === 'cookie'" label="Cookie名称">
          <Input v-model:value="form.cookieName" placeholder="如: canary_user" />
        </FormItem>
        <FormItem v-if="form.matchType === 'query'" label="Query参数名">
          <Input v-model:value="form.queryParam" placeholder="如: canary" />
        </FormItem>
        <FormItem v-if="form.matchType === 'user'" label="用户ID来源">
          <Select
            v-model:value="form.headerName"
            placeholder="选择用户ID来源"
            :options="[
              { label: 'Header - X-User-Id', value: 'X-User-Id' },
              { label: 'Cookie - user_id', value: 'user_id' },
            ]"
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
.canary-management {
  padding: 24px;
}

.canary-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.canary-header h1 {
  margin: 0;
}

.canary-search {
  margin-bottom: 24px;
}

.canary-table {
  margin-top: 24px;
}
</style>

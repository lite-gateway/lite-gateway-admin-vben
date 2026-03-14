<script setup lang="ts">
import type { WhiteList } from '@/types/api';
import type {
  TableColumnsType,
  TableRowSelection,
  UploadProps,
} from 'antdv-next';

import { computed, onMounted, reactive, ref } from 'vue';

import { whitelistApi } from '@/api';
import {
  DownloadOutlined,
  PlusOutlined,
  SearchOutlined,
  UploadOutlined,
} from '@antdv-next/icons';
import {
  Button,
  Card,
  Form,
  FormItem,
  Input,
  message,
  Modal,
  Radio,
  RadioGroup,
  Select,
  Space,
  Table,
  TextArea,
} from 'antdv-next';

const loading = ref(false);
const whitelist = ref<WhiteList[]>([]);
const selectedRowKeys = ref<number[]>([]);

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  onChange: (page: number) => {
    pagination.current = page;
    fetchWhitelist();
  },
  onShowSizeChange: (page: number, pageSize: number) => {
    pagination.current = page;
    pagination.pageSize = pageSize;
    fetchWhitelist();
  },
});

const searchForm = reactive({
  path: '',
});

const modalOpen = ref(false);
const modalTitle = ref('新增白名单');
const form = reactive<Partial<WhiteList & { matchType?: string }>>({
  path: '',
  description: '',
  matchType: 'exact',
});

const formRules = {
  path: [{ required: true, message: '请输入路径', trigger: 'blur' }],
};

const matchTypeOptions = [
  { label: '精确匹配', value: 'exact' },
  { label: '前缀匹配', value: 'prefix' },
  { label: '正则匹配', value: 'regex' },
];

const batchModalOpen = ref(false);
const batchImportType = ref<'file' | 'text'>('text');
const batchImportText = ref('');
const fileList = ref<any[]>([]);

const columns: TableColumnsType<WhiteList> = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '路径', dataIndex: 'path', key: 'path' },
  {
    title: '描述',
    dataIndex: 'description',
    key: 'description',
    ellipsis: true,
  },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  {
    title: '操作',
    key: 'action',
    fixed: 'right',
    width: 150,
  },
];

const rowSelection = computed<TableRowSelection<WhiteList>>(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys) => {
    selectedRowKeys.value = keys as number[];
  },
}));

onMounted(() => {
  fetchWhitelist();
});

async function fetchWhitelist() {
  loading.value = true;
  try {
    const response = await whitelistApi.getWhitelistPage({
      path: searchForm.path,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    });
    whitelist.value = response.list;
    pagination.total = response.total;
  } catch (error) {
    console.error('获取白名单列表失败:', error);
    message.error('获取白名单列表失败');
  } finally {
    loading.value = false;
  }
}

function search() {
  pagination.current = 1;
  fetchWhitelist();
}

function resetSearch() {
  searchForm.path = '';
  pagination.current = 1;
  fetchWhitelist();
}

function openAddModal() {
  modalTitle.value = '新增白名单';
  Object.assign(form, {
    id: undefined,
    path: '',
    description: '',
    matchType: 'exact',
  });
  modalOpen.value = true;
}

function openEditModal(record: WhiteList) {
  modalTitle.value = '编辑白名单';
  Object.assign(form, record);
  modalOpen.value = true;
}

async function handleOk() {
  if (!form.path) {
    message.error('请输入路径');
    return;
  }

  loading.value = true;
  try {
    if (form.id) {
      await whitelistApi.updateWhitelist(form.id, form);
      message.success('更新白名单成功');
    } else {
      await whitelistApi.addWhitelist(
        form as Omit<WhiteList, 'createTime' | 'id' | 'updateTime'>,
      );
      message.success('新增白名单成功');
    }
    modalOpen.value = false;
    fetchWhitelist();
  } catch (error) {
    console.error('保存白名单失败:', error);
    message.error('保存白名单失败');
  } finally {
    loading.value = false;
  }
}

function handleCancel() {
  modalOpen.value = false;
}

async function deleteItem(id?: number) {
  if (!id) return;
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这个白名单吗？',
    onOk: async () => {
      try {
        await whitelistApi.deleteWhitelist(id);
        message.success('删除白名单成功');
        fetchWhitelist();
      } catch (error) {
        console.error('删除白名单失败:', error);
        message.error('删除白名单失败');
      }
    },
  });
}

async function batchDelete() {
  if (selectedRowKeys.value.length === 0) {
    message.warning('请选择要删除的项');
    return;
  }
  Modal.confirm({
    title: '确认批量删除',
    content: `确定要删除选中的 ${selectedRowKeys.value.length} 个白名单吗？`,
    onOk: async () => {
      try {
        await whitelistApi.batchDeleteWhitelist(selectedRowKeys.value);
        message.success('批量删除成功');
        selectedRowKeys.value = [];
        fetchWhitelist();
      } catch (error) {
        console.error('批量删除失败:', error);
        message.error('批量删除失败');
      }
    },
  });
}

function openBatchModal() {
  batchModalOpen.value = true;
  batchImportType.value = 'text';
  batchImportText.value = '';
  fileList.value = [];
}

function closeBatchModal() {
  batchModalOpen.value = false;
}

async function handleBatchImport() {
  let paths: string[];

  if (batchImportType.value === 'text') {
    if (!batchImportText.value.trim()) {
      message.error('请输入路径列表');
      return;
    }
    paths = batchImportText.value
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);
  } else {
    message.info('文件上传功能需要后端支持');
    return;
  }

  if (paths.length === 0) {
    message.error('没有有效的路径');
    return;
  }

  loading.value = true;
  try {
    const promises = paths.map((path) =>
      whitelistApi.addWhitelist({ path, description: '批量导入' }),
    );
    await Promise.all(promises);
    message.success(`成功导入 ${paths.length} 个路径`);
    batchModalOpen.value = false;
    fetchWhitelist();
  } catch (error) {
    console.error('批量导入失败:', error);
    message.error('批量导入失败');
  } finally {
    loading.value = false;
  }
}

const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  const isTxtOrCsv = file.type === 'text/plain' || file.name.endsWith('.csv');
  if (!isTxtOrCsv) {
    message.error('只能上传 .txt 或 .csv 文件!');
  }
  return false;
};

function exportData() {
  const headers = ['ID', '路径', '描述', '创建时间'];
  const rows = whitelist.value.map((item) => [
    item.id,
    item.path,
    item.description || '',
    item.createTime || '',
  ]);

  // cspell:disable-next-line
  let csvContent = '\uFEFF';
  csvContent += `${headers.join(',')}\n`;
  rows.forEach((row) => {
    csvContent += `${row
      .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
      .join(',')}\n`;
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `whitelist-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  message.success('导出成功');
}
</script>

<template>
  <div class="whitelist-management">
    <div class="whitelist-header">
      <h1>{{ $t('page.security.whitelist.title') }}</h1>
      <Space>
        <Button type="primary" @click="openAddModal">
          <template #icon>
            <PlusOutlined />
          </template>
          新增白名单
        </Button>
        <Button @click="openBatchModal">
          <template #icon>
            <UploadOutlined />
          </template>
          批量导入
        </Button>
        <Button @click="exportData">
          <template #icon>
            <DownloadOutlined />
          </template>
          导出
        </Button>
      </Space>
    </div>

    <Card class="whitelist-search">
      <Form :model="searchForm" layout="inline">
        <FormItem label="路径">
          <Input v-model:value="searchForm.path" placeholder="请输入路径" />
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

    <Card class="whitelist-table">
      <Table
        :columns="columns as any"
        :data-source="whitelist"
        :pagination="pagination"
        :loading="loading"
        row-key="id"
        :row-selection="rowSelection as any"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <Space>
              <Button
                size="small"
                type="primary"
                @click="openEditModal(record as WhiteList)"
              >
                编辑
              </Button>
              <Button
                size="small"
                danger
                @click="deleteItem((record as WhiteList).id)"
              >
                删除
              </Button>
            </Space>
          </template>
        </template>
      </Table>
      <div v-if="selectedRowKeys.length > 0" class="batch-actions">
        <span class="selected-count">
          已选择 {{ selectedRowKeys.length }} 项
        </span>
        <Button danger @click="batchDelete">批量删除</Button>
      </div>
    </Card>

    <!-- 新增/编辑白名单弹窗 -->
    <Modal
      v-model:open="modalOpen"
      :title="modalTitle"
      @ok="handleOk"
      @cancel="handleCancel"
    >
      <Form
        :model="form"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 18 }"
        :rules="formRules"
      >
        <FormItem label="路径" name="path" :required="true">
          <Input
            v-model:value="form.path"
            placeholder="请输入路径，如 /api/auth/login"
          />
          <div class="form-help">
            支持精确匹配或通配符模式（如 /api/public/**）
          </div>
        </FormItem>
        <FormItem label="匹配模式">
          <Select v-model:value="form.matchType" :options="matchTypeOptions" />
          <div class="form-help">选择路径匹配方式</div>
        </FormItem>
        <FormItem label="描述">
          <TextArea
            v-model:value="form.description"
            :rows="3"
            placeholder="请输入描述信息"
          />
        </FormItem>
      </Form>
    </Modal>

    <!-- 批量导入弹窗 -->
    <Modal
      v-model:open="batchModalOpen"
      title="批量导入白名单"
      @ok="handleBatchImport"
      @cancel="closeBatchModal"
    >
      <Form :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
        <FormItem label="导入方式">
          <RadioGroup v-model:value="batchImportType">
            <Radio value="text">文本输入</Radio>
            <Radio value="file">文件上传</Radio>
          </RadioGroup>
        </FormItem>
        <FormItem
          v-if="batchImportType === 'text'"
          label="路径列表"
          :required="true"
        >
          <TextArea
            v-model:value="batchImportText"
            :rows="6"
            placeholder="每行一个路径&#10;例如：&#10;/api/auth/login&#10;/api/public/**&#10;/health"
          />
        </FormItem>
        <FormItem v-else label="选择文件" :required="true">
          <Upload
            :before-upload="beforeUpload"
            :file-list="fileList"
            accept=".txt,.csv"
            :max-count="1"
          >
            <Button>
              <template #icon>
                <UploadOutlined />
              </template>
              选择文件
            </Button>
          </Upload>
          <div class="form-help">支持 .txt 或 .csv 格式文件，每行一个路径</div>
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<style scoped>
.whitelist-management {
  padding: 24px;
}

.whitelist-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.whitelist-header h1 {
  margin: 0;
}

.whitelist-search {
  margin-bottom: 24px;
}

.whitelist-table {
  margin-top: 24px;
}

.batch-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  margin-top: 16px;
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 4px;
}

.selected-count {
  font-weight: 500;
  color: #52c41a;
}

.form-help {
  margin-top: 4px;
  font-size: 12px;
  color: #999;
}
</style>

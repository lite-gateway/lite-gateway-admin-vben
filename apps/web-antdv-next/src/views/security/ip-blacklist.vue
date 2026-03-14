<script setup lang="ts">
import type { IpBlacklist } from '@/types/api';
import type { TableColumnsType, UploadProps } from 'antdv-next';

import { computed, onMounted, reactive, ref, shallowRef } from 'vue';

import { ipBlacklistApi } from '@/api';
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
  Space,
  Table,
  Upload,
} from 'antdv-next';

const loading = ref(false);
const ipBlacklist = shallowRef<IpBlacklist[]>([]);
const selectedRowKeys = ref<number[]>([]);

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  onChange: (page: number) => {
    pagination.current = page;
    fetchIpBlacklist();
  },
  onShowSizeChange: (page: number, pageSize: number) => {
    pagination.current = page;
    pagination.pageSize = pageSize;
    fetchIpBlacklist();
  },
});

const searchForm = reactive({
  ip: '',
});

const modalOpen = ref(false);
const modalTitle = ref('新增IP黑名单');
const form = reactive<Partial<IpBlacklist>>({
  ip: '',
  description: '',
});

const formRules = {
  ip: [{ required: true, message: '请输入IP地址', trigger: 'blur' }],
};

const batchModalOpen = ref(false);
const batchImportType = ref<'file' | 'text'>('text');
const batchImportText = ref('');
const fileList = ref<any[]>([]);

const columns: TableColumnsType<IpBlacklist> = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: 'IP地址', dataIndex: 'ip', key: 'ip' },
  {
    title: '备注',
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

const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: number[]) => {
    selectedRowKeys.value = keys;
  },
}));

onMounted(() => {
  fetchIpBlacklist();
});

async function fetchIpBlacklist() {
  loading.value = true;
  try {
    const response = await ipBlacklistApi.getIpBlacklistPage({
      ip: searchForm.ip,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    });
    ipBlacklist.value = response.list;
    pagination.total = response.total;
  } catch (error) {
    console.error('获取IP黑名单列表失败:', error);
    message.error('获取IP黑名单列表失败');
  } finally {
    loading.value = false;
  }
}

function search() {
  pagination.current = 1;
  fetchIpBlacklist();
}

function resetSearch() {
  searchForm.ip = '';
  pagination.current = 1;
  fetchIpBlacklist();
}

function openAddModal() {
  modalTitle.value = '新增IP黑名单';
  Object.assign(form, {
    id: undefined,
    ip: '',
    description: '',
  });
  modalOpen.value = true;
}

function openEditModal(record: IpBlacklist) {
  modalTitle.value = '编辑IP黑名单';
  Object.assign(form, record);
  modalOpen.value = true;
}

async function handleOk() {
  if (!form.ip) {
    message.error('请输入IP地址');
    return;
  }

  loading.value = true;
  try {
    if (form.id) {
      await ipBlacklistApi.updateIpBlacklist(form.id, form);
      message.success('更新IP黑名单成功');
    } else {
      await ipBlacklistApi.addIpBlacklist(
        form as Omit<IpBlacklist, 'createTime' | 'id' | 'updateTime'>,
      );
      message.success('新增IP黑名单成功');
    }
    modalOpen.value = false;
    fetchIpBlacklist();
  } catch (error) {
    console.error('保存IP黑名单失败:', error);
    message.error('保存IP黑名单失败');
  } finally {
    loading.value = false;
  }
}

function handleCancel() {
  modalOpen.value = false;
}

async function deleteIp(id?: number) {
  if (!id) return;
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这个IP黑名单吗？',
    onOk: async () => {
      try {
        await ipBlacklistApi.deleteIpBlacklist(id);
        message.success('删除IP黑名单成功');
        fetchIpBlacklist();
      } catch (error) {
        console.error('删除IP黑名单失败:', error);
        message.error('删除IP黑名单失败');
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
    content: `确定要删除选中的 ${selectedRowKeys.value.length} 个IP黑名单吗？`,
    onOk: async () => {
      try {
        await ipBlacklistApi.batchDeleteIpBlacklist(selectedRowKeys.value);
        message.success('批量删除成功');
        selectedRowKeys.value = [];
        fetchIpBlacklist();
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
  let ips: string[];

  if (batchImportType.value === 'text') {
    if (!batchImportText.value.trim()) {
      message.error('请输入IP地址列表');
      return;
    }
    ips = batchImportText.value
      .split('\n')
      .map((ip) => ip.trim())
      .filter(Boolean);
  } else {
    // 文件上传处理
    message.info('文件上传功能需要后端支持');
    return;
  }

  if (ips.length === 0) {
    message.error('没有有效的IP地址');
    return;
  }

  loading.value = true;
  try {
    // 逐个添加IP
    const promises = ips.map((ip) =>
      ipBlacklistApi.addIpBlacklist({ ip, description: '批量导入' }),
    );
    await Promise.all(promises);
    message.success(`成功导入 ${ips.length} 个IP地址`);
    batchModalOpen.value = false;
    fetchIpBlacklist();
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
  return false; // 阻止自动上传
};

function exportData() {
  // 导出数据为CSV
  const headers = ['ID', 'IP地址', '备注', '创建时间'];
  // 第276-281行改为（显式声明类型，并按字母顺序排列）
  const rows = ipBlacklist.value.map((item: IpBlacklist) => [
    item.createTime,
    item.description,
    item.id,
    item.ip,
  ]);

  let csvContent = '\uFEFF'; // BOM for UTF-8
  csvContent += `${headers.join(',')}\n`;
  rows.forEach((row) => {
    csvContent += `${row
      .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
      .join(',')}\n`;
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `ip-blacklist-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  message.success('导出成功');
}
</script>

<template>
  <div class="ip-blacklist-management">
    <div class="ip-blacklist-header">
      <h1>{{ $t('page.security.ipBlacklist.title') }}</h1>
      <Space>
        <Button type="primary" @click="openAddModal">
          <template #icon>
            <PlusOutlined />
          </template>
          新增IP黑名单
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

    <Card class="ip-blacklist-search">
      <Form :model="searchForm" layout="inline">
        <FormItem label="IP地址">
          <Input v-model:value="searchForm.ip" placeholder="请输入IP地址" />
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

    <Card class="ip-blacklist-table">
      <Table
        :columns="columns as any"
        :data-source="ipBlacklist"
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
                @click="openEditModal(record as IpBlacklist)"
              >
                编辑
              </Button>
              <Button size="small" danger @click="deleteIp(record.id)">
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

    <!-- 新增/编辑IP黑名单弹窗 -->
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
        <FormItem label="IP地址" name="ip" :required="true">
          <Input
            v-model:value="form.ip"
            placeholder="请输入IP地址，支持CIDR格式如 192.168.1.0/24"
          />
          <div class="form-help">支持单个IP或CIDR格式（如 192.168.1.0/24）</div>
        </FormItem>
        <FormItem label="备注">
          <TextArea
            v-model:value="form.description"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </FormItem>
      </Form>
    </Modal>

    <!-- 批量导入弹窗 -->
    <Modal
      v-model:open="batchModalOpen"
      title="批量导入IP黑名单"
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
          label="IP列表"
          :required="true"
        >
          <TextArea
            v-model:value="batchImportText"
            :rows="6"
            placeholder="每行一个IP地址，支持CIDR格式&#10;例如：&#10;192.168.1.1&#10;10.0.0.0/8&#10;172.16.0.0/12"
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
          <div class="form-help">
            支持 .txt 或 .csv 格式文件，每行一个IP地址
          </div>
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<style scoped>
.ip-blacklist-management {
  padding: 24px;
}

.ip-blacklist-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.ip-blacklist-header h1 {
  margin: 0;
}

.ip-blacklist-search {
  margin-bottom: 24px;
}

.ip-blacklist-table {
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

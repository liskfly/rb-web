<template>
  <div class="p-2">
    <el-card shadow="always" :body-style="{ padding: '8px' }">
      <!-- Tabs 切换 -->
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="待处理" name="pending">
          <div class="flex items-center gap-2 py-2 flex-wrap">
            <el-input v-model="pendingQuery.SN" size="small" placeholder="输入不良品SN" style="width: 200px" clearable
              @clear="getData" @keyup.enter="getData" />
            <el-input v-model="pendingQuery.VN" size="small" placeholder="输入VN" style="width: 180px" clearable
              @clear="getData" @keyup.enter="getData" />
            <el-select v-model="pendingQuery.Spec" size="small" style="width: 140px" @change="getData" placeholder="工序"
              clearable>
              <el-option label="全部" :value="null" />
              <el-option v-for="item in specOptions" :key="item.SpecName" :label="item.SpecName"
                :value="item.SpecName" />
            </el-select>
            <el-button type="primary" size="small" @click="getData">查询</el-button>
            <el-button size="small" @click="resetPendingQuery">重置</el-button>
          </div>
        </el-tab-pane>

        <el-tab-pane label="已处理" name="processed">
          <div class="flex items-center gap-2 py-2 flex-wrap">
            <el-input v-model="processedQuery.SN" size="small" placeholder="输入不良品SN" style="width: 180px" clearable
              @clear="getData" @keyup.enter="getData" />
            <el-input v-model="processedQuery.VN" size="small" placeholder="输入VN" style="width: 160px" clearable
              @clear="getData" @keyup.enter="getData" />
            <el-input v-model="processedQuery.MfgOrder" size="small" placeholder="输入工单号" style="width: 180px"
              clearable @clear="getData" @keyup.enter="getData" />
            <el-select v-model="processedQuery.StatusCode" size="small" style="width: 120px" @change="getData"
              placeholder="处理结果" clearable>
              <el-option label="全部" :value="null" />
              <el-option label="返修" :value="1" />
              <el-option label="领料返修" :value="3" />
              <el-option label="报废" :value="2" />
            </el-select>
            <el-date-picker v-model="processedQuery.UpdateStartTime" type="datetime" size="small"
              placeholder="处理开始时间" value-format="YYYY-MM-DDTHH:mm:ss" style="width: 180px" @change="getData" />
            <span class="text-gray-400">~</span>
            <el-date-picker v-model="processedQuery.UpdateEndTime" type="datetime" size="small"
              placeholder="处理结束时间" value-format="YYYY-MM-DDTHH:mm:ss" style="width: 180px" @change="getData" />
            <el-select v-model="processedQuery.Spec" size="small" style="width: 140px" @change="getData" placeholder="工序"
              clearable>
              <el-option label="全部" :value="null" />
              <el-option v-for="item in specOptions" :key="item.SpecName" :label="item.SpecName"
                :value="item.SpecName" />
            </el-select>
            <el-button type="primary" size="small" @click="getData">查询</el-button>
            <el-button size="small" @click="resetProcessedQuery">重置</el-button>
            <el-button type="warning" size="small" :loading="exportLoading" @click="openExportDialog">导出</el-button>
          </div>
        </el-tab-pane>
      </el-tabs>

      <!-- 表格 - 使用动态列 -->
      <el-table :data="tableData" size="small" style="width: 100%" :height="tableHeight" border fit
        highlight-current-row>
        <el-table-column type="index" align="center" label="序号" width="55">
          <template #default="scope">
            <span>{{ scope.$index + pageObj.pageSize * (pageObj.currentPage - 1) + 1 }}</span>
          </template>
        </el-table-column>

        <!-- 待处理列 -->
        <template v-if="activeTab === 'pending'">
          <el-table-column prop="MfgOrder" label="工单号" min-width="130" sortable show-overflow-tooltip />
          <el-table-column prop="VN" label="VN" min-width="140" sortable show-overflow-tooltip>
            <template #default="scope">
              <span>{{ scope.row.VN || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="SN" label="不良品SN" min-width="150" sortable show-overflow-tooltip />
          <el-table-column prop="Product" label="产品信息" min-width="130" sortable show-overflow-tooltip />
          <el-table-column prop="Spec" label="工序" min-width="100" sortable show-overflow-tooltip />
          <el-table-column prop="QCNGCodes" label="不良代码/原因" min-width="220" sortable show-overflow-tooltip />
          <el-table-column prop="DefectLevel" label="不良等级" width="100" align="center" sortable>
            <template #default="scope">
              <span>{{ scope.row.DefectLevel || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="CreateUser" label="创建人" width="160" sortable />
          <el-table-column prop="CreateTime" label="创建时间" width="170" sortable />
          <!-- 不良处理列 -->
          <el-table-column label="不良处理" width="110" fixed="right" align="center">
            <template #default="scope">
              <el-button type="success" size="small" @click="handleDefectProcess(scope.row)">
                不良处理
              </el-button>
            </template>
          </el-table-column>
        </template>

        <!-- 已处理列 -->
        <template v-else>
          <el-table-column prop="MfgOrder" label="工单号" min-width="130" sortable show-overflow-tooltip />
          <el-table-column prop="VN" label="VN" min-width="140" sortable show-overflow-tooltip>
            <template #default="scope">
              <span>{{ scope.row.VN || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="SN" label="不良品SN" min-width="150" sortable show-overflow-tooltip />
          <el-table-column prop="Product" label="产品信息" min-width="130" sortable show-overflow-tooltip />
          <el-table-column prop="Spec" label="工序" min-width="100" sortable show-overflow-tooltip />
          <el-table-column prop="QCNGCodes" label="不良代码/原因" min-width="220" sortable show-overflow-tooltip />
          <el-table-column prop="DefectLevel" label="不良等级" width="100" align="center" sortable>
            <template #default="scope">
              <span>{{ scope.row.DefectLevel || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="ProcessInfo" label="处理代码/原因" min-width="180" sortable show-overflow-tooltip>
            <template #default="scope">
              <span>{{ scope.row.ProcessInfo || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="UpdateUser" label="处理人" width="160" sortable>
            <template #default="scope">
              <span>{{ scope.row.UpdateUser || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="UpdateTime" label="处理时间" width="170" sortable>
            <template #default="scope">
              <span>{{ scope.row.UpdateTime || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="ProcessingResult" label="处理结果" width="100" align="center" sortable>
            <template #default="scope">
              <span>{{ formatProcessingResult(scope.row.ProcessingResult ?? scope.row.StatusResult) }}</span>
            </template>
          </el-table-column>
          <!-- 操作列 -->
          <el-table-column label="操作" width="110" fixed="right" align="center">
            <template #default="scope">
              <el-button type="primary" size="small" @click="handleViewDetail(scope.row)">
                查看详情
              </el-button>
            </template>
          </el-table-column>
        </template>
      </el-table>

      <div class="mt-2">
        <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange" :pager-count="5"
          size="small" :current-page="pageObj.currentPage" :page-size="pageObj.pageSize"
          :page-sizes="[30, 50, 100, 200, 300]" layout="total,sizes, prev, pager, next" :total="total" />
      </div>
    </el-card>

    <!-- 不良处理弹窗 -->
    <el-dialog v-model="defectProcessDialogVisible" title="不良处理" draggable width="700px" class="defect-process-dialog"
      :close-on-click-modal="false" align-center @close="resetForm">
      <!-- 不良基础信息展示 -->
      <div class="defect-info-section">
        <div class="section-title">不良基础信息</div>
        <el-row :gutter="16" class="info-grid">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">不良品SN：</span>
              <span class="info-value">{{ currentDefectRow?.SN || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">工单号：</span>
              <span class="info-value">{{ currentDefectRow?.MfgOrder || '-' }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="16" class="info-grid">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">发现工序：</span>
              <span class="info-value">{{ currentDefectRow?.Spec || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">产品信息：</span>
              <span class="info-value">{{ currentDefectRow?.Product || '-' }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="16" class="info-grid">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">VN：</span>
              <span class="info-value">{{ currentDefectRow?.VN || '-' }}</span>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 可滚动区域 -->
      <div class="dialog-scroll-body">
        <!-- 不良代码列表 -->
        <div class="defect-code-section">
          <div class="section-title">不良代码列表</div>
          <el-table :data="defectCodeList" size="small" border style="width: 100%">
            <el-table-column prop="Code" label="不良代码" min-width="150" show-overflow-tooltip />
            <el-table-column prop="Desc" label="不良描述" min-width="250" />
          </el-table>
        </div>

        <!-- 不良等级判断 -->
        <div class="defect-level-section">
          <div class="section-title"><span class="required-star">*</span>不良等级判断</div>
          <el-radio-group v-model="processForm.DefectLevel" class="defect-level-group">
            <el-radio-button label="MIN">MIN</el-radio-button>
            <el-radio-button label="MAJ">MAJ</el-radio-button>
            <el-radio-button label="CR">CR</el-radio-button>
          </el-radio-group>
        </div>

        <!-- 处理表单 -->
        <div class="process-form-section">
          <div class="section-title">处理信息</div>

          <!-- Radio 切换 -->
          <el-form label-width="100px" size="default">
            <el-form-item label="处理方式">
              <el-radio-group v-model="processType" @change="handleProcessTypeChange">
                <el-radio :label="1">返修</el-radio>
                <el-radio :label="3">领料返修</el-radio>
                <el-radio :label="2">报废</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-form>

          <!-- 返修 / 领料返修表单 -->
          <template v-if="processType === 1 || processType === 3">
            <el-form label-width="100px" size="default">
              <el-form-item label="重投工序" required>
                <el-select v-model="processForm.ReworkProcess" placeholder="请选择重投工序" style="width: 100%"
                  @focus="fetchOperationDropdown" @change="handleReworkProcessChange">
                  <el-option v-for="item in operationOptions" :key="item.SpecName" :label="item.SpecName"
                    :value="item.SpecName" />
                </el-select>
              </el-form-item>
              <el-form-item label="返修代码" required>
                <el-select v-model="processForm.QCMROCode" placeholder="请选择返修代码" style="width: 100%"
                  @focus="fetchScrapReason" @change="handleQCMROCodeChange" filterable>
                  <el-option v-for="item in scrapReasonOptions" :key="item.Code" :label="item.Code"
                    :value="item.Code" />
                </el-select>
              </el-form-item>
              <el-form-item label="返修描述">
                <el-input v-model="processForm.RepairDesc" type="textarea" :rows="3" placeholder="请输入返修描述" />
              </el-form-item>
            </el-form>

            <!-- 领料返修：已领物料退回 -->
            <template v-if="processType === 3">
              <div class="consumed-material-section">
                <div class="section-title section-title-flex">
                  <span>已领物料</span>
                  <el-button type="warning" size="small" :loading="returnLoading" :disabled="!selectedMaterials.length"
                    @click="handleReturnMaterial">
                    退回
                  </el-button>
                </div>
                <el-table ref="consumedMaterialTableRef" :data="consumedMaterials" size="small" border max-height="220"
                  row-key="FromContainer" v-loading="isLoadingMaterial"
                  @selection-change="handleMaterialSelectionChange">
                  <el-table-column type="selection" width="45" />
                  <el-table-column prop="Product" label="物料编码" min-width="130" show-overflow-tooltip />
                  <el-table-column prop="ProductDesc" label="物料描述" min-width="140" show-overflow-tooltip />
                  <el-table-column prop="FromContainer" label="来源容器" min-width="140" show-overflow-tooltip />
                  <el-table-column prop="QtyNet" label="数量" width="70" align="center" />
                  <el-table-column prop="UOM" label="单位" width="60" align="center" />
                </el-table>
              </div>
            </template>
          </template>

          <!-- 报废表单 -->
          <template v-if="processType === 2">
            <el-form label-width="100px" size="default">
              <el-form-item label="报废原因" required>
                <el-input v-model="processForm.ScrapReason" type="textarea" :rows="4" placeholder="请输入报废原因" />
              </el-form-item>
            </el-form>
          </template>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="defectProcessDialogVisible = false">关闭</el-button>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmitProcess">提交处理</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="viewDetailDialogVisible" title="查看详情" draggable width="600px" :close-on-click-modal="false"
      align-center>
      <!-- 不良基础信息展示 -->
      <div class="defect-info-section">
        <div class="section-title">不良基础信息</div>
        <el-row :gutter="16" class="info-grid">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">不良品SN：</span>
              <span class="info-value">{{ viewDetailRow?.SN || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">工单号：</span>
              <span class="info-value">{{ viewDetailRow?.MfgOrder || '-' }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="16" class="info-grid">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">发现工序：</span>
              <span class="info-value">{{ viewDetailRow?.Spec || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">产品信息：</span>
              <span class="info-value">{{ viewDetailRow?.Product || '-' }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="16" class="info-grid">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">VN：</span>
              <span class="info-value">{{ viewDetailRow?.VN || '-' }}</span>
            </div>
          </el-col>
        </el-row>
        <!-- 已处理额外信息 -->
        <el-row :gutter="16" class="info-grid" v-if="activeTab === 'processed'">
          <el-col :span="24">
            <div class="info-item single-line-item">
              <span class="info-label">处理代码/处理原因：</span>
              <span class="info-value single-line" :title="viewDetailRow?.ProcessInfo || '-'">{{
                viewDetailRow?.ProcessInfo || '-' }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="16" class="info-grid" v-if="activeTab === 'processed'">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">处理人：</span>
              <span class="info-value">{{ viewDetailRow?.UpdateUser || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">处理时间：</span>
              <span class="info-value">{{ viewDetailRow?.UpdateTime || '-' }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="16" class="info-grid" v-if="activeTab === 'processed'">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">处理结果：</span>
              <span class="info-value">
                {{ viewDetailRow?.ProcessingResult }}
              </span>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 不良代码列表 -->
      <div class="defect-code-section">
        <div class="section-title">不良代码列表</div>
        <el-table :data="viewDetailCodeList" size="small" border style="width: 100%">
          <el-table-column prop="Code" label="不良代码" min-width="150" show-overflow-tooltip />
          <el-table-column prop="Desc" label="不良描述" min-width="250" />
        </el-table>
      </div>

      <template #footer>
        <el-button @click="viewDetailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 导出选择对话框 -->
    <el-dialog
      v-model="exportDialogVisible"
      title="导出选择"
      width="420px"
      :append-to-body="true"
      :close-on-click-modal="false"
      align-center
    >
      <el-select v-model="exportRange" placeholder="请选择导出范围" style="width: 100%">
        <el-option label="当前页" value="current" />
        <el-option label="全部数据" value="all" />
      </el-select>
      <template #footer>
        <el-button @click="exportDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="exportLoading" @click="handleExport">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import { ElMessage, ElMessageBox, ElLoading } from "element-plus";
import {
  QueryDefectMain,
  QueryAllSpecDropDown,
  QueryOperationDropdown,
  ScrapReasonByProcess,
  SubmitRework,
  SubmitScrap,
  SubmitMaterialRework,
  QueryDefectConsumedMaterial,
  ReturnDefectConsumedMaterial
} from "@/api/productionDefect";

// ====== Tab 状态 ======
const activeTab = ref<'pending' | 'processed'>('pending');

// ====== 待处理查询参数 ======
const pendingQuery = ref({
  SN: "",
  VN: "",
  Spec: null as string | null,
});

// ====== 已处理查询参数 ======
const processedQuery = ref({
  SN: "",
  VN: "",
  Spec: null as string | null,
  MfgOrder: "",
  StatusCode: null as number | null,
  UpdateStartTime: "",
  UpdateEndTime: "",
});

const tableData = ref<any[]>([]);
const total = ref(0);
const pageObj = ref({ currentPage: 1, pageSize: 30 });
const tableHeight = ref(400);

// ====== 不良处理弹窗 ======
const defectProcessDialogVisible = ref(false);
const currentDefectRow = ref<any>(null);
const defectCodeList = ref<any[]>([]);

// ====== 查看详情弹窗 ======
const viewDetailDialogVisible = ref(false);
const viewDetailRow = ref<any>(null);
const viewDetailCodeList = ref<any[]>([]);

// ====== 处理表单 ======
const processType = ref<1 | 2 | 3>(1);
const scrapReasonOptions = ref<any[]>([]);
const operationOptions = ref<any[]>([]);
const isLoadingScrapReason = ref(false);
const isLoadingOperation = ref(false);
const submitLoading = ref(false);
const exportLoading = ref(false);
// 导出范围选择
const exportDialogVisible = ref(false);
const exportRange = ref<"current" | "all">("all");

// ====== 领料返修 - 已领物料 ======
const consumedMaterialTableRef = ref();
const consumedMaterials = ref<any[]>([]);
const selectedMaterials = ref<any[]>([]);
const isLoadingMaterial = ref(false);
const returnLoading = ref(false);

// ====== 缓存 ======
const scrapReasonCache = ref<Map<string, any[]>>(new Map());
const operationCacheLoaded = ref("");

const processForm = ref({
  DefectLevel: "",
  QCMROCode: "",
  RepairDesc: "",
  ReworkProcess: "",
  ScrapReason: "",
});

/** 组装已处理查询参数 */
const buildProcessedParams = (currentPage: number, pageSize: number) => {
  const params: any = {
    pageSize,
    currentPage,
    StatusCode: 1,
  };
  if (processedQuery.value.SN) params.SN = processedQuery.value.SN;
  if (processedQuery.value.VN) params.VN = processedQuery.value.VN;
  if (processedQuery.value.Spec) params.Spec = processedQuery.value.Spec;
  if (processedQuery.value.MfgOrder) params.MfgOrder = processedQuery.value.MfgOrder;
  if (processedQuery.value.StatusCode !== null && processedQuery.value.StatusCode !== undefined) {
    params.StatusResult = processedQuery.value.StatusCode;
  }
  if (processedQuery.value.UpdateStartTime) {
    params.UpdateStartTime = processedQuery.value.UpdateStartTime;
  }
  if (processedQuery.value.UpdateEndTime) {
    params.UpdateEndTime = processedQuery.value.UpdateEndTime;
  }
  return params;
};

/** 工序下拉数据 */
const specOptions = ref<{ SpecName: string }[]>([]);
const fetchSpecOptions = async () => {
  const res: any = await QueryAllSpecDropDown();
  if (res && res.success && res.code === 0) {
    specOptions.value = (res.content || [])
      .map((item: any) =>
        typeof item === "string"
          ? { SpecName: item }
          : { SpecName: item.Spec ?? item.SpecName ?? "" },
      )
      .filter((item: any) => item.SpecName);
  } else {
    console.warn("获取工序下拉失败", res?.msg);
    specOptions.value = [];
  }
};

/** 获取数据 */
const getData = async () => {
  let params: any;

  if (activeTab.value === 'pending') {
    params = {
      pageSize: pageObj.value.pageSize,
      currentPage: pageObj.value.currentPage,
      StatusCode: 0,
    };
    if (pendingQuery.value.SN) params.SN = pendingQuery.value.SN;
    if (pendingQuery.value.VN) params.VN = pendingQuery.value.VN;
    if (pendingQuery.value.Spec) params.Spec = pendingQuery.value.Spec;
  } else {
    params = buildProcessedParams(pageObj.value.currentPage, pageObj.value.pageSize);
  }

  const res: any = await QueryDefectMain(params);
  if (res && res.success && res.code === 0) {
    tableData.value = res.content || [];
    total.value = res.total || 0;
  } else {
    ElMessage.error((res && res.msg) || "查询失败");
    tableData.value = [];
    total.value = 0;
  }
};

/** 处理结果展示（兼容后端返回数字或文本） */
const formatProcessingResult = (val: any) => {
  const map: Record<string, string> = {
    "1": "返修",
    "2": "报废",
    "3": "领料返修",
  };
  if (val === null || val === undefined || val === "") return "-";
  return map[String(val)] || String(val);
};

const formatExportTime = () => {
  const now = new Date();
  const part = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}${part(now.getMonth() + 1)}${part(now.getDate())}${part(now.getHours())}${part(now.getMinutes())}${part(now.getSeconds())}`;
};

/** 打开导出选择弹窗 */
const openExportDialog = () => {
  if (activeTab.value !== "processed") return;
  exportRange.value = "all";
  exportDialogVisible.value = true;
};

/** 估算列宽（中文按 2 个字符计算） */
const estimateColumnWidth = (value: any) => {
  const text = value === null || value === undefined ? "" : String(value);
  let width = 0;
  for (const ch of text) {
    width += ch.charCodeAt(0) > 255 ? 2 : 1;
  }
  return width;
};

/** 导出已处理页签数据（当前页 / 全部数据） */
const handleExport = async () => {
  if (exportLoading.value) return;

  exportDialogVisible.value = false;
  exportLoading.value = true;
  const loading = ElLoading.service({
    lock: true,
    text: "正在导出表格数据...",
    background: "rgba(0, 0, 0, 0.7)",
  });

  try {
    let rows: any[] = [];

    if (exportRange.value === "current") {
      rows = [...tableData.value];
    } else {
      // 全部数据：按当前查询条件一次性拉取
      if (total.value <= 0) {
        ElMessage.warning("暂无可导出的数据");
        return;
      }
      const res: any = await QueryDefectMain(buildProcessedParams(1, total.value));
      if (!res || !res.success || res.code !== 0) {
        throw new Error(res?.msg || "查询失败");
      }
      rows = res.content || [];
    }

    if (!rows.length) {
      ElMessage.warning("暂无可导出的数据");
      return;
    }

    const XLSX = await import("xlsx");
    const columns: { label: string; value: (row: any) => any }[] = [
      { label: "工单号", value: (row) => row.MfgOrder || "" },
      { label: "VN", value: (row) => row.VN || "" },
      { label: "不良品SN", value: (row) => row.SN || "" },
      { label: "产品信息", value: (row) => row.Product || "" },
      { label: "工序", value: (row) => row.Spec || "" },
      { label: "不良代码/原因", value: (row) => row.QCNGCodes || "" },
      { label: "不良等级", value: (row) => row.DefectLevel || "" },
      { label: "处理代码/原因", value: (row) => row.ProcessInfo || "" },
      { label: "处理人", value: (row) => row.UpdateUser || "" },
      { label: "处理时间", value: (row) => row.UpdateTime || "" },
      {
        label: "处理结果",
        value: (row) =>
          formatProcessingResult(row.ProcessingResult ?? row.StatusResult),
      },
    ];

    const data = rows.map((row: any) => columns.map((col) => col.value(row)));
    const sheet = XLSX.utils.aoa_to_sheet([
      columns.map((col) => col.label),
      ...data,
    ]);
    sheet["!cols"] = columns.map((col) => {
      const maxWidth = Math.max(
        estimateColumnWidth(col.label),
        ...rows.map((row: any) => estimateColumnWidth(col.value(row))),
      );
      return { wch: Math.min(Math.max(maxWidth + 3, 10), 45) };
    });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "已处理不良");
    XLSX.writeFile(workbook, `已处理不良记录表_${formatExportTime()}.xlsx`);
    ElMessage.success("文件已开始下载");
  } catch (error: any) {
    console.error("已处理不良导出失败", error);
    ElMessage.error(error?.message || "导出失败，请稍后重试");
  } finally {
    loading.close();
    exportLoading.value = false;
  }
};

/** Tab 切换 */
const handleTabChange = () => {
  pageObj.value.currentPage = 1;
  getData();
};

/** 重置待处理查询 */
const resetPendingQuery = () => {
  pendingQuery.value.SN = "";
  pendingQuery.value.VN = "";
  pendingQuery.value.Spec = null;
  pageObj.value.currentPage = 1;
  getData();
};

/** 重置已处理查询 */
const resetProcessedQuery = () => {
  processedQuery.value.SN = "";
  processedQuery.value.VN = "";
  processedQuery.value.Spec = null;
  processedQuery.value.MfgOrder = "";
  processedQuery.value.StatusCode = null;
  processedQuery.value.UpdateStartTime = "";
  processedQuery.value.UpdateEndTime = "";
  pageObj.value.currentPage = 1;
  getData();
};

/** 获取当前处理方式对应的返修代码类型 */
const getScrapReasonType = () => {
  return processType.value === 3 ? "返修代码(领料)" : "返修代码(不领料)";
};

/** 获取返修代码（带缓存） */
const fetchScrapReason = async () => {
  if (!processForm.value.ReworkProcess) {
    ElMessage.warning("请先选择重投工序");
    return;
  }

  const reasonType = getScrapReasonType();
  const cacheKey = `${reasonType}_${processForm.value.ReworkProcess}`;

  if (scrapReasonCache.value.has(cacheKey)) {
    scrapReasonOptions.value = scrapReasonCache.value.get(cacheKey) || [];
    return;
  }

  if (isLoadingScrapReason.value) return;

  isLoadingScrapReason.value = true;
  try {
    const res: any = await ScrapReasonByProcess({
      Type: reasonType,
      ReworkProcess: processForm.value.ReworkProcess
    });
    if (res && res.success && res.code === 0) {
      const data = res.content || [];
      scrapReasonCache.value.set(cacheKey, data);
      scrapReasonOptions.value = data;
    } else {
      ElMessage.error((res && res.msg) || "获取返修代码失败");
      scrapReasonOptions.value = [];
    }
  } catch (error) {
    console.error('获取返修代码失败:', error);
    scrapReasonOptions.value = [];
  } finally {
    isLoadingScrapReason.value = false;
  }
};

/** 获取工序下拉（按不良单号缓存） */
const fetchOperationDropdown = async () => {
  const defectNo = currentDefectRow.value?.DefectNo || "";
  if (!defectNo) return;

  if (operationCacheLoaded.value === defectNo && operationOptions.value.length) {
    return;
  }

  if (isLoadingOperation.value) return;

  isLoadingOperation.value = true;
  try {
    const res: any = await QueryOperationDropdown(defectNo);
    if (res && res.success && res.code === 0) {
      operationOptions.value = res.content || [];
      operationCacheLoaded.value = defectNo;
    } else {
      ElMessage.error((res && res.msg) || "获取工序列表失败");
      operationOptions.value = [];
    }
  } catch (error) {
    console.error('获取工序列表失败:', error);
    operationOptions.value = [];
  } finally {
    isLoadingOperation.value = false;
  }
};

/** 获取已领物料 */
const fetchConsumedMaterials = async () => {
  const sn = currentDefectRow.value?.SN || "";
  if (!sn) return;

  isLoadingMaterial.value = true;
  try {
    const res: any = await QueryDefectConsumedMaterial(sn);
    if (res && res.success && res.code === 0) {
      consumedMaterials.value = res.content || [];
    } else {
      ElMessage.error((res && res.msg) || "获取已领物料失败");
      consumedMaterials.value = [];
    }
  } catch (error) {
    console.error('获取已领物料失败:', error);
    consumedMaterials.value = [];
  } finally {
    isLoadingMaterial.value = false;
  }
};

/** 物料勾选变更 */
const handleMaterialSelectionChange = (rows: any[]) => {
  selectedMaterials.value = rows;
};

/** 退回已领物料 */
const handleReturnMaterial = async () => {
  if (!selectedMaterials.value.length) {
    ElMessage.warning("请勾选需要退回的物料");
    return;
  }

  const defectNo = currentDefectRow.value?.DefectNo || "";
  const operator = localStorage.getItem('LOGINNAME') || '';

  try {
    await ElMessageBox.confirm(
      `确认退回选中的 ${selectedMaterials.value.length} 项物料？`,
      "提示",
      { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" }
    );
  } catch {
    return;
  }

  returnLoading.value = true;
  try {
    const res: any = await ReturnDefectConsumedMaterial({
      DefectNo: defectNo,
      Operator: operator,
      Items: selectedMaterials.value.map(item => ({ FromContainer: item.FromContainer }))
    });
    if (res && res.success && res.code === 0) {
      ElMessage.success(res.msg || "物料退回成功");
      selectedMaterials.value = [];
      consumedMaterialTableRef.value?.clearSelection();
      await fetchConsumedMaterials();
    } else {
      ElMessage.error(res?.msg || "物料退回失败");
    }
  } catch (error) {
    console.error('物料退回失败:', error);
    ElMessage.error("物料退回失败，请稍后重试");
  } finally {
    returnLoading.value = false;
  }
};

/** 重投工序变更 */
const handleReworkProcessChange = () => {
  processForm.value.QCMROCode = "";
  processForm.value.RepairDesc = "";
  scrapReasonOptions.value = [];
  fetchScrapReason();
};

/** 处理方式切换 */
const handleProcessTypeChange = () => {
  if (processType.value === 1 || processType.value === 3) {
    processForm.value.ReworkProcess = currentDefectRow.value?.Spec || "";
    processForm.value.QCMROCode = "";
    processForm.value.RepairDesc = "";
    scrapReasonOptions.value = [];
    fetchScrapReason();
    fetchOperationDropdown();
    if (processType.value === 3) {
      fetchConsumedMaterials();
    }
  } else {
    processForm.value.QCMROCode = "";
    processForm.value.RepairDesc = "";
    processForm.value.ReworkProcess = "";
    scrapReasonOptions.value = [];
  }
  processForm.value.ScrapReason = "";
};

/** 返修代码变更 */
const handleQCMROCodeChange = (val: string) => {
  const selected = scrapReasonOptions.value.find(item => item.Code === val);
  if (selected) {
    processForm.value.RepairDesc = selected.Desc || "";
  }
};

/** 解析不良代码列表 */
const parseDefectCodes = (codes: string) => {
  const codeList = (codes || '').split(',').filter((item: string) => item.trim());
  return codeList.map((item: string) => {
    const parts = item.split('-');
    return {
      Code: parts[0] || item,
      Desc: parts[1] || item
    };
  });
};

/** 不良处理 - 点击弹出详情 */
const handleDefectProcess = async (row: any) => {
  currentDefectRow.value = row;
  defectCodeList.value = parseDefectCodes(row.QCNGCodes);

  processType.value = 1;
  processForm.value = {
    DefectLevel: "",
    QCMROCode: "",
    RepairDesc: "",
    ReworkProcess: row.Spec || "",
    ScrapReason: "",
  };

  scrapReasonOptions.value = [];
  consumedMaterials.value = [];
  selectedMaterials.value = [];

  await fetchOperationDropdown();
  await fetchScrapReason();

  defectProcessDialogVisible.value = true;
};

/** 查看详情 */
const handleViewDetail = (row: any) => {
  viewDetailRow.value = row;
  viewDetailCodeList.value = parseDefectCodes(row.QCNGCodes);
  viewDetailDialogVisible.value = true;
};

/** 重置表单 */
const resetForm = () => {
  processType.value = 1;
  processForm.value = {
    DefectLevel: "",
    QCMROCode: "",
    RepairDesc: "",
    ReworkProcess: "",
    ScrapReason: "",
  };
  scrapReasonOptions.value = [];
  consumedMaterials.value = [];
  selectedMaterials.value = [];
  isLoadingMaterial.value = false;
  returnLoading.value = false;
  submitLoading.value = false;
};

/** 提交处理 */
const handleSubmitProcess = async () => {
  const operator = localStorage.getItem('LOGINNAME') || '';

  // 校验不良等级必填
  if (!processForm.value.DefectLevel) {
    ElMessage.warning("请选择不良等级");
    return;
  }

  if (processType.value === 1 || processType.value === 3) {
    if (!processForm.value.ReworkProcess) {
      ElMessage.warning("请选择重投工序");
      return;
    }
    if (!processForm.value.QCMROCode) {
      ElMessage.warning("请选择返修代码");
      return;
    }

    const isMaterialRework = processType.value === 3;
    const actionName = isMaterialRework ? "领料返修" : "返修";
    const submitApi = isMaterialRework ? SubmitMaterialRework : SubmitRework;

    submitLoading.value = true;
    try {
      const params = {
        DefectNo: currentDefectRow.value?.DefectNo || '',
        DefectLevel: processForm.value.DefectLevel,
        QCMROCode: processForm.value.QCMROCode,
        RepairDesc: processForm.value.RepairDesc || '',
        ReworkProcess: processForm.value.ReworkProcess,
        Operator: operator,
      };

      const res: any = await submitApi(params);
      if (res && res.success && res.code === 0) {
        ElMessage.success(res.msg || `${actionName}提交成功`);
        defectProcessDialogVisible.value = false;
        await getData();
      } else {
        ElMessage.error(res?.msg || `${actionName}提交失败`);
      }
    } catch (error) {
      console.error(`${actionName}提交失败:`, error);
      ElMessage.error(`${actionName}提交失败，请稍后重试`);
    } finally {
      submitLoading.value = false;
    }
  } else {
    if (!processForm.value.ScrapReason) {
      ElMessage.warning("请输入报废原因");
      return;
    }

    submitLoading.value = true;
    try {
      const params = {
        DefectNo: currentDefectRow.value?.DefectNo || '',
        DefectLevel: processForm.value.DefectLevel,
        ScrapReason: processForm.value.ScrapReason,
        Operator: operator,
      };

      const res: any = await SubmitScrap(params);
      if (res && res.success && res.code === 0) {
        ElMessage.success(res.msg || "报废提交成功");
        defectProcessDialogVisible.value = false;
        await getData();
      } else {
        ElMessage.error(res?.msg || "报废提交失败");
      }
    } catch (error) {
      console.error('报废提交失败:', error);
      ElMessage.error("报废提交失败，请稍后重试");
    } finally {
      submitLoading.value = false;
    }
  }
};

const handleSizeChange = (val: number) => {
  pageObj.value.pageSize = val;
  pageObj.value.currentPage = 1;
  getData();
};

const handleCurrentChange = (val: number) => {
  pageObj.value.currentPage = val;
  getData();
};

const updateTableHeight = () => {
  tableHeight.value = window.innerHeight - 255;
};

onMounted(() => {
  updateTableHeight();
  window.addEventListener("resize", updateTableHeight);
  fetchSpecOptions();
  getData();
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", updateTableHeight);
});
</script>

<style scoped>
/* 不良处理弹窗：基础信息固定，其余内容滚动，底部按钮固定 */
:global(.defect-process-dialog) {
  display: flex;
  flex-direction: column;
  height: 99vh;
  max-height: 99vh;
  margin: 0 auto !important;
}

:global(.defect-process-dialog .el-dialog__body) {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.dialog-scroll-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(144, 147, 153, 0.3) transparent;
}

.dialog-scroll-body::-webkit-scrollbar {
  width: 6px;
}

.dialog-scroll-body::-webkit-scrollbar-track {
  background: transparent;
}

.dialog-scroll-body::-webkit-scrollbar-thumb {
  background-color: rgba(144, 147, 153, 0.3);
  border-radius: 4px;
  transition: background-color 0.2s;
}

.dialog-scroll-body::-webkit-scrollbar-thumb:hover {
  background-color: rgba(144, 147, 153, 0.5);
}

.defect-info-section {
  flex-shrink: 0;
  margin-bottom: 20px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  padding-bottom: 10px;
  border-bottom: 2px solid #409EFF;
  margin-bottom: 12px;
}

.info-grid {
  background: #f5f7fa;
  padding: 8px 0;
  border-radius: 4px;
  margin-bottom: 8px;
}

.info-grid:last-child {
  margin-bottom: 0;
}

.info-item {
  padding: 6px 12px;
  font-size: 14px;
}

.info-label {
  color: #909399;
  font-weight: 500;
}

.info-value {
  color: #303133;
  font-weight: 500;
}

/* 处理代码/处理原因单行显示，超出省略 */
.info-item.single-line-item {
  display: flex;
  align-items: center;
  min-width: 0;
}
.info-item.single-line-item .info-label {
  flex-shrink: 0;
  white-space: nowrap;
}
.info-value.single-line {
  display: block;
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.defect-code-section {
  margin-bottom: 20px;
}

.defect-level-section {
  margin-bottom: 20px;
}

.required-star {
  color: #F56C6C;
  margin-right: 4px;
}

.defect-level-group {
  display: flex;
  justify-content: center;
  padding: 16px 0;
}

.defect-level-group :deep(.el-radio-button__inner) {
  min-width: 100px;
  text-align: center;
  font-weight: 600;
}

.defect-level-group :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  box-shadow: 0 0 0 1px var(--el-color-primary) inset;
}

.process-form-section {
  margin-top: 4px;
}

.consumed-material-section {
  margin-top: 8px;
}

.section-title-flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.el-pagination {
  justify-content: center;
}
</style>

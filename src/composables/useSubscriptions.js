import { ref, reactive, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import axios from "axios";

// 订阅周期选项
export const PERIOD_OPTIONS = [
  { value: 1, label: "1个月" },
  { value: 3, label: "3个月" },
  { value: 6, label: "半年" },
  { value: 12, label: "1年" },
  { value: 24, label: "2年" },
  { value: 36, label: "3年" },
];

// 订阅类型选项
export const TYPE_OPTIONS = [
  { value: 0, label: "国内" },
  { value: 1, label: "国外" },
];

// 订阅状态选项
export const STATUS_OPTIONS = [
  { value: "active", label: "有效" },
  { value: "expiring", label: "即将到期" },
  { value: "expired", label: "已过期" },
];

export function useSubscriptions() {
  const router = useRouter();
  const subscriptions = ref([]);
  const search = reactive({ name: "", type: "", expire_date: "", status: "" });
  const dialogVisible = ref(false);
  const isEdit = ref(false);
  const formRef = ref();
  const renewVisible = ref(false);
  const renewPeriod = ref(12);
  const renewId = ref(null);

  // 通知日志
  const notifyVisible = ref(false);
  const notifyLogs = ref([]);
  const notifyPagination = reactive({ page: 1, pageSize: 20, total: 0 });

  // 统计数据
  const activeCount = ref(0);
  const totalMonthly = ref(0);

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0,
  });

  // 视图模式
  const viewMode = ref("grid");

  const form = reactive({
    id: null,
    name: "",
    remark: "",
    type: 0,
    period: 1,
    price: 0,
    start_date: "",
    expire_date: "",
    notify_days: 0,
  });

  const rules = {
    name: [{ required: true, message: "请输入服务名称" }],
    type: [{ required: true, message: "请选择类型" }],
    period: [{ required: true, message: "请选择周期" }],
    start_date: [{ required: true, message: "请选择开始时间" }],
    expire_date: [{ required: true, message: "请选择到期时间" }],
  };

  const getMonthsFromPeriod = (period) => {
    return period || 1;
  };

  const calculateExpireDate = () => {
    if (!form.start_date || !form.period) return;
    const start = new Date(form.start_date);
    const months = getMonthsFromPeriod(form.period);
    const expire = new Date(start);
    expire.setMonth(expire.getMonth() + months);
    form.expire_date = expire.toISOString().split("T")[0];
  };

  const getDaysLeft = (expireDate) => {
    if (!expireDate) return 0;
    const dateStr = expireDate.includes("T")
      ? expireDate.split("T")[0]
      : expireDate.split(" ")[0];
    const expire = new Date(dateStr);
    const now = new Date();
    return Math.floor((expire - now) / (1000 * 60 * 60 * 24));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return dateStr.includes("T")
      ? dateStr.split("T")[0]
      : dateStr.split(" ")[0];
  };

  const getDaysText = (expireDate) => {
    const days = getDaysLeft(expireDate);
    if (days < 0) return `已过期 ${Math.abs(days)}天`;
    if (days === 0) return "今天到期";
    if (days <= 7) return `仅剩 ${days} 天`;
    return `${days} 天`;
  };

  const getDaysClass = (expireDate) => {
    const days = getDaysLeft(expireDate);
    if (days < 0) return "expired";
    if (days <= 7) return "warning";
    return "normal";
  };

  const getStatusClass = (sub) => {
    if (!sub.is_active) return "inactive";
    if (sub.status === "expired") return "expired";
    if (sub.status === "expiring") return "expiring";
    return "active";
  };

  const getStatusText = (status, isActive) => {
    if (!isActive) return "已停用";
    if (status === "expired") return "已过期";
    if (status === "expiring") return "即将到期";
    return "有效";
  };

  const loadStats = async () => {
    try {
      const res = await axios.get("/api/stats");
      activeCount.value = res.data.active_count;
      totalMonthly.value = res.data.monthly_total.toFixed(1);
    } catch (err) {
      console.error("加载统计失败", err);
    }
  };

  const loadData = async () => {
    try {
      const params = {
        page: pagination.page,
        page_size: pagination.pageSize,
      };
      if (search.name) params.name = search.name;
      if (search.type || search.type === 0) params.type = search.type;
      if (search.expire_date) params.expire_date = search.expire_date;
      if (search.status) params.status = search.status;
      const res = await axios.get("/api/subscriptions", { params });
      subscriptions.value = res.data.data;
      pagination.total = res.data.total;
    } catch (err) {
      ElMessage.error("加载失败");
    }
  };

  const handleSearch = () => {
    pagination.page = 1;
    loadData();
  };

  const handleReset = () => {
    search.name = "";
    search.type = "";
    search.expire_date = "";
    search.status = "";
    pagination.page = 1;
    loadData();
  };

  const handlePageChange = (page) => {
    pagination.page = page;
    loadData();
  };

  const handleSizeChange = (size) => {
    pagination.pageSize = size;
    pagination.page = 1;
    loadData();
  };

  const handleAdd = () => {
    isEdit.value = false;
    Object.assign(form, {
      id: null,
      name: "",
      remark: "",
      type: 0,
      period: 1,
      price: 0,
      start_date: "",
      expire_date: "",
      notify_days: 0,
    });
    dialogVisible.value = true;
  };

  const handleEdit = (row) => {
    isEdit.value = true;
    const formatDate = (dateStr) => {
      if (!dateStr) return "";
      if (dateStr.includes("T")) {
        return dateStr.split("T")[0];
      }
      return dateStr.split(" ")[0];
    };
    Object.assign(form, {
      ...row,
      start_date: formatDate(row.start_date),
      expire_date: formatDate(row.expire_date),
      notify_days: row.notify_days ?? 3,
    });
    dialogVisible.value = true;
  };

  const handleSubmit = async () => {
    const valid = await formRef.value?.validate().catch(() => {});
    if (!valid) return;
    try {
      if (isEdit.value) {
        await axios.put(`/api/subscriptions/${form.id}`, form);
        ElMessage.success("更新成功");
      } else {
        const { id, ...createData } = form;
        await axios.post("/api/subscriptions", createData);
        ElMessage.success("添加成功");
      }
      dialogVisible.value = false;
      loadStats();
      loadData();
    } catch (err) {
      ElMessage.error(err.response?.data?.error || "操作失败");
    }
  };

  const handleToggle = async (row) => {
    try {
      await axios.put(`/api/subscriptions/${row.id}/toggle`, {
        is_active: !row.is_active,
      });
      ElMessage.success(row.is_active ? "已停用" : "已启用");
      loadStats();
      loadData();
    } catch (err) {
      ElMessage.error("操作失败");
    }
  };

  const handleDelete = async (row) => {
    try {
      await ElMessageBox.confirm("确定要删除该订阅吗?", "提示", {
        type: "warning",
      });
      await axios.delete(`/api/subscriptions/${row.id}`);
      ElMessage.success("删除成功");
      loadStats();
      loadData();
    } catch (err) {
      if (err !== "cancel") ElMessage.error("删除失败");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const handleRenew = (row) => {
    renewId.value = row.id;
    renewPeriod.value = row.period || 12;
    renewVisible.value = true;
  };

  const handleRenewSubmit = async () => {
    try {
      await axios.put(`/api/subscriptions/${renewId.value}/renew`, {
        period: renewPeriod.value,
      });
      ElMessage.success("续订成功");
      renewVisible.value = false;
      loadStats();
      loadData();
    } catch (err) {
      ElMessage.error("续订失败");
    }
  };

  const loadNotifyLogs = async () => {
    try {
      const res = await axios.get("/api/notifications", {
        params: { page: notifyPagination.page, page_size: notifyPagination.pageSize },
      });
      notifyLogs.value = res.data.data;
      notifyPagination.total = res.data.total;
    } catch (err) {
      ElMessage.error("加载通知记录失败");
    }
  };

  const handleShowNotify = () => {
    notifyPagination.page = 1;
    loadNotifyLogs();
    notifyVisible.value = true;
  };

  const handleNotifyPageChange = (page) => {
    notifyPagination.page = page;
    loadNotifyLogs();
  };

  const formatNotifyDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleString("zh-CN", { timeZone: "UTC" });
  };

  const getChannelName = (channel) => {
    return channel === "wechat" ? "微信" : "邮件";
  };

  onMounted(() => {
    if (!localStorage.getItem("token")) {
      router.push("/login");
      return;
    }
    loadStats();
    loadData();
  });

  return {
    subscriptions,
    search,
    dialogVisible,
    isEdit,
    formRef,
    renewVisible,
    renewPeriod,
    renewId,
    activeCount,
    totalMonthly,
    pagination,
    viewMode,
    form,
    rules,
    calculateExpireDate,
    getDaysText,
    getDaysClass,
    getStatusClass,
    getStatusText,
    handleSearch,
    handleReset,
    handlePageChange,
    handleSizeChange,
    handleAdd,
    handleEdit,
    handleSubmit,
    handleToggle,
    handleDelete,
    handleLogout,
    handleRenew,
    handleRenewSubmit,
    notifyVisible,
    notifyLogs,
    notifyPagination,
    handleShowNotify,
    handleNotifyPageChange,
    formatNotifyDate,
    getChannelName,
    PERIOD_OPTIONS,
    TYPE_OPTIONS,
    STATUS_OPTIONS,
  };
}

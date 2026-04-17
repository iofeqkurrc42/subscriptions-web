<template>
    <div class="subscriptions">
        <!-- Hero Section -->
        <header class="hero">
            <div class="hero-content">
                <div class="brand">
                    <span class="brand-icon">⬡</span>
                    <h1>订阅管理</h1>
                </div>
                <div class="hero-stats">
                    <div class="stat">
                        <span class="stat-value">{{ activeCount }}</span>
                        <span class="stat-label">活跃订阅</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat">
                        <span class="stat-value">¥{{ totalMonthly }}</span>
                        <span class="stat-label">月支出</span>
                    </div>
                </div>
                <el-button
                    class="logout-btn"
                    type="primary"
                    plain
                    @click="handleLogout"
                >
                    <span class="btn-icon">→</span>
                    退出
                </el-button>
            </div>
        </header>

        <!-- Main Content -->
        <main class="main-content">
            <!-- Search & Actions -->
            <div class="toolbar">
                <div class="search-box">
                    <span class="search-icon">⌕</span>
                    <input
                        v-model="search.name"
                        type="text"
                        placeholder="搜索订阅服务..."
                        @keyup.enter="handleSearch"
                    />
                    <button
                        v-if="search.name"
                        class="clear-btn"
                        @click="search.name = ''"
                    >
                        ×
                    </button>
                </div>

                <el-select v-model="search.type" placeholder="类型" clearable>
                    <template #prefix>类型</template>
                    <el-option label="国内" :value="0" />
                    <el-option label="国外" :value="1" />
                </el-select>

                <el-select v-model="search.status" placeholder="状态" clearable>
                    <template #prefix>状态</template>
                    <el-option label="有效" value="active" />
                    <el-option label="即将到期" value="expiring" />
                    <el-option label="已过期" value="expired" />
                </el-select>

                <el-date-picker
                    v-model="search.expire_date"
                    type="date"
                    placeholder="到期日期"
                    clearable
                    value-format="YYYY-MM-DD"
                />

                <el-button class="search-btn" @click="handleSearch">
                    搜索
                </el-button>

                <el-button class="reset-btn" @click="handleReset">
                    重置
                </el-button>

                <div class="view-toggle">
                    <button
                        class="toggle-btn"
                        :class="{ active: viewMode === 'grid' }"
                        @click="viewMode = 'grid'"
                    >
                        ▦
                    </button>
                    <button
                        class="toggle-btn"
                        :class="{ active: viewMode === 'list' }"
                        @click="viewMode = 'list'"
                    >
                        ☰
                    </button>
                </div>

                <el-button class="add-btn" type="primary" @click="handleAdd">
                    <span class="btn-icon">+</span>
                    新增订阅
                </el-button>

                <el-button class="notify-btn" @click="handleShowNotify">
                    <span class="btn-icon">🔔</span>
                    通知
                </el-button>
            </div>

            <!-- Subscription Grid -->
            <div class="content-wrapper">
                <!-- Grid View -->
                <div v-if="viewMode === 'grid'" class="subscription-grid">
                    <div
                        v-for="(sub, index) in subscriptions"
                        :key="sub.id"
                        class="subscription-card"
                        :class="{ inactive: !sub.is_active }"
                        :style="{ '--delay': index * 50 + 'ms' }"
                    >
                        <div class="card-header">
                            <div
                                class="service-icon"
                                :class="sub.type === 0 ? '国内' : '国外'"
                            >
                                {{ sub.name.charAt(0) }}
                            </div>
                            <div class="service-info">
                                <h3>{{ sub.name }}</h3>
                                <span class="service-type">{{
                                    sub.type === 0 ? "国内" : "国外"
                                }}</span>
                            </div>
                            <div
                                class="status-badge"
                                :class="getStatusClass(sub)"
                            >
                                {{ getStatusText(sub.status, sub.is_active) }}
                            </div>
                        </div>

                        <div class="card-body">
                            <div class="price-row">
                                <span class="price-label">费用</span>
                                <span class="price-value"
                                    >¥{{ sub.price }}</span
                                >
                                <span class="price-period"
                                    >/{{ sub.period }}个月</span
                                >
                            </div>
                            <div class="date-row">
                                <span class="date-label">到期</span>
                                <span
                                    class="date-value"
                                    :class="{
                                        expired:
                                            getDaysLeft(sub.expire_date) < 0,
                                    }"
                                >
                                    {{ formatDate(sub.expire_date) }}
                                </span>
                                <span
                                    class="days-left"
                                    :class="getDaysClass(sub.expire_date)"
                                >
                                    {{ getDaysText(sub.expire_date) }}
                                </span>
                            </div>
                            <div v-if="sub.remark" class="remark-row">
                                <span class="remark-label">备注</span>
                                <span class="remark-value">{{
                                    sub.remark
                                }}</span>
                            </div>
                        </div>

                        <div class="card-actions">
                            <button
                                class="action-btn edit"
                                @click="handleEdit(sub)"
                            >
                                <span>✎</span> 编辑
                            </button>
                            <button
                                v-if="sub.is_active"
                                class="action-btn renew"
                                @click="handleRenew(sub)"
                            >
                                <span>↻</span> 续订
                            </button>
                            <button
                                class="action-btn toggle"
                                :class="{ activate: !sub.is_active }"
                                @click="handleToggle(sub)"
                            >
                                {{ sub.is_active ? "⏸ 停用" : "▶ 启用" }}
                            </button>
                            <button
                                class="action-btn delete"
                                @click="handleDelete(sub)"
                            >
                                <span>🗑</span>
                            </button>
                        </div>
                    </div>

                    <!-- Empty State -->
                    <div
                        v-if="(subscriptions || []).length === 0"
                        class="empty-state"
                    >
                        <div class="empty-icon">📋</div>
                        <p>暂无订阅记录</p>
                        <el-button type="primary" @click="handleAdd"
                            >添加第一个订阅</el-button
                        >
                    </div>
                </div>

                <!-- List View -->
                <div v-else class="subscription-list">
                    <div
                        v-for="sub in subscriptions"
                        :key="sub.id"
                        class="list-item"
                        :class="{ inactive: !sub.is_active }"
                    >
                        <div
                            class="list-icon"
                            :class="sub.type === 0 ? '国内' : '国外'"
                        >
                            {{ sub.name.charAt(0) }}
                        </div>
                        <div class="list-info">
                            <div class="list-main">
                                <span class="list-name">{{ sub.name }}</span>
                                <span class="list-type">{{
                                    sub.type === 0 ? "国内" : "国外"
                                }}</span>
                                <span
                                    class="list-status"
                                    :class="getStatusClass(sub)"
                                    >{{
                                        getStatusText(sub.status, sub.is_active)
                                    }}</span
                                >
                            </div>
                            <div class="list-detail">
                                <span
                                    >¥{{ sub.price }}/{{ sub.period }}个月</span
                                >
                                <span
                                    >到期: {{ formatDate(sub.expire_date) }} ({{
                                        getDaysText(sub.expire_date)
                                    }})</span
                                >
                                <span v-if="sub.remark"
                                    >备注: {{ sub.remark }}</span
                                >
                            </div>
                        </div>
                        <div class="list-actions">
                            <button
                                class="action-btn edit"
                                @click="handleEdit(sub)"
                            >
                                <span>✎</span> 编辑
                            </button>
                            <button
                                v-if="sub.is_active"
                                class="action-btn renew"
                                @click="handleRenew(sub)"
                            >
                                <span>↻</span>
                            </button>
                            <button
                                class="action-btn toggle"
                                :class="{ activate: !sub.is_active }"
                                @click="handleToggle(sub)"
                            >
                                {{ sub.is_active ? "⏸" : "▶" }}
                            </button>
                            <button
                                class="action-btn delete"
                                @click="handleDelete(sub)"
                            >
                                <span>🗑</span>
                            </button>
                        </div>
                    </div>

                    <!-- Empty State -->
                    <div
                        v-if="(subscriptions || []).length === 0"
                        class="empty-state"
                    >
                        <div class="empty-icon">📋</div>
                        <p>暂无订阅记录</p>
                        <el-button type="primary" @click="handleAdd"
                            >添加第一个订阅</el-button
                        >
                    </div>
                </div>

                <!-- Pagination -->
                <div v-if="pagination.total > 0" class="pagination-wrapper">
                    <el-pagination
                        v-model:current-page="pagination.page"
                        v-model:page-size="pagination.pageSize"
                        :page-sizes="[10, 20, 50, 100]"
                        :total="pagination.total"
                        layout="total, sizes, prev, pager, next, jumper"
                        @current-change="handlePageChange"
                        @size-change="handleSizeChange"
                    />
                </div>
            </div>
        </main>

        <!-- Dialog -->
        <el-dialog
            v-model="dialogVisible"
            :title="isEdit ? '编辑订阅' : '新增订阅'"
            width="480px"
            class="custom-dialog"
        >
            <el-form
                :model="form"
                :rules="rules"
                ref="formRef"
                label-position="top"
            >
                <el-form-item label="服务名称" prop="name">
                    <el-input
                        v-model="form.name"
                        placeholder="例如：Netflix, Spotify"
                    />
                </el-form-item>

                <el-form-item label="备注" prop="remark">
                    <el-input
                        v-model="form.remark"
                        placeholder="可选，限20字"
                        maxlength="20"
                        show-word-limit
                    />
                </el-form-item>

                <div class="form-row">
                    <el-form-item label="类型" prop="type" class="half">
                        <el-radio-group v-model="form.type">
                            <el-radio-button :value="0">国内</el-radio-button>
                            <el-radio-button :value="1">国外</el-radio-button>
                        </el-radio-group>
                    </el-form-item>

                    <el-form-item label="周期" prop="period" class="half">
                        <el-select
                            v-model="form.period"
                            style="width: 100%"
                            @change="calculateExpireDate"
                        >
                            <el-option label="1个月" :value="1" />
                            <el-option label="3个月" :value="3" />
                            <el-option label="半年" :value="6" />
                            <el-option label="1年" :value="12" />
                            <el-option label="2年" :value="24" />
                            <el-option label="3年" :value="36" />
                        </el-select>
                    </el-form-item>
                </div>

                <div class="form-row">
                    <el-form-item label="费用 (¥)" prop="price" class="half">
                        <el-input-number
                            v-model="form.price"
                            :min="0"
                            :precision="2"
                            style="width: 100%"
                        />
                    </el-form-item>

                    <el-form-item
                        label="提前通知"
                        prop="notify_days"
                        class="half"
                    >
                        <el-input-number
                            v-model="form.notify_days"
                            :min="0"
                            :max="30"
                            style="width: 100%"
                        />
                    </el-form-item>
                </div>

                <div class="form-row">
                    <el-form-item
                        label="开始时间"
                        prop="start_date"
                        class="half"
                    >
                        <el-date-picker
                            v-model="form.start_date"
                            type="date"
                            value-format="YYYY-MM-DD"
                            style="width: 100%"
                            @change="calculateExpireDate"
                        />
                    </el-form-item>

                    <el-form-item
                        label="到期时间"
                        prop="expire_date"
                        class="half"
                    >
                        <el-date-picker
                            v-model="form.expire_date"
                            type="date"
                            value-format="YYYY-MM-DD"
                            style="width: 100%"
                        />
                    </el-form-item>
                </div>
            </el-form>

            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="handleSubmit"
                        >保存</el-button
                    >
                </div>
            </template>
        </el-dialog>

        <!-- 续订对话框 -->
        <el-dialog
            v-model="renewVisible"
            title="续订订阅"
            width="400px"
            class="custom-dialog"
        >
            <div class="renew-options">
                <el-radio-group v-model="renewPeriod">
                    <el-radio-button label="1">1个月</el-radio-button>
                    <el-radio-button label="3">3个月</el-radio-button>
                    <el-radio-button label="6">半年</el-radio-button>
                    <el-radio-button label="12">1年</el-radio-button>
                    <el-radio-button label="24">2年</el-radio-button>
                    <el-radio-button label="36">3年</el-radio-button>
                </el-radio-group>
            </div>

            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="renewVisible = false">取消</el-button>
                    <el-button type="primary" @click="handleRenewSubmit"
                        >确认续订</el-button
                    >
                </div>
            </template>
        </el-dialog>

        <!-- 通知记录对话框 -->
        <el-dialog
            v-model="notifyVisible"
            title="推送记录"
            width="600px"
            class="custom-dialog"
        >
            <div v-if="!notifyLogs || notifyLogs.length === 0" class="notify-empty">
                暂无推送记录
            </div>
            <div v-else class="notify-list">
                <div
                    v-for="log in notifyLogs"
                    :key="log.id"
                    class="notify-item"
                >
                    <div class="notify-header">
                        <span class="notify-service">{{ log.subscription_name }}</span>
                        <span class="notify-channel" :class="log.channel">
                            {{ getChannelName(log.channel) }}
                        </span>
                        <span class="notify-time">{{ formatNotifyDate(log.sent_at) }}</span>
                    </div>
                </div>
            </div>
            <template #footer>
                <el-pagination
                    v-if="notifyPagination.total > 0"
                    v-model:current-page="notifyPagination.page"
                    :page-size="notifyPagination.pageSize"
                    :total="notifyPagination.total"
                    layout="prev, pager, next"
                    @current-change="handleNotifyPageChange"
                />
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { useSubscriptions } from "@/composables/useSubscriptions";
import "@/styles/subscriptions.css";

const {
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
} = useSubscriptions();

// 导出供模板使用的辅助函数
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
</script>

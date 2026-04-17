<template>
    <div class="login-container">
        <div class="login-bg">
            <div class="bg-pattern"></div>
            <div class="bg-gradient"></div>
        </div>

        <div class="login-card">
            <div class="card-decoration">
                <div class="deco-line"></div>
                <div class="deco-icon">⬡</div>
                <div class="deco-line"></div>
            </div>

            <h1 class="login-title">订阅管理</h1>
            <p class="login-subtitle">输入密码以继续</p>

            <el-form
                :model="form"
                @submit.prevent="handleLogin"
                class="login-form"
            >
                <div
                    class="input-wrapper"
                    :class="{ focused: inputFocused, error: errorState }"
                >
                    <span class="input-icon">🔐</span>
                    <input
                        v-model="form.password"
                        :type="showPassword ? 'text' : 'password'"
                        placeholder="请输入登录密码"
                        @focus="inputFocused = true"
                        @blur="inputFocused = false"
                        @input="errorState = false"
                    />
                    <button
                        type="button"
                        class="toggle-password"
                        @click="showPassword = !showPassword"
                    >
                        <svg
                            v-if="showPassword"
                            class="eye-icon"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                        >
                            <path
                                d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.72a3 3 0 0 0-4.18-4.18"
                            />
                            <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                        <svg
                            v-else
                            class="eye-icon"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                        >
                            <path
                                d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                            />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                    </button>
                </div>

                <el-button
                    type="primary"
                    class="login-btn"
                    :loading="loading"
                    @click="handleLogin"
                >
                    <span v-if="!loading">登 录</span>
                    <span v-else>登录中...</span>
                </el-button>
            </el-form>

            <div class="login-footer">
                <span class="version">v0.1</span>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useLogin } from "@/composables/useLogin";
import "@/styles/login.css";

const { loading, showPassword, inputFocused, errorState, form, handleLogin } =
    useLogin();
</script>

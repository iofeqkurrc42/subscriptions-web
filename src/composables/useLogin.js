import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

export function useLogin() {
  const router = useRouter()
  const loading = ref(false)
  const showPassword = ref(false)
  const inputFocused = ref(false)
  const errorState = ref(false)
  const form = reactive({ password: '' })

  const handleLogin = async () => {
    if (!form.password) {
      errorState.value = true
      ElMessage.warning('请输入密码')
      return
    }
    loading.value = true
    try {
      const res = await axios.post('/api/login', { password: form.password })
      localStorage.setItem('token', res.data.token)
      router.push('/subscriptions')
    } catch (err) {
      errorState.value = true
      ElMessage.error(err.response?.data?.error || '登录失败')
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    showPassword,
    inputFocused,
    errorState,
    form,
    handleLogin,
  }
}

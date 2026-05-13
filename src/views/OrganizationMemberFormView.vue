<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { organizationApi } from '@/api/organizationApi'
import type { Organization, OrganizationMemberRequest } from '@/types/organization'

const route = useRoute()
const router = useRouter()

const organizationId = Number(route.params.organizationId)
const memberId = computed(() => Number(route.params.memberId))
const isNew = computed(() => route.name === 'member-new')
const isView = computed(() => route.name === 'member-detail')
const pageTitle = computed(() => {
  if (isNew.value) return 'Thêm thành viên'
  if (isView.value) return 'Chi tiết thành viên'
  return 'Sửa thành viên'
})

const organization = ref<Organization | null>(null)
const form = reactive<OrganizationMemberRequest>({
  fullName: '',
  position: '',
  email: '',
  phone: '',
  description: '',
  isActive: true,
})
const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')

function validateForm() {
  if (!form.fullName.trim()) return 'Họ tên là bắt buộc'
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    return 'Email không đúng định dạng'
  return ''
}

function normalizePayload(): OrganizationMemberRequest {
  return {
    fullName: form.fullName.trim(),
    position: form.position?.trim() || null,
    email: form.email?.trim() || null,
    phone: form.phone?.trim() || null,
    description: form.description?.trim() || null,
    isActive: form.isActive,
  }
}

async function loadData() {
  loading.value = true
  errorMessage.value = ''

  try {
    organization.value = await organizationApi.getOrganization(organizationId)

    if (!isNew.value) {
      const member = await organizationApi.getMember(organizationId, memberId.value)
      form.fullName = member.fullName ?? ''
      form.position = member.position ?? ''
      form.email = member.email ?? ''
      form.phone = member.phone ?? ''
      form.description = member.description ?? ''
      form.isActive = member.isActive ?? true
    }
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Không tải được thông tin thành viên'
  } finally {
    loading.value = false
  }
}

async function submitForm() {
  const validationMessage = validateForm()
  if (validationMessage) {
    errorMessage.value = validationMessage
    return
  }

  saving.value = true
  errorMessage.value = ''

  try {
    if (isNew.value) {
      await organizationApi.createMember(organizationId, normalizePayload())
    } else {
      await organizationApi.updateMember(organizationId, memberId.value, normalizePayload())
    }
    await router.push(`/organizations/${organizationId}/members`)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Không lưu được thành viên'
  } finally {
    saving.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <main class="page narrow">
    <div class="page-header">
      <div>
        <p class="eyebrow">{{ organization?.name || `Tổ chức #${organizationId}` }}</p>
        <h1>{{ pageTitle }}</h1>
      </div>
      <RouterLink class="button" :to="`/organizations/${organizationId}/members`"
        >Quay lại</RouterLink
      >
    </div>

    <p v-if="errorMessage" class="alert error">{{ errorMessage }}</p>
    <p v-if="loading" class="alert">Đang tải dữ liệu...</p>

    <form class="form-grid" @submit.prevent="submitForm">
      <label>
        Họ tên *
        <input v-model="form.fullName" :disabled="isView || loading" />
      </label>
      <label>
        Chức vụ
        <input v-model="form.position" :disabled="isView || loading" />
      </label>
      <label>
        Email
        <input v-model="form.email" type="email" :disabled="isView || loading" />
      </label>
      <label>
        Điện thoại
        <input v-model="form.phone" :disabled="isView || loading" />
      </label>
      <label class="full">
        Mô tả
        <textarea v-model="form.description" rows="4" :disabled="isView || loading" />
      </label>
      <label class="checkbox">
        <input v-model="form.isActive" type="checkbox" :disabled="isView || loading" />
        Đang hoạt động
      </label>

      <div class="form-actions">
        <RouterLink
          v-if="isView"
          class="button primary"
          :to="`/organizations/${organizationId}/members/${memberId}/edit`"
        >
          Sửa thành viên
        </RouterLink>
        <button v-else class="button primary" type="submit" :disabled="saving || loading">
          {{ saving ? 'Đang lưu...' : 'Lưu' }}
        </button>
      </div>
    </form>
  </main>
</template>

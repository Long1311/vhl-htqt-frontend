<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { organizationApi } from '@/api/organizationApi'
import type { OrganizationRequest, OrganizationType } from '@/types/organization'

const route = useRoute()
const router = useRouter()

const organizationId = computed(() => Number(route.params.id))
const loadedType = ref<OrganizationType | null>(null)
const isNew = computed(
  () => route.name === 'organization-new' || route.name === 'organization-new-external',
)
const isView = computed(() => route.name === 'organization-detail')
const type = computed<OrganizationType>(() => {
  const routeType = (route.meta.organizationType as OrganizationType | undefined) ?? 'INTERNAL'
  return isNew.value ? routeType : (loadedType.value ?? routeType)
})
const isInternal = computed(() => type.value === 'INTERNAL')
const pageTitle = computed(() => {
  if (isNew.value) return isInternal.value ? 'Thêm tổ chức trong VHL' : 'Thêm tổ chức đối tác'
  if (isView.value) return 'Chi tiết tổ chức'
  return 'Sửa tổ chức'
})

const form = reactive<OrganizationRequest>({
  code: '',
  name: '',
  parentId: null,
  region: '',
  country: '',
  address: '',
  email: '',
  phone: '',
  website: '',
  contactPerson: '',
  description: '',
  isActive: true,
})

const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')

function validateForm() {
  if (!form.code.trim()) return 'Mã tổ chức là bắt buộc'
  if (!form.name.trim()) return 'Tên tổ chức là bắt buộc'
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    return 'Email không đúng định dạng'
  return ''
}

function normalizePayload(): OrganizationRequest {
  return {
    code: form.code.trim(),
    name: form.name.trim(),
    parentId: form.parentId || null,
    region: form.region?.trim() || null,
    country: form.country?.trim() || null,
    address: form.address?.trim() || null,
    email: form.email?.trim() || null,
    phone: form.phone?.trim() || null,
    website: form.website?.trim() || null,
    contactPerson: form.contactPerson?.trim() || null,
    description: form.description?.trim() || null,
    isActive: form.isActive,
  }
}

async function loadOrganization() {
  if (isNew.value) return

  loading.value = true
  errorMessage.value = ''

  try {
    const data = await organizationApi.getOrganization(organizationId.value)
    loadedType.value = data.type ?? 'INTERNAL'
    form.code = data.code ?? ''
    form.name = data.name ?? ''
    form.parentId = data.parentId ?? null
    form.region = data.region ?? ''
    form.country = data.country ?? ''
    form.address = data.address ?? ''
    form.email = data.email ?? ''
    form.phone = data.phone ?? ''
    form.website = data.website ?? ''
    form.contactPerson = data.contactPerson ?? ''
    form.description = data.description ?? ''
    form.isActive = data.isActive ?? true
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Không tải được thông tin tổ chức'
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
      await organizationApi.createOrganization(type.value, normalizePayload())
      await router.push(`/organizations/${isInternal.value ? 'internal' : 'external'}`)
    } else {
      await organizationApi.updateOrganization(organizationId.value, normalizePayload())
      await router.push(`/organizations/${organizationId.value}`)
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Không lưu được tổ chức'
  } finally {
    saving.value = false
  }
}

onMounted(loadOrganization)
</script>

<template>
  <main class="page narrow">
    <div class="page-header">
      <div>
        <p class="eyebrow">Danh mục tổ chức</p>
        <h1>{{ pageTitle }}</h1>
      </div>
      <RouterLink class="button" :to="`/organizations/${isInternal ? 'internal' : 'external'}`">
        Quay lại
      </RouterLink>
    </div>

    <p v-if="errorMessage" class="alert error">{{ errorMessage }}</p>
    <p v-if="loading" class="alert">Đang tải dữ liệu...</p>

    <form class="form-grid" @submit.prevent="submitForm">
      <label>
        Mã tổ chức *
        <input v-model="form.code" :disabled="isView || loading" />
      </label>
      <label>
        Tên tổ chức *
        <input v-model="form.name" :disabled="isView || loading" />
      </label>
      <label v-if="isInternal">
        ID tổ chức cấp trên
        <input v-model.number="form.parentId" type="number" :disabled="isView || loading" />
      </label>
      <label>
        Vùng
        <input v-model="form.region" :disabled="isView || loading" />
      </label>
      <label>
        Quốc gia
        <input v-model="form.country" :disabled="isView || loading" />
      </label>
      <label>
        Email
        <input v-model="form.email" type="email" :disabled="isView || loading" />
      </label>
      <label>
        Điện thoại
        <input v-model="form.phone" :disabled="isView || loading" />
      </label>
      <label>
        Website
        <input v-model="form.website" :disabled="isView || loading" />
      </label>
      <label>
        Người liên hệ
        <input v-model="form.contactPerson" :disabled="isView || loading" />
      </label>
      <label class="full">
        Địa chỉ
        <input v-model="form.address" :disabled="isView || loading" />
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
          :to="`/organizations/${organizationId}/edit`"
        >
          Sửa tổ chức
        </RouterLink>
        <button v-else class="button primary" type="submit" :disabled="saving || loading">
          {{ saving ? 'Đang lưu...' : 'Lưu' }}
        </button>
      </div>
    </form>
  </main>
</template>

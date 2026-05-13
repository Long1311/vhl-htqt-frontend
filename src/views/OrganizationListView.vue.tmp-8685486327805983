<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { organizationApi } from '@/api/organizationApi'
import type { Organization, OrganizationType } from '@/types/organization'

const route = useRoute()

const type = computed<OrganizationType>(
  () => (route.meta.organizationType as OrganizationType) ?? 'INTERNAL',
)
const isInternal = computed(() => type.value === 'INTERNAL')
const title = computed(() => (isInternal.value ? 'Tổ chức trong VHL' : 'Tổ chức đối tác ngoài VHL'))

const organizations = ref<Organization[]>([])
const keyword = ref('')
const searchText = ref('')
const page = ref(0)
const size = ref(10)
const totalPages = ref(0)
const totalElements = ref(0)
const loading = ref(false)
const errorMessage = ref('')

async function loadOrganizations() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await organizationApi.listOrganizations(type.value, {
      keyword: keyword.value.trim(),
      page: page.value,
      size: size.value,
    })
    organizations.value = response.content
    page.value = response.page
    size.value = response.size
    totalPages.value = response.totalPages
    totalElements.value = response.totalElements
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Không tải được danh sách tổ chức'
  } finally {
    loading.value = false
  }
}

function submitSearch() {
  keyword.value = searchText.value
  page.value = 0
  void loadOrganizations()
}

function changePage(nextPage: number) {
  page.value = nextPage
  void loadOrganizations()
}

async function deleteOrganization(organization: Organization) {
  if (!confirm(`Bạn có chắc muốn xóa tổ chức "${organization.name}"?`)) {
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    await organizationApi.deleteOrganization(organization.id)
    if (organizations.value.length === 1 && page.value > 0) {
      page.value -= 1
    }
    await loadOrganizations()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Không xóa được tổ chức'
  } finally {
    loading.value = false
  }
}

watch(type, () => {
  searchText.value = ''
  keyword.value = ''
  page.value = 0
  void loadOrganizations()
})

onMounted(loadOrganizations)
</script>

<template>
  <main class="page">
    <div class="page-header">
      <div>
        <p class="eyebrow">Danh mục tổ chức</p>
        <h1>{{ title }}</h1>
      </div>
      <RouterLink
        class="button primary"
        :to="`/organizations/${isInternal ? 'internal' : 'external'}/new`"
      >
        Thêm tổ chức
      </RouterLink>
    </div>

    <form class="toolbar" @submit.prevent="submitSearch">
      <input v-model="searchText" type="search" placeholder="Tìm theo mã hoặc tên tổ chức" />
      <button class="button" type="submit">Tìm kiếm</button>
    </form>

    <p v-if="errorMessage" class="alert error">{{ errorMessage }}</p>

    <div class="table-wrap">
      <table>
        <thead>
          <tr v-if="isInternal">
            <th>Mã</th>
            <th>Tên tổ chức</th>
            <th>Cấp trên</th>
            <th>Mô tả</th>
            <th>Trạng thái</th>
            <th class="actions">Thao tác</th>
          </tr>
          <tr v-else>
            <th>Mã</th>
            <th>Tên đối tác</th>
            <th>Vùng</th>
            <th>Quốc gia</th>
            <th>Liên hệ</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Website</th>
            <th>Trạng thái</th>
            <th class="actions">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="isInternal ? 6 : 10" class="state-cell">Đang tải dữ liệu...</td>
          </tr>
          <tr v-else-if="organizations.length === 0">
            <td :colspan="isInternal ? 6 : 10" class="state-cell">Chưa có tổ chức phù hợp.</td>
          </tr>
          <tr v-for="organization in organizations" v-else :key="organization.id">
            <td>{{ organization.code }}</td>
            <td>{{ organization.name }}</td>
            <template v-if="isInternal">
              <td>{{ organization.parentName || '-' }}</td>
              <td>{{ organization.description || '-' }}</td>
              <td>
                <span class="badge" :class="{ muted: !organization.isActive }">
                  {{ organization.isActive ? 'Hoạt động' : 'Ngừng' }}
                </span>
              </td>
            </template>
            <template v-else>
              <td>{{ organization.region || '-' }}</td>
              <td>{{ organization.country || '-' }}</td>
              <td>{{ organization.contactPerson || '-' }}</td>
              <td>{{ organization.email || '-' }}</td>
              <td>{{ organization.phone || '-' }}</td>
              <td>
                <a
                  v-if="organization.website"
                  :href="organization.website"
                  target="_blank"
                  rel="noreferrer"
                >
                  {{ organization.website }}
                </a>
                <span v-else>-</span>
              </td>
              <td>
                <span class="badge" :class="{ muted: !organization.isActive }">
                  {{ organization.isActive ? 'Hoạt động' : 'Ngừng' }}
                </span>
              </td>
            </template>
            <td class="actions">
              <RouterLink :to="`/organizations/${organization.id}`">Xem</RouterLink>
              <RouterLink :to="`/organizations/${organization.id}/edit`">Sửa</RouterLink>
              <RouterLink v-if="isInternal" :to="`/organizations/${organization.id}/members`">
                Thành viên
              </RouterLink>
              <button class="link danger" type="button" @click="deleteOrganization(organization)">
                Xóa
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination">
      <span>Tổng {{ totalElements }} bản ghi</span>
      <div>
        <button
          class="button"
          type="button"
          :disabled="page === 0 || loading"
          @click="changePage(page - 1)"
        >
          Trước
        </button>
        <span>Trang {{ totalPages === 0 ? 0 : page + 1 }} / {{ totalPages }}</span>
        <button
          class="button"
          type="button"
          :disabled="page + 1 >= totalPages || loading"
          @click="changePage(page + 1)"
        >
          Sau
        </button>
      </div>
    </div>
  </main>
</template>

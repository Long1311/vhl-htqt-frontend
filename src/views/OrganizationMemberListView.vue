<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { organizationApi } from '@/api/organizationApi'
import type { Organization, OrganizationMember } from '@/types/organization'

const route = useRoute()
const organizationId = Number(route.params.organizationId)

const organization = ref<Organization | null>(null)
const members = ref<OrganizationMember[]>([])
const keyword = ref('')
const searchText = ref('')
const page = ref(0)
const size = ref(10)
const totalPages = ref(0)
const totalElements = ref(0)
const loading = ref(false)
const errorMessage = ref('')

async function loadMembers() {
  loading.value = true
  errorMessage.value = ''

  try {
    const [organizationData, memberPage] = await Promise.all([
      organizationApi.getOrganization(organizationId),
      organizationApi.listMembers(organizationId, {
        keyword: keyword.value.trim(),
        page: page.value,
        size: size.value,
      }),
    ])
    organization.value = organizationData
    members.value = memberPage.content
    page.value = memberPage.page
    size.value = memberPage.size
    totalPages.value = memberPage.totalPages
    totalElements.value = memberPage.totalElements
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Không tải được danh sách thành viên'
  } finally {
    loading.value = false
  }
}

function submitSearch() {
  keyword.value = searchText.value
  page.value = 0
  void loadMembers()
}

function changePage(nextPage: number) {
  page.value = nextPage
  void loadMembers()
}

async function deleteMember(member: OrganizationMember) {
  if (!confirm(`Bạn có chắc muốn xóa thành viên "${member.fullName}"?`)) {
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    await organizationApi.deleteMember(organizationId, member.id)
    if (members.value.length === 1 && page.value > 0) {
      page.value -= 1
    }
    await loadMembers()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Không xóa được thành viên'
  } finally {
    loading.value = false
  }
}

onMounted(loadMembers)
</script>

<template>
  <main class="page">
    <div class="page-header">
      <div>
        <p class="eyebrow">Thành viên tổ chức</p>
        <h1>{{ organization?.name || `Tổ chức #${organizationId}` }}</h1>
      </div>
      <div class="header-actions">
        <RouterLink class="button" to="/organizations/internal">Danh sách tổ chức</RouterLink>
        <RouterLink class="button primary" :to="`/organizations/${organizationId}/members/new`">
          Thêm thành viên
        </RouterLink>
      </div>
    </div>

    <form class="toolbar" @submit.prevent="submitSearch">
      <input v-model="searchText" type="search" placeholder="Tìm theo tên, email hoặc chức vụ" />
      <button class="button" type="submit">Tìm kiếm</button>
    </form>

    <p v-if="errorMessage" class="alert error">{{ errorMessage }}</p>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Họ tên</th>
            <th>Chức vụ</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Mô tả</th>
            <th>Trạng thái</th>
            <th class="actions">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="7" class="state-cell">Đang tải dữ liệu...</td>
          </tr>
          <tr v-else-if="members.length === 0">
            <td colspan="7" class="state-cell">Chưa có thành viên phù hợp.</td>
          </tr>
          <tr v-for="member in members" v-else :key="member.id">
            <td>{{ member.fullName }}</td>
            <td>{{ member.position || '-' }}</td>
            <td>{{ member.email || '-' }}</td>
            <td>{{ member.phone || '-' }}</td>
            <td>{{ member.description || '-' }}</td>
            <td>
              <span class="badge" :class="{ muted: !member.isActive }">
                {{ member.isActive ? 'Hoạt động' : 'Ngừng' }}
              </span>
            </td>
            <td class="actions">
              <RouterLink :to="`/organizations/${organizationId}/members/${member.id}`"
                >Xem</RouterLink
              >
              <RouterLink :to="`/organizations/${organizationId}/members/${member.id}/edit`"
                >Sửa</RouterLink
              >
              <button class="link danger" type="button" @click="deleteMember(member)">Xóa</button>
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

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useDelegationStore, type DelegationStatus } from '@/stores/delegationStore'

const router = useRouter()
const store = useDelegationStore()

const filters = reactive({
  keyword: '',
  status: '',
  year: '2025',
})

const currentPage = ref(1)
const pageSize = 10

const statusOptions: DelegationStatus[] = [
  'Tạo mới',
  'Chờ duyệt - Lãnh đạo đơn vị',
  'Phê duyệt - Lãnh đạo đơn vị',
  'Từ chối - Lãnh đạo đơn vị',
  'Chờ xử lý - HC Ban HTQT',
  'Đã duyệt - HC Ban HTQT',
  'Chờ xử lý - LĐ Ban HTQT',
  'Đã duyệt - LĐ Ban HTQT',
]

const filteredDelegations = computed(() => {
  const keyword = filters.keyword.trim().toLowerCase()

  return store.delegations.filter((item) => {
    const matchKeyword =
      !keyword ||
      item.code.toLowerCase().includes(keyword) ||
      item.agencyName.toLowerCase().includes(keyword) ||
      item.country.toLowerCase().includes(keyword)

    return matchKeyword && (!filters.status || item.status === filters.status)
  })
})

const pageCount = computed(() => Math.max(1, Math.ceil(filteredDelegations.value.length / pageSize)))

const paginatedDelegations = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredDelegations.value.slice(start, start + pageSize)
})

const search = async () => {
  currentPage.value = 1
  await store.load(filters)
}

const clearFilters = async () => {
  filters.keyword = ''
  filters.status = ''
  filters.year = '2025'
  await search()
}

const removeDelegation = async (id: number) => {
  await store.remove(id)
}

const statusClass = (status: DelegationStatus) => {
  if (status.includes('Từ chối')) return 'is-rejected'
  if (status.includes('Chờ')) return 'is-waiting'
  if (status.includes('duyệt') || status.includes('xử lý')) return 'is-approved'
  return 'is-draft'
}

onMounted(() => {
  void store.load(filters)
})
</script>

<template>
  <section class="list-page">
    <div class="breadcrumb">
      <span>Quản lý kế hoạch đối ngoại</span>
      <span>›</span>
      <strong>Danh sách đoàn vào</strong>
    </div>

    <div class="page-title-row">
      <div>
        <h1>Danh sách đoàn vào</h1>
        <p>Mặc định hiển thị các hồ sơ đoàn vào trong năm đang chọn.</p>
      </div>

      <button class="primary-button" type="button" @click="router.push('/delegations/new')">
        + Thêm mới
      </button>
    </div>

    <section class="filter-card">
      <label>
        <span>Tìm kiếm</span>
        <input v-model="filters.keyword" placeholder="Mã đoàn, tên cơ quan hoặc nước" @keyup.enter="search" />
      </label>

      <label>
        <span>Trạng thái</span>
        <select v-model="filters.status">
          <option value="">Tất cả</option>
          <option v-for="status in statusOptions" :key="status" :value="status">{{ status }}</option>
        </select>
      </label>

      <label>
        <span>Năm</span>
        <select v-model="filters.year">
          <option>2025</option>
          <option>2026</option>
        </select>
      </label>

      <div class="filter-actions">
        <button class="primary-button" type="button" @click="search">Tìm kiếm</button>
        <button class="ghost-button" type="button" @click="clearFilters">Đặt lại</button>
      </div>
    </section>

    <section class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Mã đoàn</th>
              <th>Tên cơ quan đến làm việc</th>
              <th>Nước</th>
              <th>Thời gian làm việc</th>
              <th>Số khách</th>
              <th>Đơn vị thực hiện</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(delegation, index) in paginatedDelegations" :key="delegation.id">
              <td>{{ (currentPage - 1) * pageSize + index + 1 }}</td>
              <td>
                <strong class="code-link" @click="router.push(`/delegations/${delegation.id}`)">
                  {{ delegation.code }}
                </strong>
              </td>
              <td>{{ delegation.agencyName }}</td>
              <td>{{ delegation.country }}</td>
              <td>{{ delegation.startDate }} - {{ delegation.endDate }}</td>
              <td>{{ delegation.guestCount }}</td>
              <td>{{ delegation.executingUnit }}</td>
              <td>
                <span class="status-pill" :class="statusClass(delegation.status)">
                  {{ delegation.status }}
                </span>
              </td>
              <td>
                <div class="row-actions">
                  <button type="button" title="Xem" @click="router.push(`/delegations/${delegation.id}`)">
                    ◎
                  </button>
                  <button type="button" title="Sửa" @click="router.push(`/delegations/${delegation.id}/edit`)">
                    ✎
                  </button>
                  <button type="button" title="Xóa" @click="removeDelegation(delegation.id)">×</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="table-footer">
        <span>Hiển thị {{ paginatedDelegations.length }} / {{ filteredDelegations.length }} hồ sơ</span>
        <div class="pagination">
          <button type="button" :disabled="currentPage === 1" @click="currentPage--">‹</button>
          <strong>{{ currentPage }}</strong>
          <button type="button" :disabled="currentPage === pageCount" @click="currentPage++">›</button>
        </div>
      </footer>
    </section>
  </section>
</template>

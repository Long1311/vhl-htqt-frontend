<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import {
  useDelegationStore,
  type Attachment,
  type DelegationDraft,
  type DelegationStatus,
} from '@/stores/delegationStore'

const props = withDefaults(
  defineProps<{
    mode?: 'create' | 'edit' | 'detail'
    id?: number
  }>(),
  { mode: 'create' },
)

const router = useRouter()
const store = useDelegationStore()
const delegation = computed(() => (props.id ? store.findById(props.id) : undefined))
const isDetail = computed(() => props.mode === 'detail')
const isEdit = computed(() => props.mode === 'edit')
const pageTitle = computed(() => {
  if (isDetail.value) return 'Xem chi tiết đoàn vào'
  return isEdit.value ? 'Chỉnh sửa hồ sơ đoàn vào' : 'Thêm mới đoàn vào'
})

const blank = store.createDraft()
const form = reactive<DelegationDraft>({ ...blank, members: [...blank.members] })
const selectedMemberIds = ref<number[]>([])
const fundingFileInput = ref<HTMLInputElement>()
const modal = reactive({
  open: false,
  type: '' as 'approve' | 'reject' | 'submit-leader' | 'submit-htqt' | 'recall' | '',
  title: '',
  primary: '',
  note: '',
})

watch(
  delegation,
  (value) => {
    if (!value) return
    Object.assign(form, {
      ...value,
      members: value.members.map((member) => ({ ...member, files: [...member.files] })),
      unitFiles: [...value.unitFiles],
      htqtFiles: [...value.htqtFiles],
      history: undefined,
      creator: undefined,
      createdAt: undefined,
    })
  },
  { immediate: true },
)

const allMembersSelected = computed(
  () => form.members.length > 0 && selectedMemberIds.value.length === form.members.length,
)

const canEdit = computed(() => !isDetail.value)
const detailSections = computed(() => {
  if (form.status === 'Từ chối - Lãnh đạo đơn vị') return ['Thông tin chung', 'Danh sách thành viên đoàn', 'Hồ sơ Thẩm định & Hội thảo', 'Lịch sử xử lý']
  if (form.htqtFiles.length > 0) return ['Thông tin chung', 'Danh sách thành viên đoàn', 'File đính kèm - Đơn vị', 'File đính kèm - Ban HTQT', 'Lịch sử xử lý']
  return ['Thông tin chung', 'Danh sách thành viên đoàn', 'File đính kèm - Đơn vị', 'Lịch sử xử lý']
})

const toggleAllMembers = () => {
  selectedMemberIds.value = allMembersSelected.value ? [] : form.members.map((member) => member.id)
}

const addMember = () => {
  const nextId = Math.max(0, ...form.members.map((member) => member.id)) + 1
  form.members.push({
    id: nextId,
    fullName: '',
    gender: '',
    birthDate: '',
    originalNationality: '',
    currentNationality: '',
    passportNumber: '',
    workplace: '',
    position: '',
    stayPeriod: '',
    agency: '',
    files: [],
  })
}

const deleteMember = (id: number) => {
  form.members = form.members.filter((member) => member.id !== id)
  selectedMemberIds.value = selectedMemberIds.value.filter((item) => item !== id)
}

const validateFile = (file: File) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
  ]

  if (file.size > 10 * 1024 * 1024) {
    throw new Error('File vượt quá dung lượng 10MB')
  }

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Chỉ hỗ trợ PDF, DOC, DOCX, JPG, PNG')
  }
}

const removeAttachment = (target: 'unitFiles' | 'htqtFiles', fileId: number) => {
  form[target] = form[target].filter((item) => item.id !== fileId)
}

const uploadAttachment = async (event: Event, target: 'unitFiles' | 'htqtFiles') => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  validateFile(file)
  form[target].push(await store.uploadFile(file))
}

const uploadFundingFile = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  validateFile(file)
  form.fundingFile = await store.uploadFile(file)
}

const save = async () => {
  const id = await store.save(form, props.id)
  void router.push(`/delegations/${id}`)
}

type ModalAction = Exclude<typeof modal.type, ''>

const openModal = (type: ModalAction) => {
  const config = {
    approve: ['Xác nhận phê duyệt hồ sơ', 'Xác nhận'],
    reject: ['Xác nhận từ chối hồ sơ', 'Xác nhận'],
    'submit-leader': ['Trình lãnh đạo đơn vị', 'Gửi'],
    'submit-htqt': ['Gửi Ban HTQT', 'Gửi'],
    recall: ['Thu hồi yêu cầu', 'Thu hồi'],
  } satisfies Record<ModalAction, [string, string]>

  modal.type = type
  modal.title = config[type][0]
  modal.primary = config[type][1]
  modal.note = ''
  modal.open = true
}

const applyModalAction = async () => {
  if (!props.id || !modal.type) return

  const map = {
    approve: ['Phê duyệt - Lãnh đạo đơn vị', 'Phê duyệt'],
    reject: ['Từ chối - Lãnh đạo đơn vị', 'Từ chối'],
    'submit-leader': ['Chờ duyệt - Lãnh đạo đơn vị', 'Trình lãnh đạo'],
    'submit-htqt': ['Chờ xử lý - HC Ban HTQT', 'Gửi Ban HTQT'],
    recall: ['Tạo mới', 'Thu hồi'],
  } satisfies Record<ModalAction, [DelegationStatus, string]>

  const [status, action] = map[modal.type as ModalAction]
  await store.changeStatus(props.id, status, modal.note, action)
  modal.open = false
}

const deleteDelegation = async () => {
  if (!props.id) return
  await store.remove(props.id)
  void router.push('/delegations')
}

const availableActions = computed(() => {
  if (!isDetail.value || !delegation.value) return []

  const status = delegation.value.status
  if (status === 'Tạo mới') return ['edit', 'submit-leader', 'delete']
  if (status === 'Chờ duyệt - Lãnh đạo đơn vị') return ['reject', 'approve', 'recall']
  if (status === 'Phê duyệt - Lãnh đạo đơn vị') return ['submit-htqt']
  if (status === 'Từ chối - Lãnh đạo đơn vị') return ['edit', 'submit-leader']
  if (status === 'Đã duyệt - HC Ban HTQT') return ['submit-leader']
  return ['recall']
})

const history = computed(() => delegation.value?.history ?? [])

const fileLabel = (file?: Attachment) => file?.name ?? 'Dự toán chi tiết kinh phí - 09.2025.pdf'

onMounted(() => {
  if (props.id) void store.loadOne(props.id)
})
</script>

<template>
  <section class="form-page">
    <div class="breadcrumb">
      <span>Quản lý kế hoạch đối ngoại</span>
      <span>›</span>
      <strong>{{ pageTitle }}</strong>
    </div>

    <div class="page-title-row">
      <div class="title-inline">
        <button class="back-button" type="button" @click="router.back()">←</button>
        <h1>{{ pageTitle }}</h1>
      </div>

      <div class="title-actions">
        <template v-if="!isDetail">
          <button class="secondary-button" type="button" @click="router.push('/delegations')">Hủy</button>
          <button class="primary-button" type="button" @click="save">Lưu</button>
        </template>

        <template v-else>
          <button v-if="availableActions.includes('edit')" class="dark-button" type="button" @click="router.push(`/delegations/${props.id}/edit`)">
            Chỉnh sửa
          </button>
          <button v-if="availableActions.includes('delete')" class="danger-button" type="button" @click="deleteDelegation">
            Xóa
          </button>
          <button v-if="availableActions.includes('recall')" class="primary-button" type="button" @click="openModal('recall')">
            Thu hồi
          </button>
          <button v-if="availableActions.includes('submit-leader')" class="primary-button" type="button" @click="openModal('submit-leader')">
            ▷ Trình lãnh đạo
          </button>
          <button v-if="availableActions.includes('submit-htqt')" class="primary-button" type="button" @click="openModal('submit-htqt')">
            ► Gửi ban HTQT
          </button>
          <button v-if="availableActions.includes('reject')" class="danger-button" type="button" @click="openModal('reject')">
            × Từ chối
          </button>
          <button v-if="availableActions.includes('approve')" class="primary-button" type="button" @click="openModal('approve')">
            ✓ Duyệt
          </button>
        </template>
      </div>
    </div>

    <div v-if="isDetail" class="process-banner">
      <span class="document-icon">▧</span>
      <div>
        <span>Trạng thái:</span>
        <strong>{{ form.status }}</strong>
      </div>
      <div>
        <span>Thực hiện:</span>
        <strong>{{ form.currentHandler }} - {{ form.currentRole }}</strong>
      </div>
      <div class="process-time">◷ 15:00 13/12/2025</div>
      <label>
        <span>Nội dung:</span>
        <input v-model="form.processNote" readonly />
      </label>
    </div>

    <section class="section-card">
      <header class="section-header">
        <div><span>1</span><h2>Thông tin chung</h2></div>
        <button v-if="isDetail" class="link-button" type="button">▣ Xuất đề án</button>
        <button class="collapse-button" type="button">⌃</button>
      </header>

      <div v-if="isDetail" class="detail-grid">
        <div>
          <p>Đơn vị tạo:</p><strong>{{ form.unit }}</strong>
          <p>Mã đoàn:</p><strong>{{ form.code }}</strong>
          <p>Tên cơ quan đến làm việc:</p><strong>{{ form.agencyName }}</strong>
          <p>Cơ quan chủ trì đón:</p><strong>{{ form.hostAgency }}</strong>
          <p>Từ ngày - Đến ngày:</p><strong>{{ form.startDate }} - {{ form.endDate }}</strong>
          <p>Cấp trưởng đoàn</p><strong>{{ form.leaderLevel }}</strong>
          <p>Kinh phí thực hiện: ◎</p><strong>{{ form.funding }}</strong>
          <div class="inline-file">▤ {{ fileLabel(form.fundingFile) }} <small>{{ form.fundingFile?.size }}</small></div>
          <p>Nội dung làm việc:</p><strong>{{ form.workContent }}</strong>
        </div>
        <div>
          <p>Người tạo:</p><strong>{{ delegation?.creator }}</strong>
          <p>Thời gian tạo:</p><strong>{{ delegation?.createdAt }}</strong>
          <p>Phân loại kế hoạch:</p><strong>{{ form.planType }}</strong>
          <p>Nước</p><strong>{{ form.country }}</strong>
          <p>Đơn vị thực hiện</p><strong>{{ form.executingUnit }}</strong>
          <p>Số lượng khách vào:</p><strong>{{ form.guestCount }}</strong>
          <p>Địa điểm đến làm việc:</p><strong>{{ form.workLocation }}</strong>
          <p>Chi phí cụ thể:</p><strong>{{ form.costDetail }}</strong>
          <p>Mục đích đón đoàn vào:</p><strong>{{ form.purpose }}</strong>
        </div>
      </div>

      <div v-else class="form-grid">
        <label><span>Mã đoàn <b>*</b></span><input v-model="form.code" :readonly="isEdit" /></label>
        <label><span>Phân loại kế hoạch <b>*</b></span><select v-model="form.planType"><option value="">Chọn phân loại kế hoạch</option><option>Trong kế hoạch</option><option>Ngoài kế hoạch</option></select></label>
        <label><span>Tên cơ quan đến làm việc <b>*</b></span><input v-model="form.agencyName" placeholder="Nhập tên cơ quan đến làm việc" /></label>
        <label><span>Nước <b>*</b></span><input v-model="form.country" placeholder="Nhập tên nước" /></label>
        <label><span>Cơ quan chủ trì đón <b>*</b></span><select v-model="form.hostAgency"><option value="">Chọn cơ quan chủ trì đón</option><option>Viện Hàn Lâm Khoa học và Xã hội Việt Nam</option></select></label>
        <label><span>Đơn vị thực hiện <b>*</b></span><select v-model="form.executingUnit"><option value="">Nhập tên đơn vị thực hiện</option><option>Viện kinh tế khoa học và thủy lợi Việt Nam</option></select></label>
        <div class="split-fields">
          <label><span>Từ ngày <b>*</b></span><input v-model="form.startDate" placeholder="Nhập thời gian làm việc từ ngày" /></label>
          <label><span>Đến ngày <b>*</b></span><input v-model="form.endDate" placeholder="Nhập thời gian làm việc đến ngày" /></label>
        </div>
        <label><span>Số lượng khách vào <b>*</b></span><input v-model="form.guestCount" placeholder="Nhập số lượng khách vào" /></label>
        <label><span>Cấp trưởng đoàn <b>*</b></span><input v-model="form.leaderLevel" placeholder="Nhập tên cấp trưởng đoàn" /></label>
        <label><span>Địa điểm làm việc <b>*</b></span><input v-model="form.workLocation" /></label>
        <label>
          <span>Kinh phí thực hiện <b>*</b></span>
          <div class="file-input-row">
            <input v-model="form.funding" placeholder="Nhập kinh phí thực hiện" />
            <button type="button" @click="fundingFileInput?.click()">Upload file ⇧</button>
            <input
              ref="fundingFileInput"
              class="sr-only"
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              @change="uploadFundingFile"
            />
          </div>
          <small v-if="form.fundingFile" class="selected-file">▤ {{ form.fundingFile.name }} - {{ form.fundingFile.size }}</small>
        </label>
        <label><span>Chi phí cụ thể <b>*</b></span><select v-model="form.costDetail"><option value="">Chọn chi phí cụ thể</option><option>Ngân sách nhà nước: 10.000.000 VNĐ</option><option>Đơn vị tài trợ</option></select></label>
        <label><span>Nội dung làm việc <b>*</b></span><input v-model="form.workContent" placeholder="Nhập nội dung làm việc" /></label>
        <label><span>Mục đích đoàn vào <b>*</b></span><select v-model="form.purpose"><option value="">Chọn mục đích đoàn vào</option><option>Viện kinh tế khoa học và thủy lợi Việt Nam</option><option>Hợp tác nghiên cứu</option></select></label>
      </div>
    </section>

    <section class="section-card">
      <header class="section-header">
        <div><span>2</span><h2>Danh sách thành viên đoàn</h2></div>
        <button v-if="canEdit" class="link-button" type="button" @click="addMember">⊕ Thêm mới</button>
        <button class="collapse-button" type="button">⌃</button>
      </header>

      <div v-if="form.status === 'Từ chối - Lãnh đạo đơn vị' && isDetail" class="member-cards">
        <article v-for="member in form.members.slice(0, 2)" :key="member.id" class="member-card">
          <h3>Thành viên #{{ member.id }}</h3>
          <div><span>Họ và tên <b>*</b></span><strong>{{ member.fullName || 'Đoàn Mai Chi' }}</strong></div>
          <div><span>Chức vụ <b>*</b></span><strong>Giám đốc trung tâm</strong></div>
          <div><span>Cơ quan làm việc</span><strong>{{ member.agency }}</strong></div>
          <div class="file-list compact">
            <div v-for="file in member.files" :key="file.id" class="file-row">▤ {{ file.name }} <small>◎</small></div>
          </div>
        </article>
      </div>

      <div v-else class="table-scroll member-table">
        <table>
          <thead>
            <tr>
              <th v-if="canEdit" class="check-col"><input type="checkbox" :checked="allMembersSelected" @change="toggleAllMembers" /></th>
              <th>Họ và tên</th><th>Giới tính</th><th>Ngày tháng năm sinh</th><th>Quốc tịch gốc</th><th>Quốc tịch hiện nay</th><th>Số hộ chiếu</th><th>Nghề nghiệp nơi làm việc</th><th>Chức danh trong đoàn</th><th>Ngày xuất nhập cảnh</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="member in form.members" :key="member.id">
              <td v-if="canEdit" class="check-col"><input v-model="selectedMemberIds" type="checkbox" :value="member.id" /></td>
              <td><input v-model="member.fullName" :readonly="!canEdit" /></td>
              <td><input v-model="member.gender" :readonly="!canEdit" /></td>
              <td><input v-model="member.birthDate" :readonly="!canEdit" /></td>
              <td><input v-model="member.originalNationality" :readonly="!canEdit" /></td>
              <td><input v-model="member.currentNationality" :readonly="!canEdit" /></td>
              <td><input v-model="member.passportNumber" :readonly="!canEdit" /></td>
              <td><input v-model="member.workplace" :readonly="!canEdit" /></td>
              <td><input v-model="member.position" :readonly="!canEdit" /></td>
              <td><input v-model="member.stayPeriod" :readonly="!canEdit" /></td>
              <td><div class="row-actions"><button type="button">◎</button><button v-if="canEdit" type="button">✎</button><button v-if="canEdit" type="button" @click="deleteMember(member.id)">⌫</button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="table-footer"><div></div><div class="pagination"><span>«</span><span>‹</span><span>1</span><strong>2</strong><span>3</span><span>...</span><span>10</span><span>›</span><span>»</span></div></footer>
    </section>

    <section v-for="(section, index) in detailSections.slice(2)" :key="section" class="section-card">
      <header class="section-header">
        <div><span>{{ index + 3 }}</span><h2>{{ section }}</h2></div>
        <button class="collapse-button" type="button">⌃</button>
      </header>

      <div v-if="section.includes('File') || section.includes('Hồ sơ')" class="attachment-panel">
        <label v-if="canEdit || section.includes('Ban HTQT')" class="upload-button">
          Upload file ⇧
          <input
            class="sr-only"
            type="file"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            @change="uploadAttachment($event, section.includes('Ban') ? 'htqtFiles' : 'unitFiles')"
          />
        </label>
        <em>Tải lên hồ sơ thẩm định PDF, DOC, DOCX (Max 10MB)</em>
        <div class="drop-zone">
          <div class="file-list">
            <div v-for="item in (section.includes('Ban') ? form.htqtFiles : form.unitFiles)" :key="item.id" class="file-row">
              <span>▤ {{ item.name }}<small>{{ item.size }}</small></span>
              <button v-if="canEdit || section.includes('Ban')" type="button" @click="removeAttachment(section.includes('Ban') ? 'htqtFiles' : 'unitFiles', item.id)">⌫ Xóa</button>
              <button v-else type="button">◎ xem chi tiết</button>
            </div>
            <span v-if="(section.includes('Ban') ? form.htqtFiles : form.unitFiles).length === 0">Chưa có hồ sơ nào</span>
          </div>
        </div>
        <label class="conference-field"><span>Hội thảo đoàn vào tham dự <b>*</b></span><input v-model="form.conference" :readonly="isDetail" placeholder="Chọn hội thảo đoàn vào tham dự" /><small>Xem chi tiết hội thảo →</small></label>
      </div>

      <div v-else class="history-list">
        <article v-for="item in history" :key="item.id">
          <div><strong>{{ item.actor }}</strong><small>{{ item.role }}</small></div>
          <div><strong>{{ item.action }}</strong><small>{{ item.note }}</small></div>
          <time>{{ item.time }}</time>
        </article>
      </div>
    </section>

    <div v-if="modal.open" class="modal-backdrop">
      <section class="confirm-modal">
        <div class="modal-title" :class="{ reject: modal.type === 'reject' }">
          <span>{{ modal.type === 'reject' ? '×' : modal.type === 'submit-leader' || modal.type === 'submit-htqt' ? '▰' : '✓' }}</span>
          <h2>{{ modal.title }}</h2>
        </div>
        <label v-if="modal.type === 'submit-leader' || modal.type === 'submit-htqt'">
          <span>Chọn lãnh đạo đơn vị<b>*</b></span>
          <select><option>Nguyễn Văn B</option><option>Nguyễn Văn C</option></select>
        </label>
        <label>
          <span>{{ modal.type === 'reject' ? 'Nội dung từ chối' : modal.type === 'approve' ? 'Nội dung phê duyệt' : 'Ghi chú' }}<b v-if="modal.type === 'reject'">*</b></span>
          <textarea v-model="modal.note"></textarea>
        </label>
        <footer>
          <button class="secondary-button" type="button" @click="modal.open = false">Hủy</button>
          <button class="primary-button" :class="{ danger: modal.type === 'reject' }" type="button" @click="applyModalAction">{{ modal.primary }}</button>
        </footer>
      </section>
    </div>
  </section>
</template>

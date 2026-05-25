import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { delegationApi, hasDelegationBackend } from '@/services/delegationApi'

export type DelegationStatus =
  | 'Tạo mới'
  | 'Chờ duyệt - Lãnh đạo đơn vị'
  | 'Phê duyệt - Lãnh đạo đơn vị'
  | 'Từ chối - Lãnh đạo đơn vị'
  | 'Chờ xử lý - HC Ban HTQT'
  | 'Đã duyệt - HC Ban HTQT'
  | 'Từ chối - HC Ban HTQT'
  | 'Chờ xử lý - LĐ Ban HTQT'
  | 'Chờ xử lý - Chuyên viên Ban HTQT'
  | 'Đã xử lý - Chuyên viên Ban HTQT'
  | 'Đã duyệt - LĐ Ban HTQT'
  | 'Từ chối - LĐ Ban HTQT'

export interface DelegationMember {
  id: number
  fullName: string
  gender: string
  birthDate: string
  originalNationality: string
  currentNationality: string
  passportNumber: string
  workplace: string
  position: string
  stayPeriod: string
  agency?: string
  files: Attachment[]
}

export interface Attachment {
  id: number
  name: string
  size: string
  url?: string
}

export interface HistoryItem {
  id: number
  actor: string
  role: string
  action: string
  note: string
  time: string
}

export interface Delegation {
  id: number
  code: string
  unit: string
  agencyName: string
  hostAgency: string
  startDate: string
  endDate: string
  province: string
  funding: string
  fundingFile?: Attachment
  workContent: string
  planType: string
  country: string
  executingUnit: string
  guestCount: string
  workLocation: string
  costDetail: string
  purpose: string
  leaderLevel: string
  conference: string
  creator: string
  createdAt: string
  status: DelegationStatus
  currentHandler: string
  currentRole: string
  processNote: string
  unitFiles: Attachment[]
  htqtFiles: Attachment[]
  members: DelegationMember[]
  history: HistoryItem[]
}

export type DelegationDraft = Omit<Delegation, 'id' | 'history' | 'createdAt' | 'creator'>

const file = (id: number, name: string, size = '165.37 KB'): Attachment => ({ id, name, size })

const sampleMembers = (): DelegationMember[] =>
  Array.from({ length: 5 }, (_, index) => ({
    id: index + 1,
    fullName: 'EDA MASAKI',
    gender: 'Nam',
    birthDate: '1/2/1988',
    originalNationality: 'Nhật',
    currentNationality: 'Hàn',
    passportNumber: 'AA23454',
    workplace: 'Trường đại học Waseda Nhật Bản',
    position: 'Mẹ',
    stayPeriod: '20/1 - 26/1/2026',
    agency: 'Cơ quan xuất nhập khẩu A',
    files: [
      file(101, 'Hồ sơ cá nhân.jpg'),
      file(102, 'Giấy phép xuất nhập cảnh.jpg'),
      file(103, 'Giấy tờ gốc CCCD.pdf', '941.09 KB'),
    ],
  }))

const baseDelegation = (id: number, status: DelegationStatus): Delegation => ({
  id,
  code: `DV00${id}2025`,
  unit: 'Phòng HC đơn vị',
  agencyName: 'Viện kinh tế khoa học và thủy lợi Việt Nam',
  hostAgency: 'Viện Hàn Lâm Khoa học và Xã hội Việt Nam',
  startDate: '01/12/2025',
  endDate: '12/12/2025',
  province: 'Thành phố Hà Nội',
  funding: '68.000.000 VNĐ',
  fundingFile: file(9, 'Dự toán chi tiết kinh phí - 09.2025.pdf', '941.09 KB'),
  workContent: 'Dẫn đoàn tới địa điểm tổ chức khảo sát',
  planType: 'Trong kế hoạch',
  country: 'Nhật Bản',
  executingUnit: 'Viện kinh tế khoa học và thủy lợi Việt Nam',
  guestCount: '9 người',
  workLocation: 'Thành phố Hà Nội',
  costDetail: 'Ngân sách nhà nước: 10.000.000 VNĐ',
  purpose: 'Viện kinh tế khoa học và thủy lợi Việt Nam',
  leaderLevel: 'Thành viên cấp chính phủ',
  conference: 'Hội thảo Đề đập 2025',
  creator: 'Nguyễn Văn A',
  createdAt: '15:00 10/12/2025',
  status,
  currentHandler: status.includes('Từ chối') ? 'Nguyễn Văn B' : 'Nguyễn Văn A',
  currentRole: status.includes('Ban HTQT') ? 'HC Ban HTQT' : 'HC đơn vị',
  processNote: status.includes('Từ chối')
    ? 'Thiếu thông tin hồ sơ trong thành viên đoàn vào'
    : 'Chấp nhận thông tin hồ sơ',
  unitFiles: [
    file(1, 'Hồ sơ trình ký Lãnh đạo Ban Hợp tác Quốc tế về việc quyết định phê duyệt cho phép đón đoàn vào.doc'),
    file(2, 'Hồ sơ trình ký Lãnh đạo Ban Hợp tác Quốc tế về việc quyết định phê duyệt cho phép đón đoàn vào.doc'),
  ],
  htqtFiles: [
    file(3, 'Hồ sơ trình ký Lãnh đạo Ban Hợp tác Quốc tế về việc quyết định phê duyệt cho phép đón đoàn vào của HC Ban HTQT.doc'),
    file(4, 'Hồ sơ trình ký Lãnh đạo Ban Hợp tác Quốc tế về việc quyết định phê duyệt cho phép đón đoàn vào của HC Ban HTQT.doc'),
  ],
  members: sampleMembers(),
  history: [
    {
      id: 1,
      actor: 'Nguyễn Văn A',
      role: 'HC Đơn vị - Viện Văn học',
      action: 'Tạo hồ sơ',
      note: '',
      time: '15:00 10/12/2025',
    },
    {
      id: 2,
      actor: 'Nguyễn Văn B',
      role: 'Lãnh đạo đơn vị - Viện Văn Học',
      action: status.includes('Từ chối') ? 'Từ chối' : 'Phê duyệt',
      note: status.includes('Từ chối')
        ? 'Thiếu thông tin hồ sơ trong thành viên đoàn vào'
        : 'Đã xem và thấy ổn, cho phép gửi lên Ban HTQT',
      time: '15:00 12/12/2025',
    },
  ],
})

const initialDelegations: Delegation[] = [
  baseDelegation(1, 'Tạo mới'),
  baseDelegation(2, 'Chờ duyệt - Lãnh đạo đơn vị'),
  baseDelegation(3, 'Phê duyệt - Lãnh đạo đơn vị'),
  baseDelegation(4, 'Chờ xử lý - HC Ban HTQT'),
  baseDelegation(5, 'Đã duyệt - HC Ban HTQT'),
  baseDelegation(6, 'Từ chối - Lãnh đạo đơn vị'),
]

export const useDelegationStore = defineStore('delegations', () => {
  const delegations = ref<Delegation[]>(initialDelegations)
  const loading = ref(false)
  const error = ref('')
  const backendEnabled = hasDelegationBackend

  const nextId = computed(() => Math.max(0, ...delegations.value.map((item) => item.id)) + 1)

  const findById = (id: number) => delegations.value.find((item) => item.id === id)

  const load = async (filters?: { keyword?: string; status?: string; year?: string }) => {
    if (!backendEnabled) return

    loading.value = true
    error.value = ''

    try {
      delegations.value = await delegationApi.list(filters)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Không tải được danh sách hồ sơ'
      throw err
    } finally {
      loading.value = false
    }
  }

  const loadOne = async (id: number) => {
    if (!backendEnabled || findById(id)) return

    loading.value = true
    error.value = ''

    try {
      const delegation = await delegationApi.get(id)
      delegations.value = [delegation, ...delegations.value.filter((item) => item.id !== id)]
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Không tải được hồ sơ'
      throw err
    } finally {
      loading.value = false
    }
  }

  const createDraft = (): DelegationDraft => ({
    code: '',
    unit: 'Phòng HC đơn vị',
    agencyName: '',
    hostAgency: '',
    startDate: '',
    endDate: '',
    province: '',
    funding: '',
    fundingFile: undefined,
    workContent: '',
    planType: '',
    country: '',
    executingUnit: '',
    guestCount: '',
    workLocation: '',
    costDetail: '',
    purpose: '',
    leaderLevel: '',
    conference: '',
    status: 'Tạo mới',
    currentHandler: 'Nguyễn Văn A',
    currentRole: 'HC đơn vị',
    processNote: '',
    unitFiles: [],
    htqtFiles: [],
    members: sampleMembers(),
  })

  const saveLocal = (draft: DelegationDraft, id?: number) => {
    if (id) {
      const index = delegations.value.findIndex((item) => item.id === id)
      const existing = delegations.value[index]
      if (existing) {
        delegations.value[index] = {
          ...existing,
          ...draft,
          id: existing.id,
          creator: existing.creator,
          createdAt: existing.createdAt,
          history: existing.history,
          code: draft.code || existing.code,
        }
      }

      return id
    }

    const newId = nextId.value
    delegations.value.unshift({
      ...draft,
      id: newId,
      code: draft.code || `DV00${newId}2026`,
      creator: 'Nguyễn Văn A',
      createdAt: '15:00 10/12/2025',
      history: [
        {
          id: 1,
          actor: 'Nguyễn Văn A',
          role: 'HC Đơn vị - Viện Văn học',
          action: 'Tạo hồ sơ',
          note: '',
          time: '15:00 10/12/2025',
        },
      ],
    })

    return newId
  }

  const save = async (draft: DelegationDraft, id?: number) => {
    if (!backendEnabled) return saveLocal(draft, id)

    loading.value = true
    error.value = ''

    try {
      const saved = id ? await delegationApi.update(id, draft) : await delegationApi.create(draft)
      delegations.value = [saved, ...delegations.value.filter((item) => item.id !== saved.id)]
      return saved.id
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Không lưu được hồ sơ'
      throw err
    } finally {
      loading.value = false
    }
  }

  const removeLocal = (id: number) => {
    delegations.value = delegations.value.filter((item) => item.id !== id)
  }

  const remove = async (id: number) => {
    if (!backendEnabled) {
      removeLocal(id)
      return
    }

    loading.value = true
    error.value = ''

    try {
      await delegationApi.remove(id)
      removeLocal(id)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Không xóa được hồ sơ'
      throw err
    } finally {
      loading.value = false
    }
  }

  const changeStatusLocal = (id: number, status: DelegationStatus, note: string, action: string) => {
    const delegation = findById(id)
    if (!delegation) return

    delegation.status = status
    delegation.processNote = note || delegation.processNote || 'Chấp nhận thông tin hồ sơ'
    delegation.currentHandler = action.includes('Từ chối') ? 'Nguyễn Văn B' : 'Nguyễn Văn A'
    delegation.currentRole = status.includes('Ban HTQT') ? 'HC Ban HTQT' : 'HC đơn vị'
    delegation.history.push({
      id: delegation.history.length + 1,
      actor: delegation.currentHandler,
      role: delegation.currentRole,
      action,
      note,
      time: '15:00 12/12/2025',
    })
  }

  const changeStatus = async (id: number, status: DelegationStatus, note: string, action: string) => {
    if (!backendEnabled) {
      changeStatusLocal(id, status, note, action)
      return
    }

    loading.value = true
    error.value = ''

    try {
      const updated = await delegationApi.changeStatus(id, { status, note, action })
      delegations.value = delegations.value.map((item) => (item.id === id ? updated : item))
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Không cập nhật được trạng thái hồ sơ'
      throw err
    } finally {
      loading.value = false
    }
  }

  const uploadFile = async (fileToUpload: File): Promise<Attachment> => {
    if (!backendEnabled) {
      return {
        id: Date.now(),
        name: fileToUpload.name,
        size: `${(fileToUpload.size / 1024).toFixed(2)} KB`,
        url: URL.createObjectURL(fileToUpload),
      }
    }

    loading.value = true
    error.value = ''

    try {
      return await delegationApi.uploadFile(fileToUpload)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Không tải file lên được'
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    delegations,
    loading,
    error,
    backendEnabled,
    createDraft,
    findById,
    load,
    loadOne,
    save,
    remove,
    changeStatus,
    uploadFile,
  }
})

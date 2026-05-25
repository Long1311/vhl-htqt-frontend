import type {
  Attachment,
  Delegation,
  DelegationDraft,
  DelegationStatus,
} from '@/stores/delegationStore'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? ''

export const hasDelegationBackend = Boolean(API_BASE_URL)

type ListParams = {
  keyword?: string
  status?: string
  year?: string
}

type StatusPayload = {
  status: DelegationStatus
  note: string
  action: string
}

const buildUrl = (path: string, params?: Record<string, string | undefined>) => {
  const url = new URL(`${API_BASE_URL}${path}`)

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value)
  })

  return url.toString()
}

const request = async <T>(
  path: string,
  init?: RequestInit,
  params?: Record<string, string | undefined>,
): Promise<T> => {
  const response = await fetch(buildUrl(path, params), {
    headers: {
      Accept: 'application/json',
      ...(!(init?.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
    ...init,
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `Request failed with status ${response.status}`)
  }

  if (response.status === 204) return undefined as T

  return response.json() as Promise<T>
}

export const delegationApi = {
  list(params: ListParams = {}) {
    return request<Delegation[]>('/api/delegations', undefined, params)
  },

  get(id: number) {
    return request<Delegation>(`/api/delegations/${id}`)
  },

  create(draft: DelegationDraft) {
    return request<Delegation>('/api/delegations', {
      method: 'POST',
      body: JSON.stringify(draft),
    })
  },

  update(id: number, draft: DelegationDraft) {
    return request<Delegation>(`/api/delegations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(draft),
    })
  },

  remove(id: number) {
    return request<void>(`/api/delegations/${id}`, { method: 'DELETE' })
  },

  changeStatus(id: number, payload: StatusPayload) {
    return request<Delegation>(`/api/delegations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  },

  uploadFile(file: File) {
    const body = new FormData()
    body.append('file', file)

    return request<Attachment>('/api/files', {
      method: 'POST',
      body,
    })
  },
}

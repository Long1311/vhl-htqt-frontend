  import { buildUrl, request } from '@/api/http'
import type { PageResponse } from '@/types/api'
import type {
  Organization,
  OrganizationMember,
  OrganizationMemberRequest,
  OrganizationRequest,
  OrganizationType,
} from '@/types/organization'

interface PageQuery extends Record<string, string | number | boolean | null | undefined> {
  keyword?: string
  page?: number
  size?: number
}

function organizationTypePath(type: OrganizationType) {
  return type === 'INTERNAL' ? 'internal' : 'external'
}

export const organizationApi = {
  listOrganizations(type: OrganizationType, query: PageQuery) {
    const url = buildUrl(`/api/organizations/${organizationTypePath(type)}`, query)
    return request<PageResponse<Organization>>(url)
  },

  getOrganization(id: number) {
    return request<Organization>(`/api/organizations/${id}`)
  },

  createOrganization(type: OrganizationType, payload: OrganizationRequest) {
    return request<Organization>(`/api/organizations/${organizationTypePath(type)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  updateOrganization(id: number, payload: OrganizationRequest) {
    return request<Organization>(`/api/organizations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  deleteOrganization(id: number) {
    return request<void>(`/api/organizations/${id}`, {
      method: 'DELETE',
    })
  },

  listMembers(organizationId: number, query: PageQuery) {
    const url = buildUrl(`/api/organizations/${organizationId}/members`, query)
    return request<PageResponse<OrganizationMember>>(url)
  },

  getMember(organizationId: number, memberId: number) {
    return request<OrganizationMember>(`/api/organizations/${organizationId}/members/${memberId}`)
  },

  createMember(organizationId: number, payload: OrganizationMemberRequest) {
    return request<OrganizationMember>(`/api/organizations/${organizationId}/members`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  updateMember(organizationId: number, memberId: number, payload: OrganizationMemberRequest) {
    return request<OrganizationMember>(`/api/organizations/${organizationId}/members/${memberId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  deleteMember(organizationId: number, memberId: number) {
    return request<void>(`/api/organizations/${organizationId}/members/${memberId}`, {
      method: 'DELETE',
    })
  },
}

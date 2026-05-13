export type OrganizationType = 'INTERNAL' | 'EXTERNAL'

export interface Organization {
  id: number
  code: string
  name: string
  type?: OrganizationType
  parentId?: number | null
  parentName?: string | null
  region?: string | null
  country?: string | null
  address?: string | null
  email?: string | null
  phone?: string | null
  website?: string | null
  contactPerson?: string | null
  description?: string | null
  isActive: boolean
  createdAt?: string | null
  updatedAt?: string | null
}

export interface OrganizationRequest {
  code: string
  name: string
  parentId?: number | null
  region?: string | null
  country?: string | null
  address?: string | null
  email?: string | null
  phone?: string | null
  website?: string | null
  contactPerson?: string | null
  description?: string | null
  isActive: boolean
}

export interface OrganizationMember {
  id: number
  organizationId: number
  organizationName?: string | null
  fullName: string
  position?: string | null
  email?: string | null
  phone?: string | null
  description?: string | null
  isActive: boolean
  createdAt?: string | null
  updatedAt?: string | null
}

export interface OrganizationMemberRequest {
  fullName: string
  position?: string | null
  email?: string | null
  phone?: string | null
  description?: string | null
  isActive: boolean
}

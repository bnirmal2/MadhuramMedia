import type { Access, FieldAccess, Where } from 'payload'

export type UserRole = 'admin' | 'editor' | 'author'

export interface RoleUser {
  id: string | number
  role?: UserRole | null
  email?: string | null
}

function getUser(req: { user?: unknown }): RoleUser | null {
  if (!req.user || typeof req.user !== 'object') return null
  return req.user as RoleUser
}

export function hasRole(req: { user?: unknown }, roles: UserRole[]): boolean {
  const user = getUser(req)
  if (!user?.role) return false
  return roles.includes(user.role)
}

export const isAdmin: Access = ({ req }) => hasRole(req, ['admin'])

export const isAdminOrEditor: Access = ({ req }) => hasRole(req, ['admin', 'editor'])

export const isAuthenticated: Access = ({ req }) => Boolean(getUser(req))

export const isAdminField: FieldAccess = ({ req }) => hasRole(req, ['admin'])

export const isAdminOrEditorField: FieldAccess = ({ req }) => hasRole(req, ['admin', 'editor'])

export const canReadSelfOrAdmin: Access = ({ req }) => {
  const user = getUser(req)
  if (!user) return false
  if (user.role === 'admin' || user.role === 'editor') return true
  return {
    id: {
      equals: user.id,
    },
  }
}

export const canReadPublishedOrEditorial: Access = ({ req }) => {
  const user = getUser(req)
  if (user && (user.role === 'admin' || user.role === 'editor')) {
    return true
  }
  if (user && user.role === 'author') {
    const query: Where = {
      or: [
        { workflowStatus: { equals: 'published' } },
        { createdBy: { equals: user.id } },
      ],
    }
    return query
  }
  return {
    workflowStatus: {
      equals: 'published',
    },
  }
}

export const canUpdateArticle: Access = ({ req }) => {
  const user = getUser(req)
  if (!user) return false
  if (user.role === 'admin' || user.role === 'editor') return true
  if (user.role === 'author') {
    const query: Where = {
      and: [
        { createdBy: { equals: user.id } },
        {
          workflowStatus: {
            in: ['draft', 'in_review'],
          },
        },
      ],
    }
    return query
  }
  return false
}

export const canDeleteArticle: Access = ({ req }) => {
  const user = getUser(req)
  if (!user) return false
  if (user.role === 'admin') return true
  if (user.role === 'author') {
    const query: Where = {
      and: [
        { createdBy: { equals: user.id } },
        { workflowStatus: { equals: 'draft' } },
      ],
    }
    return query
  }
  return false
}

export function canTransitionWorkflow(
  role: UserRole | null | undefined,
  fromStatus: string | null | undefined,
  toStatus: string | null | undefined,
): boolean {
  if (!role || !toStatus) return false
  if (role === 'admin' || role === 'editor') return true
  if (role === 'author') {
    // Authors may only keep drafts as draft or submit for review; cannot schedule/publish/unpublish
    if (toStatus === 'draft' || toStatus === 'in_review') {
      return !fromStatus || fromStatus === 'draft' || fromStatus === 'in_review'
    }
    return false
  }
  return false
}

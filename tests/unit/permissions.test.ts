import { describe, expect, it } from 'vitest'
import {
  canDeleteArticle,
  canReadPublishedOrEditorial,
  canTransitionWorkflow,
  canUpdateArticle,
  hasRole,
} from '../../src/payload/access/roles'

describe('RBAC permissions', () => {
  it('enforces role checks cleanly', () => {
    expect(hasRole({ user: { id: 1, role: 'admin' } }, ['admin'])).toBe(true)
    expect(hasRole({ user: { id: 2, role: 'editor' } }, ['admin'])).toBe(false)
    expect(hasRole({ user: { id: 3, role: 'author' } }, ['admin', 'editor'])).toBe(false)
    expect(hasRole({ user: undefined }, ['author'])).toBe(false)
  })

  it('allows authors only draft/in_review transitions and blocks publish/schedule', () => {
    expect(canTransitionWorkflow('author', 'draft', 'in_review')).toBe(true)
    expect(canTransitionWorkflow('author', 'in_review', 'draft')).toBe(true)
    expect(canTransitionWorkflow('author', 'draft', 'published')).toBe(false)
    expect(canTransitionWorkflow('author', 'in_review', 'scheduled')).toBe(false)
    expect(canTransitionWorkflow('author', 'published', 'unpublished')).toBe(false)

    expect(canTransitionWorkflow('editor', 'in_review', 'published')).toBe(true)
    expect(canTransitionWorkflow('editor', 'draft', 'scheduled')).toBe(true)
    expect(canTransitionWorkflow('admin', 'published', 'unpublished')).toBe(true)
  })

  it('restricts public reads to published articles only', () => {
    const anonResult = canReadPublishedOrEditorial({ req: { user: undefined } } as never)
    expect(anonResult).toEqual({ workflowStatus: { equals: 'published' } })

    const adminResult = canReadPublishedOrEditorial({
      req: { user: { id: 1, role: 'admin' } },
    } as never)
    expect(adminResult).toBe(true)

    const authorResult = canReadPublishedOrEditorial({
      req: { user: { id: 7, role: 'author' } },
    } as never)
    expect(authorResult).toEqual({
      or: [{ workflowStatus: { equals: 'published' } }, { createdBy: { equals: 7 } }],
    })
  })

  it('restricts author update/delete scopes to own drafts', () => {
    expect(canUpdateArticle({ req: { user: { id: 7, role: 'author' } } } as never)).toEqual({
      and: [
        { createdBy: { equals: 7 } },
        { workflowStatus: { in: ['draft', 'in_review'] } },
      ],
    })
    expect(canDeleteArticle({ req: { user: { id: 7, role: 'author' } } } as never)).toEqual({
      and: [{ createdBy: { equals: 7 } }, { workflowStatus: { equals: 'draft' } }],
    })
    expect(canDeleteArticle({ req: { user: { id: 2, role: 'editor' } } } as never)).toBe(false)
    expect(canDeleteArticle({ req: { user: { id: 1, role: 'admin' } } } as never)).toBe(true)
  })
})

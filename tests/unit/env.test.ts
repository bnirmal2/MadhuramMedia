import { describe, expect, it } from 'vitest'
import { isConfiguredPostgresUri, isConfiguredS3Endpoint } from '../../src/lib/env'

describe('env URL validators', () => {
  it('rejects unedited .env.example placeholders and invalid URLs', () => {
    expect(isConfiguredPostgresUri(undefined)).toBe(false)
    expect(
      isConfiguredPostgresUri(
        'postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres',
      ),
    ).toBe(false)
    expect(isConfiguredPostgresUri('not-a-url')).toBe(false)
    expect(isConfiguredS3Endpoint('https://<project-ref>.supabase.co/storage/v1/s3')).toBe(false)
  })

  it('accepts valid Postgres and S3 URLs', () => {
    expect(
      isConfiguredPostgresUri(
        'postgresql://postgres.abcd1234:s3cr%40t@aws-0-ap-south-1.pooler.supabase.com:6543/postgres',
      ),
    ).toBe(true)
    expect(
      isConfiguredPostgresUri('postgresql://postgres:postgres@127.0.0.1:5432/madhuram_media'),
    ).toBe(true)
    expect(isConfiguredS3Endpoint('https://abcd1234.supabase.co/storage/v1/s3')).toBe(true)
  })
})

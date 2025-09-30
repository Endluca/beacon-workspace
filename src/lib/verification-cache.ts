// 验证码缓存管理模块
// 使用全局变量避免开发环境中模块重载导致的数据丢失

declare global {
  var verificationCodes: Map<string, { code: string; expires: number }> | undefined
}

export const verificationCodes = globalThis.verificationCodes ?? new Map<string, { code: string; expires: number }>()

if (process.env.NODE_ENV !== 'production') {
  globalThis.verificationCodes = verificationCodes
}

// 验证码管理函数
export function setVerificationCode(email: string, code: string, expiresIn: number = 5 * 60 * 1000) {
  const expires = Date.now() + expiresIn
  verificationCodes.set(email, { code, expires })
}

export function getVerificationCode(email: string) {
  const entry = verificationCodes.get(email)
  if (!entry) return null
  
  // 检查是否过期
  if (Date.now() > entry.expires) {
    verificationCodes.delete(email)
    return null
  }
  
  return entry
}

export function deleteVerificationCode(email: string) {
  verificationCodes.delete(email)
}

export function isRateLimited(email: string, cooldownMs: number = 60 * 1000) {
  const entry = verificationCodes.get(email)
  if (!entry) return false
  
  // 检查是否在冷却期内
  const timeSinceCreated = Date.now() - (entry.expires - 5 * 60 * 1000)
  return timeSinceCreated < cooldownMs
}
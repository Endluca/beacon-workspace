import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from './prisma'

export interface User {
  id: string
  userId: string
  displayName: string | null
  role: string
  avatarUrl: string | null
}

export interface AuthResult {
  success: boolean
  user?: User
  token?: string
  error?: string
}

// JWT密钥
const JWT_SECRET = process.env.JWT_SECRET || 'xinbiao-jwt-secret-key-2024'

/**
 * 生成JWT令牌
 */
export function generateToken(user: User): string {
  return jwt.sign(
    {
      userId: user.userId,
      id: user.id,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

/**
 * 验证JWT令牌
 */
export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

/**
 * 密码哈希
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

/**
 * 验证密码
 */
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

/**
 * 根据用户ID或显示名获取用户信息
 */
export async function getUserById(userIdOrDisplayName: string): Promise<User | null> {
  try {
    // 首先尝试通过userId查找
    let profile = await prisma.profile.findUnique({
      where: { userId: userIdOrDisplayName }
    })
    
    // 如果通过userId没找到，尝试通过displayName查找
    if (!profile) {
      profile = await prisma.profile.findFirst({
        where: { displayName: userIdOrDisplayName }
      })
    }
    
    if (!profile) return null
    
    return {
      id: profile.id,
      userId: profile.userId,
      displayName: profile.displayName,
      role: profile.role,
      avatarUrl: profile.avatarUrl
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return null
  }
}

/**
 * 创建新用户
 */
export async function createUser(userData: {
  userId: string
  displayName: string
  password: string
  role?: string
}): Promise<User | null> {
  try {
    console.log('createUser - 接收到的用户数据:', userData)
    
    // 加密密码
    const hashedPassword = await hashPassword(userData.password)
    
    const profileData = {
      userId: userData.userId,
      displayName: userData.displayName,
      password: hashedPassword,
      role: userData.role || 'user'
    }
    console.log('createUser - 将要保存到数据库的数据:', profileData)
    
    const profile = await prisma.profile.create({
      data: profileData
    })
    
    console.log('createUser - 数据库中创建的用户:', profile)
    
    return {
      id: profile.id,
      userId: profile.userId,
      displayName: profile.displayName,
      role: profile.role,
      avatarUrl: profile.avatarUrl
    }
  } catch (error) {
    console.error('创建用户失败:', error)
    return null
  }
}

/**
 * 验证邀请码
 */
export async function validateInvitationCode(token: string): Promise<{
  valid: boolean
  invitation?: any
  error?: string
}> {
  try {
    const invitation = await prisma.invitation.findFirst({
      where: {
        code: token,
        used: false,
        expiresAt: {
          gt: new Date()
        }
      }
    })
    
    if (!invitation) {
      return { valid: false, error: '邀请码无效或已过期' }
    }
    
    return { valid: true, invitation }
  } catch (error) {
    console.error('验证邀请码失败:', error)
    return { valid: false, error: '验证邀请码时发生错误' }
  }
}

/**
 * 使用邀请码注册
 */
export async function registerWithInvitation(
  token: string,
  userData: {
    displayName: string
    userId: string
    password: string
  }
): Promise<AuthResult> {
  try {
    // 验证邀请码
    const validation = await validateInvitationCode(token)
    if (!validation.valid) {
      return { success: false, error: validation.error }
    }
    
    console.log('注册 - 邀请码验证成功，邀请信息:', validation.invitation)
    
    // 检查用户是否已存在
    const existingUser = await getUserById(userData.userId)
    if (existingUser) {
      return { success: false, error: '用户已存在' }
    }
    
    // 创建用户，使用邀请码中的role
    const userDataWithRole = {
      ...userData,
      role: validation.invitation!.role
    }
    console.log('注册 - 创建用户的数据:', userDataWithRole)
    
    const user = await createUser(userDataWithRole)
    if (!user) {
      return { success: false, error: '创建用户失败' }
    }
    
    // 标记邀请码为已使用
    await prisma.invitation.update({
      where: { id: validation.invitation!.id },
      data: {
        used: true,
        usedBy: user.userId,
        usedAt: new Date()
      }
    })
    
    // 生成令牌
    const jwtToken = generateToken(user)
    
    return {
      success: true,
      user,
      token: jwtToken
    }
  } catch (error) {
    console.error('注册失败:', error)
    return { success: false, error: '注册时发生错误' }
  }
}

/**
 * 通用用户登录（支持所有角色）
 */
export async function userLogin(userId: string, password: string): Promise<AuthResult> {
  try {
    const user = await getUserById(userId)
    if (!user) {
      return { success: false, error: '用户不存在' }
    }
    
    // 获取用户的密码哈希
    const profileWithPassword = await prisma.profile.findFirst({
      where: {
        OR: [
          { userId: userId },
          { displayName: userId }
        ]
      }
    }) as any
    
    if (!profileWithPassword) {
      return { success: false, error: '用户不存在' }
    }
    
    // 验证密码
    const isPasswordValid = await verifyPassword(password, profileWithPassword.password)
    if (!isPasswordValid) {
      return { success: false, error: '密码错误' }
    }
    
    const token = generateToken(user)
    
    return {
      success: true,
      user,
      token
    }
  } catch (error) {
    console.error('用户登录失败:', error)
    return { success: false, error: '登录时发生错误' }
  }
}

/**
 * 管理员登录（简化版，实际项目中应该有密码验证）
 * @deprecated 建议使用 userLogin 函数，它支持所有角色
 */
export async function adminLogin(userId: string): Promise<AuthResult> {
  try {
    const user = await getUserById(userId)
    if (!user) {
      return { success: false, error: '用户不存在' }
    }
    
    if (user.role !== 'admin') {
      return { success: false, error: '权限不足' }
    }
    
    const token = generateToken(user)
    
    return {
      success: true,
      user,
      token
    }
  } catch (error) {
    console.error('管理员登录失败:', error)
    return { success: false, error: '登录时发生错误' }
  }
}
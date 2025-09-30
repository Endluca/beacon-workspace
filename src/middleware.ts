import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // 只处理静态资源和API路由的基本过滤
  // 让客户端页面自己处理认证逻辑
  
  // 排除不需要处理的路径
  const excludePaths = [
    '/api',
    '/_next',
    '/favicon.ico',
    '/login',
    '/register',
    '/invite'
  ]
  
  const shouldExclude = excludePaths.some(path => pathname.startsWith(path))
  
  if (shouldExclude) {
    return NextResponse.next()
  }
  
  // 对于其他路径，直接通过，让页面组件处理认证
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
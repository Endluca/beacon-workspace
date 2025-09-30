import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            思维组件化工作台
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            一个专注于思维组件化的智能写作平台，帮助用户高效组织和创作内容。
          </p>
          <div className="space-x-4">
            <Link href="/login">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                开始使用
              </Button>
            </Link>
            <Link href="/invite">
              <Button variant="outline" size="lg">
                邀请注册
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-3">智能大纲生成</h3>
            <p className="text-gray-600">
              基于AI技术，快速生成结构化的文章大纲，提升写作效率。
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-3">灵感收集</h3>
            <p className="text-gray-600">
              随时记录灵感片段，支持多种输入方式，让创意不再流失。
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-3">协作写作</h3>
            <p className="text-gray-600">
              支持团队协作，实时同步编辑，让创作更加高效。
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
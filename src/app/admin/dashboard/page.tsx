'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'
import {
  Heart,
  Users,
  ShoppingCart,
  Target,
  TrendingUp,
  Plus,
  BarChart3,
  Settings
} from 'lucide-react'

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return // Still loading
    if (!session || session.user.userType !== 'admin') {
      router.push('/admin/login')
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!session || session.user.userType !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <Heart className="h-8 w-8 text-green-600" />
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">Welcome, {session.user.name}</span>
              <Link
                href="/api/auth/signout"
                className="text-red-600 hover:text-red-500 font-medium"
              >
                Sign Out
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Donations</p>
                <p className="text-2xl font-bold text-gray-900">$125,430</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Donors</p>
                <p className="text-2xl font-bold text-gray-900">1,247</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Target className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Campaigns</p>
                <p className="text-2xl font-bold text-gray-900">12</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <ShoppingCart className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Orders Today</p>
                <p className="text-2xl font-bold text-gray-900">23</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/admin/donations/new"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors"
            >
              <Plus className="h-6 w-6 text-green-600 mr-3" />
              <span className="font-medium text-gray-700">Add Donation Item</span>
            </Link>

            <Link
              href="/admin/campaigns/new"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
            >
              <Target className="h-6 w-6 text-blue-600 mr-3" />
              <span className="font-medium text-gray-700">Create Campaign</span>
            </Link>

            <Link
              href="/admin/orders"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors"
            >
              <ShoppingCart className="h-6 w-6 text-purple-600 mr-3" />
              <span className="font-medium text-gray-700">View Orders</span>
            </Link>

            <Link
              href="/admin/analytics"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-colors"
            >
              <BarChart3 className="h-6 w-6 text-orange-600 mr-3" />
              <span className="font-medium text-gray-700">Analytics</span>
            </Link>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Donation Management */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Donation Management</h3>
            <div className="space-y-3">
              <Link
                href="/admin/donations"
                className="block p-3 border border-gray-200 rounded hover:bg-gray-50"
              >
                <div className="font-medium text-gray-900">Donation Items</div>
                <div className="text-sm text-gray-600">Manage Zakat, Sadaqah, and general donation items</div>
              </Link>
              <Link
                href="/admin/campaigns"
                className="block p-3 border border-gray-200 rounded hover:bg-gray-50"
              >
                <div className="font-medium text-gray-900">Campaigns</div>
                <div className="text-sm text-gray-600">Create and manage fundraising campaigns</div>
              </Link>
              <Link
                href="/admin/donation-types"
                className="block p-3 border border-gray-200 rounded hover:bg-gray-50"
              >
                <div className="font-medium text-gray-900">Donation Types</div>
                <div className="text-sm text-gray-600">Manage donation categories</div>
              </Link>
            </div>
          </div>

          {/* Order & Donor Management */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Order & Donor Management</h3>
            <div className="space-y-3">
              <Link
                href="/admin/orders"
                className="block p-3 border border-gray-200 rounded hover:bg-gray-50"
              >
                <div className="font-medium text-gray-900">Orders</div>
                <div className="text-sm text-gray-600">View and manage all donation orders</div>
              </Link>
              <Link
                href="/admin/donors"
                className="block p-3 border border-gray-200 rounded hover:bg-gray-50"
              >
                <div className="font-medium text-gray-900">Donor CRM</div>
                <div className="text-sm text-gray-600">Manage donor relationships and profiles</div>
              </Link>
              <Link
                href="/admin/recurring"
                className="block p-3 border border-gray-200 rounded hover:bg-gray-50"
              >
                <div className="font-medium text-gray-900">Recurring Donations</div>
                <div className="text-sm text-gray-600">Monitor recurring payment subscriptions</div>
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center p-3 bg-green-50 rounded">
              <div className="flex-1">
                <p className="font-medium text-gray-900">New donation received</p>
                <p className="text-sm text-gray-600">$500 Zakat donation from Ahmad Khan</p>
              </div>
              <span className="text-sm text-gray-500">2 min ago</span>
            </div>
            <div className="flex items-center p-3 bg-blue-50 rounded">
              <div className="flex-1">
                <p className="font-medium text-gray-900">Campaign milestone reached</p>
                <p className="text-sm text-gray-600">Emergency Relief Fund reached 50% of goal</p>
              </div>
              <span className="text-sm text-gray-500">1 hour ago</span>
            </div>
            <div className="flex items-center p-3 bg-purple-50 rounded">
              <div className="flex-1">
                <p className="font-medium text-gray-900">New recurring donation</p>
                <p className="text-sm text-gray-600">Monthly $100 Sadaqah from Fatima Ali</p>
              </div>
              <span className="text-sm text-gray-500">3 hours ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
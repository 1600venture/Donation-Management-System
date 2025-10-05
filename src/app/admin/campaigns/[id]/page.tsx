'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Heart, ArrowLeft, Edit, Trash2, Users, DollarSign, Calendar, Target } from 'lucide-react'

interface Campaign {
  id: string
  title: string
  description: string
  campaignGoal: number
  currentAmount: number
  totalDonors: number
  isCompleted: boolean
  isActive: boolean
  startDate: string | null
  endDate: string | null
  createdAt: string
  updatedAt: string
}

interface Order {
  id: string
  totalAmount: number
  donorFirstName: string | null
  donorLastName: string | null
  donorEmail: string | null
  createdAt: string
  orderItems: {
    id: string
    quantity: number
    unitPrice: number
    isRecurring: boolean
    recurringInterval: string | null
  }[]
}

export default function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [campaignId, setCampaignId] = useState<string>('')

  useEffect(() => {
    params.then((resolvedParams) => {
      setCampaignId(resolvedParams.id)
    })
  }, [params])

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.userType !== 'admin') {
      router.push('/admin/login')
      return
    }
    if (campaignId) {
      fetchCampaign()
      fetchCampaignOrders()
    }
  }, [session, status, router, campaignId])

  const fetchCampaign = async () => {
    if (!campaignId) return
    try {
      const response = await fetch(`/api/admin/campaigns/${campaignId}`)
      if (response.ok) {
        const data = await response.json()
        setCampaign(data)
      } else if (response.status === 404) {
        router.push('/admin/campaigns')
      }
    } catch (error) {
      console.error('Error fetching campaign:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCampaignOrders = async () => {
    if (!campaignId) return
    try {
      const response = await fetch(`/api/admin/campaigns/${campaignId}/orders`)
      if (response.ok) {
        const data = await response.json()
        setOrders(data)
      }
    } catch (error) {
      console.error('Error fetching campaign orders:', error)
    }
  }

  const handleDelete = async () => {
    if (!campaignId || !confirm('Are you sure you want to delete this campaign?')) return

    try {
      const response = await fetch(`/api/admin/campaigns/${campaignId}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        router.push('/admin/campaigns')
      }
    } catch (error) {
      console.error('Error deleting campaign:', error)
    }
  }

  const getProgressPercentage = (current: number, goal: number) => {
    return Math.min((current / goal) * 100, 100)
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!session || session.user.userType !== 'admin') {
    return null
  }

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Campaign not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <Link href="/admin/dashboard">
                <Heart className="h-8 w-8 text-green-600" />
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Campaign Details</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href={`/admin/campaigns/${campaign.id}/edit`}
                className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2"
              >
                <Edit className="h-4 w-4" />
                <span>Edit</span>
              </Link>
              <button
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
              <Link
                href="/admin/campaigns"
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Campaigns</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Campaign Info */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{campaign.title}</h2>
                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                    campaign.isCompleted
                      ? 'bg-purple-100 text-purple-800'
                      : campaign.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {campaign.isCompleted ? 'Completed' : campaign.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            {campaign.description && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600">{campaign.description}</p>
              </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center">
                  <Target className="h-8 w-8 text-green-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Goal</p>
                    <p className="text-xl font-bold text-gray-900">${campaign.campaignGoal.toFixed(2)}</p>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-green-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Raised</p>
                    <p className="text-xl font-bold text-green-600">${campaign.currentAmount.toFixed(2)}</p>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-blue-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Donors</p>
                    <p className="text-xl font-bold text-blue-600">{campaign.totalDonors}</p>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center">
                  <Calendar className="h-8 w-8 text-purple-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Progress</p>
                    <p className="text-xl font-bold text-purple-600">
                      {getProgressPercentage(campaign.currentAmount, campaign.campaignGoal).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Progress</span>
                <span>{getProgressPercentage(campaign.currentAmount, campaign.campaignGoal).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${getProgressPercentage(campaign.currentAmount, campaign.campaignGoal)}%` }}
                ></div>
              </div>
            </div>

            {/* Campaign Dates */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-600">
              <div>
                <p className="font-medium">Start Date</p>
                <p>{campaign.startDate ? new Date(campaign.startDate).toLocaleDateString() : 'Not set'}</p>
              </div>
              <div>
                <p className="font-medium">End Date</p>
                <p>{campaign.endDate ? new Date(campaign.endDate).toLocaleDateString() : 'Not set'}</p>
              </div>
              <div>
                <p className="font-medium">Created</p>
                <p>{new Date(campaign.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Donations */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Donations</h3>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No donations yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Donor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {order.donorFirstName && order.donorLastName
                            ? `${order.donorFirstName} ${order.donorLastName}`
                            : 'Anonymous'}
                        </div>
                        <div className="text-sm text-gray-500">{order.donorEmail || 'No email'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${order.totalAmount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {order.orderItems.some(item => item.isRecurring) && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            Recurring
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
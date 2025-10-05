'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Heart, Plus, Edit, Trash2, Eye, Target } from 'lucide-react'

interface Campaign {
  id: string
  title: string
  description: string
  campaignGoal: number
  currentAmount: number
  totalDonors: number
  isCompleted: boolean
  isActive: boolean
  createdAt: string
}

export default function AdminCampaignsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.userType !== 'admin') {
      router.push('/admin/login')
      return
    }
    fetchCampaigns()
  }, [session, status, router])

  const fetchCampaigns = async () => {
    try {
      const response = await fetch('/api/admin/campaigns')
      if (response.ok) {
        const data = await response.json()
        setCampaigns(data)
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return

    try {
      const response = await fetch(`/api/admin/campaigns/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        setCampaigns(campaigns => campaigns.filter(campaign => campaign.id !== id))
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
              <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/admin/campaigns/new"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Campaign</span>
              </Link>
              <Link href="/admin/dashboard" className="text-gray-600 hover:text-gray-900">
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900">Total Campaigns</h3>
            <p className="text-3xl font-bold text-green-600">{campaigns.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900">Active Campaigns</h3>
            <p className="text-3xl font-bold text-blue-600">
              {campaigns.filter(campaign => campaign.isActive && !campaign.isCompleted).length}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900">Completed</h3>
            <p className="text-3xl font-bold text-purple-600">
              {campaigns.filter(campaign => campaign.isCompleted).length}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900">Total Raised</h3>
            <p className="text-3xl font-bold text-green-600">
              ${campaigns.reduce((sum, campaign) => sum + campaign.currentAmount, 0).toFixed(0)}
            </p>
          </div>
        </div>

        {/* Campaigns Grid */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">All Campaigns</h2>
          </div>

          {campaigns.length === 0 ? (
            <div className="text-center py-12">
              <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No campaigns found</p>
              <Link
                href="/admin/campaigns/new"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium"
              >
                Create Your First Campaign
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
              {campaigns.map((campaign) => (
                <div key={campaign.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">{campaign.title}</h3>
                    <div className="flex space-x-2">
                      <Link
                        href={`/admin/campaigns/${campaign.id}`}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/admin/campaigns/${campaign.id}/edit`}
                        className="text-yellow-600 hover:text-yellow-900"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(campaign.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {campaign.description || 'No description available'}
                  </p>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Progress</span>
                      <span>{getProgressPercentage(campaign.currentAmount, campaign.campaignGoal).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${getProgressPercentage(campaign.currentAmount, campaign.campaignGoal)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Amount Info */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Raised</p>
                      <p className="text-lg font-semibold text-green-600">
                        ${campaign.currentAmount.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Goal</p>
                      <p className="text-lg font-semibold text-gray-900">
                        ${campaign.campaignGoal.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Status and Donors */}
                  <div className="flex justify-between items-center">
                    <div className="flex space-x-2">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        campaign.isCompleted
                          ? 'bg-purple-100 text-purple-800'
                          : campaign.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {campaign.isCompleted ? 'Completed' : campaign.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {campaign.totalDonors} donor{campaign.totalDonors !== 1 ? 's' : ''}
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 mt-3">
                    Created: {new Date(campaign.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
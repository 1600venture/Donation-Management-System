import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.userType !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const donationItems = await prisma.donationItem.findMany({
      include: {
        donationType: true
      },
      where: {
        deletedAt: null
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(donationItems)
  } catch (error) {
    console.error('Error fetching donation items:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.userType !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      title,
      shortDescription,
      description,
      suggestedAmount,
      isActive = true
    } = body

    // Validation
    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      )
    }

    // Find or create a default donation type since donors will choose category later
    let defaultType = await prisma.donationItemType.findFirst({
      where: { name: 'General' }
    })

    if (!defaultType) {
      defaultType = await prisma.donationItemType.create({
        data: {
          name: 'General',
          description: 'General donation opportunities (donors choose category)',
          isActive: true
        }
      })
    }

    const donationItem = await prisma.donationItem.create({
      data: {
        title,
        shortDescription,
        description,
        donationTypeId: defaultType.id,
        suggestedAmount: suggestedAmount ? parseFloat(suggestedAmount) : null,
        isActive
      },
      include: {
        donationType: true
      }
    })

    return NextResponse.json(donationItem, { status: 201 })
  } catch (error) {
    console.error('Error creating donation item:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
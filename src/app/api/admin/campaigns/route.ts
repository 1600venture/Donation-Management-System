import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import path from 'path'
import { writeFile, mkdir } from 'fs/promises'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.userType !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const campaigns = await prisma.campaign.findMany({
      where: {
        deletedAt: null
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(campaigns)
  } catch (error) {
    console.error('Error fetching campaigns:', error)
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

    const formData = await request.formData()
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const campaignGoal = formData.get('campaignGoal') as string
    const startDate = formData.get('startDate') as string
    const endDate = formData.get('endDate') as string
    const isActive = formData.get('isActive') === 'true'
    const imageFile = formData.get('image') as File | null

    // Validation
    if (!title || !campaignGoal) {
      return NextResponse.json(
        { error: 'Title and campaign goal are required' },
        { status: 400 }
      )
    }

    let imagePath = null

    // Handle image upload
    if (imageFile && imageFile.size > 0) {
      const bytes = await imageFile.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Create unique filename
      const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}`
      const fileExtension = path.extname(imageFile.name)
      const fileName = `${uniqueName}${fileExtension}`

      // Ensure uploads directory exists
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'campaigns')

      try {
        // Create directory if it doesn't exist
        await mkdir(uploadsDir, { recursive: true })

        // Save file
        const filePath = path.join(uploadsDir, fileName)
        await writeFile(filePath, buffer)
        imagePath = `/uploads/campaigns/${fileName}`
      } catch (uploadError) {
        console.error('Error uploading file:', uploadError)
        // Continue without image if upload fails
      }
    }

    const campaign = await prisma.campaign.create({
      data: {
        title,
        description,
        campaignGoal: parseFloat(campaignGoal),
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        isActive,
        ...(imagePath && { picturePath: imagePath })
      }
    })

    return NextResponse.json(campaign, { status: 201 })
  } catch (error) {
    console.error('Error creating campaign:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
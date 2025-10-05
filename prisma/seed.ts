import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create donation item types
  const donationTypes = await Promise.all([
    prisma.donationItemType.upsert({
      where: { name: 'General' },
      update: {},
      create: {
        name: 'General',
        description: 'General donations for various causes',
        isActive: true,
      },
    }),
    prisma.donationItemType.upsert({
      where: { name: 'Zakat' },
      update: {},
      create: {
        name: 'Zakat',
        description: 'Mandatory Islamic charity (2.5% of wealth)',
        isActive: true,
      },
    }),
    prisma.donationItemType.upsert({
      where: { name: 'Sadaqah' },
      update: {},
      create: {
        name: 'Sadaqah',
        description: 'Voluntary Islamic charity',
        isActive: true,
      },
    }),
  ])

  console.log('✅ Created donation types:', donationTypes.map(dt => dt.name))

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12)
  const adminUser = await prisma.adminUser.upsert({
    where: { email: 'admin@donation.com' },
    update: {},
    create: {
      email: 'admin@donation.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  })

  console.log('✅ Created admin user:', adminUser.email)

  // Create sample donation items
  const donationItems = await Promise.all([
    prisma.donationItem.create({
      data: {
        title: 'Fundraising Dinner 2025',
        shortDescription: 'Support our annual fundraising dinner',
        description: 'If you lend to Allah a good loan, He will multiply it for you and forgive you. For Allah is Most Appreciative, Most Forbearing. [Quran: 64:17]',
        donationTypeId: donationTypes[0].id, // General
        suggestedAmount: 1000.00,
        isActive: true,
      },
    }),
    prisma.donationItem.create({
      data: {
        title: 'Let P4H Decide',
        shortDescription: 'Let Projects for Humanity decide where your donation helps most',
        description: 'Your contribution will be allocated to the most urgent needs in our community.',
        donationTypeId: donationTypes[1].id, // Zakat
        suggestedAmount: 100.00,
        isActive: true,
      },
    }),
    prisma.donationItem.create({
      data: {
        title: 'Zakat Fund',
        shortDescription: 'Fulfill your Zakat obligation',
        description: 'Pay your mandatory Zakat through our secure platform.',
        donationTypeId: donationTypes[1].id, // Zakat
        suggestedAmount: 300.00,
        isActive: true,
      },
    }),
    prisma.donationItem.create({
      data: {
        title: 'Empowering Women',
        shortDescription: 'Support women empowerment programs',
        description: 'Help us empower women in our community through education and skills training.',
        donationTypeId: donationTypes[2].id, // Sadaqah
        suggestedAmount: 100.00,
        isActive: true,
      },
    }),
  ])

  console.log('✅ Created donation items:', donationItems.map(di => di.title))

  // Create sample campaigns
  const campaigns = await Promise.all([
    prisma.campaign.create({
      data: {
        title: 'Emergency Relief Fund',
        description: 'Providing emergency assistance to families in need during difficult times.',
        campaignGoal: 50000.00,
        currentAmount: 12500.00,
        totalDonors: 25,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2025-12-31'),
        isActive: true,
      },
    }),
    prisma.campaign.create({
      data: {
        title: 'Build a Well Project',
        description: 'Help us build wells in underserved communities to provide clean water access.',
        campaignGoal: 25000.00,
        currentAmount: 8750.00,
        totalDonors: 18,
        startDate: new Date('2024-06-01'),
        endDate: new Date('2025-06-01'),
        isActive: true,
      },
    }),
  ])

  console.log('✅ Created campaigns:', campaigns.map(c => c.title))

  console.log('🎉 Database seeded successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Error seeding database:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
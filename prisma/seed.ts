import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  const hashedPassword = await bcrypt.hash('123456', 10)

  const users = [
    {
      nome: 'Frei João',
      email: 'frei.joao@curia.com',
      senha: hashedPassword,
      is_admin: 0
    },
    {
      nome: 'Frei Pedro',
      email: 'frei.pedro@curia.com',
      senha: hashedPassword,
      is_admin: 0
    },
    {
      nome: 'Frei Carlos',
      email: 'frei.carlos@curia.com',
      senha: hashedPassword,
      is_admin: 0
    },
    {
      nome: 'Cozinheiro',
      email: 'cozinheiro@curia.com',
      senha: hashedPassword,
      is_admin: 1
    }
  ]

  for (const user of users) {
    await prisma.user.create({
      data: user
    })
  }

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
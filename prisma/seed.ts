import { PrismaClient, Role, Destino, StatusMesa } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Populando banco de dados...')

  await prisma.usuario.deleteMany()
  await prisma.itemPedido.deleteMany()
  await prisma.pedido.deleteMany()
  await prisma.produto.deleteMany()
  await prisma.categoria.deleteMany()
  await prisma.mesa.deleteMany()

  await prisma.usuario.createMany({
    data: [
      { nome: 'Administrador', email: 'admin@restaurante.com', senha: await bcrypt.hash('admin123', 10), role: Role.ADMIN },
      { nome: 'Joao Garcom',   email: 'joao@restaurante.com',  senha: await bcrypt.hash('joao123', 10),  role: Role.GARCOM },
    ],
  })

  const lanches = await prisma.categoria.create({ data: { nome: 'Lanches', destino: Destino.COZINHA } })
  const porcoes = await prisma.categoria.create({ data: { nome: 'Porcoes', destino: Destino.COZINHA } })
  const bebidas = await prisma.categoria.create({ data: { nome: 'Bebidas', destino: Destino.BAR } })
  const drinks  = await prisma.categoria.create({ data: { nome: 'Drinks',  destino: Destino.BAR } })

  await prisma.produto.createMany({
    data: [
      { nome: 'X-Burguer',      preco: 25.90, destino: Destino.COZINHA, categoriaId: lanches.id },
      { nome: 'X-Bacon',        preco: 29.90, destino: Destino.COZINHA, categoriaId: lanches.id },
      { nome: 'Fritas P',       preco: 12.00, destino: Destino.COZINHA, categoriaId: porcoes.id },
      { nome: 'Fritas G',       preco: 18.00, destino: Destino.COZINHA, categoriaId: porcoes.id },
      { nome: 'Coca-Cola Lata', preco:  7.00, destino: Destino.BAR,     categoriaId: bebidas.id },
      { nome: 'Agua Mineral',   preco:  4.00, destino: Destino.BAR,     categoriaId: bebidas.id },
      { nome: 'Caipirinha',     preco: 18.00, destino: Destino.BAR,     categoriaId: drinks.id  },
    ],
  })

  await prisma.mesa.createMany({
    data: Array.from({ length: 10 }, (_, i) => ({
      numero:     i + 1,
      capacidade: i < 6 ? 4 : 6,
      status:     StatusMesa.LIVRE,
    })),
  })

  console.log('Banco populado com sucesso!')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class FinanceiroService {
  constructor(private prisma: PrismaService) {}

  async resumoDia() {
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)

    const amanha = new Date(hoje)
    amanha.setDate(amanha.getDate() + 1)

    const pedidos = await this.prisma.pedido.findMany({
      where: {
        status: 'FECHADO',
        fechamentoEm: { gte: hoje, lt: amanha },
      },
      include: {
        itens: {
          where: { status: { not: 'CANCELADO' } },
          include: { produto: true },
        },
        mesa: true,
      },
    })

    const totalDia = pedidos.reduce((acc, p) => acc + Number(p.total), 0)

    const itensMaisVendidos = await this.prisma.itemPedido.groupBy({
      by: ['produtoId'],
      where: {
        status: { not: 'CANCELADO' },
        pedido: {
          status: 'FECHADO',
          fechamentoEm: { gte: hoje, lt: amanha },
        },
      },
      _sum: { quantidade: true },
      orderBy: { _sum: { quantidade: 'desc' } },
      take: 5,
    })

    const produtosIds = itensMaisVendidos.map(i => i.produtoId)
    const produtos = await this.prisma.produto.findMany({
      where: { id: { in: produtosIds } },
    })

    const ranking = itensMaisVendidos.map(item => ({
      produto: produtos.find(p => p.id === item.produtoId),
      quantidade: item._sum.quantidade,
    }))

    return {
      data: hoje,
      totalPedidos: pedidos.length,
      totalDia,
      itensMaisVendidos: ranking,
      pedidos,
    }
  }

  async pedidosFechados() {
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)

  const amanha = new Date(hoje)
  amanha.setDate(amanha.getDate() + 1)

  return this.prisma.pedido.findMany({
    where: {
      status: 'FECHADO',
      fechamentoEm: { gte: hoje, lt: amanha },
    },
    include: {
      mesa: true,
      usuario: true,
      itens: {
        where: { status: { not: 'CANCELADO' } },
        include: { produto: true },
      },
    },
    orderBy: { fechamentoEm: 'desc' },
  })
}
}


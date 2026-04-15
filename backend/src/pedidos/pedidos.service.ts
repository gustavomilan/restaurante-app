import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { StatusMesa } from '@prisma/client'

class AdicionarItemDto {
  produtoId: string
  quantidade: number
  observacao?: string
}

@Injectable()
export class PedidosService {
  constructor(private prisma: PrismaService) {}

  async abrirPedido(mesaId: string, usuarioId: string) {
    const mesa = await this.prisma.mesa.findUnique({ where: { id: mesaId } })

    if (!mesa) throw new NotFoundException('Mesa não encontrada')

    if (mesa.status === 'OCUPADA') {
      throw new BadRequestException('Mesa já está ocupada')
    }

    const pedido = await this.prisma.pedido.create({
      data: {
        mesaId,
        usuarioId,
        status: 'ABERTO',
      },
      include: { mesa: true, usuario: true, itens: true },
    })

    await this.prisma.mesa.update({
      where: { id: mesaId },
      data: { status: StatusMesa.OCUPADA },
    })

    return pedido
  }

  async adicionarItem(pedidoId: string, dto: AdicionarItemDto) {
    const pedido = await this.prisma.pedido.findUnique({ where: { id: pedidoId } })

    if (!pedido) throw new NotFoundException('Pedido não encontrado')
    if (pedido.status !== 'ABERTO') throw new BadRequestException('Pedido não está aberto')

    const produto = await this.prisma.produto.findUnique({ where: { id: dto.produtoId } })

    if (!produto) throw new NotFoundException('Produto não encontrado')
    if (!produto.disponivel) throw new BadRequestException('Produto não está disponível')

    const item = await this.prisma.itemPedido.create({
      data: {
        pedidoId,
        produtoId: dto.produtoId,
        quantidade: dto.quantidade,
        precoUnitario: produto.preco,
        observacao: dto.observacao,
        status: 'PENDENTE',
      },
      include: { produto: true },
    })

    await this.recalcularTotal(pedidoId)

    return item
  }

  async removerItem(itemId: string) {
    const item = await this.prisma.itemPedido.findUnique({ where: { id: itemId } })

    if (!item) throw new NotFoundException('Item não encontrado')

    await this.prisma.itemPedido.update({
      where: { id: itemId },
      data: { status: 'CANCELADO' },
    })

    await this.recalcularTotal(item.pedidoId)

    return { message: 'Item removido com sucesso' }
  }

  async findOne(pedidoId: string) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id: pedidoId },
      include: {
        mesa: true,
        usuario: true,
        itens: {
          where: { status: { not: 'CANCELADO' } },
          include: { produto: true },
        },
      },
    })

    if (!pedido) throw new NotFoundException('Pedido não encontrado')

    return pedido
  }

async fecharPedido(pedidoId: string) {
  const pedido = await this.findOne(pedidoId)

  if (pedido.status !== 'ABERTO') {
    throw new BadRequestException('Pedido já foi fechado')
  }

  const pedidoFechado = await this.prisma.pedido.update({
    where: { id: pedidoId },
    data: {
      status: 'FECHADO',
      fechamentoEm: new Date(),
    },
    include: {
      mesa: true,
      itens: {
        where: { status: { not: 'CANCELADO' } },
        include: { produto: true },
      },
    },
  })

  await this.prisma.mesa.update({
    where: { id: pedido.mesaId },
    data: { status: StatusMesa.LIVRE },
  })

  return pedidoFechado
}

  private async recalcularTotal(pedidoId: string) {
    const itens = await this.prisma.itemPedido.findMany({
      where: { pedidoId, status: { not: 'CANCELADO' } },
    })

    const total = itens.reduce((acc, item) => {
      return acc + Number(item.precoUnitario) * item.quantidade
    }, 0)

    await this.prisma.pedido.update({
      where: { id: pedidoId },
      data: { total },
    })
  }
}
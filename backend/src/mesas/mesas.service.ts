import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { StatusMesa } from '@prisma/client'

@Injectable()
export class MesasService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.mesa.findMany({
      orderBy: { numero: 'asc' },
      include: {
        pedidos: {
          where: { status: 'ABERTO' },
          include: { itens: { include: { produto: true } } },
        },
      },
    })
  }

  findOne(id: string) {
    return this.prisma.mesa.findUnique({
      where: { id },
      include: {
        pedidos: {
          where: { status: 'ABERTO' },
          include: { itens: { include: { produto: true } } },
        },
      },
    })
  }

  atualizarStatus(id: string, status: StatusMesa) {
    return this.prisma.mesa.update({
      where: { id },
      data: { status },
    })
  }
}
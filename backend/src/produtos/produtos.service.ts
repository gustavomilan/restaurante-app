import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { Destino } from '@prisma/client'

class CriarProdutoDto {
  nome: string
  descricao?: string
  preco: number
  destino: Destino
  categoriaId: string
}

@Injectable()
export class ProdutosService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.produto.findMany({
      where: { disponivel: true },
      include: { categoria: true },
      orderBy: { nome: 'asc' },
    })
  }

  findOne(id: string) {
    return this.prisma.produto.findUnique({
      where: { id },
      include: { categoria: true },
    })
  }

  create(dto: CriarProdutoDto) {
    return this.prisma.produto.create({
      data: dto,
      include: { categoria: true },
    })
  }

  update(id: string, dto: Partial<CriarProdutoDto>) {
    return this.prisma.produto.update({
      where: { id },
      data: dto,
      include: { categoria: true },
    })
  }

  remove(id: string) {
    return this.prisma.produto.update({
      where: { id },
      data: { disponivel: false },
    })
  }
}
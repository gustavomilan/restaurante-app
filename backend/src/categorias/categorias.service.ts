import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { Destino } from '@prisma/client'

class CriarCategoriaDto {
  nome: string
  destino: Destino
}

@Injectable()
export class CategoriasService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.categoria.findMany({
      where: { ativo: true },
      include: { produtos: { where: { disponivel: true } } },
    })
  }

  findOne(id: string) {
    return this.prisma.categoria.findUnique({
      where: { id },
      include: { produtos: true },
    })
  }

  create(dto: CriarCategoriaDto) {
    return this.prisma.categoria.create({ data: dto })
  }

  update(id: string, dto: Partial<CriarCategoriaDto>) {
    return this.prisma.categoria.update({
      where: { id },
      data: dto,
    })
  }

  remove(id: string) {
    return this.prisma.categoria.update({
      where: { id },
      data: { ativo: false },
    })
  }
}
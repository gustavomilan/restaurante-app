import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common'
import { FinanceiroService } from './financeiro.service'
import { ImpressaoService } from '../impressao/impressao.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RolesGuard } from '../auth/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { PrismaService } from '../prisma/prisma.service'

@Controller('financeiro')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FinanceiroController {
  constructor(
    private financeiroService: FinanceiroService,
    private impressaoService: ImpressaoService,
    private prisma: PrismaService,
  ) {}

  @Get('resumo-dia')
  @Roles('ADMIN')
  resumoDia() {
    return this.financeiroService.resumoDia()
  }

  @Get('pedidos-fechados')
  @Roles('ADMIN')
  pedidosFechados() {
    return this.financeiroService.pedidosFechados()
  }

  @Post('imprimir/:id')
  @Roles('ADMIN')
  async imprimir(@Param('id') id: string) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id },
      include: {
        mesa: true,
        usuario: true,
        itens: {
          where: { status: { not: 'CANCELADO' } },
          include: { produto: true },
        },
      },
    })

    await this.impressaoService.imprimirNota(pedido)
    return { message: 'Nota enviada para impressão' }
  }
}
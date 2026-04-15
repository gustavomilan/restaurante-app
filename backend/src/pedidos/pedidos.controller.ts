import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common'
import { PedidosService } from './pedidos.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RolesGuard } from '../auth/roles.guard'
import { Roles } from '../auth/roles.decorator'

@Controller('pedidos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PedidosController {
  constructor(private pedidosService: PedidosService) {}

  @Post('abrir')
  abrir(@Body() body: { mesaId: string }, @Request() req: any) {
    return this.pedidosService.abrirPedido(body.mesaId, req.user.id)
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pedidosService.findOne(id)
  }

  @Post(':id/itens')
  adicionarItem(@Param('id') id: string, @Body() body: any) {
    return this.pedidosService.adicionarItem(id, body)
  }

  @Delete('itens/:itemId')
  removerItem(@Param('itemId') itemId: string) {
    return this.pedidosService.removerItem(itemId)
  }

  @Put(':id/fechar')
  fechar(@Param('id') id: string) {
    return this.pedidosService.fecharPedido(id)
  }
}
import { Module } from '@nestjs/common'
import { PedidosService } from './pedidos.service'
import { PedidosController } from './pedidos.controller'
import { FinanceiroService } from './financeiro.service'
import { FinanceiroController } from './financeiro.controller'
import { ImpressaoModule } from '../impressao/impressao.module'

@Module({
  imports: [ImpressaoModule],
  providers: [PedidosService, FinanceiroService],
  controllers: [PedidosController, FinanceiroController],
})
export class PedidosModule {}
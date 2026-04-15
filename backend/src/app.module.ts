import { Module } from '@nestjs/common'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { CategoriasModule } from './categorias/categorias.module'
import { ProdutosModule } from './produtos/produtos.module'
import { MesasModule } from './mesas/mesas.module'
import { PedidosModule } from './pedidos/pedidos.module'

@Module({
  imports: [PrismaModule, AuthModule, CategoriasModule, ProdutosModule, MesasModule, PedidosModule],
})
export class AppModule {}
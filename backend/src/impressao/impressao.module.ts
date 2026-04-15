import { Module } from '@nestjs/common'
import { ImpressaoService } from './impressao.service'

@Module({
  providers: [ImpressaoService],
  exports: [ImpressaoService],
})
export class ImpressaoModule {}
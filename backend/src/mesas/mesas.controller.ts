import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common'
import { MesasService } from './mesas.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RolesGuard } from '../auth/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { StatusMesa } from '@prisma/client'

@Controller('mesas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MesasController {
  constructor(private mesasService: MesasService) {}

  @Get()
  findAll() {
    return this.mesasService.findAll()
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.mesasService.findOne(id)
  }

  @Put(':id/status')
  @Roles('ADMIN')
  atualizarStatus(@Param('id') id: string, @Body() body: { status: StatusMesa }) {
    return this.mesasService.atualizarStatus(id, body.status)
  }
}
import { Injectable } from '@nestjs/common'
import * as fs from 'fs'
import * as path from 'path'

@Injectable()
export class ImpressaoService {

  async imprimirNota(pedido: any) {
    const linhas: string[] = []

    linhas.push('================================')
    linhas.push('        RESTAURANTE')
    linhas.push('================================')
    linhas.push(`Mesa: ${pedido.mesa?.numero}`)
    linhas.push(`Garcom: ${pedido.usuario?.nome}`)
    linhas.push(`Data: ${new Date().toLocaleString('pt-BR')}`)
    linhas.push('--------------------------------')
    linhas.push('ITENS:')

    pedido.itens?.forEach((item: any) => {
      const subtotal = (Number(item.precoUnitario) * item.quantidade).toFixed(2)
      linhas.push(`${item.quantidade}x ${item.produto?.nome}`)
      linhas.push(`   R$ ${Number(item.precoUnitario).toFixed(2)} = R$ ${subtotal}`)
      if (item.observacao) {
        linhas.push(`   Obs: ${item.observacao}`)
      }
    })

    linhas.push('--------------------------------')
    linhas.push(`TOTAL: R$ ${Number(pedido.total).toFixed(2)}`)
    linhas.push('================================')
    linhas.push('      Obrigado pela visita!')
    linhas.push('================================')

    const conteudo = linhas.join('\n')

    const pastaNotas = path.join(process.cwd(), 'notas')
    if (!fs.existsSync(pastaNotas)) {
      fs.mkdirSync(pastaNotas)
    }

    const nomeArquivo = `nota_mesa${pedido.mesa?.numero}_${Date.now()}.txt`
    const caminhoArquivo = path.join(pastaNotas, nomeArquivo)

    fs.writeFileSync(caminhoArquivo, conteudo, 'utf8')

    console.log(`Nota impressa: ${nomeArquivo}`)
    console.log(conteudo)

    return { arquivo: nomeArquivo }
  }
}
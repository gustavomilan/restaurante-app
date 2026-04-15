import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft, Plus, Minus, Trash2, ChevronRight } from 'lucide-react'

export default function PedidoPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [categoriaAtiva, setCategoriaAtiva] = useState<string | null>(null)
  const [observacao, setObservacao] = useState('')
  const [itemSelecionado, setItemSelecionado] = useState<any>(null)
  const [quantidade, setQuantidade] = useState(1)

  const { data: pedido, isLoading: loadingPedido } = useQuery({
    queryKey: ['pedido', id],
    queryFn: async () => {
      const { data } = await api.get(`/pedidos/${id}`)
      return data
    },
    refetchInterval: 10000,
  })

  const { data: categorias } = useQuery({
    queryKey: ['categorias'],
    queryFn: async () => {
      const { data } = await api.get('/categorias')
      return data
    },
  })

  const adicionarItem = useMutation({
    mutationFn: async (dados: any) => {
      const { data } = await api.post(`/pedidos/${id}/itens`, dados)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedido', id] })
      toast.success('Item adicionado!')
      setItemSelecionado(null)
      setQuantidade(1)
      setObservacao('')
    },
    onError: () => toast.error('Erro ao adicionar item'),
  })

  const removerItem = useMutation({
    mutationFn: (itemId: string) => api.delete(`/pedidos/itens/${itemId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedido', id] })
      toast.success('Item removido')
    },
    onError: () => toast.error('Erro ao remover item'),
  })

  const fecharConta = useMutation({
  mutationFn: () => api.put(`/pedidos/${id}/fechar`),
  onSuccess: () => {
    toast.success('Conta fechada!')
    navigate('/mesas')
  },
  onError: () => toast.error('Erro ao fechar conta'),
})

  function handleAdicionarItem() {
    if (!itemSelecionado) return
    adicionarItem.mutate({
      produtoId: itemSelecionado.id,
      quantidade,
      observacao: observacao || undefined,
    })
  }

  const categoriasFiltradas = categorias?.filter((cat: any) =>
    cat.produtos?.some((p: any) => p.disponivel)
  )

  const produtosDaCategoria = categoriaAtiva
    ? categorias?.find((c: any) => c.id === categoriaAtiva)?.produtos?.filter((p: any) => p.disponivel)
    : null

  if (loadingPedido) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/mesas')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="font-bold text-gray-800 text-sm">Mesa {pedido?.mesa?.numero}</h1>
              <p className="text-xs text-gray-400">{pedido?.itens?.length || 0} itens</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Total</p>
            <p className="font-bold text-orange-600">R$ {Number(pedido?.total || 0).toFixed(2)}</p>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto w-full px-4 py-4 flex-1 space-y-4">

        {/* Itens do pedido */}
        {pedido?.itens?.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h2 className="font-semibold text-gray-700 text-sm">Pedido atual</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {pedido.itens.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between px-4 py-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">
                      {item.quantidade}x {item.produto?.nome}
                    </p>
                    {item.observacao && (
                      <p className="text-xs text-gray-400 mt-0.5">{item.observacao}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">
                      R$ {(Number(item.precoUnitario) * item.quantidade).toFixed(2)}
                    </span>
                    <button
                      onClick={() => removerItem.mutate(item.id)}
                      className="p-1.5 hover:bg-red-50 rounded-lg text-gray-300 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Categorias */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="font-semibold text-gray-700 text-sm">Adicionar itens</h2>
          </div>

          {!categoriaAtiva ? (
            <div className="divide-y divide-gray-100">
              {categoriasFiltradas?.map((cat: any) => (
                <button
                  key={cat.id}
                  onClick={() => setCategoriaAtiva(cat.id)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      cat.destino === 'COZINHA'
                        ? 'bg-orange-100 text-orange-600'
                        : 'bg-blue-100 text-blue-600'
                    }`}>
                      {cat.destino === 'COZINHA' ? 'Cozinha' : 'Bar'}
                    </span>
                    <span className="text-sm font-medium text-gray-700">{cat.nome}</span>
                  </div>
                  <ChevronRight size={16} className="text-gray-300" />
                </button>
              ))}
            </div>
          ) : (
            <div>
              <button
                onClick={() => setCategoriaAtiva(null)}
                className="flex items-center gap-2 px-4 py-3 text-sm text-orange-500 hover:bg-orange-50 w-full transition-colors border-b border-gray-100"
              >
                <ArrowLeft size={14} />
                Voltar às categorias
              </button>
              <div className="divide-y divide-gray-100">
                {produtosDaCategoria?.map((produto: any) => (
                  <button
                    key={produto.id}
                    onClick={() => setItemSelecionado(produto)}
                    className={`w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors ${
                      itemSelecionado?.id === produto.id ? 'bg-orange-50' : ''
                    }`}
                  >
                    <span className="text-sm font-medium text-gray-700">{produto.nome}</span>
                    <span className="text-sm font-semibold text-gray-500">
                      R$ {Number(produto.preco).toFixed(2)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Painel de adicionar item */}
        {itemSelecionado && (
          <div className="bg-white rounded-xl border border-orange-200 p-4 space-y-3">
            <p className="font-medium text-gray-800 text-sm">{itemSelecionado.nome}</p>

            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">Quantidade</span>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={() => setQuantidade(q => Math.max(1, q - 1))}
                  className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <Minus size={14} />
                </button>
                <span className="w-8 text-center font-semibold text-gray-800">{quantidade}</span>
                <button
                  onClick={() => setQuantidade(q => q + 1)}
                  className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <input
              value={observacao}
              onChange={e => setObservacao(e.target.value)}
              placeholder="Observação (opcional)"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />

            <div className="flex gap-2">
              <button
                onClick={() => setItemSelecionado(null)}
                className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleAdicionarItem}
                disabled={adicionarItem.isPending}
                className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white py-2 rounded-lg text-sm font-medium transition-colors"
              >
                {adicionarItem.isPending ? 'Adicionando...' : `Adicionar · R$ ${(Number(itemSelecionado.preco) * quantidade).toFixed(2)}`}
              </button>
            </div>
          </div>
        )}
        {/* Botão fechar conta */}
{pedido?.itens?.length > 0 && pedido?.status === 'ABERTO' && (
  <div className="bg-white rounded-xl border border-gray-200 p-4">
    <div className="flex items-center justify-between mb-3">
      <div>
        <p className="font-semibold text-gray-800 text-sm">Fechar conta</p>
        <p className="text-xs text-gray-400 mt-0.5">
          Total: R$ {Number(pedido?.total || 0).toFixed(2)}
        </p>
      </div>
    </div>
    <button
      onClick={() => {
        if (confirm('Fechar a conta da mesa ' + pedido?.mesa?.numero + '?')) {
          fecharConta.mutate()
        }
      }}
      disabled={fecharConta.isPending}
      className="w-full bg-gray-800 hover:bg-gray-900 disabled:bg-gray-400 text-white py-3 rounded-xl text-sm font-medium transition-colors"
    >
      {fecharConta.isPending ? 'Fechando...' : 'Fechar conta · R$ ' + Number(pedido?.total || 0).toFixed(2)}
    </button>
  </div>
)}
      </main>
    </div>
  )
}


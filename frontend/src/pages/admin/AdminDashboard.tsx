import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { UtensilsCrossed, LogOut, TrendingUp, ShoppingBag, Table, Printer } from 'lucide-react'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { usuario, logout } = useAuthStore()

  const { data: resumo, isLoading } = useQuery({
    queryKey: ['resumo-dia'],
    queryFn: async () => {
      const { data } = await api.get('/financeiro/resumo-dia')
      return data
    },
    refetchInterval: 30000,
  })

  const { data: mesas } = useQuery({
    queryKey: ['mesas'],
    queryFn: async () => {
      const { data } = await api.get('/mesas')
      return data
    },
    refetchInterval: 15000,
  })

  const { data: pedidosFechados, refetch: refetchFechados } = useQuery({
    queryKey: ['pedidos-fechados'],
    queryFn: async () => {
      const { data } = await api.get('/financeiro/pedidos-fechados')
      return data
    },
    refetchInterval: 15000,
  })

  const imprimirNota = useMutation({
    mutationFn: async (pedidoId: string) => {
      const { data } = await api.post(`/financeiro/imprimir/${pedidoId}`)
      return data
    },
    onSuccess: () => {
      toast.success('Nota enviada para impressão!')
      refetchFechados()
    },
    onError: () => toast.error('Erro ao imprimir nota'),
  })

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const mesasOcupadas = mesas?.filter((m: any) => m.status === 'OCUPADA').length || 0
  const mesasLivres = mesas?.filter((m: any) => m.status === 'LIVRE').length || 0

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🍽️</span>
            <div>
              <h1 className="font-bold text-gray-800">Painel Admin</h1>
              <p className="text-xs text-gray-500">Olá, {usuario?.nome}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin/cardapio')}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-orange-500 transition-colors px-3 py-2 rounded-lg hover:bg-orange-50"
            >
              <UtensilsCrossed size={16} />
              Cardápio
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-500 transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
            >
              <LogOut size={16} />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">

        {/* Cards de resumo */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500">Faturamento hoje</span>
              <div className="bg-green-100 p-2 rounded-lg">
                <TrendingUp size={16} className="text-green-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {isLoading ? '...' : `R$ ${Number(resumo?.totalDia || 0).toFixed(2)}`}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500">Pedidos fechados</span>
              <div className="bg-blue-100 p-2 rounded-lg">
                <ShoppingBag size={16} className="text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {isLoading ? '...' : resumo?.totalPedidos || 0}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500">Mesas ocupadas</span>
              <div className="bg-orange-100 p-2 rounded-lg">
                <Table size={16} className="text-orange-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {mesasOcupadas} <span className="text-sm font-normal text-gray-400">/ {mesasOcupadas + mesasLivres}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Mesas */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Table size={18} />
              Status das mesas
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {mesas?.map((mesa: any) => (
                <div
                  key={mesa.id}
                  className={`rounded-lg p-3 text-center text-sm font-medium ${
                    mesa.status === 'OCUPADA'
                      ? 'bg-orange-100 text-orange-700 border border-orange-200'
                      : 'bg-gray-100 text-gray-500 border border-gray-200'
                  }`}
                >
                  <div className="text-xs text-gray-400 mb-0.5">Mesa</div>
                  {mesa.numero}
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-4 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-orange-200 inline-block"></span>
                Ocupada
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-gray-200 inline-block"></span>
                Livre
              </span>
            </div>
          </div>

          {/* Mais vendidos */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp size={18} />
              Mais vendidos hoje
            </h2>
            {isLoading ? (
              <p className="text-gray-400 text-sm">Carregando...</p>
            ) : resumo?.itensMaisVendidos?.length === 0 ? (
              <p className="text-gray-400 text-sm">Nenhuma venda hoje ainda.</p>
            ) : (
              <div className="space-y-3">
                {resumo?.itensMaisVendidos?.map((item: any, index: number) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-gray-400 w-4">{index + 1}</span>
                      <span className="text-sm text-gray-700">{item.produto?.nome}</span>
                    </div>
                    <span className="text-sm font-medium text-orange-600">{item.quantidade}x</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pedidos fechados - para imprimir */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <Printer size={18} />
              Contas fechadas hoje
            </h2>
            <span className="text-xs text-gray-400">{pedidosFechados?.length || 0} pedidos</span>
          </div>

          {pedidosFechados?.length === 0 ? (
            <p className="text-sm text-gray-400 px-5 py-6 text-center">Nenhuma conta fechada hoje ainda.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {pedidosFechados?.map((pedido: any) => (
                <div key={pedido.id} className="flex items-center justify-between px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-800 text-sm">
                        Mesa {pedido.mesa?.numero}
                      </span>
                      <span className="text-xs text-gray-400">
                        · {pedido.usuario?.nome}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">
                      {pedido.itens?.length} itens ·{' '}
                      {new Date(pedido.fechamentoEm).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-gray-800">
                      R$ {Number(pedido.total).toFixed(2)}
                    </span>
                    <button
                      onClick={() => imprimirNota.mutate(pedido.id)}
                      disabled={imprimirNota.isPending}
                      className="flex items-center gap-2 bg-gray-800 hover:bg-gray-900 disabled:bg-gray-400 text-white text-xs font-medium px-3 py-2 rounded-lg transition-colors"
                    >
                      <Printer size={14} />
                      Imprimir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  )
}
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../../store/authStore'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { LogOut } from 'lucide-react'

export default function MesasPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { usuario, logout } = useAuthStore()

  const { data: mesas, isLoading } = useQuery({
    queryKey: ['mesas'],
    queryFn: async () => {
      const { data } = await api.get('/mesas')
      return data
    },
    refetchInterval: 10000,
  })

  const abrirPedido = useMutation({
    mutationFn: async (mesaId: string) => {
      const { data } = await api.post('/pedidos/abrir', { mesaId })
      return data
    },
    onSuccess: (pedido) => {
      queryClient.invalidateQueries({ queryKey: ['mesas'] })
      navigate(`/pedido/${pedido.id}`)
    },
    onError: () => toast.error('Erro ao abrir pedido'),
  })

  function handleMesaClick(mesa: any) {
    if (mesa.status === 'OCUPADA') {
      const pedidoAberto = mesa.pedidos?.[0]
      if (pedidoAberto) {
        navigate(`/pedido/${pedidoAberto.id}`)
      }
      return
    }
    abrirPedido.mutate(mesa.id)
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-2">
            <span className="text-xl">🍽️</span>
            <div>
              <h1 className="font-bold text-gray-800 text-sm">Mesas</h1>
              <p className="text-xs text-gray-400">{usuario?.nome}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {isLoading ? (
          <div className="text-center text-gray-400 py-12">Carregando mesas...</div>
        ) : (
          <>
            <div className="flex gap-4 mb-6 text-sm">
              <span className="flex items-center gap-1.5 text-gray-500">
                <span className="w-3 h-3 rounded bg-green-400 inline-block"></span>
                Livre ({mesas?.filter((m: any) => m.status === 'LIVRE').length})
              </span>
              <span className="flex items-center gap-1.5 text-gray-500">
                <span className="w-3 h-3 rounded bg-orange-400 inline-block"></span>
                Ocupada ({mesas?.filter((m: any) => m.status === 'OCUPADA').length})
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {mesas?.map((mesa: any) => {
                const ocupada = mesa.status === 'OCUPADA'
                const pedido = mesa.pedidos?.[0]
                const totalItens = pedido?.itens?.length || 0

                return (
                  <button
                    key={mesa.id}
                    onClick={() => handleMesaClick(mesa)}
                    disabled={abrirPedido.isPending}
                    className={`rounded-xl p-4 text-left transition-all active:scale-95 border ${
                      ocupada
                        ? 'bg-orange-50 border-orange-200 hover:bg-orange-100'
                        : 'bg-white border-gray-200 hover:bg-green-50 hover:border-green-200'
                    }`}
                  >
                    <div className={`text-xs font-medium mb-1 ${
                      ocupada ? 'text-orange-400' : 'text-gray-400'
                    }`}>
                      Mesa
                    </div>
                    <div className={`text-2xl font-bold ${
                      ocupada ? 'text-orange-600' : 'text-gray-700'
                    }`}>
                      {mesa.numero}
                    </div>
                    <div className={`text-xs mt-1 ${
                      ocupada ? 'text-orange-400' : 'text-green-500'
                    }`}>
                      {ocupada
                        ? totalItens > 0 ? `${totalItens} itens` : 'Aberta'
                        : 'Livre'}
                    </div>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
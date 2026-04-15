import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft, Plus, Pencil, Trash2, X } from 'lucide-react'

export default function AdminCardapio() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [modalProduto, setModalProduto] = useState(false)
  const [produtoEditando, setProdutoEditando] = useState<any>(null)
  const [form, setForm] = useState({
    nome: '', descricao: '', preco: '', destino: 'COZINHA', categoriaId: '', disponivel: true
  })

  const { data: categorias } = useQuery({
    queryKey: ['categorias'],
    queryFn: async () => {
      const { data } = await api.get('/categorias')
      return data
    },
  })

  const { data: produtos } = useQuery({
    queryKey: ['produtos'],
    queryFn: async () => {
      const { data } = await api.get('/produtos')
      return data
    },
  })

  const salvarProduto = useMutation({
    mutationFn: async (dados: any) => {
      if (produtoEditando) {
        return api.put(`/produtos/${produtoEditando.id}`, dados)
      }
      return api.post('/produtos', dados)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produtos'] })
      toast.success(produtoEditando ? 'Produto atualizado!' : 'Produto criado!')
      fecharModal()
    },
    onError: () => toast.error('Erro ao salvar produto'),
  })

  const removerProduto = useMutation({
    mutationFn: (id: string) => api.delete(`/produtos/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produtos'] })
      toast.success('Produto removido!')
    },
    onError: () => toast.error('Erro ao remover produto'),
  })

  function abrirModalNovo() {
    setProdutoEditando(null)
    setForm({ nome: '', descricao: '', preco: '', destino: 'COZINHA', categoriaId: '', disponivel: true })
    setModalProduto(true)
  }

  function abrirModalEditar(produto: any) {
    setProdutoEditando(produto)
    setForm({
      nome: produto.nome,
      descricao: produto.descricao || '',
      preco: produto.preco.toString(),
      destino: produto.destino,
      categoriaId: produto.categoriaId,
      disponivel: produto.disponivel,
    })
    setModalProduto(true)
  }

  function fecharModal() {
    setModalProduto(false)
    setProdutoEditando(null)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    salvarProduto.mutate({ ...form, preco: parseFloat(form.preco) })
  }

  const produtosPorCategoria = categorias?.map((cat: any) => ({
    ...cat,
    produtos: produtos?.filter((p: any) => p.categoriaId === cat.id) || [],
  }))

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <h1 className="font-bold text-gray-800">Cardápio</h1>
          </div>
          <button
            onClick={abrirModalNovo}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Plus size={16} />
            Novo produto
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {produtosPorCategoria?.map((cat: any) => (
          <div key={cat.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <div>
                <span className="font-semibold text-gray-700">{cat.nome}</span>
                <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                  cat.destino === 'COZINHA'
                    ? 'bg-orange-100 text-orange-600'
                    : 'bg-blue-100 text-blue-600'
                }`}>
                  {cat.destino === 'COZINHA' ? 'Cozinha' : 'Bar'}
                </span>
              </div>
              <span className="text-xs text-gray-400">{cat.produtos.length} produtos</span>
            </div>

            {cat.produtos.length === 0 ? (
              <p className="text-sm text-gray-400 px-5 py-4">Nenhum produto nesta categoria.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {cat.produtos.map((produto: any) => (
                  <div key={produto.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{produto.nome}</p>
                      {produto.descricao && (
                        <p className="text-xs text-gray-400 mt-0.5">{produto.descricao}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-gray-700">
                        R$ {Number(produto.preco).toFixed(2)}
                      </span>
                      <button
                        onClick={() => abrirModalEditar(produto)}
                        className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-600"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => removerProduto.mutate(produto.id)}
                        className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-gray-400 hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </main>

      {/* Modal produto */}
      {modalProduto && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-800">
                {produtoEditando ? 'Editar produto' : 'Novo produto'}
              </h2>
              <button onClick={fecharModal} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                <input
                  value={form.nome}
                  onChange={e => setForm({ ...form, nome: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <input
                  value={form.descricao}
                  onChange={e => setForm({ ...form, descricao: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.preco}
                    onChange={e => setForm({ ...form, preco: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Destino</label>
                  <select
                    value={form.destino}
                    onChange={e => setForm({ ...form, destino: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    <option value="COZINHA">Cozinha</option>
                    <option value="BAR">Bar</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                <select
                  value={form.categoriaId}
                  onChange={e => setForm({ ...form, categoriaId: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  required
                >
                  <option value="">Selecione...</option>
                  {categorias?.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>{cat.nome}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="disponivel"
                  checked={form.disponivel}
                  onChange={e => setForm({ ...form, disponivel: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="disponivel" className="text-sm text-gray-700">Disponível no cardápio</label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={fecharModal}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvarProduto.isPending}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  {salvarProduto.isPending ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
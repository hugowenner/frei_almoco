'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { 
  ChefHat, 
  ArrowLeft, 
  LogOut, 
  RefreshCw, 
  Users, 
  Utensils, 
  CheckCircle, 
  XCircle, 
  Clock,
  TrendingUp,
  Calendar
} from 'lucide-react'

interface User {
  id: number
  nome: string
  email: string
  is_admin: boolean
  almoco: string | null
  jantar: string | null
}

interface Summary {
  almoco: {
    sim: number
    nao: number
  }
  jantar: {
    sim: number
    nao: number
  }
  usuarios: User[]
}

export default function AdminPanel() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      router.push('/')
      return
    }

    const user = JSON.parse(userData)
    if (!user.isAdmin) {
      router.push('/dashboard')
      return
    }

    fetchSummary(token)
  }, [router])

  const fetchSummary = async (token: string) => {
    try {
      const response = await fetch('/api/votos/resumo', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setSummary(data)
        setLastUpdated(new Date())
      } else {
        toast({
          title: "Erro",
          description: "Não foi possível carregar o resumo",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao conectar com o servidor",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRefresh = () => {
    const token = localStorage.getItem('token')
    if (token) {
      setIsLoading(true)
      fetchSummary(token)
    }
  }

  const handleBack = () => {
    router.push('/dashboard')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Cabeçalho */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 bg-white p-6 rounded-2xl shadow-md">
          <div className="mb-4 md:mb-0">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <ChefHat className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">Painel do Cozinheiro</h1>
            </div>
            <p className="text-gray-600">Resumo de confirmações de refeições</p>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(lastUpdated)}</span>
              <Clock className="h-4 w-4 ml-2" />
              <span>{formatTime(lastUpdated)}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              onClick={handleRefresh}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Atualizar
            </Button>
            <Button 
              variant="outline" 
              onClick={handleBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>

        {summary && (
          <>
            {/* Cards de Resumo */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <Card className="bg-white shadow-md rounded-2xl overflow-hidden">
                <div className="h-2 bg-indigo-500"></div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="h-5 w-5 text-indigo-600" />
                    Total de Frades
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-indigo-600">
                    {summary.usuarios.length}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Usuários cadastrados</p>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-md rounded-2xl overflow-hidden">
                <div className="h-2 bg-green-500"></div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Almoço - SIM
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">
                    {summary.almoco.sim}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Confirmaram presença</p>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-md rounded-2xl overflow-hidden">
                <div className="h-2 bg-red-500"></div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    Almoço - NÃO
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-600">
                    {summary.almoco.nao}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Não comparecerão</p>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-md rounded-2xl overflow-hidden">
                <div className="h-2 bg-blue-500"></div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-600" />
                    Taxa de Resposta
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">
                    {Math.round((summary.almoco.sim + summary.almoco.nao) / summary.usuarios.length * 100)}%
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Respostas para almoço</p>
                </CardContent>
              </Card>
            </div>

            {/* Cards Detalhados */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <Card className="bg-white shadow-md rounded-2xl overflow-hidden">
                <div className="h-2 bg-green-500"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Utensils className="h-5 w-5 text-green-600" />
                    🥗 Almoço
                  </CardTitle>
                  <CardDescription>Confirmações para o almoço de hoje</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <div className="text-3xl font-bold text-green-600">
                        {summary.almoco.sim}
                      </div>
                      <div className="text-sm text-green-800 font-medium">SIM</div>
                      <div className="text-xs text-green-600 mt-1">Confirmaram presença</div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg text-center">
                      <div className="text-3xl font-bold text-red-600">
                        {summary.almoco.nao}
                      </div>
                      <div className="text-sm text-red-800 font-medium">NÃO</div>
                      <div className="text-xs text-red-600 mt-1">Não comparecerão</div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-lg font-semibold">
                          Total: {summary.almoco.sim + summary.almoco.nao}
                        </div>
                        <div className="text-sm text-gray-600">Respostas recebidas</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">
                          {summary.usuarios.length - (summary.almoco.sim + summary.almoco.nao)}
                        </div>
                        <div className="text-sm text-gray-600">Pendentes</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-md rounded-2xl overflow-hidden">
                <div className="h-2 bg-blue-500"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Utensils className="h-5 w-5 text-blue-600" />
                    🍛 Jantar
                  </CardTitle>
                  <CardDescription>Confirmações para o jantar de hoje</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <div className="text-3xl font-bold text-green-600">
                        {summary.jantar.sim}
                      </div>
                      <div className="text-sm text-green-800 font-medium">SIM</div>
                      <div className="text-xs text-green-600 mt-1">Confirmaram presença</div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg text-center">
                      <div className="text-3xl font-bold text-red-600">
                        {summary.jantar.nao}
                      </div>
                      <div className="text-sm text-red-800 font-medium">NÃO</div>
                      <div className="text-xs text-red-600 mt-1">Não comparecerão</div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-lg font-semibold">
                          Total: {summary.jantar.sim + summary.jantar.nao}
                        </div>
                        <div className="text-sm text-gray-600">Respostas recebidas</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">
                          {summary.usuarios.length - (summary.jantar.sim + summary.jantar.nao)}
                        </div>
                        <div className="text-sm text-gray-600">Pendentes</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabela de Frades */}
            <Card className="bg-white shadow-md rounded-2xl overflow-hidden">
              <div className="h-2 bg-indigo-500"></div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-indigo-600" />
                  Lista de Frades
                </CardTitle>
                <CardDescription>Respostas individuais para hoje</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[250px]">Nome</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead className="text-center w-[120px]">Almoço</TableHead>
                        <TableHead className="text-center w-[120px]">Jantar</TableHead>
                        <TableHead className="text-center w-[100px]">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {summary.usuarios.map((usuario) => (
                        <TableRow key={usuario.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {usuario.nome}
                              {usuario.is_admin && (
                                <Badge variant="secondary" className="bg-indigo-100 text-indigo-800">
                                  Admin
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-600">{usuario.email}</TableCell>
                          <TableCell className="text-center">
                            {usuario.almoco ? (
                              <Badge 
                                variant={usuario.almoco === 'sim' ? 'default' : 'secondary'}
                                className={usuario.almoco === 'sim' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-red-100 text-red-800 hover:bg-red-200'}
                              >
                                {usuario.almoco === 'sim' ? 'SIM' : 'NÃO'}
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-gray-500">
                                Pendente
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {usuario.jantar ? (
                              <Badge 
                                variant={usuario.jantar === 'sim' ? 'default' : 'secondary'}
                                className={usuario.jantar === 'sim' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-red-100 text-red-800 hover:bg-red-200'}
                              >
                                {usuario.jantar === 'sim' ? 'SIM' : 'NÃO'}
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-gray-500">
                                Pendente
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {usuario.almoco && usuario.jantar ? (
                              <Badge variant="outline" className="bg-green-100 text-green-800">
                                Completo
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                                Incompleto
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-200 flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    Mostrando {summary.usuarios.length} frades
                  </div>
                  <div className="text-sm text-gray-500">
                    Última atualização: {formatTime(lastUpdated)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
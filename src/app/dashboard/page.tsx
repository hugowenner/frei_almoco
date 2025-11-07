'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Clock, CheckCircle, XCircle, AlertCircle, User, LogOut, ChefHat } from 'lucide-react'

interface Vote {
  id: number
  usuario_id: number
  data: string
  refeicao: string
  resposta: string
  criado_em: string
  user: {
    nome: string
    email: string
  }
}

interface User {
  id: number
  nome: string
  email: string
  isAdmin: boolean
}

export default function Dashboard() {
  const [votos, setVotos] = useState<Vote[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())
  const router = useRouter()
  const { toast } = useToast()

  // Atualizar o tempo a cada minuto
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      router.push('/')
      return
    }

    setUser(JSON.parse(userData))
    fetchVotos(token)
  }, [router])

  const fetchVotos = async (token: string) => {
    try {
      const response = await fetch('/api/votos', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setVotos(data)
      } else {
        toast({
          title: "Erro",
          description: "Não foi possível carregar os votos",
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

  const handleVote = async (refeicao: string, resposta: string) => {
    const token = localStorage.getItem('token')
    if (!token) return

    try {
      const response = await fetch('/api/votos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ refeicao, resposta })
      })

      if (response.ok) {
        const data = await response.json()
        setVotos(prev => [...prev.filter(v => v.refeicao !== refeicao), data])
        
        toast({
          title: "Sucesso",
          description: `Resposta para ${refeicao === 'almoco' ? 'almoço' : 'jantar'} registrada!`,
        })
      } else {
        const error = await response.json()
        toast({
          title: "Erro",
          description: error.error || "Não foi possível registrar o voto",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao conectar com o servidor",
        variant: "destructive",
      })
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  const getVoteStatus = (refeicao: string) => {
    const voto = votos.find(v => v.refeicao === refeicao)
    return voto ? voto.resposta : null
  }

  const isTimeExpired = (refeicao: string) => {
    const hours = currentTime.getHours()
    
    if (refeicao === 'almoco') {
      return hours >= 10
    }
    if (refeicao === 'jantar') {
      return hours >= 17
    }
    return false
  }

  const getTimeRemaining = (refeicao: string) => {
    const now = currentTime
    const limit = new Date(now)
    
    if (refeicao === 'almoco') {
      limit.setHours(10, 0, 0, 0)
    } else if (refeicao === 'jantar') {
      limit.setHours(17, 0, 0, 0)
    }
    
    const diff = limit.getTime() - now.getTime()
    
    if (diff <= 0) return 'Encerrado'
    
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    
    return `${hours}h ${minutes}m`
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
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 bg-white p-6 rounded-2xl shadow-md">
          <div className="mb-4 md:mb-0">
            <h1 className="text-3xl font-bold text-gray-900">Sistema de Refeições</h1>
            <p className="text-gray-600 flex items-center gap-2 mt-1">
              <User className="h-4 w-4" />
              Bem-vindo, {user?.nome}!
            </p>
            <p className="text-sm text-gray-500 flex items-center gap-2 mt-1">
              <Clock className="h-4 w-4" />
              {formatDate(currentTime)} • {formatTime(currentTime)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {user?.isAdmin && (
              <Button 
                variant="outline" 
                onClick={() => router.push('/admin')}
                className="flex items-center gap-2"
              >
                <ChefHat className="h-4 w-4" />
                Painel do Cozinheiro
              </Button>
            )}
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

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <RefeicaoCard
            tipo="almoco"
            titulo="🥗 Almoço"
            descricao="Disponível até 10h00"
            tempoRestante={getTimeRemaining('almoco')}
            votoAtual={getVoteStatus('almoco')}
            isExpired={isTimeExpired('almoco')}
            onVote={handleVote}
          />
          
          <RefeicaoCard
            tipo="jantar"
            titulo="🍛 Jantar"
            descricao="Disponível até 17h00"
            tempoRestante={getTimeRemaining('jantar')}
            votoAtual={getVoteStatus('jantar')}
            isExpired={isTimeExpired('jantar')}
            onVote={handleVote}
          />
        </div>

        {/* Histórico de Votos */}
        <Card className="bg-white shadow-md rounded-2xl p-6">
          <CardHeader>
            <CardTitle className="text-xl font-semibold flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Histórico de Votos
            </CardTitle>
            <CardDescription>Seus votos registrados recentemente</CardDescription>
          </CardHeader>
          <CardContent>
            {votos.length > 0 ? (
              <div className="space-y-4">
                {votos.map((voto) => (
                  <div key={voto.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <span className="font-medium capitalize">{voto.refeicao === 'almoco' ? 'Almoço' : 'Jantar'}</span>
                      <span className="text-gray-500 text-sm ml-2">{new Date(voto.data).toLocaleDateString('pt-BR')}</span>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${voto.resposta === 'sim' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {voto.resposta === 'sim' ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      {voto.resposta === 'sim' ? 'SIM' : 'NÃO'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">Nenhum voto registrado ainda.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

interface RefeicaoCardProps {
  tipo: string
  titulo: string
  descricao: string
  tempoRestante: string
  votoAtual: string | null
  isExpired: boolean
  onVote: (refeicao: string, resposta: string) => void
}

function RefeicaoCard({ tipo, titulo, descricao, tempoRestante, votoAtual, isExpired, onVote }: RefeicaoCardProps) {
  return (
    <Card className="bg-white shadow-md rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg">
      <div className={`h-2 ${isExpired ? 'bg-red-500' : votoAtual ? 'bg-green-500' : 'bg-blue-500'}`}></div>
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-xl font-semibold">{titulo}</CardTitle>
        <CardDescription>{descricao}</CardDescription>
        {!isExpired && (
          <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            <Clock className="h-4 w-4 mr-1" />
            Restam: {tempoRestante}
          </div>
        )}
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-4 pt-2">
        {votoAtual ? (
          <div className="text-center py-4">
            <div className="text-4xl mb-3">
              {votoAtual === 'sim' ? <CheckCircle className="h-12 w-12 text-green-500 mx-auto" /> : <XCircle className="h-12 w-12 text-red-500 mx-auto" />}
            </div>
            <p className="text-green-600 font-medium text-lg">Resposta registrada</p>
            <p className="text-gray-600">Você disse: {votoAtual === 'sim' ? 'SIM' : 'NÃO'}</p>
            {!isExpired && (
              <Button
                variant="outline"
                className="mt-4 text-sm"
                onClick={() => onVote(tipo, votoAtual === 'sim' ? 'nao' : 'sim')}
              >
                Alterar resposta
              </Button>
            )}
          </div>
        ) : isExpired ? (
          <div className="text-center py-4">
            <div className="text-4xl mb-3">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
            </div>
            <p className="text-red-600 font-medium text-lg">Período encerrado</p>
            <p className="text-gray-600">Não é mais possível registrar sua resposta</p>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-4 w-full">
            <p className="text-gray-600 text-center">Você irá comer no restaurante hoje?</p>
            <div className="flex gap-4">
              <Button
                className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-xl text-lg shadow-md transition-all duration-300 hover:shadow-lg flex items-center gap-2"
                onClick={() => onVote(tipo, 'sim')}
              >
                <CheckCircle className="h-5 w-5" />
                SIM
              </Button>
              <Button
                className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-xl text-lg shadow-md transition-all duration-300 hover:shadow-lg flex items-center gap-2"
                onClick={() => onVote(tipo, 'nao')}
              >
                <XCircle className="h-5 w-5" />
                NÃO
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
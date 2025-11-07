import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { db } from '@/lib/db'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret'

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Token não fornecido' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    const decoded = jwt.verify(token, JWT_SECRET) as any

    if (!decoded.isAdmin) {
      return NextResponse.json(
        { error: 'Acesso não autorizado' },
        { status: 403 }
      )
    }

    const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD

    const votos = await db.vote.findMany({
      where: {
        data: today
      },
      include: {
        user: {
          select: {
            nome: true,
            email: true
          }
        }
      }
    })

    const usuarios = await db.user.findMany({
      select: {
        id: true,
        nome: true,
        email: true,
        is_admin: true
      }
    })

    const resumo = {
      almoco: {
        sim: votos.filter(v => v.refeicao === 'almoco' && v.resposta === 'sim').length,
        nao: votos.filter(v => v.refeicao === 'almoco' && v.resposta === 'nao').length
      },
      jantar: {
        sim: votos.filter(v => v.refeicao === 'jantar' && v.resposta === 'sim').length,
        nao: votos.filter(v => v.refeicao === 'jantar' && v.resposta === 'nao').length
      },
      usuarios: usuarios.map(user => {
        const votoAlmoco = votos.find(v => v.usuario_id === user.id && v.refeicao === 'almoco')
        const votoJantar = votos.find(v => v.usuario_id === user.id && v.refeicao === 'jantar')
        
        return {
          id: user.id,
          nome: user.nome,
          email: user.email,
          is_admin: user.is_admin === 1,
          almoco: votoAlmoco?.resposta || null,
          jantar: votoJantar?.resposta || null
        }
      })
    }

    return NextResponse.json(resumo)
  } catch (error) {
    console.error('Get resumo error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
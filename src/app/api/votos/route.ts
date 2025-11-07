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
    
    const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD

    const votos = await db.vote.findMany({
      where: {
        usuario_id: decoded.userId,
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

    return NextResponse.json(votos)
  } catch (error) {
    console.error('Get votes error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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

    const { refeicao, resposta } = await request.json()

    if (!refeicao || !resposta) {
      return NextResponse.json(
        { error: 'Refeição e resposta são obrigatórias' },
        { status: 400 }
      )
    }

    if (!['almoco', 'jantar'].includes(refeicao)) {
      return NextResponse.json(
        { error: 'Refeição inválida' },
        { status: 400 }
      )
    }

    if (!['sim', 'nao'].includes(resposta)) {
      return NextResponse.json(
        { error: 'Resposta inválida' },
        { status: 400 }
      )
    }

    const now = new Date()
    const hours = now.getHours()
    
    if (refeicao === 'almoco' && hours >= 10) {
      return NextResponse.json(
        { error: 'Horário limite para almoço (10:00) já passou' },
        { status: 400 }
      )
    }

    if (refeicao === 'jantar' && hours >= 17) {
      return NextResponse.json(
        { error: 'Horário limite para jantar (17:00) já passou' },
        { status: 400 }
      )
    }

    const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD

    const voto = await db.vote.create({
      data: {
        usuario_id: decoded.userId,
        data: today,
        refeicao,
        resposta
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

    return NextResponse.json(voto)
  } catch (error) {
    console.error('Create vote error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
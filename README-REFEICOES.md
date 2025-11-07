# Sistema de Confirmação de Refeições para Frades

Um sistema web simples e funcional para que frades confirmem se irão almoçar ou jantar na Cúria.

## 🎯 Funcionalidades

- 🔐 **Login com autenticação JWT**
- 🍽️ **Confirmação de refeições** (Almoço e Jantar)
- ⏰ **Controle de horário**:
  - Almoço: disponível até 10h00
  - Jantar: disponível até 17h00
- 👨‍🍳 **Painel do administrador** para o cozinheiro
- 📊 **Resumo em tempo real** das confirmações

## 🚀 Como usar

### Acesso ao Sistema

O sistema está rodando em: `http://localhost:3000`

### Usuários para Teste

**Frades:**
- Email: `frei.joao@curia.com` | Senha: `123456`
- Email: `frei.pedro@curia.com` | Senha: `123456`
- Email: `frei.carlos@curia.com` | Senha: `123456`

**Administrador (Cozinheiro):**
- Email: `cozinheiro@curia.com` | Senha: `123456`

### Fluxo de Uso

1. **Login**: Acesse com email e senha
2. **Dashboard do Frade**:
   - Visualize cards para Almoço e Jantar
   - Clique em "SIM" ou "NÃO" para confirmar presença
   - Após votar, o card mostra "Resposta registrada ✅"
   - Após o horário limite, mostra "Período encerrado ⏰"
3. **Painel do Administrador**:
   - Acesse através do botão "Painel do Cozinheiro"
   - Visualize resumo de confirmações
   - Veja lista completa de frades e suas respostas

## 🛠️ Tecnologias Utilizadas

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes
- **Banco de Dados**: SQLite com Prisma ORM
- **Autenticação**: JWT (JSON Web Tokens)
- **Estilização**: Tailwind CSS com componentes shadcn/ui

## 📋 Regras de Negócio

- Cada frade só pode votar uma vez por refeição por dia
- Almoço só pode ser confirmado até 10h00
- Jantar só pode ser confirmado até 17h00
- Apenas administradores podem acessar o painel do cozinheiro

## 🗂️ Estrutura do Projeto

```
src/
├── app/
│   ├── api/
│   │   ├── auth/login/route.ts    # API de login
│   │   ├── votos/route.ts         # API de votos
│   │   ├── votos/resumo/route.ts  # API de resumo (admin)
│   │   └── usuarios/route.ts      # API de usuários (admin)
│   ├── page.tsx                   # Página de login
│   ├── dashboard/page.tsx         # Dashboard do frade
│   └── admin/page.tsx             # Painel do administrador
├── components/ui/                 # Componentes shadcn/ui
└── lib/
    ├── db.ts                      # Cliente Prisma
    └── utils.ts                   # Utilitários
```

## 🚀 Desenvolvimento

O projeto já está configurado e rodando. Para desenvolvimento:

```bash
# O servidor de desenvolvimento já está rodando
# Acesse http://localhost:3000
```

## 📝 Notas

- O sistema utiliza localStorage para armazenar o token JWT
- As senhas estão hasheadas com bcryptjs
- O banco de dados SQLite é persistente
- O design é responsivo para mobile e desktop
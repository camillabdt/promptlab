# PromptLab 🧠

**Plataforma de aprendizagem progressiva em Engenharia de Prompt**

> Melhores prompts. Menos tokens. Mais aprendizado.

---

## O que é

O PromptLab é uma plataforma web que ajuda estudantes a desenvolver habilidades de
Engenharia de Prompt. Você escreve um prompt, recebe uma avaliação com sinaleira
🟢🟡🔴, compara versões com diff e economia de tokens, e avança por desafios com gamificação.

---

## Stack

- **Backend:** Python + FastAPI + Groq (LLM)
- **Frontend:** React + Vite
- **LLM:** Groq API (llama3-8b-8192, gratuito)
- **Tokens:** tiktoken (local, sem custo)
- **Estado:** localStorage (sem banco de dados no MVP)

---

## Pré-requisitos

- Python 3.11+
- Node.js 18+
- Chave de API do Groq (grátis em https://console.groq.com)

---

## Instalação

### 1. Clone o projeto
```bash
git clone <repo>
cd promptlab
```

### 2. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Linux/Mac
# ou: venv\Scripts\activate     # Windows

pip install -r requirements.txt

cp .env.example .env
# Edite .env e adicione sua GROQ_API_KEY
```

### 3. Frontend
```bash
cd frontend
npm install
```

---

## Rodando

### Terminal 1 — Backend
```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

### Terminal 2 — Frontend
```bash
cd frontend
npm run dev
```

Acesse: **http://localhost:5173**

---

## Funcionalidades do MVP

| Funcionalidade | Descrição |
|---|---|
| 🔍 **Analisar** | Avalia um prompt com sinaleira 🟢🟡🔴, score, critérios e feedback |
| ↔️ **Comparar** | Compara duas versões de um prompt com diff e economia de tokens |
| 🎯 **Desafios** | 8 desafios progressivos (iniciante → avançado) com XP |
| 📈 **Progresso** | Painel com XP, níveis, conquistas e estatísticas |

---

## Critérios de avaliação dos prompts

| Critério | O que avalia |
|---|---|
| Clareza do objetivo | O objetivo está explícito e bem definido? |
| Contexto relevante | O contexto é suficiente e pertinente? |
| Formato da saída | O prompt especifica o formato esperado? |
| Concisão | Há redundâncias ou informações desnecessárias? |
| Especificidade | As instruções são acionáveis e específicas? |

---

## Divisão de tarefas (dupla)

**Camilla** — Backend + Análise de Prompts
- FastAPI, Groq, tiktoken
- Rotas: `/analyze`, `/compare`
- Componente `Sinaleira`
- Página `Analyze` e `Compare`

**Lívia** — Frontend + Gamificação
- React, Vite, roteamento
- Hook `useProgress` (XP, níveis, conquistas)
- Página `Challenges` e `Progress`
- Sistema de XP e achievements

---

## Estrutura do projeto

```
promptlab/
├── backend/
│   ├── main.py              # FastAPI app
│   ├── groq_service.py      # Integração com Groq LLM
│   ├── token_counter.py     # Contagem de tokens com tiktoken
│   ├── requirements.txt
│   ├── .env.example
│   └── routes/
│       ├── analyze.py       # POST /api/analyze
│       ├── compare.py       # POST /api/compare
│       ├── challenges.py    # GET  /api/challenges
│       └── progress.py      # GET/POST /api/progress/*
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx           # Roteamento + navbar
        ├── index.css         # Design tokens
        ├── hooks/
        │   └── useProgress.js  # XP, níveis, conquistas (localStorage)
        ├── utils/
        │   └── api.js          # Axios client
        ├── components/
        │   └── Sinaleira.jsx   # Componente de avaliação
        └── pages/
            ├── Analyze.jsx     # Editor + sinaleira
            ├── Compare.jsx     # Diff entre versões
            ├── Challenges.jsx  # Lista de desafios
            └── Progress.jsx    # Painel de progresso
```

---

## API endpoints

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/analyze` | Analisa um prompt |
| POST | `/api/compare` | Compara dois prompts |
| GET  | `/api/challenges` | Lista todos os desafios |
| GET  | `/api/challenges/:id` | Retorna um desafio |
| POST | `/api/progress/level` | Calcula nível por XP |
| GET  | `/api/progress/achievements` | Lista conquistas |
| GET  | `/api/progress/levels` | Lista níveis |

---

## Groq API (gratuita)

1. Acesse https://console.groq.com
2. Crie uma conta (grátis)
3. Gere uma API Key
4. Adicione ao `.env`: `GROQ_API_KEY=gsk_...`

O modelo usado é `llama3-8b-8192` — rápido e gratuito no tier free.

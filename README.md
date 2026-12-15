# Guia Cidadão – Triador Pré-Processual

Sistema web de Tecnologia Cívica e Acesso à Justiça alinhado aos **ODS 16** (Paz, Justiça e Instituições Eficazes) e **ODS 10** (Redução das Desigualdades). Ajuda o cidadão a descobrir qual órgão público procurar (**Ministério Público**, **Defensoria Pública**, **Juizado Especial Cível** ou **Procon**), entender seus direitos em linguagem simples e gerar um checklist personalizado de documentos em PDF (com tipografia **Google Sans**).

> ⚠️ Ferramenta **informativa e de triagem administrativa**. Não substitui advogado, defensor público ou promotor de justiça. O conteúdo inicial do comando `seed_dados` deve ser revisado por operadores jurídicos antes de uso oficial.

---

## Estrutura do Repositório

```text
backend/    API REST em Python (Django + Django REST Framework + Admin + seed_dados)
frontend/   SPA em React 19 + Vite + TypeScript + Tailwind CSS v4 + HeroUI Calendar + jsPDF
```

---

## Como rodar localmente (Passo a Passo)

### Pré-requisitos
- **Python 3.10+**
- **Node.js 18+** (recomendado Node 20+) e **npm**

Você vai usar **dois terminais abertos simultaneamente**: um para o **backend** (`localhost:8000`) e outro para o **frontend** (`localhost:5173`).

### 1. Subir o Backend (Terminal 1)

Entre na pasta `backend`, crie e ative o ambiente virtual, instale as dependências, crie o banco SQLite e popule os dados iniciais:

**No Windows (PowerShell):**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py seed_dados
python manage.py createsuperuser   # opcional: para acessar /admin/
python manage.py runserver
```

**No Linux / macOS:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_dados
python manage.py createsuperuser   # opcional: para acessar /admin/
python manage.py runserver
```

> **Dica:** caso o PowerShell bloqueie a ativação do `.venv`, você pode rodar os comandos diretamente pelo executável do ambiente virtual sem precisar ativar:
> `.\.venv\Scripts\python.exe manage.py runserver`

Com o servidor rodando, verifique:
- API de categorias: `http://localhost:8000/api/categorias/`
- Painel Administrativo (Django Admin): `http://localhost:8000/admin/`
- Para recriar os dados iniciais do zero a qualquer momento: `python manage.py seed_dados --limpar`

### 2. Subir o Frontend (Terminal 2)

Em um segundo terminal, entre na pasta `frontend`, instale os pacotes, configure o `.env` apontando para a API local e inicie o Vite:

**No Windows (PowerShell):**
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

**No Linux / macOS:**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Abra no navegador: **`http://localhost:5173`**

Para gerar o build de produção localmente:
```bash
cd frontend
npm run build
```

---

## Alternando a Paleta de Cores (Plano 1 vs. Plano 2)

O frontend possui duas paletas completas configuradas por variáveis CSS. Para alternar toda a interface, edite apenas a constante `PALETA_ATIVA` em `frontend/src/paleta.js`:

```js
export const PALETA_ATIVA = "plano2"; // ou "padrao"
```

- `"padrao"` — Azul Cívico Cobalto (`#00288E`) + Verde Esmeralda (`#006C4A`).
- `"plano2"` — Periwinkle, Lilás/Rosa Pastel e Marinho Suave (`#222B45`).

---

## Endpoints da API e Motor de Regras

- `GET /api/categorias/` — Lista os temas ativos da Etapa 1.
- `POST /api/triagem/` — Avalia as respostas e retorna órgão indicado, justificativa, alerta de urgência, glossário e checklist.

Exemplo de corpo para `POST /api/triagem/`:
```json
{
  "categoria": "consumo",
  "envolve_empresa": true,
  "pode_pagar_advogado": false,
  "risco_imediato": false,
  "afeta_coletivo": false
}
```

Cada `RegraTriagem` no Django Admin possui condições booleanas opcionais (vazio = "não importa"). Vence a regra **ativa** compatível com maior `prioridade` (em caso de empate, vence a mais específica). Caso nenhuma regra case, o sistema utiliza a Defensoria Pública como fallback seguro.

---

## Deploy em Produção

### Frontend (Vercel ou Netlify)
- **Vercel (`frontend/vercel.json`):** importe o repositório com **Root Directory** = `frontend` e defina a variável de ambiente `VITE_API_URL=https://SUA-API.onrender.com/api` (sem barra no final).
- **Netlify (`frontend/netlify.toml`):** já configurado com `base = "frontend"`, `publish = "dist"` e redirect SPA `/* -> /index.html (200)`. Defina `VITE_API_URL` nas variáveis do site.

### Backend + Banco PostgreSQL (Render + Supabase)
- Crie um projeto no **Supabase**, copie a connection string do **Session pooler** (porta `5432`) e informe em `DATABASE_URL` no **Render** (o blueprint `render.yaml` na raiz já configura build, migrações, arquivos estáticos e `gunicorn`).
- Ajuste `ALLOWED_HOSTS` com o domínio do Render (sem `https://`) e `CORS_ALLOWED_ORIGINS` com a URL pública do frontend (ex.: `https://seu-projeto.vercel.app`, sem `/` no final).

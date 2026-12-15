# Guia Cidadão – Triador Pré-Processual

Sistema web de Tecnologia Cívica e Acesso à Justiça (ODS 16 e ODS 10). Ajuda o cidadão a descobrir qual órgão
procurar (Ministério Público, Defensoria Pública, Juizado Especial Cível ou Procon), entender seus direitos em
linguagem simples e gerar um checklist de documentos em PDF.

> ⚠️ Ferramenta **informativa e de triagem administrativa**. Não substitui advogado, defensor público ou promotor.
> O conteúdo do `seed_dados` deve ser revisado por operadores jurídicos antes de ir para produção.

## Estrutura

```
backend/    Django + DRF (API REST, Django Admin, comando seed_dados)
frontend/   React + Vite + Tailwind (SPA, pronta para Netlify)
```

Endpoints: `GET /api/categorias/` · `POST /api/triagem/` · Admin em `/admin/`.

Exemplo de `POST /api/triagem/`:
```json
{"categoria":"consumo","envolve_empresa":true,"pode_pagar_advogado":false,"risco_imediato":false,"afeta_coletivo":false}
```

## Rodando o backend (Python 3.10+)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate    |  Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # Windows: copy .env.example .env
python manage.py makemigrations triagem
python manage.py migrate
python manage.py seed_dados     # popula regras, órgãos, documentos e glossário
python manage.py createsuperuser
python manage.py runserver      # http://localhost:8000
```

Use `python manage.py seed_dados --limpar` para recriar tudo do zero. Depois, em `/admin/`, operadores
editam `CategoriaProblema`, `OrgaoPublico`, `DocumentoNecessario`, `RegraTriagem` (e o glossário).

### Como funcionam as regras
Cada `RegraTriagem` tem condições opcionais (categoria, envolve empresa, pode pagar advogado, risco imediato,
afeta coletivo). Campo vazio = "não importa". Vence a regra **ativa** que casa com as respostas e tem maior
`prioridade`; empate vai para a mais específica. Sem regra aplicável, o fallback é a Defensoria Pública.

## Rodando o frontend (Node 18+)

```bash
cd frontend
npm install
cp .env.example .env            # VITE_API_URL=http://localhost:8000/api
npm run dev                     # http://localhost:5173
```

Build de produção: `npm run build` (saída em `frontend/dist`).

## Deploy do frontend no Netlify

1. Suba o repositório para GitHub/GitLab.
2. No Netlify: **Add new site → Import an existing project** e escolha o repositório.
3. O `frontend/netlify.toml` já define `base = frontend`, build `npm run build`, publicação em `dist` e o redirect
   SPA `/* → /index.html (200)`.
4. Em **Site settings → Environment variables**, crie `VITE_API_URL` com a URL pública da API
   (ex.: `https://sua-api.onrender.com/api`) e faça um novo deploy.
5. No backend, inclua a URL do Netlify em `CORS_ALLOWED_ORIGINS` (sem barra final).

## Deploy do backend (separado)

Qualquer host Python (Render, Railway, Fly.io, VPS):

- Variáveis: `SECRET_KEY` (forte), `DEBUG=False`, `ALLOWED_HOSTS=seu-dominio`, `CORS_ALLOWED_ORIGINS=https://seu-site.netlify.app`,
  `DATABASE_URL=postgres://...` (PostgreSQL; sem ela usa SQLite).
- Build: `pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput && python manage.py seed_dados`
- Start: `gunicorn config.wsgi`

## Acessibilidade
Barra persistente com `A+`/`A-`/Resetar, alto contraste e leitura em voz alta (Web Speech API, pt-BR). As
preferências de fonte e contraste ficam salvas no navegador.

# Biblioteca IFMA 📚

Aplicativo mobile feito com React Native + Expo para gerenciar os livros da biblioteca do IFMA. O app consome a API da Biblioteca (FastAPI), que fica na pasta [`api/`](api/) deste repositório, e permite listar, consultar, cadastrar, editar e excluir livros.

## Funcionalidades

- Lista de livros vinda da API, com filtro por categoria e busca por título ou autor (GET)
- Tela de detalhes do livro (GET por id)
- Cadastro de livro (POST)
- Edição de livro (PUT)
- Exclusão com confirmação (DELETE)
- Mensagens de erro quando a API está fora do ar, com botão para tentar de novo

## Como rodar

1. Ligue a API (detalhes em [`api/README.md`](api/README.md)):

   ```bash
   cd api
   python -m venv .venv
   source .venv/bin/activate      # Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn main:app --host 0.0.0.0 --reload
   ```

2. Instale as dependências e inicie o app:

   ```bash
   npm install
   npx expo start
   ```

3. Abra no Expo Go (o celular precisa estar no mesmo Wi-Fi do computador) ou aperte `w` para abrir no navegador.

O app descobre sozinho o IP do computador que está rodando o Expo e acessa a API na porta 8000. Se precisar usar outro endereço, crie um arquivo `.env` com:

```
EXPO_PUBLIC_API_URL=http://192.168.0.10:8000
```

## Estrutura

```
api/               API em FastAPI (Python)
app/
  _layout.tsx      navegação (Stack)
  index.tsx        tela inicial com a lista de livros
  livro/[id].tsx   detalhes, editar e excluir
  livro/form.tsx   cadastro e edição
services/
  api.ts           todas as requisições HTTP para a API
  avisos.ts        alertas e confirmações
constants/
  cores.ts         paleta de cores do app
```

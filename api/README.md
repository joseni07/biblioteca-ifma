# API da Biblioteca IFMA

API feita com FastAPI para o aplicativo [Biblioteca IFMA](https://github.com/joseni07/biblioteca-ifma). Os livros ficam salvos num banco SQLite (`biblioteca.db`), criado automaticamente na primeira execução.

## Como rodar

```bash
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --reload
```

A documentação fica em http://127.0.0.1:8000/docs

O `--host 0.0.0.0` é necessário para o celular (Expo Go) conseguir acessar a API pela rede Wi-Fi.

## Rotas

| Método | Rota | O que faz |
|---|---|---|
| GET | `/livros` | Lista os livros (aceita `?categoria=` e `?busca=`) |
| GET | `/livros/{id}` | Mostra um livro |
| POST | `/livros` | Cadastra um livro |
| PUT | `/livros/{id}` | Atualiza um livro |
| DELETE | `/livros/{id}` | Exclui um livro |
| GET | `/autores` | Lista os autores |
| GET | `/categorias` | Lista as categorias |
| GET | `/busca/autor/{nome}` | Busca por autor |
| GET | `/exercicio/ano/{ano}` | Livros de um ano |
| GET | `/livros/depois-de/{ano}` | Livros a partir de um ano |

## Testes

Com a API ligada, rode `python testar_api.py`.

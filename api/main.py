import sqlite3

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BANCO = "biblioteca.db"

app = FastAPI(title="API da Biblioteca IFMA")

# Libera o acesso do app (Expo no celular ou no navegador) à API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Livro(BaseModel):
    titulo: str = Field(min_length=1)
    autor: str = Field(min_length=1)
    ano: int = Field(ge=0, le=2100)
    categoria: str = Field(min_length=1)
    nota: float = Field(default=0, ge=0, le=5)
    imagem: str = ""
    disponivel: bool = True


LIVROS_INICIAIS = [
    ("React Native Em Ação", "Nader Dabit", 2019, "Dev Mobile", 4.9,
     "https://cdn-icons-png.flaticon.com/512/1126/1126012.png", 1),
    ("Libras: Conhecimento Além das Mãos", "Tanya A. Felipe", 2007, "Acessibilidade", 4.8,
     "https://cdn-icons-png.flaticon.com/512/3069/3069819.png", 1),
    ("A Arte do Game Design", "Jesse Schell", 2008, "Jogos de Tabuleiro", 5.0,
     "https://cdn-icons-png.flaticon.com/512/806/806130.png", 1),
    ("Dom Casmurro", "Machado de Assis", 1899, "Romance", 4.7,
     "https://cdn-icons-png.flaticon.com/512/3389/3389081.png", 1),
    ("O Pequeno Príncipe", "Antoine de Saint-Exupéry", 1943, "Infantil", 4.9,
     "https://cdn-icons-png.flaticon.com/512/3389/3389081.png", 0),
    ("1984", "George Orwell", 1949, "Ficção", 4.8,
     "https://cdn-icons-png.flaticon.com/512/3389/3389081.png", 1),
]


def conectar():
    conexao = sqlite3.connect(BANCO)
    conexao.row_factory = sqlite3.Row  # permite acessar as colunas pelo nome
    return conexao


def criar_banco():
    with conectar() as conexao:
        conexao.execute("""
            CREATE TABLE IF NOT EXISTS livros (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                titulo TEXT NOT NULL,
                autor TEXT NOT NULL,
                ano INTEGER NOT NULL,
                categoria TEXT NOT NULL,
                nota REAL NOT NULL DEFAULT 0,
                imagem TEXT NOT NULL DEFAULT '',
                disponivel INTEGER NOT NULL DEFAULT 1
            )
        """)
        total = conexao.execute("SELECT COUNT(*) FROM livros").fetchone()[0]
        if total == 0:
            conexao.executemany(
                "INSERT INTO livros (titulo, autor, ano, categoria, nota, imagem, disponivel) "
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                LIVROS_INICIAIS,
            )


def para_dict(linha):
    livro = dict(linha)
    livro["disponivel"] = bool(livro["disponivel"])
    return livro


def buscar_ou_404(conexao, id):
    linha = conexao.execute("SELECT * FROM livros WHERE id = ?", (id,)).fetchone()
    if linha is None:
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    return linha


criar_banco()


@app.get("/")
def inicio():
    return {"mensagem": "API da Biblioteca funcionando!"}


# ---------- CRUD de livros ----------

@app.get("/livros")
def listar_livros(categoria: str | None = None, busca: str | None = None):
    sql = "SELECT * FROM livros WHERE 1 = 1"
    parametros = []
    if categoria:
        sql += " AND categoria = ?"
        parametros.append(categoria)
    if busca:
        sql += " AND (titulo LIKE ? OR autor LIKE ?)"
        parametros += [f"%{busca}%", f"%{busca}%"]
    sql += " ORDER BY titulo"

    with conectar() as conexao:
        linhas = conexao.execute(sql, parametros).fetchall()
    return {"livros": [para_dict(l) for l in linhas]}


@app.get("/livros/{id}")
def buscar_livro(id: int):
    with conectar() as conexao:
        return para_dict(buscar_ou_404(conexao, id))


@app.post("/livros", status_code=201)
def cadastrar_livro(livro: Livro):
    with conectar() as conexao:
        cursor = conexao.execute(
            "INSERT INTO livros (titulo, autor, ano, categoria, nota, imagem, disponivel) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            (livro.titulo, livro.autor, livro.ano, livro.categoria,
             livro.nota, livro.imagem, int(livro.disponivel)),
        )
        return para_dict(buscar_ou_404(conexao, cursor.lastrowid))


@app.put("/livros/{id}")
def atualizar_livro(id: int, livro: Livro):
    with conectar() as conexao:
        buscar_ou_404(conexao, id)
        conexao.execute(
            "UPDATE livros SET titulo = ?, autor = ?, ano = ?, categoria = ?, "
            "nota = ?, imagem = ?, disponivel = ? WHERE id = ?",
            (livro.titulo, livro.autor, livro.ano, livro.categoria,
             livro.nota, livro.imagem, int(livro.disponivel), id),
        )
        return para_dict(buscar_ou_404(conexao, id))


@app.delete("/livros/{id}")
def excluir_livro(id: int):
    with conectar() as conexao:
        buscar_ou_404(conexao, id)
        conexao.execute("DELETE FROM livros WHERE id = ?", (id,))
    return {"mensagem": "Livro excluído com sucesso"}


# ---------- Rotas de consulta feitas nas aulas ----------

@app.get("/autores")
def listar_autores():
    with conectar() as conexao:
        linhas = conexao.execute("SELECT DISTINCT autor FROM livros ORDER BY autor").fetchall()
    return {"autores": [l["autor"] for l in linhas]}


@app.get("/categorias")
def listar_categorias():
    with conectar() as conexao:
        linhas = conexao.execute("SELECT DISTINCT categoria FROM livros ORDER BY categoria").fetchall()
    return {"categorias": [l["categoria"] for l in linhas]}


@app.get("/busca/autor/{nome}")
def buscar_por_autor(nome: str):
    with conectar() as conexao:
        linhas = conexao.execute("SELECT * FROM livros WHERE autor LIKE ?", (f"%{nome}%",)).fetchall()
    return {"livros": [para_dict(l) for l in linhas]}


@app.get("/exercicio/ano/{ano}")
def buscar_por_ano(ano: int):
    with conectar() as conexao:
        linhas = conexao.execute("SELECT * FROM livros WHERE ano = ?", (ano,)).fetchall()
    return {"ano": ano, "livros": [para_dict(l) for l in linhas]}


@app.get("/livros/depois-de/{ano}")
def livros_depois_de(ano: int):
    with conectar() as conexao:
        linhas = conexao.execute("SELECT * FROM livros WHERE ano >= ? ORDER BY ano", (ano,)).fetchall()
    return {"ano": ano, "livros": [para_dict(l) for l in linhas]}

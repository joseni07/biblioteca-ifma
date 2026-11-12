# Testa todas as rotas da API. Rode com a API ligada: python testar_api.py
import requests

BASE_URL = "http://127.0.0.1:8000"


def mostrar(titulo, resposta):
    print(f"{titulo}: {resposta.status_code}")
    print(resposta.json())
    print()


mostrar("GET /", requests.get(BASE_URL + "/"))
mostrar("GET /livros", requests.get(BASE_URL + "/livros"))
mostrar("GET /livros/1", requests.get(BASE_URL + "/livros/1"))

novo = {
    "titulo": "Clean Code",
    "autor": "Robert C. Martin",
    "ano": 2008,
    "categoria": "Tecnologia",
    "nota": 4.6,
    "imagem": "https://cdn-icons-png.flaticon.com/512/3389/3389081.png",
    "disponivel": True,
}
resposta = requests.post(BASE_URL + "/livros", json=novo)
mostrar("POST /livros", resposta)
id_novo = resposta.json()["id"]

novo["disponivel"] = False
mostrar(f"PUT /livros/{id_novo}", requests.put(f"{BASE_URL}/livros/{id_novo}", json=novo))
mostrar(f"DELETE /livros/{id_novo}", requests.delete(f"{BASE_URL}/livros/{id_novo}"))
mostrar(f"GET /livros/{id_novo} (já excluído)", requests.get(f"{BASE_URL}/livros/{id_novo}"))

mostrar("POST /livros sem título (inválido)", requests.post(BASE_URL + "/livros", json={**novo, "titulo": ""}))

for rota in ["/autores", "/categorias", "/busca/autor/George", "/exercicio/ano/1949", "/livros/depois-de/2000"]:
    mostrar("GET " + rota, requests.get(BASE_URL + rota))

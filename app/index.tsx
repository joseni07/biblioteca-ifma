import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DARK_PRIMARY, PRIMARY } from "@/constants/cores";
import { Livro, listarCategorias, listarLivros } from "@/services/api";

export default function App() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [categoriaAtiva, setCategoriaAtiva] = useState("");
  const [busca, setBusca] = useState(""); // o que está escrito no campo
  const [buscaAplicada, setBuscaAplicada] = useState(""); // o que foi enviado para a API
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      setErro("");
      const [listaDeLivros, listaDeCategorias] = await Promise.all([
        listarLivros({ categoria: categoriaAtiva, busca: buscaAplicada }),
        listarCategorias(),
      ]);
      setLivros(listaDeLivros);
      setCategorias(listaDeCategorias);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [categoriaAtiva, buscaAplicada]);

  // Carrega quando a tela aparece (e quando volta do cadastro, edição ou exclusão)
  // e também quando muda a categoria ou a busca
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  function mudarBusca(texto: string) {
    setBusca(texto);
    if (texto === "") setBuscaAplicada(""); // apagou tudo: volta a lista completa
  }

  function atualizarPuxando() {
    setAtualizando(true);
    carregar();
  }

  function verAcervo() {
    setBusca("");
    setBuscaAplicada("");
    setCategoriaAtiva("");
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.screen}>
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizarPuxando} />}
        >
          <View style={styles.header}>
            <View>
              <Text style={styles.logo}>IFMA</Text>
              <Text style={styles.title}>Biblioteca IFMA</Text>
              <Text style={styles.subtitle}>Seu conhecimento começa aqui</Text>
            </View>

            <View style={styles.notification}>
              <Text style={styles.notificationIcon}>🔔</Text>
            </View>
          </View>

          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Pesquisar livros, autores..."
              placeholderTextColor="#888888"
              value={busca}
              onChangeText={mudarBusca}
              onSubmitEditing={() => setBuscaAplicada(busca.trim())}
              returnKeyType="search"
            />
          </View>

          <View style={styles.banner}>
            <View style={styles.bannerTextArea}>
              <Text style={styles.bannerTitle}>Explore nossa biblioteca</Text>
              <Text style={styles.bannerSubtitle}>
                {livros.length} {livros.length === 1 ? "título encontrado" : "títulos encontrados"}
              </Text>

              <TouchableOpacity style={styles.bannerButton} onPress={verAcervo}>
                <Text style={styles.bannerButtonText}>Ver acervo</Text>
              </TouchableOpacity>
            </View>

            <Image
              source={{ uri: "https://cdn-icons-png.flaticon.com/512/3389/3389081.png" }}
              style={styles.bannerImage}
            />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Livros do acervo</Text>
            <TouchableOpacity onPress={() => router.push("/livro/form")}>
              <Text style={styles.seeAll}>+ Novo</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {["", ...categorias].map((categoria) => (
              <TouchableOpacity key={categoria || "todos"} onPress={() => setCategoriaAtiva(categoria)}>
                <Text style={[styles.category, categoriaAtiva === categoria && styles.categoryActive]}>
                  {categoria || "Todos"}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {carregando ? (
            <ActivityIndicator size="large" color={PRIMARY} style={styles.loading} />
          ) : erro ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorTitle}>Ops! Algo deu errado 😕</Text>
              <Text style={styles.errorText}>{erro}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={carregar}>
                <Text style={styles.retryText}>Tentar novamente</Text>
              </TouchableOpacity>
            </View>
          ) : livros.length === 0 ? (
            <Text style={styles.empty}>Nenhum livro encontrado 📚</Text>
          ) : (
            livros.map((livro) => <BookCard key={livro.id} livro={livro} />)
          )}
        </ScrollView>

        <TouchableOpacity style={styles.fab} onPress={() => router.push("/livro/form")}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>

        <View style={styles.bottomNav}>
          <NavItem icon="🏠" label="Início" active />
          <NavItem icon="📖" label="Meus Livros" />
          <NavItem icon="✍️" label="Empréstimos" />
          <NavItem icon="👤" label="Perfil" />
        </View>
      </View>
    </SafeAreaView>
  );
}

function BookCard({ livro }: { livro: Livro }) {
  return (
    <TouchableOpacity style={styles.bookCard} onPress={() => router.push(`/livro/${livro.id}`)}>
      <Image
        source={{ uri: livro.imagem || "https://cdn-icons-png.flaticon.com/512/3389/3389081.png" }}
        style={styles.bookImage}
      />

      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{livro.titulo}</Text>
        <Text style={styles.bookAuthor}>{livro.autor}</Text>

        <View style={styles.bookDetails}>
          <Text style={styles.star}>⭐</Text>
          <Text style={styles.rating}>{livro.nota.toFixed(1)}</Text>
          <Text style={[styles.dot, !livro.disponivel && styles.dotOff]}>●</Text>
          <Text style={styles.available}>{livro.disponivel ? "Disponível" : "Emprestado"}</Text>
        </View>
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

function NavItem({ icon, label, active = false }: { icon: string; label: string; active?: boolean }) {
  return (
    <TouchableOpacity style={styles.navItem}>
      <Text style={[styles.navIcon, active && styles.navIconActive]}>{icon}</Text>
      <Text style={[styles.navLabel, active && styles.navLabelActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  content: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 170,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  logo: {
    fontSize: 22,
    fontWeight: "900",
    color: DARK_PRIMARY,
    marginBottom: 8,
  },

  title: {
    fontSize: 30,
    fontWeight: "900",
    color: PRIMARY,
  },

  subtitle: {
    fontSize: 15,
    color: "#666666",
    marginTop: 3,
  },

  notification: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: PRIMARY,
    justifyContent: "center",
    alignItems: "center",
  },

  notificationIcon: {
    fontSize: 22,
  },

  searchBox: {
    height: 58,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 26,
  },

  searchIcon: {
    fontSize: 22,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: "#111111",
  },

  banner: {
    backgroundColor: PRIMARY,
    borderRadius: 18,
    padding: 20,
    minHeight: 180,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },

  bannerTextArea: {
    flex: 1,
  },

  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
    width: 190,
  },

  bannerSubtitle: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 12,
    width: 190,
    lineHeight: 23,
  },

  bannerButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 18,
  },

  bannerButtonText: {
    color: PRIMARY,
    fontSize: 15,
    fontWeight: "800",
  },

  bannerImage: {
    width: 125,
    height: 125,
    resizeMode: "contain",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111111",
  },

  seeAll: {
    color: PRIMARY,
    fontSize: 16,
    fontWeight: "800",
  },

  categoryScroll: {
    marginBottom: 18,
  },

  category: {
    backgroundColor: "#EFEFEF",
    color: "#555555",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 22,
    fontSize: 15,
    fontWeight: "600",
    marginRight: 10,
    overflow: "hidden",
  },

  categoryActive: {
    backgroundColor: PRIMARY,
    color: "#FFFFFF",
  },

  loading: {
    marginTop: 40,
  },

  errorBox: {
    backgroundColor: "#FEF2F2",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#991B1B",
  },

  errorText: {
    fontSize: 15,
    color: "#7F1D1D",
    textAlign: "center",
    marginTop: 8,
  },

  retryButton: {
    backgroundColor: PRIMARY,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    marginTop: 16,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  empty: {
    textAlign: "center",
    fontSize: 16,
    color: "#666666",
    marginTop: 30,
  },

  bookCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    minHeight: 118,
  },

  bookImage: {
    width: 82,
    height: 82,
    borderRadius: 12,
    marginRight: 16,
    resizeMode: "contain",
  },

  bookInfo: {
    flex: 1,
  },

  bookTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111111",
  },

  bookAuthor: {
    fontSize: 14,
    color: "#666666",
    marginTop: 5,
  },

  bookDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  star: {
    fontSize: 18,
    marginRight: 4,
  },

  rating: {
    fontSize: 15,
    color: PRIMARY,
    fontWeight: "900",
    marginRight: 16,
  },

  dot: {
    color: PRIMARY,
    fontSize: 18,
    marginRight: 6,
  },

  dotOff: {
    color: "#F59E0B",
  },

  available: {
    fontSize: 15,
    color: "#555555",
  },

  arrow: {
    fontSize: 40,
    color: PRIMARY,
    fontWeight: "300",
    marginLeft: 8,
  },

  fab: {
    position: "absolute",
    right: 22,
    bottom: 100,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },

  fabText: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "400",
    marginTop: -3,
  },

  bottomNav: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 82,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E2E2",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 8,
  },

  navItem: {
    alignItems: "center",
    justifyContent: "center",
    width: 80,
  },

  navIcon: {
    fontSize: 28,
    color: "#666666",
  },

  navIconActive: {
    color: PRIMARY,
  },

  navLabel: {
    fontSize: 12,
    color: "#555555",
    marginTop: 4,
  },

  navLabelActive: {
    color: PRIMARY,
    fontWeight: "900",
  },
});

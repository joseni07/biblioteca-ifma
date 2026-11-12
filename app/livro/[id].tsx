import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { DANGER, LIGHT_PRIMARY, PRIMARY } from "@/constants/cores";
import { Livro, buscarLivro, excluirLivro } from "@/services/api";
import { avisar, confirmar } from "@/services/avisos";

export default function DetalhesDoLivro() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [livro, setLivro] = useState<Livro | null>(null);
  const [erro, setErro] = useState("");
  const [excluindo, setExcluindo] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setErro("");
      setLivro(await buscarLivro(Number(id)));
    } catch (e) {
      setErro((e as Error).message);
    }
  }, [id]);

  // Busca de novo ao voltar da tela de edição
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  async function excluir() {
    if (!livro) return;
    const certeza = await confirmar("Excluir livro", `Tem certeza que quer excluir "${livro.titulo}"?`);
    if (!certeza) return;

    try {
      setExcluindo(true);
      await excluirLivro(livro.id);
      avisar("Pronto!", "Livro excluído com sucesso.");
      router.back();
    } catch (e) {
      avisar("Erro ao excluir", (e as Error).message);
      setExcluindo(false);
    }
  }

  if (erro) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{erro}</Text>
        <TouchableOpacity style={styles.button} onPress={carregar}>
          <Text style={styles.buttonText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!livro) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.cover}>
        <Image
          source={{ uri: livro.imagem || "https://cdn-icons-png.flaticon.com/512/3389/3389081.png" }}
          style={styles.coverImage}
        />
      </View>

      <Text style={styles.title}>{livro.titulo}</Text>
      <Text style={styles.author}>{livro.autor}</Text>

      <View style={[styles.status, !livro.disponivel && styles.statusOff]}>
        <Text style={[styles.statusText, !livro.disponivel && styles.statusTextOff]}>
          {livro.disponivel ? "● Disponível" : "● Emprestado"}
        </Text>
      </View>

      <View style={styles.infoBox}>
        <Info label="Ano" value={String(livro.ano)} />
        <Info label="Categoria" value={livro.categoria} />
        <Info label="Avaliação" value={`⭐ ${livro.nota.toFixed(1)}`} />
        <Info label="Código" value={`#${livro.id}`} />
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push({ pathname: "/livro/form", params: { id: livro.id } })}
      >
        <Text style={styles.buttonText}>✏️ Editar livro</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.deleteButton]}
        onPress={excluir}
        disabled={excluindo}
      >
        <Text style={[styles.buttonText, styles.deleteText]}>
          {excluindo ? "Excluindo..." : "🗑️ Excluir livro"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  content: {
    padding: 22,
    paddingBottom: 40,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
    backgroundColor: "#FFFFFF",
  },

  cover: {
    backgroundColor: LIGHT_PRIMARY,
    borderRadius: 18,
    paddingVertical: 24,
    alignItems: "center",
    marginBottom: 20,
  },

  coverImage: {
    width: 150,
    height: 150,
    resizeMode: "contain",
  },

  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#111111",
  },

  author: {
    fontSize: 17,
    color: "#666666",
    marginTop: 4,
  },

  status: {
    alignSelf: "flex-start",
    backgroundColor: LIGHT_PRIMARY,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginTop: 14,
  },

  statusOff: {
    backgroundColor: "#FEF3C7",
  },

  statusText: {
    color: PRIMARY,
    fontWeight: "800",
  },

  statusTextOff: {
    color: "#B45309",
  },

  infoBox: {
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 18,
    padding: 16,
    marginTop: 20,
    marginBottom: 24,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },

  infoLabel: {
    fontSize: 15,
    color: "#666666",
  },

  infoValue: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111111",
  },

  button: {
    backgroundColor: PRIMARY,
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 18,
    alignItems: "center",
    marginBottom: 12,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  deleteButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: DANGER,
  },

  deleteText: {
    color: DANGER,
  },

  errorText: {
    fontSize: 16,
    color: "#7F1D1D",
    textAlign: "center",
    marginBottom: 16,
  },
});

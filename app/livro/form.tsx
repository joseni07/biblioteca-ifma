import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { PRIMARY } from "@/constants/cores";
import { atualizarLivro, buscarLivro, cadastrarLivro, LivroEntrada } from "@/services/api";
import { avisar } from "@/services/avisos";

// A mesma tela serve para cadastrar (sem id) e para editar (com id)
export default function FormularioDoLivro() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = Boolean(id);
  const navigation = useNavigation();

  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [ano, setAno] = useState("");
  const [categoria, setCategoria] = useState("");
  const [nota, setNota] = useState("");
  const [imagem, setImagem] = useState("");
  const [disponivel, setDisponivel] = useState(true);
  const [carregando, setCarregando] = useState(editando);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: editando ? "Editar livro" : "Novo livro" });
  }, [editando, navigation]);

  // Se for edição, preenche o formulário com os dados que vieram da API
  useEffect(() => {
    if (!id) return;
    buscarLivro(Number(id))
      .then((livro) => {
        setTitulo(livro.titulo);
        setAutor(livro.autor);
        setAno(String(livro.ano));
        setCategoria(livro.categoria);
        setNota(String(livro.nota));
        setImagem(livro.imagem);
        setDisponivel(livro.disponivel);
      })
      .catch((e) => {
        avisar("Erro", (e as Error).message);
        router.back();
      })
      .finally(() => setCarregando(false));
  }, [id]);

  function validar(): LivroEntrada | null {
    const anoNumero = Number(ano);
    const notaNumero = Number(nota.replace(",", ".") || 0);

    if (!titulo.trim() || !autor.trim() || !categoria.trim()) {
      avisar("Campos obrigatórios", "Preencha título, autor e categoria.");
      return null;
    }
    if (!Number.isInteger(anoNumero) || anoNumero < 0 || anoNumero > 2100) {
      avisar("Ano inválido", "Digite um ano válido, por exemplo 2008.");
      return null;
    }
    if (Number.isNaN(notaNumero) || notaNumero < 0 || notaNumero > 5) {
      avisar("Nota inválida", "A nota precisa ser de 0 a 5.");
      return null;
    }

    return {
      titulo: titulo.trim(),
      autor: autor.trim(),
      ano: anoNumero,
      categoria: categoria.trim(),
      nota: notaNumero,
      imagem: imagem.trim(),
      disponivel,
    };
  }

  async function salvar() {
    const livro = validar();
    if (!livro) return;

    try {
      setSalvando(true);
      if (editando) {
        await atualizarLivro(Number(id), livro);
        avisar("Pronto!", "Livro atualizado com sucesso.");
      } else {
        await cadastrarLivro(livro);
        avisar("Pronto!", "Livro cadastrado com sucesso.");
      }
      router.back();
    } catch (e) {
      avisar("Erro ao salvar", (e as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Campo label="Título *" value={titulo} onChangeText={setTitulo} placeholder="Ex: Clean Code" />
        <Campo label="Autor *" value={autor} onChangeText={setAutor} placeholder="Ex: Robert C. Martin" />
        <View style={styles.row}>
          <View style={styles.half}>
            <Campo label="Ano *" value={ano} onChangeText={setAno} placeholder="2008" keyboardType="numeric" />
          </View>
          <View style={styles.half}>
            <Campo label="Nota (0 a 5)" value={nota} onChangeText={setNota} placeholder="4.5" keyboardType="decimal-pad" />
          </View>
        </View>
        <Campo label="Categoria *" value={categoria} onChangeText={setCategoria} placeholder="Ex: Tecnologia" />
        <Campo label="Link da imagem" value={imagem} onChangeText={setImagem} placeholder="https://..." autoCapitalize="none" />

        <View style={styles.switchRow}>
          <Text style={styles.label}>Disponível para empréstimo</Text>
          <Switch
            value={disponivel}
            onValueChange={setDisponivel}
            trackColor={{ true: PRIMARY, false: "#CCCCCC" }}
            thumbColor="#FFFFFF"
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={salvar} disabled={salvando}>
          <Text style={styles.buttonText}>
            {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Cadastrar livro"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

type CampoProps = React.ComponentProps<typeof TextInput> & { label: string };

function Campo({ label, ...props }: CampoProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#999999" {...props} />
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
    backgroundColor: "#FFFFFF",
  },

  field: {
    marginBottom: 16,
  },

  label: {
    fontSize: 15,
    fontWeight: "800",
    color: "#333333",
    marginBottom: 6,
  },

  input: {
    borderWidth: 1.5,
    borderColor: "#D4D4D8",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#111111",
  },

  row: {
    flexDirection: "row",
    gap: 12,
  },

  half: {
    flex: 1,
  },

  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  button: {
    backgroundColor: PRIMARY,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
});

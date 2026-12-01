import { STATUS } from "@/constants/status";
import { useAuth } from "@/hooks/use-auth";
import { useCidade } from "@/hooks/use-cidade";
import { useOcorrencias } from "@/hooks/use-ocorrencias";
import { cores } from "@/styles";
import { Feather } from "@react-native-vector-icons/feather";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ETAPAS = ["Aberta", "Reconhecida", "Em execução", "Resolvida", "Confirmada"];

export default function DetalhesOcorrencia() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { coordenadas } = useCidade();
  const { ocorrencias, carregando } = useOcorrencias(coordenadas);

  const [apoiado, setApoiado] = useState(false);
  const [totalApoios, setTotalApoios] = useState(12);
  const [novoComentario, setNovoComentario] = useState("");
  const [comentarios, setComentarios] = useState([
    { autor: "Prefeitura · Secretaria de Obras", texto: "Ocorrência registrada no sistema.", data: "Hoje" },
  ]);

  const ocorrencia = ocorrencias.find((item) => item.id === id) ?? ocorrencias[0];

  if (carregando && !ocorrencia) {
    return (
      <SafeAreaView style={styles.centralizado}>
        <ActivityIndicator size="large" color={cores.verde} />
      </SafeAreaView>
    );
  }

  if (!ocorrencia) {
    return (
      <SafeAreaView style={styles.centralizado}>
        <Text style={styles.textoVazio}>Ocorrência não encontrada.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.botaoVoltar}>
          <Text style={styles.textoVoltar}>← Voltar</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Define em qual etapa da linha do tempo o reporte está
  const etapaAtualIndex =
    ocorrencia.status === "resolvido" ? 3 : ocorrencia.status === "em_execucao" ? 2 : 0;

  function handleApoiar() {
    if (!user) {
      Alert.alert("Login necessário", "Entre na sua conta para apoiar uma ocorrência.");
      return;
    }
    setApoiado((prev) => !prev);
    setTotalApoios((prev) => (apoiado ? prev - 1 : prev + 1));
  }

  function handleComentar() {
    if (!novoComentario.trim()) return;
    setComentarios((prev) => [
      {
        autor: user?.displayName || "Cidadão",
        texto: novoComentario.trim(),
        data: "Agora",
      },
      ...prev,
    ]);
    setNovoComentario("");
  }

  const codigoCurto = ocorrencia.id.slice(0, 4).toUpperCase();

  return (
    <SafeAreaView style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.cabecalho}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.voltar}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.titulo}>Ocorrência #{codigoCurto}</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Cartão Principal */}
        <View style={styles.card}>
          <View style={styles.badgeLinha}>
            <View
              style={[
                styles.badge,
                { backgroundColor: STATUS[ocorrencia.status]?.cor || cores.verde },
              ]}
            >
              <Text style={styles.badgeTexto}>
                {STATUS[ocorrencia.status]?.rotulo || ocorrencia.status}
              </Text>
            </View>
            <Text style={styles.categoria}>{ocorrencia.tipo || "Infraestrutura"}</Text>
          </View>

          <Text style={styles.tituloOcorrencia}>{ocorrencia.titulo}</Text>

          {ocorrencia.descricao ? (
            <Text style={styles.descricao}>{ocorrencia.descricao}</Text>
          ) : null}

          <View style={styles.enderecoBox}>
            <Feather name="map-pin" size={16} color={cores.verde} />
            <Text style={styles.enderecoTexto}>
              {ocorrencia.endereco ||
                `Lat: ${ocorrencia.latitude.toFixed(4)}, Lon: ${ocorrencia.longitude.toFixed(4)}`}
            </Text>
          </View>
        </View>

        {/* Linha do tempo (Aberta → Reconhecida → Em execução → Resolvida → Confirmada) */}
        <View style={styles.card}>
          <Text style={styles.secaoTitulo}>Progresso do atendimento</Text>
          <View style={styles.timeline}>
            {ETAPAS.map((etapa, index) => {
              const concluida = index <= etapaAtualIndex;
              return (
                <View key={etapa} style={styles.etapaItem}>
                  <View style={[styles.etapaBolinha, concluida && styles.etapaBolinhaAtiva]} />
                  <Text style={[styles.etapaTexto, concluida && styles.etapaTextoAtivo]}>
                    {etapa}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Botão Apoiar */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.botaoApoiar, apoiado && styles.botaoApoiado]}
          onPress={handleApoiar}
        >
          <Feather name="thumbs-up" size={18} color={apoiado ? cores.branco : cores.verde} />
          <Text style={[styles.textoApoiar, apoiado && { color: cores.branco }]}>
            {apoiado ? `Apoiado (${totalApoios})` : `Apoiar ocorrência (${totalApoios})`}
          </Text>
        </TouchableOpacity>

        {/* Histórico e Comentários */}
        <View style={styles.card}>
          <Text style={styles.secaoTitulo}>Histórico e Comentários</Text>

          <View style={styles.inputComentarioBox}>
            <TextInput
              style={styles.inputComentario}
              placeholder="Adicionar comentário..."
              placeholderTextColor={cores.cinzaClaro}
              value={novoComentario}
              onChangeText={setNovoComentario}
            />
            <TouchableOpacity style={styles.botaoEnviar} onPress={handleComentar}>
              <Feather name="send" size={18} color={cores.branco} />
            </TouchableOpacity>
          </View>

          {comentarios.map((c, idx) => (
            <View key={idx} style={styles.comentarioItem}>
              <View style={styles.comentarioTopo}>
                <Text style={styles.comentarioAutor}>{c.autor}</Text>
                <Text style={styles.comentarioData}>{c.data}</Text>
              </View>
              <Text style={styles.comentarioTexto}>{c.texto}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.bgBrancoGelo },
  centralizado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: cores.bgBrancoGelo,
  },
  cabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  voltar: { color: cores.verde, fontSize: 16, fontWeight: "700" },
  titulo: { fontSize: 18, fontWeight: "800", color: cores.preto },
  scroll: { padding: 16, gap: 14 },
  card: { backgroundColor: cores.branco, borderRadius: 16, padding: 16, gap: 10 },
  badgeLinha: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeTexto: { color: cores.branco, fontSize: 12, fontWeight: "700" },
  categoria: {
    color: cores.verde,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  tituloOcorrencia: { fontSize: 20, fontWeight: "800", color: cores.preto },
  descricao: { fontSize: 15, color: cores.cinzaEscuro, lineHeight: 21 },
  enderecoBox: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  enderecoTexto: { fontSize: 13, color: cores.cinzaEscuro, flex: 1 },
  secaoTitulo: { fontSize: 16, fontWeight: "700", color: cores.preto },
  timeline: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  etapaItem: { alignItems: "center", flex: 1 },
  etapaBolinha: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#d1d5db",
    marginBottom: 6,
  },
  etapaBolinhaAtiva: { backgroundColor: cores.verde },
  etapaTexto: { fontSize: 10, color: cores.cinzaClaro, textAlign: "center" },
  etapaTextoAtivo: { color: cores.verde, fontWeight: "700" },
  botaoApoiar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: cores.branco,
    borderWidth: 2,
    borderColor: cores.verde,
    padding: 14,
    borderRadius: 14,
  },
  botaoApoiado: { backgroundColor: cores.verde },
  textoApoiar: { color: cores.verde, fontSize: 16, fontWeight: "700" },
  inputComentarioBox: { flexDirection: "row", gap: 8, marginTop: 4 },
  inputComentario: {
    flex: 1,
    backgroundColor: cores.bgBrancoGelo,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: cores.preto,
  },
  botaoEnviar: {
    backgroundColor: cores.verde,
    width: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  comentarioItem: {
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingTop: 10,
    marginTop: 6,
  },
  comentarioTopo: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  comentarioAutor: { fontSize: 13, fontWeight: "700", color: cores.preto },
  comentarioData: { fontSize: 12, color: cores.cinzaClaro },
  comentarioTexto: { fontSize: 14, color: cores.cinzaEscuro },
  textoVazio: { fontSize: 16, color: cores.cinzaEscuro, marginBottom: 12 },
  botaoVoltar: { padding: 10 },
  textoVoltar: { color: cores.verde, fontWeight: "700" },
});

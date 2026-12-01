import { STATUS } from "@/constants/status";
import { useCidade } from "@/hooks/use-cidade";
import { useOcorrencias } from "@/hooks/use-ocorrencias";
import { cores } from "@/styles";
import { Ocorrencia, StatusOcorrencia } from "@/types/ocorrencia";
import { Feather } from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import { doc, getFirestore, updateDoc } from "firebase/firestore";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PainelPrefeitura() {
  const router = useRouter();
  const { coordenadas } = useCidade();
  const { ocorrencias, carregando, recarregar } = useOcorrencias(coordenadas);

  const [aba, setAba] = useState<StatusOcorrencia>("aberto");
  const [selecionada, setSelecionada] = useState<Ocorrencia | null>(null);
  const [fotoAnexada, setFotoAnexada] = useState(false);
  const [atualizando, setAtualizando] = useState(false);

  const filtradas = ocorrencias.filter((o) => o.status === aba);
  const totalNovas = ocorrencias.filter((o) => o.status === "aberto").length;
  const totalExecucao = ocorrencias.filter((o) => o.status === "em_execucao").length;
  const totalResolvidas = ocorrencias.filter((o) => o.status === "resolvido").length;

  async function alterarStatus(novoStatus: StatusOcorrencia) {
    if (!selecionada) return;

    if (novoStatus === "resolvido" && !fotoAnexada) {
      Alert.alert(
        "Foto obrigatória",
        "Anexe a foto do buraco tapado antes de marcar a ocorrência como resolvida."
      );
      return;
    }

    setAtualizando(true);
    try {
      const ref = doc(getFirestore(), "ocorrencias", selecionada.id);
      await updateDoc(ref, { status: novoStatus });
      Alert.alert("Sucesso", `Status atualizado para "${STATUS[novoStatus].rotulo}".`);
      setSelecionada(null);
      setFotoAnexada(false);
      await recarregar();
    } catch (erro) {
      console.error(erro);
      Alert.alert("Erro", "Não foi possível atualizar o status no Firestore.");
    } finally {
      setAtualizando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Cabeçalho Oficial */}
      <View style={styles.cabecalho}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.voltar}>← Voltar</Text>
        </TouchableOpacity>
        <View style={styles.tituloBox}>
          <Text style={styles.titulo}>Secretaria de Obras</Text>
          <View style={styles.seloOficial}>
            <Text style={styles.seloTexto}>OFICIAL</Text>
          </View>
        </View>
        <View style={{ width: 50 }} />
      </View>

      {/* Abas de fila */}
      <View style={styles.abas}>
        <TouchableOpacity
          style={[styles.aba, aba === "aberto" && styles.abaAtiva]}
          onPress={() => {
            setAba("aberto");
            setSelecionada(null);
          }}
        >
          <Text style={[styles.abaTexto, aba === "aberto" && styles.abaTextoAtivo]}>
            Novas ({totalNovas})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.aba, aba === "em_execucao" && styles.abaAtiva]}
          onPress={() => {
            setAba("em_execucao");
            setSelecionada(null);
          }}
        >
          <Text style={[styles.abaTexto, aba === "em_execucao" && styles.abaTextoAtivo]}>
            Em execução ({totalExecucao})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.aba, aba === "resolvido" && styles.abaAtiva]}
          onPress={() => {
            setAba("resolvido");
            setSelecionada(null);
          }}
        >
          <Text style={[styles.abaTexto, aba === "resolvido" && styles.abaTextoAtivo]}>
            Resolvidas ({totalResolvidas})
          </Text>
        </TouchableOpacity>
      </View>

      {carregando ? (
        <ActivityIndicator color={cores.verde} style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={filtradas}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={styles.vazio}>Nenhuma ocorrência nesta fila.</Text>
          }
          renderItem={({ item }) => {
            const isSelected = selecionada?.id === item.id;
            return (
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.card, isSelected && styles.cardSelecionado]}
                onPress={() => {
                  setSelecionada(item);
                  setFotoAnexada(false);
                }}
              >
                <View style={styles.cardTopo}>
                  <Text style={styles.cardTitulo}>{item.titulo}</Text>
                  <Feather
                    name={isSelected ? "check-circle" : "circle"}
                    size={20}
                    color={isSelected ? cores.verde : cores.cinzaClaro}
                  />
                </View>
                <Text style={styles.cardEndereco}>
                  {item.endereco || "Localização via GPS"}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      )}

      {/* Ação rápida na ocorrência selecionada */}
      {selecionada && (
        <View style={styles.acaoBox}>
          <Text style={styles.acaoTitulo}>
            Ação rápida — {selecionada.titulo}
          </Text>

          <TouchableOpacity
            style={[styles.botaoFoto, fotoAnexada && styles.botaoFotoOk]}
            onPress={() => setFotoAnexada(true)}
          >
            <Feather
              name={fotoAnexada ? "check" : "camera"}
              size={18}
              color={fotoAnexada ? cores.branco : cores.preto}
            />
            <Text style={[styles.textoFoto, fotoAnexada && { color: cores.branco }]}>
              {fotoAnexada
                ? "Foto do serviço anexada"
                : "Anexar foto do buraco tapado (obrigatória p/ resolver)"}
            </Text>
          </TouchableOpacity>

          <View style={styles.botoesStatus}>
            <TouchableOpacity
              disabled={atualizando}
              style={[styles.btnStatus, { backgroundColor: cores.alerta }]}
              onPress={() => alterarStatus("em_execucao")}
            >
              <Text style={styles.btnStatusTexto}>Em execução</Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={atualizando}
              style={[styles.btnStatus, { backgroundColor: cores.verde }]}
              onPress={() => alterarStatus("resolvido")}
            >
              <Text style={styles.btnStatusTexto}>Marcar resolvida</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.bgBrancoGelo, padding: 16 },
  cabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  voltar: { color: cores.verde, fontSize: 16, fontWeight: "700" },
  tituloBox: { alignItems: "center", gap: 4 },
  titulo: { fontSize: 18, fontWeight: "800", color: cores.preto },
  seloOficial: {
    backgroundColor: cores.azul,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  seloTexto: { color: cores.branco, fontSize: 10, fontWeight: "800" },
  abas: { flexDirection: "row", gap: 6, marginBottom: 14 },
  aba: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: cores.branco,
    alignItems: "center",
  },
  abaAtiva: { backgroundColor: cores.verde },
  abaTexto: { fontSize: 12, fontWeight: "700", color: cores.cinzaEscuro },
  abaTextoAtivo: { color: cores.branco },
  vazio: { textAlign: "center", color: cores.cinzaEscuro, marginTop: 30 },
  card: {
    backgroundColor: cores.branco,
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  cardSelecionado: { borderColor: cores.verde },
  cardTopo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitulo: { fontSize: 16, fontWeight: "700", color: cores.preto, flex: 1 },
  cardEndereco: { fontSize: 13, color: cores.cinzaEscuro, marginTop: 4 },
  acaoBox: {
    backgroundColor: cores.branco,
    padding: 16,
    borderRadius: 16,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  acaoTitulo: { fontSize: 15, fontWeight: "800", color: cores.preto },
  botaoFoto: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: cores.bgBrancoGelo,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  botaoFotoOk: { backgroundColor: cores.azul, borderColor: cores.azul },
  textoFoto: { fontSize: 12, fontWeight: "600", color: cores.preto, flex: 1 },
  botoesStatus: { flexDirection: "row", gap: 10 },
  btnStatus: { flex: 1, padding: 14, borderRadius: 12, alignItems: "center" },
  btnStatusTexto: { color: cores.branco, fontWeight: "800", fontSize: 14 },
});

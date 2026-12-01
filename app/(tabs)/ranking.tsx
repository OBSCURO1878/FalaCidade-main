import { useAuth } from "@/hooks/use-auth";
import { useCidade } from "@/hooks/use-cidade";
import { useOcorrencias } from "@/hooks/use-ocorrencias";
import { cores } from "@/styles";
import { Feather } from "@react-native-vector-icons/feather";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Ranking() {
  const { user } = useAuth();
  const { coordenadas } = useCidade();
  const { ocorrencias } = useOcorrencias(coordenadas);

  const meusCount = user
    ? ocorrencias.filter((o) => o.idNotificante === user.uid).length
    : 0;

  const ranking = [
    { id: "1", nome: "Marcelo A.", pontos: 140, reportes: 14 },
    { id: "2", nome: "Ana Paula S.", pontos: 110, reportes: 11 },
    { id: "3", nome: "Carlos Eduardo", pontos: 90, reportes: 9 },
    ...(user
      ? [
          {
            id: user.uid,
            nome: `${user.displayName || "Você"} (Você)`,
            pontos: Math.max(meusCount * 10, 10),
            reportes: meusCount,
          },
        ]
      : []),
  ].sort((a, b) => b.pontos - a.pontos);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Ranking Cidadão</Text>
      <Text style={styles.subtitulo}>
        Moradores que mais ajudam a melhorar a cidade
      </Text>

      <FlatList
        data={ranking}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <View style={[styles.posicao, index === 0 && styles.ouro]}>
              <Text style={styles.posicaoTexto}>{index + 1}º</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.nome}>{item.nome}</Text>
              <Text style={styles.detalhe}>{item.reportes} reportes enviados</Text>
            </View>
            <View style={styles.pontosBox}>
              <Feather name="award" size={16} color={cores.verde} />
              <Text style={styles.pontos}>{item.pontos} pts</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.bgBrancoGelo, padding: 20 },
  titulo: { fontSize: 26, fontWeight: "800", color: cores.preto },
  subtitulo: { fontSize: 14, color: cores.cinzaEscuro, marginBottom: 16, marginTop: 4 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: cores.branco,
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
  },
  posicao: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: cores.cinzaEscuro,
    alignItems: "center",
    justifyContent: "center",
  },
  ouro: { backgroundColor: cores.alerta },
  posicaoTexto: { color: cores.branco, fontWeight: "800" },
  nome: { fontSize: 16, fontWeight: "700", color: cores.preto },
  detalhe: { fontSize: 13, color: cores.cinzaEscuro },
  pontosBox: { flexDirection: "row", alignItems: "center", gap: 4 },
  pontos: { fontSize: 15, fontWeight: "800", color: cores.verde },
});

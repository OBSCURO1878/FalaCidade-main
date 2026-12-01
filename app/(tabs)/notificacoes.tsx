import { STATUS } from "@/constants/status";
import { useCidade } from "@/hooks/use-cidade";
import { useOcorrencias } from "@/hooks/use-ocorrencias";
import { cores } from "@/styles";
import { Feather } from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Notificacoes() {
  const router = useRouter();
  const { coordenadas } = useCidade();
  const { ocorrencias } = useOcorrencias(coordenadas);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Notificações</Text>
      <Text style={styles.subtitulo}>Atualizações recentes das ocorrências</Text>

      <FlatList
        data={ocorrencias.slice(0, 15)}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhuma notificação no momento.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/detalhes-ocorrencia",
                params: { id: item.id },
              })
            }
          >
            <View style={styles.icone}>
              <Feather name="bell" size={18} color={cores.verde} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitulo}>{item.titulo}</Text>
              <Text style={styles.cardDesc}>
                Status atual: {STATUS[item.status]?.rotulo || item.status}
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={cores.cinzaClaro} />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.bgBrancoGelo, padding: 20 },
  titulo: { fontSize: 26, fontWeight: "800", color: cores.preto },
  subtitulo: { fontSize: 14, color: cores.cinzaEscuro, marginBottom: 16, marginTop: 4 },
  vazio: { textAlign: "center", color: cores.cinzaEscuro, marginTop: 30 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: cores.branco,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  icone: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E0F2E9",
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitulo: { fontSize: 15, fontWeight: "700", color: cores.preto },
  cardDesc: { fontSize: 13, color: cores.cinzaEscuro, marginTop: 2 },
});

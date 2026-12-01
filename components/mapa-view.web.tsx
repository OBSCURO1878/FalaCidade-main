import { STATUS } from "@/constants/status";
import { cores } from "@/styles";
import { Ocorrencia } from "@/types/ocorrencia";
import { Feather } from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import { ScrollView, StyleProp, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from "react-native";

type Props = {
  coordenadas?: unknown;
  ocorrencias?: Ocorrencia[];
  style?: StyleProp<ViewStyle>;
};

export function MapaView({ ocorrencias = [], style }: Props) {
  const router = useRouter();

  return (
    <View style={[style, styles.container]}>
      <Text style={styles.aviso}>
        Visualização Web ({ocorrencias.length} ocorrências na área — clique em um pino para abrir)
      </Text>

      <ScrollView contentContainerStyle={styles.grid}>
        {ocorrencias.map((o) => {
          const corPino = STATUS[o.status]?.cor || cores.verde;
          const rotulo = STATUS[o.status]?.rotulo || o.status;

          return (
            <TouchableOpacity
              key={o.id}
              activeOpacity={0.8}
              style={styles.pinoCard}
              onPress={() =>
                router.push({
                  pathname: "/detalhes-ocorrencia",
                  params: { id: o.id },
                })
              }
            >
              <View style={[styles.pinoIcone, { backgroundColor: corPino }]}>
                <Feather name="map-pin" size={18} color={cores.branco} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.pinoTitulo}>{o.titulo}</Text>
                <Text style={styles.pinoEndereco}>
                  {o.endereco || `Lat ${o.latitude.toFixed(4)}, Lon ${o.longitude.toFixed(4)}`}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: corPino }]}>
                <Text style={styles.badgeTexto}>{rotulo}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 58,
    paddingHorizontal: 14,
    paddingBottom: 14,
    backgroundColor: "#dfe9df",
  },
  aviso: {
    fontSize: 12,
    fontWeight: "700",
    color: cores.cinzaEscuro,
    textAlign: "center",
    marginBottom: 10,
  },
  grid: {
    gap: 8,
    paddingBottom: 70,
  },
  pinoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: cores.branco,
    padding: 12,
    borderRadius: 12,
  },
  pinoIcone: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  pinoTitulo: {
    fontSize: 14,
    fontWeight: "700",
    color: cores.preto,
  },
  pinoEndereco: {
    fontSize: 12,
    color: cores.cinzaEscuro,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeTexto: {
    color: cores.branco,
    fontSize: 11,
    fontWeight: "700",
  },
});

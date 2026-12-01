import { cores } from "@/styles";
import { Feather } from "@react-native-vector-icons/feather";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Region } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

type Coords = { latitude: number; longitude: number };

type Props = {
  visivel: boolean;
  coordenadaInicial: Coords;
  aoConfirmar: (coords: Coords, endereco: string) => void;
  aoFechar: () => void;
};

export function SeletorMapa({
  visivel,
  coordenadaInicial,
  aoConfirmar,
  aoFechar,
}: Props) {
  const [regiao, setRegiao] = useState<Region>({
    latitude: coordenadaInicial.latitude,
    longitude: coordenadaInicial.longitude,
    latitudeDelta: 0.008,
    longitudeDelta: 0.008,
  });
  const [endereco, setEndereco] = useState("Santa Carmem - MT");
  const [buscandoEndereco, setBuscandoEndereco] = useState(false);

  useEffect(() => {
    if (!visivel) return;
    let ativo = true;

    async function buscarRua() {
      setBuscandoEndereco(true);
      try {
        const res = await Location.reverseGeocodeAsync({
          latitude: regiao.latitude,
          longitude: regiao.longitude,
        });
        if (ativo && res.length > 0) {
          const item = res[0];
          const partes = [
            item.street,
            item.streetNumber,
            item.district,
            item.city || "Santa Carmem",
          ].filter(Boolean);
          setEndereco(partes.length > 0 ? partes.join(", ") : "Santa Carmem - MT");
        }
      } catch {
        if (ativo) setEndereco("Santa Carmem - MT");
      } finally {
        if (ativo) setBuscandoEndereco(false);
      }
    }

    const timer = setTimeout(buscarRua, 400);
    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [regiao, visivel]);

  return (
    <Modal visible={visivel} animationType="slide" onRequestClose={aoFechar}>
      <SafeAreaView style={styles.container}>
        <View style={styles.topo}>
          <TouchableOpacity onPress={aoFechar} style={styles.botaoVoltar}>
            <Feather name="arrow-left" size={20} color={cores.verde} />
            <Text style={styles.cancelar}>Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.titulo}>Arraste o mapa até o local</Text>
          <View style={{ width: 65 }} />
        </View>

        <View style={styles.mapaWrapper}>
          <MapView
            style={styles.mapa}
            initialRegion={regiao}
            onRegionChangeComplete={(novaRegiao) => setRegiao(novaRegiao)}
          />

          <View pointerEvents="none" style={styles.alfineteCentro}>
            <View style={styles.alfineteBalao}>
              <Text style={styles.alfineteTexto}>Local do problema</Text>
            </View>
            <Feather name="map-pin" size={38} color="#dc2626" />
          </View>
        </View>

        <View style={styles.rodape}>
          <View style={styles.enderecoLinha}>
            <Feather name="map-pin" size={16} color={cores.verde} />
            {buscandoEndereco ? (
              <ActivityIndicator size="small" color={cores.verde} />
            ) : (
              <Text style={styles.enderecoTexto} numberOfLines={2}>
                {endereco}
              </Text>
            )}
          </View>

          <TouchableOpacity
            style={styles.botaoConfirmar}
            onPress={() =>
              aoConfirmar(
                { latitude: regiao.latitude, longitude: regiao.longitude },
                endereco
              )
            }
          >
            <Text style={styles.textoConfirmar}>Confirmar este local</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.bgBrancoGelo },
  topo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: cores.branco,
  },
  botaoVoltar: { flexDirection: "row", alignItems: "center", gap: 4 },
  cancelar: { color: cores.verde, fontWeight: "700", fontSize: 15 },
  titulo: { fontSize: 16, fontWeight: "800", color: cores.preto },
  mapaWrapper: { flex: 1, position: "relative" },
  mapa: { flex: 1 },
  alfineteCentro: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -65,
    marginTop: -62,
    width: 130,
    alignItems: "center",
  },
  alfineteBalao: {
    backgroundColor: cores.preto,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 2,
  },
  alfineteTexto: { color: cores.branco, fontSize: 11, fontWeight: "700" },
  rodape: {
    padding: 16,
    backgroundColor: cores.branco,
    gap: 12,
  },
  enderecoLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: cores.bgBrancoGelo,
    padding: 12,
    borderRadius: 10,
  },
  enderecoTexto: { flex: 1, fontSize: 14, color: cores.preto, fontWeight: "700" },
  botaoConfirmar: {
    width: "100%",
    backgroundColor: cores.verde,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  textoConfirmar: { color: cores.branco, fontSize: 16, fontWeight: "800" },
});

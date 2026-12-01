import { cores } from "@/styles";
import { useState } from "react";
import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

type Coords = { latitude: number; longitude: number };

type Props = {
  visivel: boolean;
  coordenadaInicial: Coords;
  aoConfirmar: (coords: Coords) => void;
  aoFechar: () => void;
};

const PONTOS_SANTA_CARMEM = [
  { nome: "Av. Santos Dumont (Centro)", latitude: -11.974525, longitude: -55.28049 },
  { nome: "Rua Tiradentes", latitude: -11.975886, longitude: -55.273967 },
  { nome: "Praça Central de Santa Carmem", latitude: -11.9732, longitude: -55.2781 },
];

export function SeletorMapa({
  visivel,
  coordenadaInicial,
  aoConfirmar,
  aoFechar,
}: Props) {
  const [lat, setLat] = useState(String(coordenadaInicial.latitude));
  const [lon, setLon] = useState(String(coordenadaInicial.longitude));

  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={aoFechar}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <TouchableOpacity onPress={aoFechar} style={{ alignSelf: "flex-start" }}>
            <Text style={{ color: cores.verde, fontWeight: "700", fontSize: 15 }}>
              ← Voltar
            </Text>
          </TouchableOpacity>

          <Text style={styles.titulo}>Escolher outro local (Santa Carmem - MT)</Text>
          <Text style={styles.sub}>Selecione um ponto de referência ou ajuste o alfinete:</Text>

          {PONTOS_SANTA_CARMEM.map((p) => (
            <TouchableOpacity
              key={p.nome}
              style={styles.atalho}
              onPress={() => {
                setLat(String(p.latitude));
                setLon(String(p.longitude));
              }}
            >
              <Text style={styles.atalhoTexto}>📍 {p.nome}</Text>
            </TouchableOpacity>
          ))}

          <View style={styles.row}>
            <TextInput
              style={styles.input}
              value={lat}
              onChangeText={setLat}
              placeholder="Latitude"
            />
            <TextInput
              style={styles.input}
              value={lon}
              onChangeText={setLon}
              placeholder="Longitude"
            />
          </View>

          <View style={styles.botoes}>
            <TouchableOpacity style={styles.btnCancelar} onPress={aoFechar}>
              <Text style={styles.txtCancelar}>Voltar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnConfirmar}
              onPress={() =>
                aoConfirmar({
                  latitude: parseFloat(lat) || coordenadaInicial.latitude,
                  longitude: parseFloat(lon) || coordenadaInicial.longitude,
                })
              }
            >
              <Text style={styles.txtConfirmar}>Confirmar local</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  card: { backgroundColor: cores.branco, borderRadius: 16, padding: 20, gap: 10 },
  titulo: { fontSize: 18, fontWeight: "800", color: cores.preto },
  sub: { fontSize: 13, color: cores.cinzaEscuro },
  atalho: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#E0F2E9",
  },
  atalhoTexto: { color: cores.verde, fontWeight: "700", fontSize: 13 },
  row: { flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    padding: 10,
    color: cores.preto,
  },
  botoes: { flexDirection: "row", gap: 10, marginTop: 6 },
  btnCancelar: { flex: 1, padding: 12, alignItems: "center" },
  txtCancelar: { color: cores.cinzaEscuro, fontWeight: "700" },
  btnConfirmar: {
    flex: 1,
    backgroundColor: cores.verde,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  txtConfirmar: { color: cores.branco, fontWeight: "800" },
});

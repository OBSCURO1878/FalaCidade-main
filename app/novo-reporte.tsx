import { SeletorMapa } from "@/components/seletor-mapa";
import { useAuth } from "@/hooks/use-auth";
import { useCidade } from "@/hooks/use-cidade";
import { adicionarNaFilaOffline } from "@/services/fila-offline";
import { cores } from "@/styles";
import { Feather } from "@react-native-vector-icons/feather";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { addDoc, collection, getFirestore, serverTimestamp } from "firebase/firestore";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const tipos = ["Buraco", "Calçada", "Iluminação", "Outro"];

const SANTA_CARMEM_PADRAO = {
  latitude: -11.974525,
  longitude: -55.28049,
};

export default function NovoReporte() {
  const roteador = useRouter();
  const { user: usuario } = useAuth();
  const { coordenadas, cidade, uf } = useCidade();

  const [tipo, setTipo] = useState("Buraco");
  const [tipoOutro, setTipoOutro] = useState("");
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [enviando, setEnviando] = useState(false);

  const [usarOutroLocal, setUsarOutroLocal] = useState(false);
  const [modalMapaAberto, setModalMapaAberto] = useState(false);
  const [coordenadaManual, setCoordenadaManual] = useState(SANTA_CARMEM_PADRAO);
  const [enderecoManual, setEnderecoManual] = useState(
    "Av. Santos Dumont, Centro - Santa Carmem"
  );

  function mostrarMensagem(
    tituloMsg: string,
    mensagem: string,
    aoConfirmar?: () => void
  ) {
    if (Platform.OS === "web") {
      window.alert(`${tituloMsg}\n\n${mensagem}`);
      aoConfirmar?.();
    } else {
      Alert.alert(tituloMsg, mensagem, [{ text: "OK", onPress: aoConfirmar }]);
    }
  }

  async function obterEndereco(
    latitude: number,
    longitude: number
  ): Promise<string> {
    try {
      const resultados = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (resultados.length > 0) {
        const local = resultados;
        const partes = [
          local.street,
          local.district,
          local.city || "Santa Carmem",
          local.region || "MT",
        ].filter(Boolean);

        if (partes.length > 0) return partes.join(", ");
      }
    } catch (erro) {
      console.warn("Não foi possível obter rua detalhada:", erro);
    }

    return `${cidade || "Santa Carmem"} - ${uf || "MT"}`;
  }

  async function enviar() {
    if (!titulo.trim()) {
      mostrarMensagem("Título obrigatório", "Diga onde está o problema.");
      return;
    }

    if (tipo === "Outro" && !tipoOutro.trim()) {
      mostrarMensagem("Informe o problema", "Descreva qual é o tipo de ocorrência.");
      return;
    }

    if (!usuario) {
      mostrarMensagem("Login necessário", "Entre com sua conta para reportar.");
      return;
    }

    const localFinal = usarOutroLocal ? coordenadaManual : coordenadas;

    if (!localFinal) {
      mostrarMensagem(
        "Localização indisponível",
        "Ative a localização ou escolha um local no mapa."
      );
      return;
    }

    setEnviando(true);

    const enderecoFormatado = usarOutroLocal
      ? enderecoManual
      : await obterEndereco(localFinal.latitude, localFinal.longitude);

    try {
      await addDoc(collection(getFirestore(), "ocorrencias"), {
        idNotificante: usuario.uid,
        tipo,
        tipoOutro: tipo === "Outro" ? tipoOutro.trim() : null,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        latitude: localFinal.latitude,
        longitude: localFinal.longitude,
        endereco: enderecoFormatado,
        status: "aberto",
        criadoEm: serverTimestamp(),
      });

      mostrarMensagem(
        "Reporte enviado!",
        "Seu reporte foi registrado com sucesso. Obrigado por ajudar a cidade!",
        () => roteador.back()
      );

      setTipo("Buraco");
      setTipoOutro("");
      setTitulo("");
      setDescricao("");
    } catch (erro) {
      console.warn("Sem conexão, salvando na fila offline:", erro);

      await adicionarNaFilaOffline({
        idNotificante: usuario.uid,
        tipo,
        tipoOutro,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        latitude: localFinal.latitude,
        longitude: localFinal.longitude,
        endereco: `${enderecoFormatado} (salvo offline)`,
      });

      mostrarMensagem(
        "Salvo na fila offline!",
        "Você está sem conexão no momento. Assim que a internet voltar, seu reporte será lançado automaticamente!",
        () => roteador.back()
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={estilos.scroll}>
        <Text style={estilos.titulo}>Novo reporte</Text>

        <Text style={estilos.subtitulo}>Tipo de ocorrência</Text>
        <View style={estilos.listaTipos}>
          {tipos.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                estilos.opcaoTipo,
                tipo === item && estilos.opcaoSelecionada,
              ]}
              onPress={() => setTipo(item)}
              disabled={enviando}
            >
              <Text
                style={[
                  estilos.textoTipo,
                  tipo === item && estilos.textoSelecionado,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {tipo === "Outro" && (
          <TextInput
            style={estilos.campo}
            placeholder="Qual é o outro tipo de problema?"
            value={tipoOutro}
            onChangeText={setTipoOutro}
            editable={!enviando}
          />
        )}

        <Text style={estilos.subtitulo}>Localização do problema</Text>
        <View style={estilos.localOpcoes}>
          <TouchableOpacity
            style={[estilos.localBtn, !usarOutroLocal && estilos.localBtnAtivo]}
            onPress={() => setUsarOutroLocal(false)}
          >
            <Feather
              name="navigation"
              size={16}
              color={!usarOutroLocal ? cores.branco : cores.preto}
            />
            <Text style={[estilos.localBtnTexto, !usarOutroLocal && { color: cores.branco }]}>
              Onde estou agora
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[estilos.localBtn, usarOutroLocal && estilos.localBtnAtivo]}
            onPress={() => {
              setUsarOutroLocal(true);
              setModalMapaAberto(true);
            }}
          >
            <Feather
              name="map-pin"
              size={16}
              color={usarOutroLocal ? cores.branco : cores.preto}
            />
            <Text style={[estilos.localBtnTexto, usarOutroLocal && { color: cores.branco }]}>
              Outro local (mapa)
            </Text>
          </TouchableOpacity>
        </View>

        {usarOutroLocal && (
          <TouchableOpacity
            style={estilos.resumoPin}
            onPress={() => setModalMapaAberto(true)}
          >
            <Text style={estilos.resumoPinTexto}>
              📍 {enderecoManual} (toque para alterar)
            </Text>
          </TouchableOpacity>
        )}

        <TextInput
          style={estilos.campo}
          placeholder="Título (ex.: Buraco na Rua Tiradentes)"
          value={titulo}
          onChangeText={setTitulo}
          editable={!enviando}
        />

        <TextInput
          style={[estilos.campo, estilos.campoGrande]}
          placeholder="Descrição (opcional)"
          value={descricao}
          onChangeText={setDescricao}
          multiline
          editable={!enviando}
        />

        <TouchableOpacity
          style={[estilos.botao, enviando && estilos.botaoDesabilitado]}
          onPress={enviar}
          disabled={enviando}
        >
          {enviando ? (
            <ActivityIndicator color={cores.branco} />
          ) : (
            <Text style={estilos.textoDoBotao}>Enviar reporte</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => roteador.back()} disabled={enviando}>
          <Text style={estilos.cancelar}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>

      <SeletorMapa
        visivel={modalMapaAberto}
        coordenadaInicial={coordenadaManual}
        aoFechar={() => setModalMapaAberto(false)}
        aoConfirmar={(novasCoords, novoEndereco) => {
          setCoordenadaManual(novasCoords);
          setEnderecoManual(novoEndereco);
          setModalMapaAberto(false);
        }}
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.bgBrancoGelo },
  scroll: { padding: 20, gap: 12 },
  titulo: { fontSize: 22, fontWeight: "700", color: cores.preto },
  subtitulo: { fontSize: 15, fontWeight: "700", color: cores.preto, marginTop: 4 },
  listaTipos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  opcaoTipo: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: cores.branco,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  opcaoSelecionada: { backgroundColor: cores.verde, borderColor: cores.verde },
  textoTipo: { color: cores.preto, fontWeight: "600" },
  textoSelecionado: { color: cores.branco },
  localOpcoes: { flexDirection: "row", gap: 8 },
  localBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: 12,
    borderRadius: 12,
    backgroundColor: cores.branco,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  localBtnAtivo: { backgroundColor: cores.verde, borderColor: cores.verde },
localBtnTexto: { fontSize: 13, fontWeight: "700", color: cores.preto },
resumoPin: {
backgroundColor: "#E0F2E9",
padding: 10,
borderRadius: 10,
},
resumoPinTexto: { color: cores.verde, fontSize: 12, fontWeight: "700" },
campo: {
backgroundColor: cores.branco,
borderWidth: 1,
borderColor: "#d1d5db",
borderRadius: 12,
padding: 14,
fontSize: 15,
color: cores.preto,
},
campoGrande: { height: 90, textAlignVertical: "top" },
botao: {
backgroundColor: cores.verde,
padding: 16,
borderRadius: 14,
alignItems: "center",
marginTop: 6,
},
botaoDesabilitado: { opacity: 0.6 },
textoDoBotao: { color: cores.branco, fontSize: 16, fontWeight: "800" },
cancelar: {
textAlign: "center",
color: cores.cinzaEscuro,
fontWeight: "600",
marginTop: 6,
},
});
import { STATUS } from "@/constants/status";
import { useAuth, useSair } from "@/hooks/use-auth";
import { useCidade } from "@/hooks/use-cidade";
import { useOcorrencias } from "@/hooks/use-ocorrencias";
import { cores } from "@/styles";
import { Feather } from "@react-native-vector-icons/feather";
import { Image } from "expo-image";
import { Link, useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Perfil() {
  const router = useRouter();
  const { user, isLogin: estaLogado } = useAuth();
  const handleSair = useSair();
  const { coordenadas } = useCidade();
  const { ocorrencias } = useOcorrencias(coordenadas);

  const meusReportes = user
    ? ocorrencias.filter((o) => o.idNotificante === user.uid)
    : [];
  const resolvidos = meusReportes.filter((o) => o.status === "resolvido").length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.cabecalhoTitulo}>Perfil</Text>

        {estaLogado && user ? (
          <>
            {/* Cartão do Usuário */}
            <View style={styles.cardUsuario}>
              {user.photoURL ? (
                <Image style={styles.avatar} source={{ uri: user.photoURL }} contentFit="cover" />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarIniciais}>
                    {(user.displayName || "C")[0].toUpperCase()}
                  </Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.nome}>{user.displayName || "Cidadão Ativo"}</Text>
                <Text style={styles.email}>{user.email}</Text>
              </View>
            </View>

            {/* Estatísticas (igual ao HTML do professor) */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNumero}>{meusReportes.length}</Text>
                <Text style={styles.statLabel}>reportes</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumero}>{resolvidos}</Text>
                <Text style={styles.statLabel}>resolvidos</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumero}>6 dias</Text>
                <Text style={styles.statLabel}>tempo médio</Text>
              </View>
            </View>

            {/* Meus Reportes */}
            <View style={styles.secao}>
              <View style={styles.secaoTopo}>
                <Text style={styles.secaoTitulo}>Meus reportes</Text>
                <Link href="/lista-de-reportes" asChild>
                  <Pressable>
                    <Text style={styles.verTodos}>Ver todos</Text>
                  </Pressable>
                </Link>
              </View>

              {meusReportes.length === 0 ? (
                <Text style={styles.vazio}>Você ainda não enviou nenhum reporte.</Text>
              ) : (
                meusReportes.slice(0, 3).map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.reporteItem}
                    onPress={() =>
                      router.push({
                        pathname: "/detalhes-ocorrencia",
                        params: { id: item.id },
                      })
                    }
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reporteTitulo}>{item.titulo}</Text>
                      <Text style={styles.reporteSub}>
                        {STATUS[item.status]?.rotulo || item.status} ·{" "}
                        {item.criadoEm ? item.criadoEm.toLocaleDateString("pt-BR") : "Recente"}
                      </Text>
                    </View>
                    <Feather name="chevron-right" size={18} color={cores.cinzaClaro} />
                  </TouchableOpacity>
                ))
              )}
            </View>

            {/* Preferências e Painel Oficial */}
            <View style={styles.secao}>
              <Text style={styles.secaoTitulo}>Preferências e Gestão</Text>

              <TouchableOpacity
                style={styles.botaoPrefeitura}
                onPress={() => router.push("/painel-prefeitura")}
              >
                <Feather name="shield" size={18} color={cores.azul} />
                <Text style={styles.textoPrefeitura}>
                  Sou da prefeitura — abrir painel oficial
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.botaoSair} onPress={handleSair}>
                <Text style={styles.textoBotaoSair}>Sair da conta</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.deslogadoBox}>
            <Text style={styles.statusAlerta}>Você está navegando sem login.</Text>
            <TouchableOpacity style={styles.botaoEntrar} onPress={() => router.replace("/")}>
              <Text style={styles.textoEntrar}>Entrar ou Criar Conta</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.botaoPrefeitura}
              onPress={() => router.push("/painel-prefeitura")}
            >
              <Feather name="shield" size={18} color={cores.azul} />
              <Text style={styles.textoPrefeitura}>
                Sou da prefeitura — abrir painel oficial
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.bgBrancoGelo },
  scroll: { padding: 20, gap: 16 },
  cabecalhoTitulo: { fontSize: 26, fontWeight: "800", color: cores.preto },
  cardUsuario: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: cores.branco,
    padding: 16,
    borderRadius: 16,
  },
  avatar: { width: 60, height: 60, borderRadius: 30 },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: cores.verde,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarIniciais: { color: cores.branco, fontSize: 24, fontWeight: "800" },
  nome: { fontSize: 18, fontWeight: "800", color: cores.preto },
  email: { fontSize: 14, color: cores.cinzaEscuro },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: cores.branco,
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  statNumero: { fontSize: 20, fontWeight: "800", color: cores.verde },
  statLabel: { fontSize: 12, color: cores.cinzaEscuro, marginTop: 2 },
  secao: { backgroundColor: cores.branco, padding: 16, borderRadius: 16, gap: 10 },
  secaoTopo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  secaoTitulo: { fontSize: 16, fontWeight: "800", color: cores.preto },
  verTodos: { color: cores.verde, fontWeight: "700", fontSize: 13 },
  vazio: { color: cores.cinzaEscuro, fontSize: 14 },
  reporteItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  reporteTitulo: { fontSize: 15, fontWeight: "700", color: cores.preto },
  reporteSub: { fontSize: 12, color: cores.cinzaEscuro, marginTop: 2 },
  botaoPrefeitura: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#eff6ff",
    padding: 14,
    borderRadius: 12,
  },
  textoPrefeitura: { color: cores.azul, fontWeight: "700", fontSize: 14 },
  botaoSair: {
    borderWidth: 1.5,
    borderColor: "#dc2626",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  textoBotaoSair: { color: "#dc2626", fontWeight: "700", fontSize: 15 },
  deslogadoBox: { gap: 14, marginTop: 20 },
  statusAlerta: { fontSize: 16, fontWeight: "700", color: cores.alerta, textAlign: "center" },
  botaoEntrar: {
    backgroundColor: cores.verde,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  textoEntrar: { color: cores.branco, fontWeight: "800", fontSize: 16 },
});

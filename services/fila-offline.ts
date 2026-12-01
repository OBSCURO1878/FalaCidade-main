import AsyncStorage from "@react-native-async-storage/async-storage";
import { addDoc, collection, getFirestore, serverTimestamp } from "firebase/firestore";

const CHAVE_FILA = "@falacidade:fila_offline";

export type ReportePendente = {
  idLocal: string;
  idNotificante: string;
  tipo: string;
  tipoOutro?: string;
  titulo: string;
  descricao?: string;
  latitude: number;
  longitude: number;
  endereco: string | null;
  criadoEmLocal: string;
};

/** Salva um reporte na fila local do celular quando estiver sem internet */
export async function adicionarNaFilaOffline(
  dados: Omit<ReportePendente, "idLocal" | "criadoEmLocal">
): Promise<void> {
  const atual = await listarFilaOffline();
  const novoItem: ReportePendente = {
    ...dados,
    idLocal: String(Date.now()),
    criadoEmLocal: new Date().toISOString(),
  };
  await AsyncStorage.setItem(CHAVE_FILA, JSON.stringify([...atual, novoItem]));
}

/** Retorna todos os reportes aguardando envio */
export async function listarFilaOffline(): Promise<ReportePendente[]> {
  try {
    const bruto = await AsyncStorage.getItem(CHAVE_FILA);
    return bruto ? JSON.parse(bruto) : [];
  } catch {
    return [];
  }
}

/** Tenta enviar todos os reportes da fila para o Firestore e remove os que derem certo */
export async function sincronizarFilaOffline(): Promise<number> {
  const pendentes = await listarFilaOffline();
  if (pendentes.length === 0) return 0;

  const aindaPendentes: ReportePendente[] = [];
  let enviadosComSucesso = 0;

  for (const item of pendentes) {
    try {
      await addDoc(collection(getFirestore(), "ocorrencias"), {
        idNotificante: item.idNotificante,
        tipo: item.tipo,
        tipoOutro: item.tipoOutro || null,
        titulo: item.titulo,
        descricao: item.descricao || "",
        latitude: item.latitude,
        longitude: item.longitude,
        endereco: item.endereco,
        status: "aberto",
        criadoEm: serverTimestamp(),
      });
      enviadosComSucesso++;
    } catch {
      aindaPendentes.push(item);
    }
  }

  await AsyncStorage.setItem(CHAVE_FILA, JSON.stringify(aindaPendentes));
  return enviadosComSucesso;
}

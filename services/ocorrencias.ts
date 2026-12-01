import { Coordenadas } from "@/context/cidade-context";
import { bancoDeDados } from "@/firebase-config";
import { Ocorrencia } from "@/types/ocorrencia";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";

/**
 * Busca no Firebase os últimos 50 reportes gravados na coleção "ocorrencias",
 * ordenados do mais recente para o mais antigo (orderBy "criadoEm" desc).
 */
export async function buscarOcorrencias(_centro: Coordenadas): Promise<Ocorrencia[]> {
  // Monta a consulta pedindo a coleção, a ordenação por data e o limite de 50 registros
  const consulta = query(
    collection(bancoDeDados, "ocorrencias"),
    orderBy("criadoEm", "desc"),
    limit(50)
  );

  // Executa a leitura no Cloud Firestore
  const resultado = await getDocs(consulta);

  // Converte cada documento retornado pelo Firebase para o formato Ocorrencia usado nas telas
  return resultado.docs.map((documento) => {
    const dados = documento.data();

    return {
      id: documento.id,
      idNotificante: dados.idNotificante,
      tipo: dados.tipo,
      tipoOutro: dados.tipoOutro ?? null,
      titulo: dados.titulo,
      descricao: dados.descricao ?? undefined,
      endereco: dados.endereco ?? null,
      status: dados.status || "aberto",
      latitude: dados.latitude,
      longitude: dados.longitude,
      // Melhoria extra: converte o Timestamp do Firebase para Date usando .toDate()
      criadoEm: dados.criadoEm ? dados.criadoEm.toDate() : undefined,
    };
  });
}

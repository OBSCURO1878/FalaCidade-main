import { bancoDeDados } from "@/firebase-config";
import {
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

// Tipos de ocorrência disponíveis no aplicativo (melhoria extra além do proposto).
export type TipoReporte =
  | "Buraco"
  | "Calçada"
  | "Iluminação"
  | "Outro";

// Estrutura dos dados que a tela precisa enviar para salvar um reporte no banco.
export type DadosDoReporte = {
  idNotificante: string; // UID do usuário logado no Firebase Auth
  tipo: TipoReporte;
  tipoOutro: string;
  titulo: string;
  descricao: string;
  latitude: number;
  longitude: number;
  endereco: string | null; // Endereço obtido pela geocodificação reversa
};

/**
 * Grava um novo reporte na coleção "ocorrencias" do Firestore.
 * A função addDoc cria o documento e gera um ID automático no Firebase.
 */
export async function criarReporte(
  dados: DadosDoReporte
): Promise<string> {
  const documento = await addDoc(
    collection(bancoDeDados, "ocorrencias"),
    {
      // Identifica quem criou o reporte (exigido pelas regras de segurança do Firestore)
      idNotificante: dados.idNotificante,

      // Categoria escolhida pelo usuário nos botões da tela
      tipo: dados.tipo,

      // Se o usuário escolheu "Outro", salva o texto digitado; caso contrário, salva null
      tipoOutro:
        dados.tipo === "Outro"
          ? dados.tipoOutro.trim()
          : null,

      // Remove espaços extras nas pontas do título
      titulo: dados.titulo.trim(),

      // Descrição é opcional: se vier vazia, grava null no banco
      descricao: dados.descricao.trim() || null,

      // Todo reporte começa com status "aberto" para acompanhamento futuro
      status: "aberto",

      // Coordenadas geográficas capturadas pelo GPS
      latitude: dados.latitude,
      longitude: dados.longitude,

      // Endereço legível (rua, bairro, cidade) convertido a partir das coordenadas
      endereco: dados.endereco,

      // Usa o relógio oficial do servidor do Firebase para registrar data e hora
      criadoEm: serverTimestamp(),
    }
  );

  console.log("Reporte cadastrado com sucesso. ID:", documento.id);

  return documento.id;
}

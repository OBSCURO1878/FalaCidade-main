export type StatusOcorrencia = "aberto" | "em_execucao" | "resolvido";

// Tipagem completa de uma ocorrência vinda do Firestore,
// incluindo os campos extras salvos no Desafio 1 (tipo, endereco, criadoEm, idNotificante).
export type Ocorrencia = {
  id: string;
  idNotificante?: string;
  tipo?: string;
  tipoOutro?: string | null;
  titulo: string;
  descricao?: string;
  endereco?: string | null;
  status: StatusOcorrencia;
  latitude: number;
  longitude: number;
  criadoEm?: Date; // Convertido de Timestamp do Firebase para Date do JavaScript
};

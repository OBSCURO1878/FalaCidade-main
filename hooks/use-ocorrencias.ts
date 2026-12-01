import { Coordenadas } from "@/context/cidade-context";
import { listarFilaOffline, sincronizarFilaOffline } from "@/services/fila-offline";
import { buscarOcorrencias } from "@/services/ocorrencias";
import { Ocorrencia } from "@/types/ocorrencia";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export function useOcorrencias(coordenadas: Coordenadas | null) {
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [pendentesOffline, setPendentesOffline] = useState(0);
  const [carregando, setCarregando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      // 1. Tenta sincronizar a fila offline antes de buscar do servidor
      await sincronizarFilaOffline();
      const filaRestante = await listarFilaOffline();
      setPendentesOffline(filaRestante.length);

      // 2. Busca a lista atualizada do Firestore
      const centro = coordenadas ?? { latitude: 0, longitude: 0 };
      const lista = await buscarOcorrencias(centro);
      setOcorrencias(lista);
    } catch (erro) {
      console.error("Erro ao buscar ocorrências:", erro);
      const filaRestante = await listarFilaOffline();
      setPendentesOffline(filaRestante.length);
    } finally {
      setCarregando(false);
    }
  }, [coordenadas]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  return { ocorrencias, pendentesOffline, carregando, recarregar: carregar };
}

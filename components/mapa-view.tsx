import { STATUS } from "@/constants/status";
import { Coordenadas } from "@/context/cidade-context";
import { Ocorrencia } from "@/types/ocorrencia";
import { useRouter } from "expo-router";
import { StyleProp, ViewStyle } from "react-native";
import MapView, { Marker } from "react-native-maps";

// Centro de Santa Carmem - MT
const SANTA_CARMEM = {
  latitude: -11.974525,
  longitude: -55.28049,
  latitudeDelta: 0.025,
  longitudeDelta: 0.025,
};


type Props = {
  coordenadas: Coordenadas | null;
  ocorrencias?: Ocorrencia[];
  style?: StyleProp<ViewStyle>;
};

export function MapaView({ coordenadas, ocorrencias = [], style }: Props) {
  const router = useRouter();

  return (
    <MapView
      style={style}
      showsUserLocation
      showsMyLocationButton
      initialRegion={SANTA_CARMEM}
    >
      {ocorrencias.map((o) => (
        <Marker
          key={o.id}
          coordinate={{ latitude: o.latitude, longitude: o.longitude }}
          title={o.titulo}
          description={`${STATUS[o.status]?.rotulo ?? o.status} (toque para detalhes)`}
          pinColor={STATUS[o.status]?.cor}
          onCalloutPress={() =>
            router.push({
              pathname: "/detalhes-ocorrencia",
              params: { id: o.id },
            })
          }
        />
      ))}
    </MapView>
  );
}

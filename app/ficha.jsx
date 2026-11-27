import { useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Pantalla, { Cuerpo } from "../src/components/Pantalla";
import Encabezado from "../src/components/Encabezado";
import Card from "../src/components/Card";
import Button, { Enlace } from "../src/components/Button";
import Aviso from "../src/components/Aviso";
import StatusLabel from "../src/components/StatusLabel";
import FotoFicha from "../src/components/FotoFicha";
import { Consulta } from "../src/components/Estados";
import { bebas, txt } from "../src/theme/tipo";
import { useApi, useAccion } from "../src/hooks/useApi";
import { autorizarFoto, borrarFoto, getFicha, subirFoto } from "../src/services/api";
import { elegirFoto } from "../src/lib/elegirFoto";
import { fechaCorta, fechaDe, fechaLargaSinDia } from "../src/lib/tiempo";

// Autorizar o quitar la foto de mi ficha (RF-M13, RF-W13). Sin autorización no se guarda ninguna foto.
export default function MFicha() {
  const { id } = useLocalSearchParams();
  const consulta = useApi(() => getFicha(id), [id]);
  const autorizar = useAccion(autorizarFoto);
  const borrar = useAccion(borrarFoto);
  const subir = useAccion(subirFoto);
  const [aviso, setAviso] = useState(null);

  const cambiarFoto = async (fichaId) => {
    setAviso(null);
    const r = await elegirFoto();
    if (r.cancelado) return;
    if (r.error) return setAviso({ tipo: "error", texto: r.error });
    try {
      await subir.ejecutar(fichaId, r);
      setAviso({ tipo: "exito", texto: "Foto guardada. Solo la ven tú y la administración." });
    } catch (e) {
      setAviso({ tipo: "error", texto: e.message });
    }
  };

  const ejecutar = async (accion, args, texto) => {
    setAviso(null);
    try {
      await accion.ejecutar(...args);
      if (texto) setAviso({ tipo: "exito", texto });
    } catch (e) {
      setAviso({ tipo: "error", texto: e.codigo === "SIN_CONEXION" ? "No hay conexión. No cambió nada." : e.message });
    }
  };

  return (
    <Pantalla>
      <Encabezado titulo="Foto de mi ficha" volverA="/historial" />
      <Consulta consulta={consulta}>
        {(f) => {
          const foto = f.foto || {};
          const tieneFoto = foto.autorizada && (foto.uri || foto.demo);
          return (
            <Cuerpo padding={[12, 20, 20, 20]} gap={16}>
              <Text style={bebas(30)} accessibilityRole="header">{`Corte del ${fechaLargaSinDia(f.cita.fecha)}`}</Text>
              <Card padding={16} gap={14}>
                <View style={{ gap: 14, flexDirection: "row" }}>
                  <FotoFicha foto={foto.autorizada ? foto : null} texto={foto.autorizada ? "Sin foto aún" : "Sin autorizar"} />
                  <View style={{ flex: 1, flexDirection: "column", gap: 8 }}>
                    <StatusLabel tipo={foto.autorizada ? "pagado" : "inactivo"} texto={foto.autorizada ? "Foto autorizada" : "Foto no autorizada"} />
                    <Text style={txt(14, "r", "#1A1A1A", { lineHeight: 19.6 })}>{f.resumen}</Text>
                    {foto.autorizada && foto.autorizadaEn ? (
                      <Text style={txt(13, "r", "#5F5A54")}>{`La autorizaste el ${fechaCorta(fechaDe(foto.autorizadaEn))}.`}</Text>
                    ) : null}
                  </View>
                </View>
              </Card>
              {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}
              <Text style={txt(15, "r", "#5F5A54", { lineHeight: 21.8 })}>
                La foto sirve para que tu barbero repita el corte. Solo la ven tú y la administración; tu barbero no la ve sin permiso. Puedes quitarla cuando quieras: tus notas se conservan.
              </Text>
              {foto.autorizada ? (
                <>
                  <Button label={tieneFoto ? "Cambiar foto" : "Subir foto"} variante="oscuro" icono="camara" alto={52} cargando={subir.enviando} onPress={() => cambiarFoto(f.id)} />
                  <Text style={txt(13, "r", "#5F5A54")}>JPEG o PNG de hasta 5 MiB.</Text>
                  {tieneFoto ? (
                    <Button label="Borrar foto" variante="contornoOscuro" icono="basura" alto={52} cargando={borrar.enviando} onPress={() => ejecutar(borrar, [f.id], "Foto borrada. Tus notas siguen en tu ficha.")} />
                  ) : null}
                  <Enlace
                    label="Quitar mi autorización"
                    color="#C62828"
                    tam={15}
                    style={{ alignSelf: "center" }}
                    onPress={() => ejecutar(autorizar, [f.id, false], "Quitaste la autorización y se borró la foto.")}
                  />
                </>
              ) : (
                <Button label="Autorizar foto" icono="check" cargando={autorizar.enviando} onPress={() => ejecutar(autorizar, [f.id, true], "Listo: ya puedes subir la foto de tu corte.")} />
              )}
            </Cuerpo>
          );
        }}
      </Consulta>
    </Pantalla>
  );
}

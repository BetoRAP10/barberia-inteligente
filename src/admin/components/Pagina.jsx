import Sidebar from "./Sidebar";
import Header from "./Header";

/**
 * Página del panel: menú lateral + encabezado + contenido.
 * `porSucursal` muestra el selector de sucursal en el encabezado (la página filtra con useSucursalAdmin).
 */
export default function Pagina({ titulo, subtitulo, acciones, porSucursal, children }) {
  return (
    <div className="bi-shell bi-scroll">
      <Sidebar />
      <div className="bi-contenido">
        <Header titulo={titulo} subtitulo={subtitulo} porSucursal={porSucursal}>
          {acciones}
        </Header>
        <main className="bi-main">{children}</main>
      </div>
    </div>
  );
}

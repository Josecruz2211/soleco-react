import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import OrderForm from "./components/OrderForm";
import OrderHistory from "./components/OrderHistory";
import OrderSummary from "./components/OrderSummary";
import Footer from "./components/Footer";
import CustomerList from "./components/CustomerList";
import { Navigate, Routes, Route, useLocation } from "react-router-dom";
import Login from "./components/Login";
import {
  EVENTO_SESION_EXPIRADA,
  descartarSesionInvalida,
  sesionVigente
} from "./utils/session";

const INTERVALO_VERIFICACION_SESION_MS = 30000;


function App() {
  const { pathname } = useLocation();
  const [productosSeleccionados, setProductosSeleccionados] = useState([]);
  const [autenticado, setAutenticado] = useState(() => sesionVigente());
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);

  useEffect(() => {
    const verificarSesion = () => {
      if (!descartarSesionInvalida()) {
        setAutenticado(false);
      }
    };

    // Limpia un token vencido que haya quedado guardado de una visita anterior.
    descartarSesionInvalida();

    // La sesión puede terminar con la app abierta: el token vence, o una petición
    // recibe 401 de la API (expirarSesion emite este evento).
    window.addEventListener(EVENTO_SESION_EXPIRADA, verificarSesion);
    const intervalo = setInterval(verificarSesion, INTERVALO_VERIFICACION_SESION_MS);

    return () => {
      window.removeEventListener(EVENTO_SESION_EXPIRADA, verificarSesion);
      clearInterval(intervalo);
    };
  }, []);

  return (
    <>
      {autenticado && pathname !== "/login" && <Navbar />}

      <Routes>
        <Route path="/"
        element={
          autenticado ? (
            <Dashboard
              cerrarSesion={() => {
                localStorage.removeItem("token");
                setAutenticado(false);
              }}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
        />

        <Route
          path="/nuevo-pedido"
          element={
            autenticado ? (
            <OrderForm
              productosSeleccionados={productosSeleccionados}
              setProductosSeleccionados={setProductosSeleccionados}
              clienteSeleccionado={clienteSeleccionado}
              setClienteSeleccionado={setClienteSeleccionado}
            />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
        path="/historial"
        element={
          autenticado ? (
            <OrderHistory />
          ) : (
            <Navigate to="/login" replace/>
          )
        }
        />

        <Route
          path="/perfil"
          element={
            autenticado ? (
              <section>
                <h1>Perfil</h1>
              </section>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/resumen"
          element={
            autenticado ? (
            <OrderSummary
              productosSeleccionados={productosSeleccionados}
              clienteSeleccionado={clienteSeleccionado}
              setProductosSeleccionados={setProductosSeleccionados}
              setClienteSeleccionado={setClienteSeleccionado}
            />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
        path="/login"
        element={<Login setAutenticado={setAutenticado}/>}
        />

        <Route
          path="/clientes"
          element={
            autenticado ? (
              <CustomerList />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
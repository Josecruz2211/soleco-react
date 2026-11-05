import { Link, useNavigate } from "react-router-dom";

function Dashboard({ cerrarSesion }) {
  const navigate = useNavigate();

  const manejarCierreSesion = () => {
    cerrarSesion();
    navigate("/login");
  };

  return (
    <main>
      <section>
        <h1>Bienvenido a Soleco</h1>

        <p>Selecciona una opción para continuar.</p>

        <div className="panel-opciones">
          <Link to="/nuevo-pedido" className="panel-opcion">
            Nuevo Pedido
          </Link>

          <Link to="/historial" className="panel-opcion">
            Historial
          </Link>

          <Link to="/perfil" className="panel-opcion">
            Perfil
          </Link>
        </div>

        <div className="panel-salir">
          <button type="button" onClick={manejarCierreSesion}>
            Cerrar sesión
          </button>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
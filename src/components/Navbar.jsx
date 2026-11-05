import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="encabezado">
      <h2>
        <Link to="/">SOLECO</Link>
      </h2>
    </header>
  );
}

export default Navbar;
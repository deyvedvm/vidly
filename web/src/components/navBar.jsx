import { useState } from "react";
import { Link, NavLink } from "react-router";

import useAuth from "../hooks/useAuth";

const NavBar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const close = () => setIsOpen(false);

  const renderLink = (to, label) => (
    <li className="nav-item">
      <NavLink className="nav-link" to={to} onClick={close}>
        {label}
      </NavLink>
    </li>
  );

  return (
    <nav className="navbar navbar-expand-lg bg-body-tertiary">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/" onClick={close}>
          {import.meta.env.VITE_APP_NAME}
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-controls="navbarNav"
          aria-expanded={isOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div
          className={`collapse navbar-collapse ${isOpen ? "show" : ""}`}
          id="navbarNav"
        >
          <ul className="navbar-nav">
            {renderLink("/movies", "Movies")}
            {renderLink("/customers", "Customers")}
            {renderLink("/rentals", "Rentals")}

            {!user && (
              <>
                {renderLink("/login", "Login")}
                {renderLink("/register", "Register")}
              </>
            )}

            {user && (
              <>
                {renderLink("/profile", user.name)}
                <li className="nav-item">
                  <button
                    type="button"
                    className="nav-link"
                    onClick={() => {
                      close();
                      logout();
                    }}
                  >
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;

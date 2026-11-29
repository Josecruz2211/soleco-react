import { test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";

import App from "../src/app.jsx";

function UbicacionActual() {
    const { pathname } = useLocation();

    return (
        <span data-testid="ruta-actual">
            {pathname}
        </span>
    );
}

test("Debe impedir el acceso a una ruta protegida sin sesion", async () => {

    localStorage.removeItem("token");

    const fetchSimulado = vi.fn();

    vi.stubGlobal("fetch", fetchSimulado);

    render(
        <MemoryRouter initialEntries={["/perfil"]}>
            <App />
            <UbicacionActual />
        </MemoryRouter>
    );

    expect(
        await screen.findByRole("heading", {
            name: "Inicio de Sesión"
        })
    ).toBeInTheDocument();

    expect(
        screen.getByTestId("ruta-actual")
    ).toHaveTextContent(/^\/login$/);

    expect(
        screen.queryByRole("heading", {
            name: "Perfil"
        })
    ).not.toBeInTheDocument();

    expect(localStorage.getItem("token")).toBeNull();

    expect(fetchSimulado).not.toHaveBeenCalled();

});

test("Debe permitir el acceso a una ruta protegida con sesion valida", async () => {

    const header = btoa(
        JSON.stringify({
            alg: "HS256",
            typ: "JWT"
        })
    );

    const payload = btoa(
        JSON.stringify({
            id_vendedor: 1,
            correo: "vendedor@prueba.com",
            exp: Math.floor(Date.now() / 1000) + 3600
        })
    );

    const tokenSimulado = `${header}.${payload}.firma-simulada`;

    localStorage.setItem("token", tokenSimulado);

    const fetchSimulado = vi.fn();

    vi.stubGlobal("fetch", fetchSimulado);

    render(
        <MemoryRouter initialEntries={["/perfil"]}>
            <App />
            <UbicacionActual />
        </MemoryRouter>
    );

    expect(
        await screen.findByRole("heading", {
            name: "Perfil",
            exact: false
        })
    ).toBeInTheDocument();

    expect(
        screen.getByTestId("ruta-actual")
    ).toHaveTextContent(/^\/perfil$/);

    expect(
        screen.queryByRole("heading", {
            name: "Inicio de Sesión"
        })
    ).not.toBeInTheDocument();

    expect(
        localStorage.getItem("token")
    ).toBe(tokenSimulado);

});

test("Debe impedir el acceso a una ruta protegida con sesion expirada", async () => {

    const header = btoa(
        JSON.stringify({
            alg: "HS256",
            typ: "JWT"
        })
    );

    const payload = btoa(
        JSON.stringify({
            id_vendedor: 1,
            correo: "vendedor@prueba.com",
            exp: Math.floor(Date.now() / 1000) - 3600
        })
    );

    const tokenExpirado = `${header}.${payload}.firma-simulada`;

    localStorage.setItem("token", tokenExpirado);

    const fetchSimulado = vi.fn();

    vi.stubGlobal("fetch", fetchSimulado);

    render(
        <MemoryRouter initialEntries={["/perfil"]}>
            <App />
            <UbicacionActual />
        </MemoryRouter>
    );

    expect(
        await screen.findByRole("heading", {
            name: "Inicio de Sesión"
        })
    ).toBeInTheDocument();

    expect(
        screen.getByTestId("ruta-actual")
    ).toHaveTextContent(/^\/login$/);

    expect(
        screen.queryByRole("heading", {
            name: "Perfil",
            exact: false
        })
    ).not.toBeInTheDocument();

    expect(localStorage.getItem("token")).toBeNull();

    expect(fetchSimulado).not.toHaveBeenCalled();

});
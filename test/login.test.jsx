import { test, expect, vi } from "vitest";
import {
    render,
    screen,
    fireEvent,
    waitFor
} from "@testing-library/react";

import {
    MemoryRouter,
    Routes,
    Route
} from "react-router-dom";

import Login from "../src/components/Login.jsx";

test("Debe mostrar correctamente el formulario de inicio de sesion", () => {

    const setAutenticado = vi.fn();

    render(
        <MemoryRouter>
            <Login setAutenticado={setAutenticado} />
        </MemoryRouter>
    );

    expect(
        screen.getByRole("heading", {
            name: "Inicio de Sesión"
        })
    ).toBeInTheDocument();

    expect(
        screen.getByLabelText("Correo electrónico o nombre de usuario")
    ).toBeInTheDocument();

    expect(
        screen.getByLabelText("Contraseña")
    ).toBeInTheDocument();

    expect(
        screen.getByRole("button", {
            name: "Ingresar"
        })
    ).toBeInTheDocument();

    expect(setAutenticado).not.toHaveBeenCalled();

});

test("Debe iniciar sesion correctamente con credenciales validas", async () => {

    const setAutenticado = vi.fn();

    const tokenSimulado = "token-simulado-h09";

    const fetchSimulado = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,

        json: async () => ({
            success: true,
            message: "Inicio de sesión exitoso.",
            data: {
                token: tokenSimulado
            }
        })
    });

    vi.stubGlobal("fetch", fetchSimulado);

    render(
        <MemoryRouter initialEntries={["/login"]}>
            <Routes>
                <Route
                    path="/login"
                    element={
                        <Login setAutenticado={setAutenticado} />
                    }
                />

                <Route
                    path="/"
                    element={<h1>Menú principal</h1>}
                />
            </Routes>
        </MemoryRouter>
    );

    fireEvent.change(
        screen.getByLabelText(
            "Correo electrónico o nombre de usuario"
        ),
        {
            target: {
                value: "vendedor@prueba.com"
            }
        }
    );

    fireEvent.change(
        screen.getByLabelText("Contraseña"),
        {
            target: {
                value: "contrasena-prueba"
            }
        }
    );

    fireEvent.click(
        screen.getByRole("button", {
            name: "Ingresar"
        })
    );

    await waitFor(() => {
        expect(setAutenticado).toHaveBeenCalledWith(true);
    });

    expect(fetchSimulado).toHaveBeenCalledTimes(1);

    expect(fetchSimulado).toHaveBeenCalledWith(
        "http://localhost:3000/api/auth/login",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                correo: "vendedor@prueba.com",
                contrasena: "contrasena-prueba"
            })
        }
    );

    expect(localStorage.getItem("token")).toBe(tokenSimulado);

    expect(
        await screen.findByRole("heading", {
            name: "Menú principal"
        })
    ).toBeInTheDocument();

});

test("Debe rechazar el inicio de sesion con credenciales incorrectas", async () => {

    const setAutenticado = vi.fn();

    const fetchSimulado = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,

        json: async () => ({
            success: false,
            message: "Credenciales incorrectas.",
            errors: null
        })
    });

    vi.stubGlobal("fetch", fetchSimulado);

    render(
        <MemoryRouter initialEntries={["/login"]}>
            <Routes>
                <Route
                    path="/login"
                    element={
                        <Login setAutenticado={setAutenticado} />
                    }
                />

                <Route
                    path="/"
                    element={<h1>Menú principal</h1>}
                />
            </Routes>
        </MemoryRouter>
    );

    fireEvent.change(
        screen.getByLabelText(
            "Correo electrónico o nombre de usuario"
        ),
        {
            target: {
                value: "vendedor@prueba.com"
            }
        }
    );

    fireEvent.change(
        screen.getByLabelText("Contraseña"),
        {
            target: {
                value: "contrasena-incorrecta"
            }
        }
    );

    fireEvent.click(
        screen.getByRole("button", {
            name: "Ingresar"
        })
    );

    expect(
        await screen.findByText("Credenciales incorrectas.")
    ).toBeInTheDocument();

    expect(fetchSimulado).toHaveBeenCalledTimes(1);

    expect(setAutenticado).not.toHaveBeenCalled();

    expect(localStorage.getItem("token")).toBeNull();

    expect(
        screen.getByRole("heading", {
            name: "Inicio de Sesión"
        })
    ).toBeInTheDocument();

    expect(
        screen.queryByRole("heading", {
            name: "Menú principal"
        })
    ).not.toBeInTheDocument();

});

test("Debe gestionar un error de conexion durante el inicio de sesion", async () => {

    const setAutenticado = vi.fn();

    const fetchSimulado = vi.fn().mockRejectedValue(
        new TypeError("Failed to fetch")
    );

    vi.stubGlobal("fetch", fetchSimulado);

    render(
        <MemoryRouter initialEntries={["/login"]}>
            <Routes>
                <Route
                    path="/login"
                    element={
                        <Login setAutenticado={setAutenticado} />
                    }
                />

                <Route
                    path="/"
                    element={<h1>Menú principal</h1>}
                />
            </Routes>
        </MemoryRouter>
    );

    fireEvent.change(
        screen.getByLabelText(
            "Correo electrónico o nombre de usuario"
        ),
        {
            target: {
                value: "vendedor@prueba.com"
            }
        }
    );

    fireEvent.change(
        screen.getByLabelText("Contraseña"),
        {
            target: {
                value: "contrasena-prueba"
            }
        }
    );

    fireEvent.click(
        screen.getByRole("button", {
            name: "Ingresar"
        })
    );

    expect(
        await screen.findByText(
            "No fue posible conectar con la API."
        )
    ).toBeInTheDocument();

    expect(fetchSimulado).toHaveBeenCalledTimes(1);

    expect(setAutenticado).not.toHaveBeenCalled();

    expect(localStorage.getItem("token")).toBeNull();

    expect(
        screen.getByRole("heading", {
            name: "Inicio de Sesión"
        })
    ).toBeInTheDocument();

    expect(
        screen.queryByRole("heading", {
            name: "Menú principal"
        })
    ).not.toBeInTheDocument();

});
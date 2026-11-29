import { test, expect, vi } from "vitest";
import {
    render,
    screen,
    within,
    fireEvent
} from "@testing-library/react";

import {
    MemoryRouter,
    Routes,
    Route
} from "react-router-dom";

import OrderSummary from "../src/components/OrderSummary.jsx";

test("Debe calcular correctamente el total del pedido", () => {

    const productosSeleccionados = [
        {
            id_producto: 1,
            nombre: "Detergente Líquido 1L",
            precio: 18000,
            cantidad: 2
        },
        {
            id_producto: 2,
            nombre: "Jabón de prueba",
            precio: 10000,
            cantidad: 3
        }
    ];

    const clienteSeleccionado = {
        id_cliente: 1,
        nombre: "Cliente de prueba",
        telefono: "3000000000"
    };

    const setProductosSeleccionados = vi.fn();
    const setClienteSeleccionado = vi.fn();

    const fetchSimulado = vi.fn();

    vi.stubGlobal("fetch", fetchSimulado);

    render(
        <MemoryRouter>
            <OrderSummary
                productosSeleccionados={productosSeleccionados}
                clienteSeleccionado={clienteSeleccionado}
                setProductosSeleccionados={setProductosSeleccionados}
                setClienteSeleccionado={setClienteSeleccionado}
            />
        </MemoryRouter>
    );

    expect(
        screen.getByRole("heading", {
            name: "Resumen del Pedido"
        })
    ).toBeInTheDocument();

    const productos = screen.getAllByRole("article");

    expect(productos).toHaveLength(2);

    expect(
        within(productos[0]).getByText("Subtotal: $36.000")
    ).toBeInTheDocument();

    expect(
        within(productos[1]).getByText("Subtotal: $30.000")
    ).toBeInTheDocument();

    expect(
        screen.getByText("Cantidad total:").parentElement
    ).toHaveTextContent("Cantidad total: 5");

    expect(
        screen.getByText("Total del Pedido:").parentElement
    ).toHaveTextContent("Total del Pedido: $66.000");

    expect(
        screen.getByRole("button", {
            name: "Confirmar Pedido"
        })
    ).toBeEnabled();

    expect(fetchSimulado).not.toHaveBeenCalled();

});

test("Debe confirmar y registrar correctamente un pedido", async () => {

    const productosSeleccionados = [
        {
            id_producto: 1,
            nombre: "Detergente Líquido 1L",
            precio: 18000,
            cantidad: 2
        }
    ];

    const clienteSeleccionado = {
        id_cliente: 1,
        nombre: "Cliente de prueba",
        telefono: "3000000000"
    };

    const setProductosSeleccionados = vi.fn();
    const setClienteSeleccionado = vi.fn();

    const tokenSimulado = "token-simulado-h09";

    localStorage.setItem("token", tokenSimulado);

    const fetchSimulado = vi.fn().mockResolvedValue({
        ok: true,
        status: 201,

        json: async () => ({
            success: true,
            message: "Pedido creado correctamente.",
            data: {
                id_pedido: 100,
                total: 36000
            }
        })
    });

    vi.stubGlobal("fetch", fetchSimulado);

    render(
        <MemoryRouter initialEntries={["/resumen-pedido"]}>
            <Routes>
                <Route
                    path="/resumen-pedido"
                    element={
                        <OrderSummary
                            productosSeleccionados={productosSeleccionados}
                            clienteSeleccionado={clienteSeleccionado}
                            setProductosSeleccionados={setProductosSeleccionados}
                            setClienteSeleccionado={setClienteSeleccionado}
                        />
                    }
                />

                <Route
                    path="/historial"
                    element={<h1>Historial de pedidos</h1>}
                />
            </Routes>
        </MemoryRouter>
    );

    fireEvent.click(
        screen.getByRole("button", {
            name: "Confirmar Pedido"
        })
    );

    expect(
        await screen.findByText(
            "¡Pedido confirmado y registrado correctamente!"
        )
    ).toBeInTheDocument();

    expect(fetchSimulado).toHaveBeenCalledTimes(1);

    const [url, opciones] = fetchSimulado.mock.calls[0];

    expect(url).toBe(
        "http://localhost:3000/api/pedidos"
    );

    expect(opciones.method).toBe("POST");

    expect(opciones.headers.Authorization).toBe(
        `Bearer ${tokenSimulado}`
    );

    expect(opciones.headers["Content-Type"]).toBe(
        "application/json"
    );

    const datosEnviados = JSON.parse(opciones.body);

    expect(datosEnviados.codigo_pedido).toMatch(/^PED-\d{6}$/);

    expect(datosEnviados.id_cliente).toBe(1);

    expect(datosEnviados.total).toBe(36000);

    expect(datosEnviados.detalles).toEqual([
        {
            id_producto: 1,
            cantidad: 2,
            precio_unitario: 18000
        }
    ]);

    expect(datosEnviados).not.toHaveProperty("id_vendedor");

    expect(setProductosSeleccionados).toHaveBeenCalledWith([]);

    expect(setClienteSeleccionado).toHaveBeenCalledWith(null);

    expect(
        await screen.findByRole(
            "heading",
            { name: "Historial de pedidos" },
            { timeout: 4000 }
        )
    ).toBeInTheDocument();

}, 10000);

test("Debe gestionar un error durante la creacion del pedido", async () => {

    const productosSeleccionados = [
        {
            id_producto: 1,
            nombre: "Detergente Líquido 1L",
            precio: 18000,
            cantidad: 2
        }
    ];

    const clienteSeleccionado = {
        id_cliente: 1,
        nombre: "Cliente de prueba",
        telefono: "3000000000"
    };

    const setProductosSeleccionados = vi.fn();
    const setClienteSeleccionado = vi.fn();

    const tokenSimulado = "token-simulado-h09";

    localStorage.setItem("token", tokenSimulado);

    const fetchSimulado = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,

        json: async () => ({
            success: false,
            message: "Stock insuficiente para el producto 1.",
            errors: null
        })
    });

    vi.stubGlobal("fetch", fetchSimulado);

    render(
        <MemoryRouter initialEntries={["/resumen-pedido"]}>
            <Routes>
                <Route
                    path="/resumen-pedido"
                    element={
                        <OrderSummary
                            productosSeleccionados={productosSeleccionados}
                            clienteSeleccionado={clienteSeleccionado}
                            setProductosSeleccionados={setProductosSeleccionados}
                            setClienteSeleccionado={setClienteSeleccionado}
                        />
                    }
                />

                <Route
                    path="/historial"
                    element={<h1>Historial de pedidos</h1>}
                />
            </Routes>
        </MemoryRouter>
    );

    fireEvent.click(
        screen.getByRole("button", {
            name: "Confirmar Pedido"
        })
    );

    expect(
    await screen.findByText(
        "No se pudo guardar el pedido: Stock insuficiente para el producto 1."
    )
).toBeInTheDocument();

    expect(fetchSimulado).toHaveBeenCalledTimes(1);

    expect(setProductosSeleccionados).not.toHaveBeenCalled();

    expect(setClienteSeleccionado).not.toHaveBeenCalled();

    expect(
        screen.getByRole("heading", {
            name: "Resumen del Pedido"
        })
    ).toBeInTheDocument();

    expect(
        screen.queryByRole("heading", {
            name: "Historial de pedidos"
        })
    ).not.toBeInTheDocument();

    expect(
        screen.getByRole("button", {
            name: "Confirmar Pedido"
        })
    ).toBeEnabled();

    expect(localStorage.getItem("token")).toBe(tokenSimulado);

});
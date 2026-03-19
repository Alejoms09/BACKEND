import { useEffect, useState, type FormEvent } from "react";
import "./App.css";

type Product = {
  id: number;
  name: string;
  price: number;
};

const API_BASE = "/api";

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(`${API_BASE}/products`);
      if (!response.ok) {
        throw new Error("No fue posible cargar los productos.");
      }
      const data: Product[] = await response.json();
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || Number(price) <= 0) {
      setError("Ingresa un nombre y un precio mayor a 0.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      const response = await fetch(`${API_BASE}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          price: Number(price),
        }),
      });

      if (!response.ok) {
        throw new Error("No fue posible crear el producto.");
      }

      setName("");
      setPrice("");
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setIsSaving(false);
    }
  };

  const onDelete = async (id: number) => {
    try {
      setError("");
      const response = await fetch(`${API_BASE}/products/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("No fue posible eliminar el producto.");
      }

      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    }
  };

  return (
    <main className="layout">
      <header className="header">
        <p className="tag">Despliegue Docker</p>
        <h1>Gestor de Productos</h1>
        <p className="subtitle">
          Frontend React + Backend Java + MySQL en contenedores separados.
        </p>
      </header>

      <section className="panel">
        <h2>Crear producto</h2>
        <form className="form" onSubmit={onSubmit}>
          <input
            type="text"
            placeholder="Nombre del producto"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Precio"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
          <button type="submit" disabled={isSaving}>
            {isSaving ? "Guardando..." : "Crear producto"}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="tableTitle">
          <h2>Listado</h2>
          <button className="ghost" onClick={() => void loadProducts()}>
            Recargar
          </button>
        </div>

        {loading ? <p>Cargando productos...</p> : null}

        {!loading && products.length === 0 ? (
          <p>No hay productos registrados.</p>
        ) : null}

        {!loading && products.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Precio</th>
                <th>Accion</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>${Number(product.price).toFixed(2)}</td>
                  <td>
                    <button className="danger" onClick={() => void onDelete(product.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}

        {error ? <p className="error">{error}</p> : null}
      </section>
    </main>
  );
}

export default App;

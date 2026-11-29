import { useEffect, useState } from "react";
import api from "../services/api";
import StatusBadge from "../components/common/StatusBadge";

// Starter list shown with the categories already in the database.
// Replace these with your real categories later.
const STARTER_CATEGORIES = ["Tools", "Electronics", "Food & Drinks", "Chemicals", "Other"];

const emptyForm = { product_name: "", category: "", zone_index: "" };

function Products() {
  const [products, setProducts] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  function loadData() {
    setLoading(true);
    return Promise.all([api.get("/products"), api.get("/storage-zones")])
      .then(([productRes, zoneRes]) => {
        setProducts(productRes.data.products);
        setZones(zoneRes.data.zones);
        setError("");
      })
      .catch(() => setError("Could not load products. Is the backend running?"))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadData();
  }, []);

  const categoryOptions = [
    ...new Set([...STARTER_CATEGORIES, ...products.map((p) => p.category).filter(Boolean)]),
  ];
  const filterCategories = ["All", ...categoryOptions];

  const visible = products.filter((p) => {
    const matchesName = p.product_name
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesCategory = category === "All" || p.category === category;
    return matchesName && matchesCategory;
  });

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function startEdit(product) {
    setEditingId(product.product_id);
    setForm({
      product_name: product.product_name,
      category: product.category || "",
      zone_index: String(product.zone_index),
    });
    setMessage("");
    setFormError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
  }

  function isZoneAvailable(zone) {
    if (zone.enabled === 0) return false;
    if (zone.occupied_product_id === null) return true;
    return zone.occupied_product_id === editingId;
  }

  async function handleSave() {
    setFormError("");
    setMessage("");

    if (!form.category) {
      setFormError("Please choose a category.");
      return;
    }
    if (!form.zone_index) {
      setFormError("Please choose a storage index.");
      return;
    }

    const body = {
      product_name: form.product_name,
      category: form.category,
      zone_index: Number(form.zone_index),
    };

    try {
      if (editingId === null) {
        await api.post("/products", body);
        setMessage("Product added.");
      } else {
        await api.put(`/products/${editingId}`, { ...body, active: 1 });
        setMessage("Product updated.");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not save the product.");
    }
  }

  async function handleDeactivate(product) {
    const ok = window.confirm(
      `Deactivate "${product.product_name}"? Its index ${product.zone_name} will become free.`
    );
    if (!ok) return;

    setMessage("");
    setFormError("");
    try {
      await api.put(`/products/${product.product_id}`, {
        product_name: product.product_name,
        category: product.category,
        zone_index: product.zone_index,
        active: 0,
      });
      setMessage(`"${product.product_name}" was deactivated.`);
      await loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not deactivate the product.");
    }
  }

  // Delete: asks for confirmation first. The backend blocks it if robot history exists.
  async function handleDelete(product) {
    const ok = window.confirm(
      `Permanently delete "${product.product_name}" (${product.zone_name})?\n\nThis cannot be undone.`
    );
    if (!ok) return;

    setMessage("");
    setFormError("");
    try {
      await api.delete(`/products/${product.product_id}`);
      if (editingId === product.product_id) {
        cancelEdit();
      }
      setMessage(`"${product.product_name}" was deleted.`);
      await loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not delete the product.");
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Products</h1>
      </div>

      <div className="panel form-panel">
        <h2>{editingId === null ? "Add product" : "Edit product"}</h2>
        <div className="form-grid">
          <input
            className="search-input"
            placeholder="Product name"
            value={form.product_name}
            onChange={(e) => updateField("product_name", e.target.value)}
          />

          <select
            className="search-input"
            value={form.category}
            onChange={(e) => updateField("category", e.target.value)}
          >
            <option value="">Select category</option>
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="search-input"
            value={form.zone_index}
            onChange={(e) => updateField("zone_index", e.target.value)}
          >
            <option value="">Select storage index</option>
            {zones.map((z) => {
              const available = isZoneAvailable(z);
              let label = z.zone_name;
              if (z.enabled === 0) label += " (disabled)";
              else if (z.occupied_product_id !== null && !available)
                label += ` (used by ${z.occupied_by})`;
              else if (z.occupied_product_id === editingId && editingId !== null)
                label += " (current)";
              return (
                <option key={z.zone_index} value={String(z.zone_index)} disabled={!available}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>
        <div className="button-row">
          <button className="primary-btn" onClick={handleSave}>
            {editingId === null ? "Add product" : "Save changes"}
          </button>
          {editingId !== null && (
            <button className="secondary-btn" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
        {formError && <p className="error-text">{formError}</p>}
        {message && <p className="success-text">{message}</p>}
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          type="text"
          placeholder="Search by product name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="search-input"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {filterCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="muted">Loading products...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && (
        <div className="panel table-wrap">
          {visible.length === 0 ? (
            <p className="muted">No products match your search.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Storage index</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((p) => (
                  <tr key={p.product_id}>
                    <td>{p.product_name}</td>
                    <td>{p.category || "—"}</td>
                    <td>{p.zone_name}</td>
                    <td>
                      {p.active === 1 ? (
                        <StatusBadge status="OK" label="ACTIVE" />
                      ) : (
                        <StatusBadge status="NEUTRAL" label="INACTIVE" />
                      )}
                    </td>
                    <td>
                      <div className="button-row">
                        <button className="secondary-btn" onClick={() => startEdit(p)}>
                          Edit
                        </button>
                        {p.active === 1 && (
                          <button className="secondary-btn" onClick={() => handleDeactivate(p)}>
                            Deactivate
                          </button>
                        )}
                        <button className="danger-btn" onClick={() => handleDelete(p)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}

export default Products;
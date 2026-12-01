import { useEffect, useState } from "react";
import api from "../services/api";
import StatusBadge from "../components/common/StatusBadge";

// Colors for each calculated status
const STATUS_STYLE = {
  OCCUPIED: { status: "OK", label: "OCCUPIED" },
  EMPTY: { status: "NEUTRAL", label: "EMPTY" },
  DISABLED: { status: "ERROR", label: "DISABLED" },
};

function StorageZones() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState({}); // typed quantities, keyed by zone_index
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  function loadZones() {
    setLoading(true);
    return api
      .get("/storage-zones")
      .then((response) => {
        setZones(response.data.zones);
        setError("");
      })
      .catch(() => setError("Could not load storage indexes. Is the backend running?"))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadZones();
  }, []);

  const counts = {
    OCCUPIED: zones.filter((z) => z.status === "OCCUPIED").length,
    EMPTY: zones.filter((z) => z.status === "EMPTY").length,
    DISABLED: zones.filter((z) => z.status === "DISABLED").length,
  };

  // Show the typed value if there is one, otherwise the saved quantity
  function shownQuantity(zone) {
    return drafts[zone.zone_index] !== undefined
      ? drafts[zone.zone_index]
      : String(zone.quantity);
  }

  function changeDraft(zoneIndex, value) {
    setDrafts((prev) => ({ ...prev, [zoneIndex]: value }));
  }

  async function saveQuantity(zone) {
    setMessage("");
    setSaveError("");

    const value = shownQuantity(zone);
    try {
      await api.put(`/storage-zones/${zone.zone_index}/quantity`, {
        quantity: Number(value),
      });
      setMessage(`${zone.zone_name} quantity saved.`);
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[zone.zone_index];
        return next;
      });
      await loadZones();
    } catch (err) {
      setSaveError(err.response?.data?.message || "Could not save the quantity.");
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Storage Zones</h1>
      </div>

      {loading && <p className="muted">Loading storage indexes...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <span className="muted">Occupied</span>
              <div className="stat-value">{counts.OCCUPIED}</div>
            </div>
            <div className="stat-card">
              <span className="muted">Empty</span>
              <div className="stat-value">{counts.EMPTY}</div>
            </div>
            <div className="stat-card">
              <span className="muted">Disabled</span>
              <div className="stat-value">{counts.DISABLED}</div>
            </div>
          </div>

          {saveError && <p className="error-text">{saveError}</p>}
          {message && <p className="success-text">{message}</p>}

          <div className="panel table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Index</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((z) => {
                  const style = STATUS_STYLE[z.status];
                  return (
                    <tr key={z.zone_index}>
                      <td>{z.zone_name}</td>
                      <td>{z.occupied_by || "—"}</td>
                      <td>
                        <div className="button-row">
                          <input
                            className="search-input"
                            type="number"
                            min="0"
                            step="1"
                            style={{ minWidth: "110px", width: "110px" }}
                            value={shownQuantity(z)}
                            onChange={(e) => changeDraft(z.zone_index, e.target.value)}
                          />
                          <button className="secondary-btn" onClick={() => saveQuantity(z)}>
                            Save
                          </button>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={style.status} label={style.label} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

export default StorageZones;
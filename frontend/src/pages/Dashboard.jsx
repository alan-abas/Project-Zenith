import { Package, Grid3X3, Clock, CheckCircle, Wifi, ShieldAlert } from "lucide-react";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";

// DEMO DATA: not from the database or the robot yet.
const demoStats = {
  activeProducts: 3,
  storageIndexes: 6,
  pendingRequests: 0,
  completedOperations: 0,
};

const demoHistory = [
  { id: "DEMO-0001", product: "SAMPLE Screwdriver", result: "COMPLETED" },
  { id: "DEMO-0002", product: "SAMPLE Battery", result: "ERROR" },
];

// Real status comes later (Phase 12). Until then the robot is never shown as online.
const robotStatus = {
  connection: "DISCONNECTED",
  robotState: "UNKNOWN",
};

const safetyWarnings = [
  "Robot not connected. Retrieval is disabled.",
  "Emergency stop state unknown. Check the physical button before testing.",
];

function Dashboard() {
  return (
    <section>
      <div className="page-header">
        <h1>Dashboard</h1>
        <span className="demo-tag">DEMO DATA</span>
      </div>

      <div className="stat-grid">
        <StatCard title="Active products" value={demoStats.activeProducts} icon={Package} />
        <StatCard title="Storage indexes" value={demoStats.storageIndexes} icon={Grid3X3} />
        <StatCard title="Pending requests" value={demoStats.pendingRequests} icon={Clock} />
        <StatCard title="Completed operations" value={demoStats.completedOperations} icon={CheckCircle} />
      </div>

      <div className="stat-grid">
        <div className="panel">
          <div className="stat-card-header">
            <h2>Robot connection</h2>
            <Wifi size={20} className="stat-icon" />
          </div>
          <StatusBadge status="ERROR" label={robotStatus.connection} />
          <p className="muted small">Robot state: {robotStatus.robotState}</p>
          <p className="muted small">Shown as disconnected until a real status message arrives.</p>
        </div>

        <div className="panel">
          <div className="stat-card-header">
            <h2>Safety warnings</h2>
            <ShieldAlert size={20} className="stat-icon" />
          </div>
          <ul className="warning-list">
            {safetyWarnings.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="panel">
        <h2>Latest operations (demo)</h2>
        {demoHistory.map((item) => (
          <div key={item.id} className="history-row">
            <span>{item.id}</span>
            <span>{item.product}</span>
            <StatusBadge
              status={item.result === "COMPLETED" ? "OK" : "ERROR"}
              label={item.result}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export default Dashboard;
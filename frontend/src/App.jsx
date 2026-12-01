import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import StorageZones from "./pages/StorageZones";
import PlaceholderPage from "./pages/PlaceholderPage";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/storage-zones" element={<StorageZones />} />
          <Route path="/retrieval" element={<PlaceholderPage title="Retrieval" />} />
          <Route path="/manual-control" element={<PlaceholderPage title="Manual Control" />} />
          <Route path="/monitoring" element={<PlaceholderPage title="Monitoring" />} />
          <Route path="/history" element={<PlaceholderPage title="History" />} />
          <Route path="/settings" element={<PlaceholderPage title="Settings" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
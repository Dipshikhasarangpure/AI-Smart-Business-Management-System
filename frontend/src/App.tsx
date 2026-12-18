import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout, ModulePage } from "@/layouts/AppLayout";
import { HomePage } from "@/pages/HomePage";

const modules = [
  ["customers", "Customers"],
  ["employees", "Employees"],
  ["attendance", "Attendance"],
  ["tasks", "Task management"],
  ["invoices", "Invoices"],
  ["payments", "Payments"],
  ["workflows", "Automation workflows"],
  ["assistant", "AI assistant"],
  ["analytics", "Analytics"],
  ["reports", "Reports"],
  ["settings", "Settings"],
];

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<HomePage />} />
        {modules.map(([path, title]) => (
          <Route
            key={path}
            path={`/${path}`}
            element={<ModulePage title={title} />}
          />
        ))}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppLayout>
  );
}

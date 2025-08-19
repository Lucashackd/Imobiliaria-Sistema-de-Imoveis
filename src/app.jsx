import { CorretoresProvider } from "./contexts/corretoresContextRealtime";
import { ImobiliariasProvider } from "./contexts/ImobiliariasContextRealtime";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ImoveisProvider } from "./contexts/ImoveisContextRealtime";
import Index from "./Screens/Home/index";
import Login from "./Screens/Login/index";
import ParceirosPage from "./Screens/Parceiros/index";
import AdminPage from "./Screens/Admin/index";
import ImoveisPage from "./Screens/Portifolio/index";
import { AuthProvider } from "./contexts/authContext";

export function App() {
  return (
    <BrowserRouter>
      <ImobiliariasProvider>
        <CorretoresProvider>
          <ImoveisProvider>
            <AuthProvider>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/imoveis" element={<ImoveisPage />} />
                <Route path="/parceiros" element={<ParceirosPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
                <Route path="/login" element={<Login />} />
              </Routes>
            </AuthProvider>
          </ImoveisProvider>
        </CorretoresProvider>
      </ImobiliariasProvider>
    </BrowserRouter>
  );
}

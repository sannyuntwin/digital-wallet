import { BrowserRouter, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { I18nProvider } from "./context/I18nContext";
import Navbar from "./components/Navbar";
import AppRouter from "./router/AppRouter";
import "./App.css";


function AppContent() {
  const location = useLocation();
  
  // Check if current page is auth page (login/register)
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";
  
  return (
    <div className={`app ${isAuthPage ? 'auth-layout' : ''}`}>
      {!isAuthPage && <Navbar />}
      <main className={`main-content ${isAuthPage ? 'auth-main-content' : ''}`}>
        <AppRouter />
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </I18nProvider>
    </BrowserRouter>
  );
}

export default App;

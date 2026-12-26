import { BrowserRouter, Routes, Route } from "react-router";
import Login from "./pages/Login";
import Register from "./pages/Register";
import TodoList from "./pages/MainPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

function App(){
  return (
    <BrowserRouter>
      <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register/>}/>
        <Route path="/" element={<ProtectedRoute><TodoList/></ProtectedRoute>}/>
      </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App
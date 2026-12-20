import { BrowserRouter, Routes, Route } from "react-router-dom";

/*components*/ 
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";

import Home from "./pages/Home/Home";
import Catalogo from "./pages/Catalogo/Catalogo";
import DetalleProducto from "./pages/Catalogo/DetalleProducto";
import Carrito from "./pages/Pedido/Carrito";
import Checkout from "./pages/Pedido/Checkout";
import Confirmacion from "./pages/Pedido/Confirmacion";
import Retiro from "./pages/Pedido/Retiro";

/*auth*/
import Login from "./pages/Auth/Login";
import Registro from "./pages/Auth/Registro";
import RecuperarPassword from "./pages/Auth/RecuperarPassword";

/*cuenta*/
import Perfil from "./pages/Cuenta/Perfil";
import MisPedidos from "./pages/Cuenta/MisPedidos";

/*info*/
import ComoComprar from "./pages/Info/ComoComprar";
import QuienesSomos from "./pages/Info/QuienesSomos";

/*admin*/
import AdminProductos from "./pages/Admin/Productos/AdminProductos";
import NuevoProducto from "./pages/Admin/Productos/NuevoProducto";
import EditarProducto from "./pages/Admin/Productos/EditarProducto";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/producto/:id" element={<DetalleProducto />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/retiro" element={<Retiro />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/confirmacion" element={<Confirmacion />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar-password" element={<RecuperarPassword />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/mis-pedidos" element={<MisPedidos />} />
        <Route path="/como-comprar" element={<ComoComprar />} />
        <Route path="/quienes-somos" element={<QuienesSomos />} />
        <Route path="/admin/productos" element={<AdminProductos />} />
        <Route path="/admin/productos/nuevo" element={<NuevoProducto />} />
        <Route path="/admin/productos/:id/editar" element={<EditarProducto />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
// Demo shell only. In orthohow-web, add <AuthProvider> + buildAuthRoutes() to your existing App/router instead.
import { Routes } from "react-router-dom";
import { buildAuthRoutes } from "./routes/authRoutes";

export default function App() {
  return <Routes>{buildAuthRoutes()}</Routes>;
}

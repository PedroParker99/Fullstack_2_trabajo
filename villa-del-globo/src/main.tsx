/*
 * main.tsx — EL PUNTO DE PARTIDA DE TODA LA APP
 *
 * Este es el primer archivo que se ejecuta cuando abrimos la página.
 * Lo que hace es "montar" React dentro del <div id="root"> que está en index.html.
 *
 * Lo importante es el orden de las "capas" que envuelven a <App />:
 *   1. StrictMode       -> modo de desarrollo de React que avisa de errores comunes.
 *   2. BrowserRouter    -> permite tener varias páginas (rutas) sin recargar el navegador.
 *   3. SesionProvider   -> guarda quién inició sesión (y su token) para toda la app.
 *   4. CarritoProvider  -> guarda el carrito para que cualquier página lo pueda usar.
 * Como el carrito y la sesión están "por fuera" de App, todas las páginas los pueden leer.
 *
 * Arriba también se importan Bootstrap (estilos + JavaScript de los menús/modales)
 * y los íconos de Bootstrap, para no tener que importarlos en cada componente.
 */
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import 'bootstrap-icons/font/bootstrap-icons.css'
import { BrowserRouter } from 'react-router'
import { CarritoProvider } from "./context/CarritoProvider";
import { SesionProvider } from "./context/SesionProvider";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Busco el div "root" del index.html y dibujo ahí toda la aplicación.
// El "!" le dice a TypeScript: "tranquilo, ese elemento sí existe".
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SesionProvider>
        <CarritoProvider>
          <App />
        </CarritoProvider>
      </SesionProvider>
    </BrowserRouter>
  </StrictMode>,
)

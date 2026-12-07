/*
 * BuscadorModal.tsx — VENTANA EMERGENTE PARA BUSCAR PRODUCTOS
 *
 * Es un modal de Bootstrap que se abre con el ícono de lupa del Navbar.
 * Cuando la persona busca algo, la mando a la colección con ?buscar=texto
 * y la página Coleccion se encarga de filtrar los productos.
 */
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'

function BuscadorModal() {
    // Lo que la persona va escribiendo en el buscador.
    const [texto, setTexto] = useState('')
    const navigate = useNavigate()

    // Se ejecuta al apretar Enter o el botón buscar.
    // preventDefault evita que el formulario recargue la página (comportamiento normal de HTML).
    // encodeURIComponent "arregla" el texto para que se pueda poner en una URL (espacios, tildes...).
    const buscar = (evento: FormEvent<HTMLFormElement>) => {
        evento.preventDefault()

        const consulta = texto.trim()

        if (!consulta) return

        navigate(`/coleccion?buscar=${encodeURIComponent(consulta)}`)

        setTexto('')
    }

    return (
        <div
            className="modal fade"
            id="modalBuscador"
            tabIndex={-1}
            aria-labelledby="tituloBuscador"
            aria-hidden="true"
        >
            <div className="modal-dialog modal-dialog-centered modal-lg">

                <div className="modal-content border-0 rounded-4 shadow">

                    <div className="modal-header border-0">

                        <h5
                            className="modal-title fw-bold"
                            id="tituloBuscador"
                        >
                            <i className="bi bi-search text-rosa me-2"></i>
                            Buscar productos
                        </h5>

                        <button
                            type="button"
                            className="btn-close"
                            data-bs-dismiss="modal"
                            aria-label="Cerrar"
                        />

                    </div>

                    <div className="modal-body p-4">

                        <p className="text-muted">
                            Encuentra todo lo que necesitas para tu celebración.
                        </p>

                        <form onSubmit={buscar}>

                            <div className="input-group input-group-lg">

                                <input
                                    type="search"
                                    className="form-control"
                                    placeholder="¿Qué estás buscando?"
                                    aria-label="Buscar productos"
                                    required
                                    value={texto}
                                    onChange={(e) => setTexto(e.target.value)}
                                />

                                <button
                                    className="btn btn-rosa"
                                    type="submit"
                                    data-bs-dismiss="modal"
                                    disabled={!texto.trim()}
                                >
                                    <i className="bi bi-search me-2"></i>
                                    Buscar
                                </button>

                            </div>

                        </form>

                        <div className="mt-4">

                            <small className="text-muted fw-semibold">
                                Búsquedas populares
                            </small>

                            <div className="d-flex flex-wrap gap-2 mt-2">

                                {[
                                    'Mario Bros',
                                    'Bluey',
                                    'Minecraft',
                                    'Barbie',
                                    'Frozen',
                                    'Globos',
                                    'Piñatas'
                                ].map((sugerencia) => (
                                    <button
                                        key={sugerencia}
                                        type="button"
                                        className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                                        data-bs-dismiss="modal"
                                        onClick={() => {
                                            navigate(
                                                `/coleccion?buscar=${encodeURIComponent(sugerencia)}`
                                            )
                                            setTexto('')
                                        }}
                                    >
                                        {sugerencia}
                                    </button>
                                ))}

                            </div>

                        </div>

                    </div>

                </div>

            </div>
        </div>
    )
}

export default BuscadorModal
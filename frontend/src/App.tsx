import { BrowserRouter } from 'react-router-dom'
import { AuthProveedor } from './contextos/AuthContexto'
import { NotificacionProveedor } from './contextos/NotificacionContexto'
import { DatosProveedor } from './contextos/DatosContexto'
import { Enrutador } from './enrutador/Enrutador'

export function App() {
  return (
    <BrowserRouter>
      <AuthProveedor>
        <DatosProveedor>
          <NotificacionProveedor>
            <Enrutador />
          </NotificacionProveedor>
        </DatosProveedor>
      </AuthProveedor>
    </BrowserRouter>
  )
}
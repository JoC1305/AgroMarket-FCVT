import { BrowserRouter } from 'react-router-dom'
import { AuthProveedor } from './contextos/AuthContexto'
import { NotificacionProveedor } from './contextos/NotificacionContexto'
import { Enrutador } from './enrutador/Enrutador'

export function App() {
  return (
    <BrowserRouter>
      <AuthProveedor>
        <NotificacionProveedor>
          <Enrutador />
        </NotificacionProveedor>
      </AuthProveedor>
    </BrowserRouter>
  )
}
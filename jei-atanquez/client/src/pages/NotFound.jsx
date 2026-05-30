import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotFound() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-tierra-100 flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        {/* Número grande decorativo */}
        <p className="text-8xl font-black text-tierra-200 leading-none select-none mb-6">
          404
        </p>

        <h1 className="text-2xl font-bold text-tierra-900 mb-2">
          Página no encontrada
        </h1>
        <p className="text-gray-500 text-sm mb-2">
          La ruta que buscas no existe en el Sistema JEI Kankuamo.
        </p>
        <p className="text-gray-400 text-xs mb-8">
          Consejo Local de Mayores · Atánquez, Cesar
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="px-5 py-2 border border-tierra-700 text-tierra-700 text-sm font-medium rounded-lg hover:bg-white transition"
          >
            ← Volver
          </button>
          <button
            onClick={() => navigate(user ? '/dashboard' : '/login', { replace: true })}
            className="px-5 py-2 bg-tierra-700 text-white text-sm font-medium rounded-lg hover:bg-tierra-900 transition"
          >
            {user ? 'Ir al panel principal' : 'Ir al inicio'}
          </button>
        </div>
      </div>
    </div>
  );
}

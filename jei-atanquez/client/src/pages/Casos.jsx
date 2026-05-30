import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Casos() {
  const { user } = useAuth();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Casos</h1>
          <p className="text-gray-500 text-sm mt-0.5">Registro de casos de desarmonía</p>
        </div>
        {(user?.rol === 'admin' || user?.rol === 'mayor') && (
          <Link
            to="/casos/nuevo"
            className="px-4 py-2 bg-tierra-700 text-white text-sm font-medium rounded-lg hover:bg-tierra-900 transition-colors"
          >
            + Nuevo caso
          </Link>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
        <p className="text-gray-400 text-sm">Listado de casos — próximamente</p>
      </div>
    </div>
  );
}

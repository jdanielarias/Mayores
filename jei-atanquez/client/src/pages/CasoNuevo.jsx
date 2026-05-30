import { Link } from 'react-router-dom';

export default function CasoNuevo() {
  return (
    <div className="p-8">
      <div className="flex items-center gap-2 mb-6">
        <Link to="/casos" className="text-tierra-700 text-sm hover:underline">
          ← Casos
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Registrar nuevo caso</h1>
      <p className="text-gray-500 text-sm mb-8">Formulario de registro — próximamente</p>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
        <p className="text-gray-400 text-sm">Formulario de nuevo caso</p>
      </div>
    </div>
  );
}

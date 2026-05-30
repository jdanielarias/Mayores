import { Link, useParams } from 'react-router-dom';

export default function CasoDetalle() {
  const { id } = useParams();

  return (
    <div className="p-8">
      <div className="flex items-center gap-2 mb-6">
        <Link to="/casos" className="text-tierra-700 text-sm hover:underline">
          ← Casos
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Detalle del caso</h1>
      <p className="text-gray-500 text-sm mb-8">ID: {id}</p>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
        <p className="text-gray-400 text-sm">Detalle del caso — próximamente</p>
      </div>
    </div>
  );
}

// Motivos decorativos Kankuamo — recreados como SVG a partir de los símbolos originales

export function Montanas({ className = '' }) {
  return (
    <svg viewBox="0 0 80 68" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {/* Sol con 8 rayos */}
      <circle cx="26" cy="14" r="5.5" strokeWidth="2.5"/>
      <line x1="26" y1="2"    x2="26" y2="5.5"  strokeWidth="2"/>
      <line x1="26" y1="22.5" x2="26" y2="26"   strokeWidth="2"/>
      <line x1="14"  y1="14"  x2="17.5" y2="14" strokeWidth="2"/>
      <line x1="34.5" y1="14" x2="38"   y2="14" strokeWidth="2"/>
      <line x1="17.9" y1="5.9"  x2="20.6" y2="8.6"  strokeWidth="2"/>
      <line x1="31.4" y1="19.4" x2="34.1" y2="22.1" strokeWidth="2"/>
      <line x1="34.1" y1="5.9"  x2="31.4" y2="8.6"  strokeWidth="2"/>
      <line x1="17.9" y1="19.4" x2="20.6" y2="22.1" strokeWidth="2"/>
      {/* Montañas */}
      <polyline points="2,66 26,10 50,66"  strokeWidth="2.5"/>
      <polyline points="28,66 56,5 80,66" strokeWidth="2.5"/>
    </svg>
  );
}

export function Caracol({ className = '' }) {
  // Espiral archimediana calculada: r = 3 + t*(6/π), t: 0 → 4.3π
  return (
    <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline strokeWidth="2.5" points="
        43,40 43.5,42 42.5,44.3 40,46 36.5,46.1 33.1,44 31,40
        31.3,35 34.5,30.5 40,28 46.5,28.7 52.1,33 55,40
        53.9,48 48.5,54.7 40,58 30.5,56.6 22.7,50 19,40
        20.9,29 27.5,20.1 40,16 52.5,17.3 61.4,24 65,40
        63.6,50.4 57.5,59.5 47.5,65.1
      "/>
    </svg>
  );
}

export function Nudo({ className = '' }) {
  // Diamante entrelazado — dos cuadrados a 45° que se cruzan
  return (
    <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {/* Diamante exterior */}
      <polygon points="40,5 75,40 40,75 5,40" strokeWidth="2.5"/>
      {/* Diamante interior */}
      <polygon points="40,21 59,40 40,59 21,40" strokeWidth="2.5"/>
      {/* Diagonales que crean el efecto entrelazado */}
      <line x1="40" y1="5"  x2="59" y2="40" strokeWidth="1.8"/>
      <line x1="75" y1="40" x2="40" y2="59" strokeWidth="1.8"/>
      <line x1="40" y1="75" x2="21" y2="40" strokeWidth="1.8"/>
      <line x1="5"  y1="40" x2="40" y2="21" strokeWidth="1.8"/>
    </svg>
  );
}

export function Cruz({ className = '' }) {
  // Cruz escalonada (meandro cuadrado con simetría de 4 ejes)
  return (
    <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {/* Cruz exterior escalonada */}
      <path d="
        M 30 8 L 50 8 L 50 30 L 72 30 L 72 50
        L 50 50 L 50 72 L 30 72 L 30 50 L 8 50
        L 8 30 L 30 30 Z
      " strokeWidth="2.5"/>
      {/* Cruz interior — crea el efecto de profundidad */}
      <path d="
        M 34 20 L 46 20 L 46 34 L 60 34 L 60 46
        L 46 46 L 46 60 L 34 60 L 34 46 L 20 46
        L 20 34 L 34 34 Z
      " strokeWidth="1.8"/>
    </svg>
  );
}

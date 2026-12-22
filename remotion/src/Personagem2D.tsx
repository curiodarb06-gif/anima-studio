import { interpolate, useCurrentFrame } from "remotion";

// Personagem 2D do estilo da ficha: cabeça branca redonda, contorno grosso,
// moletom laranja com capuz, calça cinza e tênis branco.
// Expressão padrão: neutra (olhos abertos, boca reta).
// Respira e balança levemente os braços usando interpolate().

const OUTLINE = "#2a1033";

export const Personagem2D: React.FC = () => {
  const frame = useCurrentFrame();

  const respira = Math.sin((frame / 30) * Math.PI * 2) * 4;
  const braco = interpolate(Math.sin((frame / 30) * Math.PI * 2), [-1, 1], [-4, 4]);

  return (
    <svg width="100%" height="100%" viewBox="0 0 300 460" preserveAspectRatio="xMidYMax meet" style={{ transform: `translateY(${respira}px)`, overflow: "visible" }}>
      {/* Sombra no chão */}
      <ellipse cx={150} cy={450} rx={120} ry={12} fill="#000" opacity={0.18} />

      {/* Calça */}
      <rect x={92} y={300} width={50} height={130} rx={10} fill="#3f4450" stroke={OUTLINE} strokeWidth={6} />
      <rect x={158} y={300} width={50} height={130} rx={10} fill="#3f4450" stroke={OUTLINE} strokeWidth={6} />

      {/* Tênis */}
      <ellipse cx={112} cy={438} rx={30} ry={14} fill="#ffffff" stroke={OUTLINE} strokeWidth={6} />
      <ellipse cx={188} cy={438} rx={30} ry={14} fill="#ffffff" stroke={OUTLINE} strokeWidth={6} />

      {/* Braço esquerdo */}
      <g transform={`rotate(${braco} 80 230)`}>
        <rect x={44} y={220} width={44} height={120} rx={22} fill="#ff7a00" stroke={OUTLINE} strokeWidth={6} />
        <circle cx={66} cy={346} r={20} fill="#ffffff" stroke={OUTLINE} strokeWidth={6} />
      </g>
      {/* Braço direito */}
      <g transform={`rotate(${-braco} 220 230)`}>
        <rect x={212} y={220} width={44} height={120} rx={22} fill="#ff7a00" stroke={OUTLINE} strokeWidth={6} />
        <circle cx={234} cy={346} r={20} fill="#ffffff" stroke={OUTLINE} strokeWidth={6} />
      </g>

      {/* Corpo do moletom */}
      <rect x={80} y={200} width={140} height={150} rx={40} fill="#ff7a00" stroke={OUTLINE} strokeWidth={6} />
      {/* Bolso canguru */}
      <path d="M 112 290 L 188 290 L 200 330 L 100 330 Z" fill="#e66a00" stroke={OUTLINE} strokeWidth={4} />
      {/* Barra inferior */}
      <rect x={80} y={330} width={140} height={14} fill="#e66a00" stroke={OUTLINE} strokeWidth={4} />

      {/* Capuz atrás da cabeça */}
      <path d="M 90 150 Q 150 110 210 150 L 210 200 L 90 200 Z" fill="#e66a00" stroke={OUTLINE} strokeWidth={6} />

      {/* Cabeça */}
      <circle cx={150} cy={110} r={82} fill="#ffffff" stroke={OUTLINE} strokeWidth={7} />

      {/* Cordões do capuz */}
      <line x1={130} y1={176} x2={126} y2={214} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" />
      <line x1={170} y1={176} x2={174} y2={214} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" />

      {/* Expressão neutra: olhos abertos e boca reta */}
      <circle cx={122} cy={108} r={9} fill={OUTLINE} />
      <circle cx={178} cy={108} r={9} fill={OUTLINE} />
      <line x1={130} y1={150} x2={170} y2={150} stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

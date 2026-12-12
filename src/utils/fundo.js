// Imagem de fundo: degradê de transparência (a foto some numa direção) e camada de cor pronta.
// Usado no editor (miniatura) e no celular (MobileForm), para ficarem iguais.

export const TIPOS_DEGRADE = [
  { id: 'nenhum', label: 'Nenhum' },
  { id: 'linear', label: 'Linear' },
  { id: 'radial', label: 'Radial' }
];

// Para onde a foto vai sumindo
export const DIRECOES_DEGRADE = [
  { id: 'bottom', label: '↓', dica: 'Some para baixo' },
  { id: 'top', label: '↑', dica: 'Some para cima' },
  { id: 'left', label: '←', dica: 'Some para a esquerda' },
  { id: 'right', label: '→', dica: 'Some para a direita' }
];

// Cores prontas por cima da foto (início → fim, na direção do degradê)
export const CORES_DEGRADE = [
  { id: 'nenhuma', label: 'Sem cor', de: 'transparent', ate: 'transparent' },
  { id: 'noite', label: 'Noite', de: 'rgba(2,6,23,0)', ate: 'rgba(2,6,23,.95)' },
  { id: 'dourado', label: 'Dourado', de: 'rgba(120,53,15,.15)', ate: 'rgba(245,158,11,.6)' },
  { id: 'por_do_sol', label: 'Pôr do sol', de: 'rgba(244,63,94,.5)', ate: 'rgba(245,158,11,.55)' },
  { id: 'oceano', label: 'Oceano', de: 'rgba(14,165,233,.45)', ate: 'rgba(16,185,129,.5)' },
  { id: 'aurora', label: 'Aurora', de: 'rgba(139,92,246,.5)', ate: 'rgba(236,72,153,.5)' },
  { id: 'esmeralda', label: 'Esmeralda', de: 'rgba(6,78,59,.2)', ate: 'rgba(16,185,129,.6)' },
  { id: 'vinho', label: 'Vinho', de: 'rgba(76,5,25,.2)', ate: 'rgba(159,18,57,.65)' }
];

const ler = (config, prefixo) => ({
  tipo: config[`${prefixo}Tipo`] || 'nenhum',
  direcao: config[`${prefixo}Direcao`] || 'bottom',
  suave: Number(config[`${prefixo}Suave`] ?? 50),
  cor: CORES_DEGRADE.find((c) => c.id === config[`${prefixo}Cor`]) || CORES_DEGRADE[0],
  escuro: Number(config[`${prefixo}Escuro`] ?? 50)
});

// Estilos: { imagem } vai na <img>, { camada } na div por cima
export function estiloFundo(config, prefixo) {
  const f = ler(config, prefixo);
  const inicio = Math.max(0, 100 - f.suave); // até aqui a foto fica inteira
  // Acima de 50% a parte inteira também vai sumindo: em 100% a foto não aparece mais
  const alfa = Math.max(0, Math.min(1, 2 - f.suave / 50));
  const cheio = `rgba(0,0,0,${alfa})`;
  let mascara;
  if (f.tipo === 'linear') mascara = `linear-gradient(to ${f.direcao}, ${cheio} ${inicio}%, transparent 100%)`;
  if (f.tipo === 'radial') mascara = `radial-gradient(ellipse at center, ${cheio} ${inicio * 0.7}%, transparent 100%)`;
  const zoom = Number(config[`${prefixo}Zoom`] ?? 100) / 100;
  const imagem = {
    ...(mascara ? { WebkitMaskImage: mascara, maskImage: mascara } : {}),
    ...(zoom !== 1 ? { transform: `scale(${zoom})` } : {}),
    ...(f.tipo !== 'nenhum' && f.suave >= 100 ? { opacity: 0 } : {})
  };

  const escuro = `rgba(2,6,23,${f.escuro / 100})`;
  const camadas = [`linear-gradient(${escuro}, ${escuro})`];
  if (f.cor.id !== 'nenhuma') {
    camadas.unshift(f.tipo === 'radial'
      ? `radial-gradient(ellipse at center, ${f.cor.de}, ${f.cor.ate})`
      : `linear-gradient(to ${f.direcao}, ${f.cor.de}, ${f.cor.ate})`);
  }
  return { imagem, camada: { background: camadas.join(', ') } };
}

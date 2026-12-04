import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { Alinhamento, BarraFormato, Chave, MiniSlider, Secao } from './Controles';
import { lerArquivo, processarLogo } from '../utils/logo';

// Logo no alto do Início. A imagem original fica só na memória do editor, para refazer o recorte do fundo.
export default function LogoCapa({ config, setCampo }) {
  const entrada = useRef(null);
  const [original, setOriginal] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const logo = config.capaLogo || '';
  const semFundo = config.capaLogoSemFundo !== false;
  const tolerancia = Number(config.capaLogoTolerancia) || 12;

  const gerar = async (src, opcoes) => {
    setOcupado(true);
    setErro('');
    try {
      setCampo('capaLogo', await processarLogo(src, opcoes));
    } catch (e) {
      setErro(e.message || 'Não foi possível usar esta imagem.');
    } finally {
      setOcupado(false);
    }
  };

  const escolher = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    if (!arquivo.type.startsWith('image/')) { setErro('Escolha um arquivo de imagem (PNG, JPG ou WebP).'); return; }
    const src = await lerArquivo(arquivo);
    setOriginal(src);
    gerar(src, { removerFundo: semFundo, tolerancia });
  };

  const mudarFundo = (v) => {
    setCampo('capaLogoSemFundo', v);
    if (original) gerar(original, { removerFundo: v, tolerancia });
  };
  const mudarTolerancia = (v) => {
    setCampo('capaLogoTolerancia', v);
    if (original && semFundo) gerar(original, { removerFundo: true, tolerancia: v });
  };

  return (
    <Secao titulo="Logo" descricao="Aparece no alto do Início, acima dos títulos.">
      <input ref={entrada} type="file" accept="image/*" className="hidden" onChange={escolher} />
      {!logo ? (
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          disabled={ocupado}
          className="col-span-full w-full min-h-[64px] flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-600 text-xs font-semibold text-slate-200 hover:border-emerald-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300 disabled:opacity-60 transition motion-reduce:transition-none"
        >
          {ocupado ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
          {ocupado ? 'Preparando a imagem…' : 'Enviar imagem do logo'}
        </button>
      ) : (
        <div className="col-span-full flex flex-wrap items-center gap-3">
          <div
            className="h-20 w-28 shrink-0 rounded-lg flex items-center justify-center p-1.5 relative"
            style={{ background: 'repeating-conic-gradient(#334155 0% 25%, #1e293b 0% 50%) 50% / 14px 14px' }}
            title="O xadrez mostra onde ficou transparente"
          >
            <img src={logo} alt="Logo atual" className="max-h-full max-w-full object-contain" />
            {ocupado && <span className="absolute inset-0 flex items-center justify-center bg-slate-950/60 rounded-lg"><Loader2 className="w-5 h-5 animate-spin text-white" /></span>}
          </div>
          <div className="flex flex-col gap-2 min-w-[180px] flex-1">
            <Chave rotulo="Tirar o fundo" descricao="Apaga a cor que envolve o desenho" valor={semFundo} onChange={mudarFundo} />
            {semFundo && original && (
              <MiniSlider rotulo="Sensibilidade" valor={tolerancia} min={2} max={40} unidade="" onChange={mudarTolerancia} />
            )}
            {!original && <span className="text-[11px] text-slate-400">Para ajustar o fundo de novo, envie a imagem outra vez.</span>}
            <div className="flex gap-2">
              <button type="button" onClick={() => entrada.current?.click()} disabled={ocupado} className="min-h-[32px] px-3 rounded-lg text-[11px] font-semibold bg-slate-700/60 hover:bg-slate-700 text-slate-100 disabled:opacity-60 transition">Trocar imagem</button>
              <button type="button" onClick={() => { setCampo('capaLogo', ''); setOriginal(null); }} className="texto-lixeira" title="Remover o logo" aria-label="Remover o logo"><Trash2 className="w-[14px] h-[14px]" /></button>
            </div>
          </div>
        </div>
      )}
      {logo && (
        <div className="col-span-full">
          <BarraFormato>
            <MiniSlider rotulo="Largura" valor={Number(config.capaLogoLargura) || 120} min={40} max={320} onChange={(v) => setCampo('capaLogoLargura', v)} />
            <Alinhamento valor={config.capaLogoAlinhamento || 'center'} onChange={(v) => setCampo('capaLogoAlinhamento', v)} />
            <MiniSlider rotulo="Espaço até o próximo texto" icone="espaco" valor={Number(config.capaLogoEspaco ?? 16)} min={0} max={80} onChange={(v) => setCampo('capaLogoEspaco', v)} />
          </BarraFormato>
        </div>
      )}
      {erro && <p role="alert" className="col-span-full text-[11px] text-rose-300">{erro}</p>}
    </Secao>
  );
}

import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { Alinhamento, BarraFormato, Chave, Cores, MiniSlider, Secao } from './Controles';
import { CORES_TEXTO_LINHAS, corTextoHex } from '../utils/estilos';
import { lerArquivo, processarLogo, reduzirOriginal } from '../utils/logo';

const CORES_CONTORNO = CORES_TEXTO_LINHAS.filter((c) => c.id !== 'tema');
const hexContorno = (v) => (String(v || '').startsWith('#') ? v : corTextoHex(v) || '#ffffff');

// Logo no alto do Início. Tudo fica salvo na configuração do evento:
// capaLogoOriginal (imagem enviada, reduzida), capaLogo (resultado), e as opções de fundo e contorno.
export default function LogoCapa({ config, setCampo }) {
  const entrada = useRef(null);
  const vez = useRef(0);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [fundoPrevia, setFundoPrevia] = useState('xadrez');
  const logo = config.capaLogo || '';
  const original = config.capaLogoOriginal || '';
  const opcoes = {
    removerFundo: config.capaLogoSemFundo !== false,
    tolerancia: Number(config.capaLogoTolerancia) || 12,
    contorno: config.capaLogoContorno ? Number(config.capaLogoContornoLargura) || 6 : 0,
    contornoCor: hexContorno(config.capaLogoContornoCor || 'branco')
  };

  // Refaz a imagem final; só a última chamada grava (evita resultado antigo chegar depois)
  const gerar = async (src, mudancas = {}) => {
    const minha = ++vez.current;
    setOcupado(true);
    setErro('');
    try {
      const pronto = await processarLogo(src, { ...opcoes, ...mudancas });
      if (minha === vez.current) setCampo('capaLogo', pronto);
    } catch (e) {
      if (minha === vez.current) setErro(e.message || 'Não foi possível usar esta imagem.');
    } finally {
      if (minha === vez.current) setOcupado(false);
    }
  };

  const escolher = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    if (!arquivo.type.startsWith('image/')) { setErro('Escolha um arquivo de imagem (PNG, JPG ou WebP).'); return; }
    try {
      const base = await reduzirOriginal(await lerArquivo(arquivo));
      setCampo('capaLogoOriginal', base);
      gerar(base);
    } catch (err) {
      setErro(err.message || 'Não foi possível usar esta imagem.');
    }
  };

  // Muda uma opção, salva e refaz a imagem a partir do original
  const ajustar = (campo, valor, mudancas) => {
    setCampo(campo, valor);
    if (original) gerar(original, mudancas);
  };

  const fundosPrevia = {
    xadrez: { background: 'repeating-conic-gradient(#334155 0% 25%, #1e293b 0% 50%) 50% / 16px 16px' },
    escuro: { background: '#020617' },
    claro: { background: '#f8fafc' }
  };

  return (
    <Secao titulo="Logo" descricao="Aparece no alto do Início, acima dos títulos.">
      <input ref={entrada} type="file" accept="image/*" className="hidden" onChange={escolher} />
      {!logo ? (
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          disabled={ocupado}
          className="w-full min-h-[64px] flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-600 text-xs font-semibold text-slate-200 hover:border-emerald-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300 disabled:opacity-60 transition motion-reduce:transition-none"
        >
          {ocupado ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
          {ocupado ? 'Preparando a imagem…' : 'Enviar imagem do logo'}
        </button>
      ) : (
        <div className="flex flex-wrap items-start gap-3">
          <div className="flex flex-col gap-1.5 shrink-0">
            <div className="h-36 w-48 rounded-lg flex items-center justify-center p-2 relative transition-colors" style={fundosPrevia[fundoPrevia]}>
              <img src={logo} alt="Prévia do logo" className="max-h-full max-w-full object-contain" />
              {ocupado && <span className="absolute inset-0 flex items-center justify-center bg-slate-950/50 rounded-lg"><Loader2 className="w-5 h-5 animate-spin text-white" /></span>}
            </div>
            <div className="flex gap-1" role="group" aria-label="Fundo da prévia">
              {[['xadrez', 'Transparente'], ['escuro', 'Escuro'], ['claro', 'Claro']].map(([id, nome]) => (
                <button key={id} type="button" aria-pressed={fundoPrevia === id} onClick={() => setFundoPrevia(id)}
                  className={`flex-1 h-7 rounded-md text-[10px] font-semibold transition ${fundoPrevia === id ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
                  {nome}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2.5 min-w-[190px] flex-1">
            <Chave rotulo="Remover fundo" descricao="Apaga a cor que envolve o desenho" valor={opcoes.removerFundo} onChange={(v) => ajustar('capaLogoSemFundo', v, { removerFundo: v })} />
            {opcoes.removerFundo && original && (
              <MiniSlider rotulo="Sensibilidade" valor={opcoes.tolerancia} min={2} max={40} unidade="" onChange={(v) => ajustar('capaLogoTolerancia', v, { tolerancia: v })} />
            )}
            <Chave rotulo="Contorno" descricao="Borda colorida em volta do desenho; o logo fica maior" valor={opcoes.contorno > 0} onChange={(v) => ajustar('capaLogoContorno', v, { contorno: v ? Number(config.capaLogoContornoLargura) || 6 : 0 })} />
            {opcoes.contorno > 0 && original && (
              <BarraFormato>
                <Cores rotulo="Borda" opcoes={CORES_CONTORNO} campo="bg" valor={config.capaLogoContornoCor || 'branco'} onChange={(v) => ajustar('capaLogoContornoCor', v, { contornoCor: hexContorno(v) })} />
                <MiniSlider rotulo="Espessura" valor={opcoes.contorno} min={1} max={24} onChange={(v) => ajustar('capaLogoContornoLargura', v, { contorno: v })} />
              </BarraFormato>
            )}
            {!original && <span className="text-[11px] text-slate-400">Para ajustar fundo e contorno, envie a imagem outra vez.</span>}
            <div className="flex gap-2">
              <button type="button" onClick={() => entrada.current?.click()} disabled={ocupado} className="min-h-[32px] px-3 rounded-lg text-[11px] font-semibold bg-slate-700/60 hover:bg-slate-700 text-slate-100 disabled:opacity-60 transition">Trocar imagem</button>
              <button type="button" onClick={() => { vez.current++; setCampo('capaLogo', ''); setCampo('capaLogoOriginal', ''); }} className="texto-lixeira" title="Remover o logo" aria-label="Remover o logo"><Trash2 className="w-[14px] h-[14px]" /></button>
            </div>
          </div>
        </div>
      )}
      {logo && (
        <BarraFormato>
          <MiniSlider rotulo="Largura" valor={Number(config.capaLogoLargura) || 120} min={40} max={320} onChange={(v) => setCampo('capaLogoLargura', v)} />
          <Alinhamento valor={config.capaLogoAlinhamento || 'center'} onChange={(v) => setCampo('capaLogoAlinhamento', v)} />
          <MiniSlider rotulo="Espaço até o próximo texto" icone="espaco" valor={Number(config.capaLogoEspaco ?? 16)} min={0} max={80} onChange={(v) => setCampo('capaLogoEspaco', v)} />
        </BarraFormato>
      )}
      {erro && <p role="alert" className="text-[11px] text-rose-300">{erro}</p>}
    </Secao>
  );
}

import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { Alinhamento, BarraFormato, Chave, Cores, MiniSlider, Secao, Segmentos } from './Controles';
import { CORES_DEGRADE, DIRECOES_DEGRADE, TIPOS_DEGRADE, estiloFundo } from '../utils/fundo';
import { CORES_TEXTO_LINHAS, corTextoHex } from '../utils/estilos';
import { lerArquivo, processarLogo, reduzirFoto, reduzirOriginal } from '../utils/logo';

const CORES_CONTORNO = CORES_TEXTO_LINHAS.filter((c) => c.id !== 'tema');
const hexContorno = (v) => (String(v || '').startsWith('#') ? v : corTextoHex(v) || '#ffffff');

// Envio de imagem com remover fundo e contorno. Tudo fica salvo na configuração do evento com o prefixo:
// <prefixo>Original (imagem enviada, reduzida), <prefixo> (resultado) e as opções de fundo e contorno.
// GIF animado é usado como está (o canvas perderia a animação).
const GIF_MAX = 450 * 1024;
export function EnviarImagem({ config, setCampo, prefixo, rotulo = 'Enviar imagem' }) {
  const entrada = useRef(null);
  const vez = useRef(0);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [fundoPrevia, setFundoPrevia] = useState('xadrez');
  const k = (nome) => `${prefixo}${nome}`;
  const logo = config[prefixo] || '';
  const gif = Boolean(config[k('Gif')]);
  const original = gif ? '' : config[k('Original')] || '';
  const opcoes = {
    removerFundo: config[k('SemFundo')] !== false,
    tolerancia: Number(config[k('Tolerancia')]) || 12,
    contorno: config[k('Contorno')] ? Number(config[k('ContornoLargura')]) || 6 : 0,
    contornoCor: hexContorno(config[k('ContornoCor')] || 'branco')
  };

  // Refaz a imagem final; só a última chamada grava (evita resultado antigo chegar depois)
  const gerar = async (src, mudancas = {}) => {
    const minha = ++vez.current;
    setOcupado(true);
    setErro('');
    try {
      const pronto = await processarLogo(src, { ...opcoes, ...mudancas });
      if (minha === vez.current) setCampo(prefixo, pronto);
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
      if (arquivo.type === 'image/gif') {
        if (arquivo.size > GIF_MAX) { setErro('GIF muito grande (máx. 450 KB). Reduza o tamanho e envie de novo.'); return; }
        vez.current++;
        const dados = await lerArquivo(arquivo);
        setCampo(k('Gif'), true);
        setCampo(k('Original'), '');
        setCampo(prefixo, dados);
        return;
      }
      const base = await reduzirOriginal(await lerArquivo(arquivo));
      setCampo(k('Gif'), false);
      setCampo(k('Original'), base);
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
    <>
      <input ref={entrada} type="file" accept="image/*" className="hidden" onChange={escolher} />
      {!logo ? (
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          disabled={ocupado}
          className="w-full min-h-[64px] flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-600 text-xs font-semibold text-slate-200 hover:border-emerald-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300 disabled:opacity-60 transition motion-reduce:transition-none"
        >
          {ocupado ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
          {ocupado ? 'Preparando a imagem…' : rotulo}
        </button>
      ) : (
        <div className="flex flex-wrap items-start gap-3">
          <div className="flex flex-col gap-1.5 shrink-0">
            <div className="h-36 w-48 rounded-lg flex items-center justify-center p-2 relative transition-colors" style={fundosPrevia[fundoPrevia]}>
              <img src={logo} alt="Prévia da imagem" className="max-h-full max-w-full object-contain" />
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
            {gif && <span className="text-[11px] text-slate-400">GIF animado: usado como foi enviado (sem remover fundo nem contorno).</span>}
            {!gif && <>
            <Chave rotulo="Remover fundo" descricao="Apaga a cor que envolve o desenho" valor={opcoes.removerFundo} onChange={(v) => ajustar(k('SemFundo'), v, { removerFundo: v })} />
            {opcoes.removerFundo && original && (
              <MiniSlider rotulo="Sensibilidade" valor={opcoes.tolerancia} min={2} max={40} unidade="" onChange={(v) => ajustar(k('Tolerancia'), v, { tolerancia: v })} />
            )}
            <Chave rotulo="Contorno" descricao="Borda colorida em volta do desenho; o logo fica maior" valor={opcoes.contorno > 0} onChange={(v) => ajustar(k('Contorno'), v, { contorno: v ? Number(config[k('ContornoLargura')]) || 6 : 0 })} />
            {opcoes.contorno > 0 && original && (
              <BarraFormato>
                <Cores rotulo="Borda" opcoes={CORES_CONTORNO} campo="bg" valor={config[k('ContornoCor')] || 'branco'} onChange={(v) => ajustar(k('ContornoCor'), v, { contornoCor: hexContorno(v) })} />
                <MiniSlider rotulo="Espessura" valor={opcoes.contorno} min={1} max={24} onChange={(v) => ajustar(k('ContornoLargura'), v, { contorno: v })} />
              </BarraFormato>
            )}
            {!original && <span className="text-[11px] text-slate-400">Para ajustar fundo e contorno, envie a imagem outra vez.</span>}
            </>}
            <div className="flex gap-2">
              <button type="button" onClick={() => entrada.current?.click()} disabled={ocupado} className="min-h-[32px] px-3 rounded-lg text-[11px] font-semibold bg-slate-700/60 hover:bg-slate-700 text-slate-100 disabled:opacity-60 transition">Trocar imagem</button>
              <button type="button" onClick={() => { vez.current++; setCampo(prefixo, ''); setCampo(k('Original'), ''); setCampo(k('Gif'), false); }} className="texto-lixeira" title="Remover a imagem" aria-label="Remover a imagem"><Trash2 className="w-[14px] h-[14px]" /></button>
            </div>
          </div>
        </div>
      )}
      {erro && <p role="alert" className="text-[11px] text-rose-300">{erro}</p>}
    </>
  );
}

// Foto que cobre o fundo da tela, com escurecimento para o texto continuar legível
export function FundoImagem({ config, setCampo, prefixo, titulo = 'Imagem de fundo', todas = false }) {
  const entrada = useRef(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const foto = config[prefixo] || '';
  const escolher = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    if (!arquivo.type.startsWith('image/')) { setErro('Escolha um arquivo de imagem (PNG, JPG ou WebP).'); return; }
    setOcupado(true);
    setErro('');
    try {
      setCampo(prefixo, await reduzirFoto(await lerArquivo(arquivo)));
    } catch (err) {
      setErro(err.message || 'Não foi possível usar esta imagem.');
    } finally {
      setOcupado(false);
    }
  };
  const escuro = Number(config[`${prefixo}Escuro`] ?? 50);
  const tipo = config[`${prefixo}Tipo`] || 'nenhum';
  const corSel = config[`${prefixo}Cor`] || 'nenhuma';
  const efeito = estiloFundo(config, prefixo);
  return (
    <Secao titulo={titulo}>
      <input ref={entrada} type="file" accept="image/*" className="hidden" onChange={escolher} />
      {!foto ? (
        <button type="button" onClick={() => entrada.current?.click()} disabled={ocupado}
          className="w-full min-h-[64px] flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-600 text-xs font-semibold text-slate-200 hover:border-emerald-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300 disabled:opacity-60 transition motion-reduce:transition-none">
          {ocupado ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
          {ocupado ? 'Preparando a imagem…' : 'Enviar imagem de fundo'}
        </button>
      ) : (
        <div className="flex items-start gap-3">
          <div className="relative w-20 h-32 shrink-0 rounded-lg overflow-hidden bg-slate-950 isolate">
            <img src={foto} alt="Prévia do fundo" className="w-full h-full object-cover" style={efeito.imagem} />
            <span className="absolute inset-0" style={efeito.camada} />
            <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 p-1 bg-gradient-to-t from-slate-950/90 to-transparent">
              <button type="button" onClick={() => entrada.current?.click()} disabled={ocupado} title="Trocar imagem" aria-label="Trocar imagem" className="w-7 h-7 flex items-center justify-center rounded-md bg-slate-900/80 text-slate-100 hover:bg-slate-700 disabled:opacity-60 transition">
                {ocupado ? <Loader2 className="w-[14px] h-[14px] animate-spin" /> : <ImagePlus className="w-[14px] h-[14px]" />}
              </button>
              <button type="button" onClick={() => setCampo(prefixo, '')} title="Remover a imagem" aria-label="Remover a imagem" className="w-7 h-7 flex items-center justify-center rounded-md bg-slate-900/80 text-rose-400 hover:bg-rose-900/60 transition"><Trash2 className="w-[14px] h-[14px]" /></button>
            </div>
          </div>
          <div className="flex flex-col gap-2 min-w-0 flex-1">
            <MiniSlider rotulo="Escurecer" valor={escuro} min={0} max={90} unidade="%" onChange={(v) => setCampo(`${prefixo}Escuro`, v)} />
            <Segmentos rotulo="Degradê" opcoes={TIPOS_DEGRADE} valor={tipo} onChange={(v) => setCampo(`${prefixo}Tipo`, v)} />
            {tipo === 'linear' && <Segmentos rotulo="Direção" opcoes={DIRECOES_DEGRADE} valor={config[`${prefixo}Direcao`] || 'bottom'} onChange={(v) => setCampo(`${prefixo}Direcao`, v)} />}
            {tipo !== 'nenhum' && <MiniSlider rotulo="Transparência" valor={Number(config[`${prefixo}Suave`] ?? 50)} min={5} max={100} unidade="%" onChange={(v) => setCampo(`${prefixo}Suave`, v)} />}
            <MiniSlider rotulo="Tamanho" valor={Number(config[`${prefixo}Zoom`] ?? 100)} min={50} max={250} passo={5} unidade="%" onChange={(v) => setCampo(`${prefixo}Zoom`, v)} />
            {todas && <Chave rotulo="Exibir em todas as telas" valor={Boolean(config[`${prefixo}Todas`])} onChange={(v) => setCampo(`${prefixo}Todas`, v)} />}
          </div>
          <div className="grid grid-cols-4 gap-1.5 shrink-0" role="group" aria-label="Cor do degradê">
              {CORES_DEGRADE.map((c) => (
                <button key={c.id} type="button" title={c.label} aria-label={c.label} aria-pressed={corSel === c.id} onClick={() => setCampo(`${prefixo}Cor`, c.id)}
                  className={`w-7 h-7 rounded-full transition ${corSel === c.id ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800' : 'hover:scale-110'} motion-reduce:transition-none`}
                  style={{ background: c.id === 'nenhuma' ? 'repeating-conic-gradient(#475569 0% 25%, #1e293b 0% 50%) 50% / 8px 8px' : `linear-gradient(135deg, ${c.de.replace(/,[\d.]+\)$/, ',1)')}, ${c.ate.replace(/,[\d.]+\)$/, ',1)')})` }} />
              ))}
          </div>
        </div>
      )}
      {erro && <p role="alert" className="text-[11px] text-rose-300">{erro}</p>}
    </Secao>
  );
}

// Logo no alto do Início
export default function LogoCapa({ config, setCampo }) {
  const logo = config.capaLogo || '';
  return (
    <Secao titulo="Logo" descricao="Aparece no alto do Início, acima dos títulos.">
      <EnviarImagem config={config} setCampo={setCampo} prefixo="capaLogo" rotulo="Enviar imagem do logo" />
      {logo && (
        <BarraFormato>
          <MiniSlider rotulo="Largura" valor={Number(config.capaLogoLargura) || 120} min={40} max={320} onChange={(v) => setCampo('capaLogoLargura', v)} />
          <Alinhamento valor={config.capaLogoAlinhamento || 'center'} onChange={(v) => setCampo('capaLogoAlinhamento', v)} />
          <MiniSlider rotulo="Espaço até o próximo texto" icone="espaco" valor={Number(config.capaLogoEspaco ?? 16)} min={0} max={80} onChange={(v) => setCampo('capaLogoEspaco', v)} />
        </BarraFormato>
      )}
    </Secao>
  );
}

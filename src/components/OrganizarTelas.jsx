import React, { useState } from 'react';
import { ArrowDown, ArrowUp, EyeOff, GripVertical, Lock, X } from 'lucide-react';

/**
 * Janela "Organizar telas": muda a ordem das telas do celular.
 * Boas-vindas, Início e Tela 1 ficam no começo e a tela final no fim (cadeado).
 * Entre elas, as páginas de perguntas e a tela de quantidade podem ir para qualquer posição.
 * itens: [{ id, rotulo, detalhe, oculta, membros (índices em telasExtras), subs (continuações) | acomp: true }]
 * onSalvar(ordem) recebe os itens na ordem nova.
 */
export default function OrganizarTelas({ itens, fixasInicio, fixaFim, onSalvar, onFechar }) {
  const [ordem, setOrdem] = useState(itens);
  const [arrastando, setArrastando] = useState(null);
  const [sobre, setSobre] = useState(null);

  const mover = (de, para) => {
    if (para < 0 || para >= ordem.length || de === para) return;
    setOrdem((o) => {
      const n = [...o];
      const [item] = n.splice(de, 1);
      n.splice(para, 0, item);
      return n;
    });
  };
  const mudou = ordem.some((it, i) => it.id !== itens[i].id);

  const Fixa = ({ rotulo }) => (
    <li className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-dashed border-slate-700 text-slate-500 text-sm">
      <Lock className="w-4 h-4 shrink-0" />
      <span className="flex-1 truncate">{rotulo}</span>
      <span className="text-[11px]">fixa</span>
    </li>
  );

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3" onClick={onFechar}>
      <div className="w-full max-w-md max-h-[90vh] flex flex-col bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Organizar telas">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-white">Organizar telas</h3>
            <p className="text-xs text-slate-400 mt-0.5">Arraste ou use as setas para mudar a ordem no celular.</p>
          </div>
          <button type="button" onClick={onFechar} aria-label="Fechar" className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800"><X className="w-5 h-5" /></button>
        </div>

        <ul className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
          {fixasInicio.map((r) => <Fixa key={r} rotulo={r} />)}
          {ordem.map((it, i) => (
            <li
              key={it.id}
              draggable
              onDragStart={(e) => { setArrastando(i); e.dataTransfer.effectAllowed = 'move'; }}
              onDragOver={(e) => { e.preventDefault(); if (sobre !== i) setSobre(i); }}
              onDrop={(e) => { e.preventDefault(); if (arrastando !== null) mover(arrastando, i); setArrastando(null); setSobre(null); }}
              onDragEnd={() => { setArrastando(null); setSobre(null); }}
              className={`flex items-center gap-2 pl-2 pr-1.5 py-1.5 rounded-xl border bg-slate-800/70 transition ${
                arrastando === i ? 'opacity-40' : ''
              } ${sobre === i && arrastando !== null && arrastando !== i ? 'border-emerald-400' : 'border-slate-700'} ${it.acomp ? 'ring-1 ring-amber-400/30' : ''}`}
            >
              <GripVertical className="w-4 h-4 text-slate-500 shrink-0 cursor-grab active:cursor-grabbing" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-semibold truncate ${it.oculta ? 'text-slate-500 line-through' : 'text-white'}`}>{it.rotulo}</div>
                {it.detalhe && <div className="text-[11px] text-slate-400 truncate">{it.detalhe}</div>}
                {/* Telas criadas pelo "Daqui em diante": continuação das opções, andam junto com a principal */}
                {it.subs?.length > 0 && (
                  <ul className="mt-1 ml-1 pl-3 border-l-2 border-slate-600 space-y-0.5">
                    {it.subs.map((sub) => (
                      <li key={sub.rotulo} className={`text-xs ${sub.oculta ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                        {sub.rotulo} <span className="text-[11px] text-slate-500">· continuação das opções</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {it.oculta && <EyeOff className="w-4 h-4 text-rose-300 shrink-0" aria-label="Oculta" />}
              <button type="button" onClick={() => mover(i, i - 1)} disabled={i === 0} aria-label={`Subir ${it.rotulo}`} className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:bg-slate-700 disabled:opacity-25"><ArrowUp className="w-4 h-4" /></button>
              <button type="button" onClick={() => mover(i, i + 1)} disabled={i === ordem.length - 1} aria-label={`Descer ${it.rotulo}`} className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:bg-slate-700 disabled:opacity-25"><ArrowDown className="w-4 h-4" /></button>
            </li>
          ))}
          <Fixa rotulo={fixaFim} />
        </ul>

        <div className="flex gap-2 px-5 py-4 border-t border-slate-800">
          <button type="button" onClick={onFechar} className="flex-1 min-h-[44px] rounded-xl text-sm font-semibold text-slate-300 hover:bg-slate-800">Cancelar</button>
          <button type="button" disabled={!mudou} onClick={() => onSalvar(ordem)} className="flex-1 min-h-[44px] rounded-xl text-sm font-bold bg-slate-100 text-slate-950 hover:bg-white disabled:opacity-40">Salvar ordem</button>
        </div>
      </div>
    </div>
  );
}

// Contato (WhatsApp / e-mail) e convite para o grupo do WhatsApp

// Número ou e-mail guardado só neste aparelho, para a próxima vez já vir preenchido
const chave = (tipo) => `responder_contato_${tipo}`;
export function lerContatoGuardado(tipo) {
  try { return localStorage.getItem(chave(tipo)) || ''; } catch (e) { return ''; }
}
export function guardarContato(tipo, valor) {
  try { if (valor) localStorage.setItem(chave(tipo), valor); } catch (e) {}
}

// Link do grupo: convite (abre "Entrar no grupo") ou conversa com o responsável com a mensagem pronta
export function linkDoGrupo(tela) {
  const bruto = String(tela?.grupoLink || '').trim();
  if (/^https?:\/\//i.test(bruto)) return bruto;
  if (/^chat\.whatsapp\.com\//i.test(bruto)) return `https://${bruto}`;
  let d = bruto.replace(/\D/g, '');
  if (d.length < 10) return '';
  if (!d.startsWith('55') || d.length <= 11) d = `55${d}`;
  const msg = `Olá! Quero entrar no grupo${tela?.grupoNome ? ` ${tela.grupoNome}` : ''}.`;
  return `https://wa.me/${d}?text=${encodeURIComponent(msg)}`;
}

// Guardado no aparelho para o botão "Entrar no grupo" da tela final
const chaveGrupo = (eventoId) => `responder_grupo_${eventoId}`;
export function guardarLinkGrupo(eventoId, link) {
  try { if (link) localStorage.setItem(chaveGrupo(eventoId), link); else localStorage.removeItem(chaveGrupo(eventoId)); } catch (e) {}
}
export function lerLinkGrupo(eventoId) {
  try { return localStorage.getItem(chaveGrupo(eventoId)) || ''; } catch (e) { return ''; }
}

// Partes da tela de contato, na ordem do celular (arrastáveis no editor).
// Textos: ct1..ct3 (títulos extras), aviso, grupoPergunta, grupoNome. Blocos: botoes (SIM/NÃO + campo), grupoBotoes.
export const TEXTOS_CONTATO = {
  ct1: { rotulo: 'Título 1', padrao: '', tamanho: 16, cor: 'branco', bold: true },
  ct2: { rotulo: 'Título 2', padrao: '', tamanho: 14, cor: 'dourado', bold: true },
  ct3: { rotulo: 'Título 3', padrao: '', tamanho: 13, cor: 'verde', bold: false },
  aviso: { rotulo: 'Aviso', padrao: 'Usaremos só para contato da igreja.', tamanho: 11, cor: 'cinza', bold: false },
  grupoPergunta: { rotulo: 'Pergunta do grupo', padrao: 'Gostaria de entrar no nosso grupo?', tamanho: 14, cor: 'branco', bold: true, grupo: true },
  grupoNome: { rotulo: 'Nome do grupo', padrao: '', tamanho: 14, cor: 'verde', bold: true, grupo: true }
};
const ORDEM_PADRAO = ['ct1', 'ct2', 'ct3', 'botoes', 'aviso', 'grupoPergunta', 'grupoNome', 'grupoBotoes'];
export const ehParteGrupo = (k) => k === 'grupoBotoes' || Boolean(TEXTOS_CONTATO[k]?.grupo);
export function ordemContato(tela) {
  const salva = Array.isArray(tela?.contatoOrdem) ? tela.contatoOrdem.filter((k) => ORDEM_PADRAO.includes(k)) : [];
  const faltam = ORDEM_PADRAO.filter((k) => !salva.includes(k));
  // quem faltar entra depois do vizinho anterior da ordem padrão
  const ordem = [...salva];
  faltam.forEach((k) => {
    const antes = ORDEM_PADRAO.slice(0, ORDEM_PADRAO.indexOf(k)).reverse().find((x) => ordem.includes(x));
    ordem.splice(antes ? ordem.indexOf(antes) + 1 : 0, 0, k);
  });
  return ordem.filter((k) => tela?.tipo === 'whatsapp' && tela?.grupoAtivo ? true : !ehParteGrupo(k));
}
// texto de uma parte (o aviso e a pergunta do grupo têm texto inicial; apagar deixa vazio)
export const textoContato = (tela, k) => tela?.[k] ?? (k === 'grupoNome' ? tela?.grupoNome : TEXTOS_CONTATO[k]?.padrao) ?? '';

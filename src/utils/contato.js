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

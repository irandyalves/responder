# RESPONDER — instruções para o Claude

Sistema de presença/pesquisa em cultos e eventos (React 18 + Vite + Tailwind + Firestore).
- GitHub: https://github.com/irandyalves/responder (branch `main`)
- Firebase: projeto `conta-pessoas-iasd` → https://conta-pessoas-iasd.web.app (público), `/admin` (painel, login Google irandyalves@gmail.com), `/telao`
- Pastas locais: casa `F:\_SISTEMAS\RESPONDER`, trabalho `D:\_SISTEMAS\RESPONDER`

## Antes de começar
```
git pull
npm install
```
(Trabalhamos em dois computadores; sempre puxar antes de editar.)

## SEMPRE ao terminar alterações: atualizar GitHub e Firebase
Rodar `publicar.bat` (na raiz do projeto). Ele faz, nesta ordem, e para se algo der erro:
1. `npm run build` — testa o build
2. `git add -A` + `git commit -m "Atualizacao <data hora>"` + `git push`
3. `npx firebase deploy --only hosting,firestore:rules --non-interactive`

Equivalente manual:
```
npm run build
git add -A
git commit -m "descricao da alteracao"
git push
npx firebase deploy --only hosting,firestore:rules
```

## Regras do projeto
- Admin: só login Google. E-mails de admin em `ADMIN_EMAILS` (src/firebase.js) **e** em `firestore.rules` — mudar nos dois.
- Público só lê config e só cria presença (validada em `firestore.rules`).
- A prévia do editor (`PreviewCelular.jsx`) carrega o próprio formulário em `/?view=preview` num iframe na largura real do aparelho. Não redesenhar telas no editor: qualquer mudança visual vai em `MobileForm.jsx` e aparece igual na prévia e no celular.
- Padrão de formatação do editor: texto usa `EstiloLinhasTitulo` (barra em cima, nome da linha centralizado na altura, campo e lixeira vermelha à direita em todas as linhas); qualquer outro ajuste de aparência vai numa `BarraFormato` (uma linha, nesta ordem: fonte, tamanho, Texto, Fundo, Borda, alinhamento, B I AA, espaço). Cor sempre pelo `Cores` (cartão ao passar o mouse). Nada de paletas abertas nem botões soltos fora da seção.
- Ser econômico em créditos e eficiente.

## "Refaça o layout usando as skills" = fluxo profissional de design
Quando eu pedir para refazer/melhorar layout ou tela "usando as skills", "algo profissional" ou parecido, seguir esta ordem sem eu repetir:
1. **Diagnóstico** — `/design:design-critique` na tela atual. Mostrar em poucas linhas o que está ruim e o plano; esperar meu OK só se a mudança for grande (estrutura/fluxo). Ajuste visual: seguir direto.
2. **Criação** — `/frontend-design`: visual com identidade (nada genérico de IA), hierarquia tipográfica, escala de espaçamento consistente, uma cor de destaque, mobile primeiro, toque ≥ 44px, estados hover/foco/desabilitado/carregando, animações 150–300ms respeitando `prefers-reduced-motion`.
3. **Código** — `/vercel:react-best-practices`.
4. **Auditoria** — `/web-design-guidelines` nos arquivos alterados + `/design:accessibility-review` (contraste ≥ 4.5:1, foco visível, rótulos). Corrigir o que aparecer. Ignorar regras de texto para inglês (Title Case etc.) — interface é pt-BR.
5. **Textos** — `/design:ux-copy` se houver botões, erros ou telas vazias novas.
6. **Conferir e publicar** — ver a tela no celular e desktop, depois `publicar.bat`.
- As regras do projeto acima vencem este fluxo (mudança visual do formulário em `MobileForm.jsx`; editor no padrão `EstiloLinhasTitulo`/`BarraFormato`/`Cores`).
- Se `web-design-guidelines` não estiver instalada neste computador, instalar antes: copiar `skills/web-design-guidelines` (SKILL.md + references/command.md) de `vercel-labs/agent-skills` no GitHub para `~/.claude/skills/web-design-guidelines/` e conferir o SHA-256 indicado no SKILL.md.
- Ao final, resumir em poucas linhas o que mudou e o que as auditorias acharam.

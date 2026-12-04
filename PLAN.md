# Plano do site prosperus.cloud

Landing page pública da Prosperus. O objetivo é explicar o produto, vender a inteligência, mostrar casos de uso de negócios brasileiros e dar um ponto de contato. Sem preço por enquanto. O site precisa passar confiança e profissionalismo.

## Regras de conteúdo

- **Nada de "detectamos furtos".** A Prosperus aponta momentos para o dono conferir e nunca acusa ninguém (ADR 0027 do produto). O site fala em "momentos que merecem sua atenção", "movimento atrás do balcão", "algo fora do normal".
- **Nenhuma filmagem real.** As imagens são ilustrações ou telas do app com uma loja fictícia e pessoas desenhadas.
- **Nada inventado.** Sem depoimentos, logos de clientes ou números de resultado até existirem casos reais.
- **Sem preço**, sem nome ou foto do fundador, sem CNPJ.
- **Sem revelar a arquitetura.** O site vende a tecnologia sem explicar como ela funciona por dentro: nada de computador na loja, DVR, RTSP, modelos ou o que é processado onde. Basta "a plataforma se integra às câmeras que você já tem" e "visão computacional e inteligência artificial".
- **O repositório é público.** Número de WhatsApp, e-mail e chaves nunca entram nele, nem disfarçados.

## Stack

- **Site:** Astro com Tailwind, gerando HTML estático. Fontes do Google Fonts com licença OFL (a escolhida no branding mais a Inter para o texto).
- **Hospedagem:** GitHub Pages, publicado por GitHub Actions (`withastro/action`) a cada push no `main`.
- **Domínio:**
  - `prosperus.cloud`: registros A para os IPs do GitHub Pages
  - `www.prosperus.cloud`: CNAME para `<usuario>.github.io`, e o GitHub redireciona para o domínio sem www
  - Os dois ficam sem proxy (nuvem cinza) no Cloudflare para o GitHub emitir o certificado.
  - O domínio é verificado nas configurações do GitHub Pages da conta.
- **Contato:** só WhatsApp por enquanto, por um Cloudflare Worker em `contato.prosperus.cloud` (seção abaixo). O formulário saiu em 2026-12-04 e pode voltar depois.
- **Medição:** Cloudflare Web Analytics, sem cookies e sem banner de consentimento.
- **E-mail público, se precisar:** `contato@prosperus.cloud` pelo Email Routing do Cloudflare, que encaminha para o e-mail pessoal sem expor ele.

## WhatsApp sem expor o número

O Worker fica na pasta `worker/` deste repositório. O código pode ser público, e os segredos ficam no Cloudflare (`wrangler secret put`):

| Segredo | Uso |
|---|---|
| `WHATSAPP_NUMBER` | número no formato internacional, só dígitos |
| `TURNSTILE_SECRET` | verificação do anti-robô |

A rota `POST /whatsapp` recebe o token do Turnstile. Se ele for válido, devolve `{ url: "https://wa.me/<numero>?text=<mensagem>" }`, e o site abre o link.

Proteções:
- CORS só para `https://prosperus.cloud`
- uma regra de limite de requisições no Cloudflare, de 5 por minuto por IP

A chave pública (site key) do Turnstile fica no site, como manda o Turnstile. Quando o número Business existir, basta trocar o segredo.

## Páginas

- `/`: a landing page
- `/privacidade`: política de privacidade do site (medição sem cookies, o Turnstile e o WhatsApp como canal de contato) e um resumo de como o produto trata as imagens
- `/404`

## Seções da landing

O texto vive em `src/components/Landing.astro`. A ordem:

1. **Topo:** "O terceiro olho do dono, nas câmeras que seu negócio já tem.", com o botão do WhatsApp e um celular com um relatório e um momento de exemplo (legenda "Exemplo ilustrativo").
2. **O problema:** "Você não consegue estar em todo lugar."
3. **Como funciona**, em três passos, sem detalhes técnicos: a plataforma se integra às câmeras, a inteligência acompanha a operação, você recebe só o que importa.
4. **O que chega para você:** relatório do dia, momentos para conferir, movimento por horário, no celular.
5. **Exemplos**, começando pelos negócios maiores: supermercado e atacarejo, redes e franquias, centro de distribuição, posto de combustível, farmácia e drogaria, clínica e laboratório, restaurante e padaria, varejo e lojas.
6. **Privacidade em primeiro lugar.**
7. **Perguntas frequentes**, incluindo várias unidades e preço ("fale com a gente").
8. **Chamada final** para o WhatsApp.
9. **Rodapé:** marca, privacidade e "Entrar" para `app.prosperus.cloud`.

## Branding

A marca vive no repositório privado `prosperus.branding`, e as opções desta rodada estão em `options/2026-12-04-marca/options.html` de lá. Depois da escolha, este repositório recebe só o que publica: o SVG do símbolo, o favicon em vários tamanhos, a imagem de compartilhamento (Open Graph, 1200x630) e as cores no Tailwind.

## Colocar no ar

Feito: a landing, a página de privacidade, o diálogo do WhatsApp com o Turnstile e o Worker, testado localmente com as chaves de teste do Cloudflare.

Passos que precisam da conta do Cloudflare:
1. **Turnstile:** criar o widget `prosperus.cloud` no modo Managed, com o hostname `prosperus.cloud`. A site key vai em `productionSiteKey` de `src/config.ts`. O secret vai para o Worker no passo 2.
2. **Worker:** na pasta `worker/`, rodar `npx wrangler login`, depois `npx wrangler secret put WHATSAPP_NUMBER` (só dígitos, com 55 e DDD), `npx wrangler secret put TURNSTILE_SECRET` e por fim `npx wrangler deploy`. O domínio `contato.prosperus.cloud` é criado pelo deploy.
3. **Limite de requisições:** em Security > WAF > Rate limiting rules, uma regra para o hostname `contato.prosperus.cloud`, com o limite que o plano grátis permite (janela de 10 s, por IP).
4. **Email Routing:** `privacidade@prosperus.cloud` encaminhando para o e-mail pessoal. A página de privacidade cita esse endereço.
5. **Web Analytics:** adicionar o site e passar o token do beacon, que entra no `Base.astro`.

Passos do GitHub Pages:
6. Ativar o Pages com GitHub Actions, adicionar o workflow de deploy e o arquivo `public/CNAME` com `prosperus.cloud`.
7. Verificar o domínio nas configurações de Pages da conta, com o registro TXT que o GitHub pedir.
8. **DNS no Cloudflare, sem proxy (nuvem cinza):**
   - `prosperus.cloud`: registros A para 185.199.108.153, 185.199.109.153, 185.199.110.153 e 185.199.111.153
   - `www`: CNAME para `rpaschoal.github.io`
   - Depois que o certificado sair, marcar "Enforce HTTPS" no Pages.
9. Conferir no celular, testar o WhatsApp e checar que o número não aparece no HTML nem no repositório.

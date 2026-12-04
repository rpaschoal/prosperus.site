# Plano do site prosperus.cloud

Landing page pública da Prosperus. O objetivo é explicar o produto, vender a inteligência, mostrar casos de uso de negócios brasileiros e dar um ponto de contato. Sem preço por enquanto. O site precisa passar confiança e profissionalismo.

## Regras de conteúdo

- **Nada de "detectamos furtos".** A Prosperus aponta momentos para o dono conferir e nunca acusa ninguém (ADR 0027 do produto). O site fala em "momentos que merecem sua atenção", "movimento atrás do balcão", "algo fora do normal".
- **Nenhuma filmagem real.** As imagens são ilustrações ou telas do app com uma loja fictícia e pessoas desenhadas.
- **Nada inventado.** Sem depoimentos, logos de clientes ou números de resultado até existirem casos reais.
- **Sem preço**, sem nome ou foto do fundador, sem CNPJ.
- **O repositório é público.** Número de WhatsApp, e-mail e chaves nunca entram nele, nem disfarçados.

## Stack

- **Site:** Astro com Tailwind, gerando HTML estático. Fontes do Google Fonts com licença OFL (a escolhida no branding mais a Inter para o texto).
- **Hospedagem:** GitHub Pages, publicado por GitHub Actions (`withastro/action`) a cada push no `main`.
- **Domínio:**
  - `prosperus.cloud`: registros A para os IPs do GitHub Pages
  - `www.prosperus.cloud`: CNAME para `<usuario>.github.io`, e o GitHub redireciona para o domínio sem www
  - Os dois ficam sem proxy (nuvem cinza) no Cloudflare para o GitHub emitir o certificado.
  - O domínio é verificado nas configurações do GitHub Pages da conta.
- **Contato:** um Cloudflare Worker em `contato.prosperus.cloud` (seção abaixo).
- **Medição:** Cloudflare Web Analytics, sem cookies e sem banner de consentimento.
- **E-mail público, se precisar:** `contato@prosperus.cloud` pelo Email Routing do Cloudflare, que encaminha para o e-mail pessoal sem expor ele.

## Contato sem expor número e e-mail

O Worker fica na pasta `worker/` deste repositório. O código pode ser público, e os segredos ficam no Cloudflare (`wrangler secret put`):

| Segredo | Uso |
|---|---|
| `WHATSAPP_NUMBER` | número no formato internacional, só dígitos |
| `CONTACT_EMAIL` | para onde vão os contatos do formulário |
| `RESEND_API_KEY` | envio do e-mail |
| `TURNSTILE_SECRET` | verificação do anti-robô |

As rotas:
- `POST /whatsapp` recebe o token do Turnstile. Se o token for válido, devolve `{ url: "https://wa.me/<numero>?text=<mensagem>" }`, e o site abre o link.
- `POST /contato` recebe nome, negócio, cidade, telefone, mensagem, o token do Turnstile e um campo escondido que só robô preenche. Ele confere o token, ignora o envio se o campo escondido vier preenchido, e manda um e-mail pelo Resend de `site@prosperus.cloud` para `CONTACT_EMAIL`, com `reply-to` vazio. O Worker não guarda nada.

Proteções do Worker:
- CORS só para `https://prosperus.cloud`
- corpo limitado a 5 KB
- uma regra de limite de requisições no Cloudflare, de 5 por minuto por IP nessas rotas

A chave pública (site key) do Turnstile fica no site, como manda o Turnstile.

## Páginas

- `/`: a landing page
- `/privacidade`: política de privacidade do site (o que o formulário coleta, para quê, por quanto tempo, quem processa: Cloudflare e Resend) e um resumo de como o produto trata as imagens
- `/404`

## Seções da landing, com rascunho de texto

1. **Topo**
   - Título: "O terceiro olho do dono, nas câmeras que sua loja já tem."
   - Subtítulo: "A Prosperus acompanha a operação pelas câmeras que você já instalou e te avisa só do que importa: um relatório todo dia e os momentos que merecem sua atenção."
   - Botões: "Quero conhecer" (formulário) e "Falar no WhatsApp".
   - Imagem: tela do relatório diário no celular.
2. **O problema**: "Você não consegue estar em todo lugar. As câmeras estão lá, mas ninguém tem tempo de assistir horas de gravação para descobrir que o balcão ficou vazio no horário de pico."
3. **Como funciona**, em três passos:
   - "Conectamos nas suas câmeras": um pequeno programa no computador da loja lê as câmeras e o DVR que você já tem, sem trocar nada.
   - "A inteligência acompanha a operação": conta pessoas por área, mede filas e tempo de espera e repara no que foge do normal.
   - "Você recebe o que importa": um relatório no fim do dia e, quando algo merece atenção, o vídeo do momento para você conferir.
4. **O que você recebe**:
   - relatório diário em linguagem simples
   - momentos para conferir, com o vídeo
   - um painel com o movimento por horário
   - tudo no celular, sem instalar nada
5. **Exemplos por tipo de negócio**, cada um em um cartão com a dor e o que a Prosperus mostra:
   - **Padaria:** fila no balcão do pão às 7h, vitrine vazia no fim da tarde.
   - **Farmácia:** balcão sem atendente, movimento na área do caixa.
   - **Clínica e consultório:** tempo de espera na recepção, recepção vazia.
   - **Restaurante e lanchonete:** horário de pico, cliente esperando para ser atendido.
   - **Mercadinho:** fila no caixa, movimento depois de fechar.
   - **Loja:** horários de pico, acesso à área do estoque.
6. **Privacidade em primeiro lugar**:
   - sem reconhecimento facial e sem identificar pessoas
   - os rostos são borrados antes de qualquer análise de inteligência artificial
   - a gravação completa continua no seu DVR
   - os dados ficam protegidos e seguem a LGPD
7. **Perguntas frequentes**:
   - Preciso trocar minhas câmeras?
   - Funciona com o DVR que eu tenho?
   - A internet da loja aguenta?
   - Meus funcionários vão ser vigiados?
   - Quanto custa? Resposta: "Depende do número de câmeras e do que você quer acompanhar. Fale com a gente."
8. **Chamada final**: "Quer ver a Prosperus na sua loja?", com o formulário e o WhatsApp.
9. **Rodapé**: marca, `contato@prosperus.cloud` se for usado, link para a privacidade, link "Entrar" para `app.prosperus.cloud`.

## Branding

A marca vive no repositório privado `prosperus.branding`, e as opções desta rodada estão em `options/2026-12-04-marca/options.html` de lá. Depois da escolha, este repositório recebe só o que publica: o SVG do símbolo, o favicon em vários tamanhos, a imagem de compartilhamento (Open Graph, 1200x630) e as cores no Tailwind.

## Próximos passos

1. Escolher o branding.
2. Criar o projeto Astro, as seções acima e a página de privacidade.
3. Criar o Worker, o Turnstile e a regra de limite no Cloudflare. Configurar os segredos.
4. Publicar no GitHub Pages e configurar o DNS.
5. Conferir no celular, testar o formulário e o WhatsApp, e checar que o número e o e-mail não aparecem no HTML nem no repositório.

# Encontro Certo

MVP mobile (React Native + Expo) para marcar jantares: o homem cria um encontro num dos restaurantes selecionados, as mulheres veem no feed e demonstram interesse enviando uma das suas fotos, e ele aceita ou recusa. Ao aceitar, o chat entre os dois é liberado na hora.

O app tem dois modos, e as telas são as mesmas nos dois:

- **Piloto conectado** (versão publicada): todo mundo usa o mesmo servidor (`server/index.ts`). Perfis, encontros, interesses, fotos e conversas de uma pessoa aparecem para as outras, quase na hora.
- **Local** (padrão no `npx expo start` e nos testes): o backend roda dentro do próprio aparelho (`src/services/mock-server`), com perfis fictícios e um simulador que responde por eles.

O modo é escolhido no build pela variável `EXPO_PUBLIC_BACKEND` (`remote` = piloto conectado). Veja [Piloto conectado](#piloto-conectado).

## Piloto: São José do Rio Preto

O lançamento começa em São José do Rio Preto (SP), só com três casas:

| Restaurante | Onde | Instagram |
| --- | --- | --- |
| Cabaña Argentina | Shopping Iguatemi Rio Preto | [@cabanaargentina](https://www.instagram.com/cabanaargentina) |
| Giardino | Av. Anísio Haddad, 8001 · Georgina Business Park | [@giardinoriopreto](https://www.instagram.com/giardinoriopreto) |
| Salsa Rooftop | Av. Pres. Juscelino Kubitschek · Duo JK Square | [@salsarooftop](https://www.instagram.com/salsarooftop) |

- O cadastro das casas fica em `src/mocks/restaurants.ts`, e a cidade em `PILOT_CITY` (`src/config`).
- As fotos foram tiradas do Instagram de cada casa e ficam em `assets/restaurants/<casa>/1..5.jpg` (900 px de largura, recorte 4:5). O app mostra o crédito "Fotos: @perfil" na página do restaurante. **Antes do lançamento público, peça autorização de cada casa para usar nome e fotos.**
- `src/features/restaurants/photos.ts` resolve as fotos: uma chave como `giardino/1` aponta para a imagem embutida; qualquer outro valor é tratado como URL. Assim, uma API real pode mandar URLs sem mudar as telas.
- O app não mostra nota de avaliação, para não inventar avaliações. O campo `rating` é opcional e só deve ser preenchido com dados reais.
- Para adicionar uma casa, coloque as fotos em `assets/restaurants/<casa>/`, registre as chaves em `photos.ts` e adicione o restaurante em `src/mocks/restaurants.ts`. O teste `__tests__/restaurants.test.ts` confere que toda foto existe.

## Ver sem instalar nada

A versão web está publicada em **https://web-production-02c54488.up.railway.app**, no modo piloto conectado. Abra no navegador do celular ou do computador. Cada pessoa cria a própria conta, e tudo fica compartilhado com quem mais estiver usando.

Para gerar e rodar essa versão você mesmo:

```bash
npm run build:web   # app web em modo piloto (dist/) + servidor (dist-server/)
npm run serve:web   # app + API em http://localhost:3000, dados em ./data
```

No Railway, o serviço usa a pasta `encontro-certo` como raiz, `npm run build:web` como comando de build e `npm run serve:web` como comando de start. As variáveis são `PORT=3000` e `DATA_DIR=/data`, e há um volume montado em `/data`, onde ficam o banco e as fotos. Sem o volume, cada deploy apagaria os dados. O serviço deve ter **uma réplica só**, porque o banco fica num arquivo.

## Piloto conectado

O servidor (`server/index.ts`, empacotado com esbuild) serve o app e a API:

| Rota | O que faz |
| --- | --- |
| `POST /api/rpc/<operação>` | ações do app (cadastro, fotos, criar encontro, interesse, aceite, chat, presença), com as mesmas regras de `src/domain/rules.ts` |
| `GET /api/sync` | estado que a pessoa pode ver, mais os avisos dela, por long-polling (responde assim que algo muda) |
| `POST /api/upload` | foto de perfil, já reduzida no aparelho para até 1280 px em JPEG |
| `POST /api/signout` | encerra a sessão |
| `GET /api/health` | status e número de perfis |

- **Mesmas regras.** O servidor usa o mesmo código do backend local (`src/services/mock-server`). A tabela de operações fica em `rpc.ts`.
- **Privacidade** (`snapshot.ts`). Cada pessoa recebe só o que pode ver:
  - os encontros e os perfis de quem criou cada um;
  - as próprias solicitações e conversas;
  - das solicitações dos outros, só as aceitas, sem nome nem foto, para contar as vagas.
  - Telefones nunca saem do servidor, exceto o da própria pessoa.
- **Sessão.** Ao entrar, o servidor devolve um token, que fica salvo no aparelho.
- **Começa vazio.** Só os restaurantes vêm de fábrica. Não há perfis fictícios nem simulador no piloto, e as fotos de exemplo ficam escondidas.

Limitações do piloto (aceitáveis para um teste entre amigos, não para o lançamento):

- **Sem SMS de verdade.** O código aparece na tela, então quem souber o celular de alguém consegue entrar na conta dessa pessoa. Antes de abrir para desconhecidos, ligue um provedor de SMS (Twilio Verify, Zenvia, Firebase).
- **Banco num arquivo JSON** (`DATA_DIR/db.json`), com gravação atômica. Para crescer, troque por Postgres.
- **Avisos só com o app aberto.** Ainda não há push notification.

## Como rodar

Requisitos: Node.js 22.13 ou mais recente (a versão LTS atual serve) e o app **Expo Go** no celular (ou um emulador Android/iOS).

```bash
npm install
npx expo start
```

Escaneie o QR code com o Expo Go (Android) ou com a câmera (iOS). Também funciona no navegador com `npx expo start --web`.

Outros comandos:

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint (expo lint)
npm test            # testes de regras e do backend mock (Jest)
```

## Regras de negócio implementadas

**Navegação livre.** Qualquer pessoa vê o feed, os restaurantes e os detalhes dos encontros, sem conta e sem fotos.

**Ações bloqueadas** até o perfil estar completo:

| Ação | Quem pode |
| --- | --- |
| Criar encontro | homens |
| Confirmar interesse | mulheres |
| Acessar o chat | ambos |

Perfil completo significa:
1. conta criada com nome, idade (18+) e gênero;
2. telefone verificado por SMS (código de 6 dígitos, reenvio a cada 30 s, validade de 5 min, até 5 tentativas);
3. de 3 a 5 fotos de perfil, no estilo Tinder (a primeira é a principal).

Sem as 3 fotos, o app bloqueia a ação e abre um aviso com o checklist do que falta e um atalho para o upload. Um banner no feed e na tela Criar, mais o checklist no Perfil, também lembram o que está pendente. Essas regras ficam em `src/domain/rules.ts` e são checadas duas vezes: na interface (`GateProvider`) e no servidor mock, como faria uma API real.

**Criar encontro.** Escolha o restaurante da lista pré-cadastrada, o dia (até 14 dias à frente), o horário (almoço 11h–13h ou jantar 18h–22h, com pelo menos 30 min de antecedência), o número de vagas (1 a 5) e um recado opcional. Depois é só publicar.

**Feed.** Mostra as fotos do homem em carrossel, o restaurante, o dia e horário e as vagas restantes, com filtros Hoje / Amanhã / Próximos 7 dias. Para confirmar interesse, ela escolhe uma das fotos do cadastro. Não dá para enviar duas vezes para o mesmo encontro nem para encontros lotados ou que já começaram.

**Solicitações.** O homem vê as solicitações por encontro, abre as fotos dela (a foto enviada aparece primeiro) e aceita ou recusa. Aceitar ocupa uma vaga e cria o chat na mesma hora, com uma mensagem de sistema com o local e o horário.

**Tolerância de presença.** Depois do horário do encontro, os dois lados podem registrar se a outra pessoa compareceu. Um "não apareceu" vira só um registro interno de no-show (`AttendanceRecord`) para uso futuro. **Não há punição nem bloqueio no MVP.**

## Modo demonstração

Ligado por `demoTools: true` em `src/config/index.ts`. No modo local, ele oferece:

- **Código SMS na tela.** Como não há SMS real, a tela de verificação mostra o código e tem um botão "Preencher".
- **Fotos de exemplo.** Um botão preenche o perfil com fotos de exemplo; também dá para escolher da galeria.
- **Simulação de outros usuários.** Ative em Perfil › Modo demonstração. Os homens fictícios aceitam seu interesse em poucos segundos, duas mulheres fictícias se interessam por cada encontro que você publica e todos respondem no chat. As notificações aparecem como toasts dentro do app.
- **Liberar registro de presença.** Permite testar o no-show sem esperar o horário do encontro.
- **Restaurar dados de demonstração.** Apaga a conta de teste e recria os dados fictícios.

No piloto conectado, só o código SMS na tela e o registro de presença antecipado continuam valendo.

Roteiros rápidos para testar:

1. **Como mulher.** Crie uma conta escolhendo "Mulher" e use o código mostrado na tela. Preencha as fotos de exemplo, toque em "Tenho interesse" num encontro e escolha a foto. Em alguns segundos chega o aceite e o chat é liberado.
2. **Como homem.** Crie uma conta escolhendo "Homem" e pule as fotos. Vá em Criar e tente publicar: aparece o aviso de fotos. Envie as fotos, publique o encontro e espere as solicitações. Abra uma delas e aceite: o chat abre.

## Estrutura de pastas

```
src/
├── app/                 # telas (Expo Router, rotas por arquivo)
│   ├── (tabs)/          # Encontros, Restaurantes, Criar, Atividade, Perfil
│   ├── auth/            # boas-vindas, cadastro, verificação SMS, fotos
│   ├── event/[id]       # detalhe do encontro (+ solicitações e presença p/ o anfitrião)
│   ├── interest/[eventId]  # escolher a foto e confirmar interesse (modal)
│   ├── request/[id]     # anfitrião vê as fotos dela e aceita/recusa
│   ├── chat/[id]        # conversa liberada
│   └── restaurant/[id]  # restaurante e seus encontros
├── components/          # componentes reutilizáveis, sem regra de negócio
│   ├── ui/              # Button, Card, Chip, Badge, TextField, Dialog, Screen…
│   ├── media/           # PhotoCarousel, PhotoGrid (upload), PhotoSelectGrid
│   └── feedback/        # toasts
├── features/            # componentes e hooks por domínio
│   ├── auth/            # GateProvider (bloqueio de ações), checklist, banner, CodeInput
│   ├── events/          # EventCard, seletores de data/hora, selectors do feed
│   ├── restaurants/     # RestaurantCard, capa/fotos, picker, busca
│   ├── requests/        # lista e status das solicitações
│   ├── chat/            # bolhas, composer, lista de conversas
│   ├── attendance/      # painel de presença / no-show
│   ├── notifications/   # ouve eventos do servidor e mostra toasts
│   └── profile/         # ferramentas de demonstração
├── domain/              # tipos e regras puras (compartilhadas por app e servidor)
├── services/
│   ├── api/             # camada que as telas usam (authService…); remote.ts fala com o servidor
│   ├── mock-server/     # backend (local e do servidor): db, regras, rpc, privacidade, SMS, simulador
│   └── bootstrap.ts     # carrega dados salvos e inicia o simulador
├── mocks/               # restaurantes do piloto, usuários, encontros e respostas fictícias (modo local)
├── store/               # store observável + persistência em AsyncStorage
├── theme/               # paleta premium, fontes, espaçamentos, tipografia, sombras
├── utils/               # datas, telefone, textos, ids
└── config/              # flags do app e cidade do piloto
assets/restaurants/      # fotos das casas do piloto
server/                  # servidor do piloto conectado (app web + API + dados)
__tests__/               # testes de regras e do servidor mock
```

## Identidade visual

O app usa um visual escuro e sofisticado, com detalhes dourados. Tudo sai dos tokens em `src/theme`, então mudar uma cor ou fonte ali muda o app inteiro.

| Token | Cor | Uso |
| --- | --- | --- |
| Navy Profundo | `#0A0E17` | fundo principal |
| Preto Absoluto | `#05070A` | cards e modais |
| Ouro Clássico | `#D4AF37` | ações, títulos, ícones |
| Ouro Claro | `#E8C872` | destaques |
| Ouro Escuro | `#B8962E` | bordas e estados pressionados |
| Marfim | `#F5F0E6` | texto principal |
| Creme Suave | `#E8E0C8` | texto secundário |
| Cinza Premium | `#8A8070` | texto terciário e placeholders |

Fontes: **Playfair Display** em nomes e títulos e **Inter** no texto (via `@expo-google-fonts`). O botão principal usa um gradiente dourado, e os divisores são fios dourados com um losango no centro (`GoldDivider`).

## Indo além do piloto

As telas nunca falam com o backend diretamente: elas usam os serviços de `src/services/api`, e `call()` em `client.ts` decide entre o modo local e o servidor (`remote.ts`). `useServerState()` lê o estado que veio do servidor, então trocar o servidor do piloto por uma API definitiva não muda as telas:

1. Troque o arquivo JSON por um banco (Postgres) e o SMS simulado por um provedor real.
2. Mantenha a validação de `src/domain/rules.ts` no servidor. A interface só antecipa o bloqueio.
3. Substitua o long-polling por push notifications (Expo Notifications) e, se o volume crescer, WebSocket no chat.

## Próximos passos sugeridos

- SMS real, com Twilio Verify, Firebase Auth ou AWS SNS.
- Moderação das fotos enviadas e um storage dedicado (S3, Supabase Storage, Cloudinary) no lugar do volume.
- Push notifications para nova solicitação, aceite e mensagem.
- Uso dos dados de no-show, por exemplo um índice de confiabilidade no perfil.
- Cancelamento de encontro, denúncia/bloqueio e verificação de identidade por selfie.
- Ícone e splash próprios: os de `assets/` ainda são os padrões do Expo.

## Observações

- As fotos das pessoas fictícias vêm de serviços públicos de placeholder (pravatar.cc e picsum.photos) e precisam de internet. As fotos dos restaurantes vêm embutidas no app.
- No modo local, os dados ficam só no aparelho (AsyncStorage). Se os encontros de exemplo ficarem no passado, eles são recriados automaticamente ao abrir o app. Quando o formato dos dados muda (`DB_STORAGE_VERSION`), os dados antigos são descartados.
- No piloto conectado, o aparelho guarda só a sessão. Os dados ficam no servidor.

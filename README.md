# GymTrainer

Aplicação de treinos em português, pensada para consulta pelo celular durante a academia. Usa Next.js com App Router, React, TypeScript e Tailwind CSS.

## Páginas

O [site de produção](https://gymtrainer-vercel.vercel.app) usa o deploy da branch `main`. O [aviso de privacidade](https://gymtrainer-vercel.vercel.app/privacidade) fica disponível sem login.

| Rota | O que você encontra |
| --- | --- |
| `/` | Treino de hoje pela data local do aparelho, com exercícios, séries, repetições e fotos disponíveis. |
| `/calendario` | Calendário navegável por mês. Toque em uma data para ver séries, registrar ou corrigir valores de hoje e de dias anteriores. Datas futuras são para consulta. |
| `/exercicios` | Progresso da semana, fichas expansíveis, atalho para fazer uma ficha hoje e acesso às séries pelo calendário. |
| `/exercicios/ficha` | Criação da ficha semanal por dia, com catálogo ilustrado, séries, metas e duração opcional. |

A semana iniciada em 7 de dezembro de 2026 é a referência do ciclo de pernas. A terça de 8/12 corresponde ao treino A (quadríceps), a de 15/12 ao treino B (posterior) e a de 22/12 volta ao A. A alternância segue entre meses e anos.

## Configurar o Supabase

Para adicionar o cronômetro a uma instalação anterior, aplique uma vez a [migração dos períodos de atividade](supabase/migrations/20270102100159_workout_intervals.sql). Ela já foi aplicada ao projeto GymTrainer em produção.

Na tela **Hoje**, inicie e finalize treino e cardio separadamente. Apenas um contador fica ativo por vez neste aparelho. O início fica salvo no navegador e o tempo decorre mesmo com o app fechado. Ao finalizar, a sessão entra na fila de sincronização da conta. Sem internet, reabra o app conectado para concluir o envio se ele estiver fechado. Os períodos são somados na data de início, inclusive quando atravessam a meia-noite. Consulte os horários selecionando essa data no calendário. Os tempos não alteram as séries registradas nem entram no JSON de backup das séries.

1. No **SQL Editor** do projeto Supabase, execute uma vez a [migração completa](supabase/migrations/202612170001_workout_logs.sql). Ela cria a tabela `workout_logs`, o isolamento por usuário (RLS) e a função de gravação transacional.
2. Execute uma vez a [migração de backups](supabase/migrations/202612260001_workout_backups.sql) no **SQL Editor**. Se já instalou a primeira migração, execute somente a segunda. Ela copia os registros existentes e cria um gatilho para os próximos salvamentos.
3. Execute a [migração de retenção](supabase/migrations/202612260002_limit_workout_backups.sql). Se já executou as duas primeiras, rode apenas esta. Ela mantém as três cópias mais recentes por usuário, data e exercício, exclui as versões excedentes e cria um índice para consultar a última sessão. Os registros principais ficam intactos.
4. Execute a [migração de fichas semanais](supabase/migrations/202612270001_weekly_plans.sql). Se as três anteriores já foram aplicadas, execute apenas esta. A tabela `weekly_plans` separa as fichas por conta e data de início.
5. Em **Authentication → Sign In / Providers**, habilite **Email**, **Confirm email** e novos cadastros. Mantenha os modelos de confirmação, link de acesso e mudança de e-mail com o link de confirmação padrão. O app não cria mais sessões anônimas.
6. Em **Authentication → URL Configuration**, defina o endereço principal do site em **Site URL**. Adicione às **Redirect URLs** a raiz do domínio de produção e `http://localhost:3000/`.
7. Copie [.env.example](.env.example) para `.env.local`. Em **Connect** ou **Settings → API Keys**, obtenha a URL do projeto e a chave pública. Preencha as duas variáveis abaixo e reinicie o servidor. Nunca use uma chave secreta ou `service_role` em variáveis públicas.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Sem as variáveis, a aplicação funciona em modo de consulta e permite exportar dados antigos.

## Entrar com Google

O GymTrainer usa o fluxo OAuth do [Supabase com Google](https://supabase.com/docs/guides/auth/social-login/auth-google). O link por e-mail continua disponível.

1. No Supabase, em **Authentication → Sign In / Providers → Google**, copie a **Callback URL** do projeto. Ela termina em `/auth/v1/callback`.
2. No [Google Auth Platform](https://console.cloud.google.com/auth/overview), selecione ou crie um projeto. Configure **Branding** com o nome GymTrainer e o e-mail de suporte. Para uma conta pessoal, selecione **External** em **Audience** e adicione sua conta de teste se estiver em **Testing**. Em **Data Access**, confira os escopos `openid`, `userinfo.email` e `userinfo.profile`.
3. Em **Clients → Create client**, escolha **Web application**. Em **Authorized JavaScript origins**, informe a origem do GymTrainer em produção, sem caminho ou barra final. Para desenvolvimento, inclua também `http://localhost:3000`. Em **Authorized redirect URIs**, cole a **Callback URL** do Supabase.
4. Crie o cliente e copie o **Client ID** e o **Client Secret** para o provedor Google no Supabase. Habilite o provedor e salve. Mantenha o segredo apenas no painel do provedor.
5. Em **Authentication → URL Configuration**, confira o domínio de produção em **Site URL** e a raiz com barra final em **Redirect URLs**. O app volta para a raiz da origem usada no login. Se estiver testando localmente, autorize também `http://localhost:3000/`.
6. Teste **Continuar com o Google** usando o mesmo e-mail verificado da conta existente para acessar os treinos anteriores. Se ainda tiver um perfil anônimo, conclua a vinculação por e-mail no aparelho original antes de entrar com o Google.

## Rodar localmente

Com Node.js 24 e npm instalados, execute na pasta que contém o `package.json`:

```sh
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Para verificar o código, execute `npm run lint`. Para testar a versão de produção, execute `npm run build` e depois `npm start`.

## Registros e backups

- Use **Continuar com o Google** ou escolha **Enviar link de acesso** e abra a mensagem no navegador em que vai treinar. A sessão permanece ativa e é renovada automaticamente. Depois de sair, perder a sessão ou trocar de navegador, use a mesma conta Google ou peça um novo link para o mesmo e-mail.
- Se já usava o acesso rápido, confirme o e-mail no navegador original para vincular o histórico. Se o endereço já tiver uma conta, exporte os treinos antes de sair e importe o JSON pelo perfil da conta existente.
- A gravação de cada exercício cria uma versão na tabela `workout_backups`. Em **Perfil → Recuperar backup automático**, escolha a data do treino, busque uma versão e confira os valores antes de restaurar. As três últimas versões por exercício e data incluem a atual e permanecem disponíveis mesmo se você apagar as séries. Essas cópias ficam no mesmo banco e são excluídas ao apagar a conta. Para uma cópia independente, exporte o JSON e guarde o arquivo em outro serviço ou dispositivo. O arquivo contém os registros atuais, sem o histórico de versões da tabela de backups.
- Toque em **Registrar** na tela inicial ou na data de hoje do calendário. O app grava as edições no IndexedDB do navegador, separadas por conta. Após uma pausa de 350 ms, envia ao Supabase. Edições ainda não enviadas do mesmo exercício e dia são agrupadas. Se a conexão cair com o treino aberto, continue preenchendo normalmente. Aguarde **Na fila · Offline** ou **Sincronizado** antes de fechar a aba.
- Com o app aberto, o envio recomeça quando a conexão volta. Se fechou a aba, abra o app novamente no mesmo navegador e domínio com a mesma conta. Não limpe os dados do site enquanto houver pendências. O site precisa de internet para carregar pela primeira vez e para autenticar. A fila não executa com a aba fechada.
- A tela inicial consulta os registros da segunda-feira até hoje para sugerir a próxima ficha. O calendário busca o mês em exibição e abrir um exercício consulta somente sua última sessão compatível. A exportação e a comparação de arquivos de importação consultam o histórico completo sob demanda.
- As séries contam quando todas as etapas têm repetições ou tempo acima de zero. A opção de carga anterior preenche apenas pesos vazios da última sessão compatível. Consulte os resultados em datas passadas pelo calendário.
- A leitura de registros antigos sem identificação de conta está disponível somente no ambiente de desenvolvimento. No site público, importe apenas arquivos próprios.
- Para recuperar os dados de uma conta verificada em outro aparelho, entre pelo link da mesma conta. Para uma cópia manual, use **Exportar séries em JSON** e **Restaurar séries em JSON**. A prévia permite escolher quais valores prevalecem em conflitos. Se houver conflito no envio de uma série, escolha se deseja manter o exercício deste aparelho ou a versão do banco.
- Para verificar a instalação, salve 12,5 kg e 10 repetições, recarregue e confira o calendário. No acesso por link, verifique em outro navegador se a mesma conta recupera os valores e se uma segunda conta tem histórico próprio. Importe o mesmo arquivo duas vezes e confira que a segunda prévia informa zero alterações.

## Ajustar a semana

- De segunda a sábado, o app sugere a próxima ficha após a última registrada. Sem nenhum registro na semana, a partir de terça, sugere a ficha de ontem. Quinta é descanso ativo. Cardio, abdominal e alongamento são opcionais e nunca ficam pendentes. Se faltar na terça, você pode fazer pernas na quarta e costas na quinta, mantendo superior na sexta e inferior no sábado. Domingo começa como descanso e segunda reinicia a ordem. Nenhuma falta altera as semanas A/B.
- Antes de registrar valores, use **Trocar treino**, **Seguir a ficha do dia** ou **Treinos → Fazer hoje**. A escolha é temporária até o primeiro registro. O campo opcional `plannedDate` no JSON guarda a data original da ficha. As séries ficam na data em que você treinou.
- Um registro parcial já fixa a ficha daquele dia e avança a sequência. O indicador de treino completo exige todas as séries. A meta semanal exige as cinco fichas de musculação distintas. O cardio registrado aparece no histórico e nos totais de atividade. Dias anteriores sem registros começam com a ficha prevista e podem ser corrigidos pelo calendário.

## Personalizar a semana

Em **Treinos → Definir treino da semana**, selecione um dia. Modifique a rotina existente, comece do zero ou marque descanso. Escolha os exercícios na ordem desejada, ajuste séries, metas e unidades e salve a semana. Dias sem alterações seguem o padrão, inclusive as terças alternadas. Personalizar a terça fixa o treino escolhido. O descanso ativo permite registrar cardio sem contar como treino obrigatório.

A ficha começa hoje ou amanhã se já houver registros hoje. Cada nova versão substitui a anterior a partir do início, sem alterar dias anteriores. A semana personalizada respeita os dias fixos e permite troca manual. A duração opcional vai de 1 a 24 meses. Ao vencer, o app volta ao padrão. Para voltar antes, selecione **Padrão** em cada dia modificado e salve.

Sem conta configurada, a ficha fica no navegador. Com conta, o IndexedDB mantém a fila por usuário e envia as alterações ao Supabase quando a conexão volta. Para a mesma data de início, vale a última gravação. O backup JSON das séries não inclui fichas.

O catálogo usa 873 entradas com foto do [Free Exercise DB](https://github.com/yuhonas/free-exercise-db/tree/a304abf2afcf2d2e89db658431f2a1ae52b5ebf1) e o leg press horizontal local. Para atualizar os dados, execute `node scripts/import-catalog.mjs CAMINHO_DO_REPOSITORIO` e atualize a revisão usada em `exercise-photo.tsx`. A licença Unlicense cobre os dados. Fotos externas são carregadas sob demanda e dependem de conexão. O mantenedor [ressalva os direitos das fotos](https://github.com/yuhonas/free-exercise-db/issues/13). Verifique as permissões antes da publicação.

## Atualizar a ficha padrão

- Edite nomes, séries, unidades e metas em [weekly-workouts.ts](src/data/weekly-workouts.ts). Mantenha o identificador de cada exercício ao renomeá-lo e acrescente a grafia antiga aos aliases de [backup.ts](src/lib/backup.ts). Cada registro salva os dados do exercício na data da sessão.
- Para adicionar uma foto, coloque o JPEG em [public/exercises](public/exercises) e associe o identificador do exercício ao nome do arquivo, sem a extensão, em [src/data/exercise-photos.ts](src/data/exercise-photos.ts). As fotos vêm do [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), com exceção do leg press horizontal, ilustrado com um quadro do [vídeo do CDC em domínio público](https://commons.wikimedia.org/wiki/File:Muscle_Strengthening_at_the_Gym_-_Seated_Leg_Press.webm).
- A função `workoutForDate` em [weekly-workouts.ts](src/data/weekly-workouts.ts) seleciona o treino por data e alterna as semanas A/B.

## Verificar uma publicação

1. Confirme o commit na Vercel e execute `node scripts/check-production.mjs` com Node 24. O teste consulta as rotas, os cabeçalhos, o manifesto e as dimensões dos ícones, sem criar contas.
2. Em um perfil de navegador isolado, entre com uma conta externa autorizada para teste. Monte uma ficha, registre uma série, finalize o cronômetro e confira a sincronização em outro aparelho. Saia e confirme que outra conta começa sem esses registros.
3. Para links de acesso fora da equipe, configure [SMTP de produção](https://supabase.com/docs/guides/auth/auth-smtp) no Supabase e teste o recebimento e o retorno ao domínio. Não publique as credenciais SMTP.
4. Verifique avisos de segurança e consumo no Supabase. As versões de séries ficam no mesmo banco. Mantenha cópias independentes e teste a recuperação fora de produção.
5. Em Perfil, **Baixar meus dados** reúne séries, versões, fichas e intervalos sincronizados para consulta. Para solicitações recebidas em contato.arkno@gmail.com, verifique a titularidade antes de qualquer alteração. A exclusão de conta é manual. Nunca solicite tokens ou senha.

## Publicar pelo navegador

Cadastre as duas variáveis públicas nas configurações de ambiente do projeto na Vercel e faça um novo deploy para incorporá-las ao build. Confira o domínio autorizado no Supabase. Para preparar o ZIP no Windows, execute na raiz do projeto:

```powershell
tar.exe -a -cf GymTrainer-Vercel.zip src public package.json package-lock.json next.config.ts tsconfig.json eslint.config.mjs README.md supabase .env.example
```

Entre na sua conta e arraste o ZIP para o [Vercel Drop](https://vercel.com/drop). Quando o build terminar, abra o endereço de produção exibido pela Vercel.

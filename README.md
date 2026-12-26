# GymTrainer

Aplicação de treinos em português, pensada para consulta pelo celular durante a academia. Usa Next.js com App Router, React, TypeScript e Tailwind CSS.

## Páginas

| Rota | O que você encontra |
| --- | --- |
| `/` | Treino de hoje pela data local do aparelho, com exercícios, séries, repetições e fotos disponíveis. |
| `/calendario` | Calendário navegável por mês. Toque em um dia para consultar o treino ou em **Hoje** para voltar à data atual. |
| `/exercicios` | Ficha semanal com um card expansível para cada dia, incluindo as duas opções de terça-feira e o descanso de domingo. |

A semana iniciada em 7 de dezembro de 2026 é a referência do ciclo de pernas. A terça de 8/12 corresponde ao treino A (quadríceps), a de 15/12 ao treino B (posterior) e a de 22/12 volta ao A. A alternância segue entre meses e anos.

## Configurar o Supabase

1. No **SQL Editor** do projeto Supabase, execute uma vez a [migração completa](supabase/migrations/202612170001_workout_logs.sql). Ela cria a tabela `workout_logs`, o isolamento por usuário (RLS) e a função de gravação transacional.
2. Execute uma vez a [migração de backups](supabase/migrations/202612260001_workout_backups.sql) no **SQL Editor**. Se já instalou a primeira migração, execute somente a segunda. Ela copia os registros existentes e cria um gatilho para os próximos salvamentos.
3. Em **Authentication → Sign In / Providers**, habilite **Email**, **Confirm email** e novos cadastros. Mantenha os modelos de confirmação, link de acesso e mudança de e-mail com o link de confirmação padrão. O app não cria mais sessões anônimas.
4. Em **Authentication → URL Configuration**, defina o endereço principal do site em **Site URL**. Adicione às **Redirect URLs** a raiz do domínio de produção e `http://localhost:3000/`.
5. Copie [.env.example](.env.example) para `.env.local`. Em **Connect** ou **Settings → API Keys**, obtenha a URL do projeto e a chave pública. Preencha as duas variáveis abaixo e reinicie o servidor. Nunca use uma chave secreta ou `service_role` em variáveis públicas.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Sem as variáveis, a aplicação funciona em modo de consulta e permite exportar dados antigos.

## Rodar localmente

Com Node.js 24 e npm instalados, execute na pasta que contém o `package.json`:

```sh
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Para verificar o código, execute `npm run lint`. Para testar a versão de produção, execute `npm run build` e depois `npm start`.

## Registros e backups

- Use **Enviar link de acesso** e abra a mensagem no navegador em que vai treinar. A sessão permanece ativa e é renovada automaticamente. Depois de sair, perder a sessão ou trocar de navegador, peça um novo link para o mesmo e-mail.
- Se já usava o acesso rápido, confirme o e-mail no navegador original para vincular o histórico. Se o endereço já tiver uma conta, exporte os treinos antes de sair e importe o JSON pelo perfil da conta existente.
- A gravação de cada exercício cria uma versão na tabela `workout_backups`. Em **Perfil → Recuperar backup automático**, escolha a data do treino, busque uma versão e confira os valores antes de restaurar. As dez últimas versões por exercício e data incluem a atual e permanecem disponíveis mesmo se você apagar as séries. Essas cópias ficam no mesmo banco e são excluídas ao apagar a conta. Para uma cópia independente, exporte o JSON.
- Toque em **Registrar** na tela inicial ou na data de hoje do calendário. Aguarde **Sincronizado** antes de sair. Se a conexão falhar, mantenha a tela aberta e toque em **Tentar novamente**.
- As séries contam quando todas as etapas têm repetições ou tempo acima de zero. A opção de carga anterior preenche apenas pesos vazios da última sessão compatível. Consulte os resultados em datas passadas pelo calendário.
- Para migrar, use o mesmo aparelho, navegador e domínio dos registros antigos. Em **Perfil → Minha conta e backups**, confira a conta, escolha **Revisar registros antigos deste navegador** e confirme a prévia. A migração preserva os originais e sinaliza itens sem correspondência.
- Para recuperar os dados de uma conta verificada em outro aparelho, entre pelo link da mesma conta. Para uma cópia manual, use **Exportar JSON** e **Restaurar arquivo JSON**. A prévia permite escolher quais valores prevalecem em conflitos. Se outra sessão alterar o treino durante a edição, exporte sua cópia, recarregue os dados e importe o arquivo para comparar.
- Para verificar a instalação, salve 12,5 kg e 10 repetições, recarregue e confira o calendário. No acesso por link, verifique em outro navegador se a mesma conta recupera os valores e se uma segunda conta tem histórico próprio. Importe o mesmo arquivo duas vezes e confira que a segunda prévia informa zero alterações.

## Atualizar a ficha

- Edite nomes, séries, unidades e metas em [weekly-workouts.ts](src/data/weekly-workouts.ts). Mantenha o identificador de cada exercício ao renomeá-lo e acrescente a grafia antiga aos aliases de [backup.ts](src/lib/backup.ts). Cada registro salva os dados do exercício na data da sessão.
- Para adicionar uma foto, coloque o JPEG em [public/exercises](public/exercises) e associe o identificador do exercício ao nome do arquivo, sem a extensão, em [src/data/exercise-photos.ts](src/data/exercise-photos.ts). As fotos vêm do [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), com exceção do leg press horizontal, ilustrado com um quadro do [vídeo do CDC em domínio público](https://commons.wikimedia.org/wiki/File:Muscle_Strengthening_at_the_Gym_-_Seated_Leg_Press.webm).
- A função `workoutForDate` em [weekly-workouts.ts](src/data/weekly-workouts.ts) seleciona o treino por data e alterna as semanas A/B.

## Publicar pelo navegador

Cadastre as duas variáveis públicas nas configurações de ambiente do projeto na Vercel e faça um novo deploy para incorporá-las ao build. Confira o domínio autorizado no Supabase. Para preparar o ZIP no Windows, execute na raiz do projeto:

```powershell
tar.exe -a -cf GymTrainer-Vercel.zip src public package.json package-lock.json next.config.ts tsconfig.json eslint.config.mjs README.md supabase .env.example
```

Entre na sua conta e arraste o ZIP para o [Vercel Drop](https://vercel.com/drop). Quando o build terminar, abra o endereço de produção exibido pela Vercel.

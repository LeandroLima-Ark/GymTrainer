# GymTrainer

Aplicação de treinos em português, pensada para consulta pelo celular durante a academia. Usa Next.js com App Router, React, TypeScript e Tailwind CSS.

## Páginas

| Rota | O que você encontra |
| --- | --- |
| `/` | Treino de hoje pela data local do aparelho, com exercícios, séries, repetições e fotos disponíveis. |
| `/calendario` | Calendário navegável por mês. Toque em um dia para consultar o treino ou em **Hoje** para voltar à data atual. |
| `/exercicios` | Ficha semanal com um card expansível para cada dia, incluindo as duas opções de terça-feira e o descanso de domingo. |

A semana iniciada em 7 de dezembro de 2026 é a referência do ciclo de pernas. A terça de 8/12 corresponde ao treino A (quadríceps), a de 15/12 ao treino B (posterior) e a de 22/12 volta ao A. A alternância segue entre meses e anos.

## Rodar localmente

Com Node.js 24 e npm instalados, execute na pasta que contém o `package.json`:

```sh
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Para verificar o código, execute `npm run lint`. Para testar a versão de produção, execute `npm run build` e depois `npm start`.

## Atualizar a ficha

- Edite os dias, grupos, exercícios, séries e durações em [src/data/weekly-workouts.ts](src/data/weekly-workouts.ts). A lista segue a ordem de segunda a domingo. As três páginas consultam esses dados.
- Para adicionar uma foto, coloque o JPEG em [public/exercises](public/exercises) e associe o nome exato do exercício ao nome do arquivo, sem a extensão, em [src/data/exercise-photos.ts](src/data/exercise-photos.ts). As fotos vêm do [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), com exceção do leg press horizontal, ilustrado com um quadro do [vídeo do CDC em domínio público](https://commons.wikimedia.org/wiki/File:Muscle_Strengthening_at_the_Gym_-_Seated_Leg_Press.webm).
- A seleção do treino por data e a alternância A/B ficam em [workout-for-date.tsx](src/components/workouts/workout-for-date.tsx). As rotas estão em [src/app](src/app) e os componentes compartilhados em [src/components](src/components).

## Publicar pelo navegador

Para preparar um ZIP atualizado no Windows, execute este comando na raiz do projeto:

```powershell
tar.exe -a -cf GymTrainer-Vercel.zip src public package.json package-lock.json next.config.ts tsconfig.json eslint.config.mjs README.md
```

Entre na sua conta e arraste o ZIP para o [Vercel Drop](https://vercel.com/drop). Quando o build terminar, abra o endereço de produção exibido pela Vercel.

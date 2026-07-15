# Team Lead Interview Game — Vue frontend

Фронтенд для `team-lead-game-backend-integrated`.

## Запуск

```bash
npm install
npm run dev
```

npm approve-scripts --allow-scripts-pending

Vite проксирует `/api` на `http://localhost:8080`.

Для другого адреса backend:

```bash
VITE_API_URL=http://localhost:8080/api/v1/games npm run dev
```

## Игровой flow

1. `POST /api/v1/games`
2. `POST /api/v1/games/{sessionId}/questions/next`
3. `POST /api/v1/games/{sessionId}/answers`
4. Повтор 10 раундов
5. `GET /api/v1/games/{sessionId}/summary`
6. `POST /api/v1/games/{sessionId}/hire`

Персонажи нарисованы inline SVG и анимируются CSS: ожидание, размышление, речь, реакция, приветствие и празднование.

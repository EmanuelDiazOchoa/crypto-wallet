# WalletCrypto — React Native + Web3

![CI](https://github.com/EmanuelDiazOchoa/crypto-wallet/actions/workflows/ci.yml/badge.svg)

Wallet descentralizada construida con Expo Router y ethers.js. Conecta con Ethereum, muestra balances reales de tokens ERC-20 y permite enviar transacciones firmadas localmente. Corre en Android, iOS y web desde el mismo codebase.

---

## Stack real

| Capa       | Tecnología                         |
| ---------- | ---------------------------------- |
| Mobile     | Expo SDK 55 + React Native 0.83    |
| Web        | React Native Web + Expo Router     |
| Web3       | ethers.js v6                       |
| Estado     | Redux Toolkit + React Redux        |
| Navegación | Expo Router (file-based)           |
| Seguridad  | expo-secure-store / localStorage   |
| APIs       | Alchemy · CoinGecko · Etherscan v2 |
| Lenguaje   | TypeScript 5.9 strict              |
| Paquetes   | pnpm 11                            |

## Arquitectura

```text
src/
├── app/                 # Rutas y pantallas — Expo Router file-based
│   ├── (tabs)/          # Wallet · Historial · Ajustes
│   ├── send.tsx
│   ├── receive.tsx
│   ├── import-wallet.tsx
│   ├── welcome.tsx
│   └── token/[symbol].tsx
├── components/          # Componentes reutilizables
├── constants/           # Tema, wallet y network constants
├── context/             # ThemeProvider · NetworkProvider
├── hooks/               # use-wallet · use-theme
├── services/            # Alchemy · Etherscan clients
├── store/               # Redux store y walletSlice
├── types/               # Tipos TypeScript globales
└── utils/               # format · storage · alert
```

## Cómo correr el proyecto

**Requisitos:** Node 20+, pnpm, cuenta gratuita en [Alchemy](https://alchemy.com)

```bash
git clone https://github.com/EmanuelDiazOchoa/crypto-wallet.git
cd crypto-wallet
pnpm install

# Crear .env en la raíz:
echo "EXPO_PUBLIC_ALCHEMY_KEY=tu_key_aqui" > .env
echo "EXPO_PUBLIC_ETHERSCAN_KEY=tu_key_aqui" >> .env

pnpm start
```

Escanear el QR con Expo Go (Android/iOS) o presionar `w` para abrir en el navegador.

## Funcionalidades

- **Crear wallet** — genera wallet aleatoria con ethers.js, clave guardada cifrada en dispositivo
- **Importar wallet** — acepta clave privada existente con validación de formato
- **Balance real on-chain** — ETH + tokens ERC-20 via Alchemy API con precios en USD
- **Enviar ETH** — firma local sin backend, estimación de gas EIP-1559 en tiempo real
- **Recibir tokens** — QR dinámico generado en cliente + share nativo
- **Historial on-chain** — transacciones reales via Etherscan API v2, con badges de estado
- **Precios en tiempo real** — CoinGecko API con variación 24h y gráfico 7D por token
- **Sepolia / Mainnet** — red switcheable con confirmación de seguridad
- **Sistema de temas** — 6 colores de acento × claro/oscuro/sistema, persistido en AsyncStorage
- **Skeleton loaders** — shimmer animado en carga inicial
- **Compatible web** — corre en navegador con `pnpm web`, alertas adaptadas con `window.confirm`

## Capturas de pantalla

| Inicio                                                           | Enviar                                               | Recibir                                                  |
| ---------------------------------------------------------------- | ---------------------------------------------------- | -------------------------------------------------------- |
| ![Pantalla principal](assets/images/screenshots/home-screen.png) | ![Enviar](assets/images/screenshots/send-screen.png) | ![Recibir](assets/images/screenshots/receive-screen.png) |

| Historial                                                  | Ajustes                                                   |
| ---------------------------------------------------------- | --------------------------------------------------------- |
| ![Historial](assets/images/screenshots/history-screen.png) | ![Ajustes](assets/images/screenshots/settings-screen.png) |

## Decisiones técnicas

**Polyfill de crypto** — `react-native-get-random-values` se importa en `index.js` (entry point) antes que cualquier módulo, garantizando que ethers.js pueda generar claves aleatorias en el entorno de React Native.

**Storage multiplataforma** — `src/utils/storage.ts` abstrae `expo-secure-store` en nativo y `localStorage` en web, permitiendo que `use-wallet.ts` funcione en ambas plataformas sin cambios. En producción web se reemplazaría por IndexedDB encriptado o firma bajo demanda sin persistir la clave.

**Alertas multiplataforma** — `src/utils/alert.ts` abstrae `Alert.alert` en nativo y `window.confirm` en web.

**Etherscan API v2** — usa `chainid` como parámetro en lugar de subdominios por red, lo que simplifica el soporte multi-red.

**RPC dinámico** — `fetchBalances` y `fetchTransactions` reciben la URL de red activa como parámetro en lugar de leerla de una constante, permitiendo cambiar de red sin recargar.

## Cargar ETH de testnet

Para probar la app con fondos reales en Sepolia:

- [Google Cloud Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia) — 0.05 ETH, sin requisitos
- [Chainlink Faucet](https://faucets.chain.link) — ETH + LINK en un paso
- [Alchemy Faucet](https://www.alchemy.com/faucets/ethereum-sepolia) — requiere login

## Git workflow

```text
main        ← producción, siempre estable
develop     ← integración de features
feat/<name> ← rama por feature o corrección
```

Commits atómicos y descriptivos. Se recomienda squash merge en PRs para mantener el historial limpio.

## CI en GitHub Actions

El workflow `.github/workflows/ci.yml` corre en cada push y PR a `main` y `develop`:

- `pnpm install --frozen-lockfile`
- `pnpm exec tsc --noEmit`
- `pnpm lint`

## Variables de entorno

| Variable                    | Dónde conseguirla                                         |
| --------------------------- | --------------------------------------------------------- |
| `EXPO_PUBLIC_ALCHEMY_KEY`   | [alchemy.com](https://alchemy.com) — plan gratuito        |
| `EXPO_PUBLIC_ETHERSCAN_KEY` | [etherscan.io/apis](https://etherscan.io/apis) — gratuito |
| `EXPO_PUBLIC_ETHERSCAN_KEY` | [etherscan.io/apis](https://etherscan.io/apis) — gratuito |

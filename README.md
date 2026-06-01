# WalletCrypto — React Native + Web3

![CI](https://github.com/EmanuelDiazOchoa/crypto-wallet/actions/workflows/ci.yml/badge.svg)

Wallet descentralizada construida con Expo Router y ethers.js. Conecta con Ethereum, muestra balances reales de tokens ERC-20 y permite enviar transacciones firmadas localmente.

---

## Stack real

| Capa       | Tecnología                      |
| ---------- | ------------------------------- |
| Mobile     | Expo SDK 55 + React Native 0.83 |
| Web        | React Native Web + Expo Router  |
| Web3       | ethers.js 6                     |
| Estado     | Redux Toolkit + React Redux     |
| Navegación | Expo Router / React Navigation  |
| Utilidades | react-native-get-random-values  |
| APIs       | Alchemy API + Etherscan API     |
| Seguridad  | expo-secure-store               |
| Lenguaje   | TypeScript 5.9                  |
| Paquetes   | pnpm 11                         |

## Arquitectura

```
src/
├── app/                 # Rutas y pantallas Expo Router
├── components/          # Componentes reutilizables
├── constants/           # temas, wallet y network constants
├── context/             # Theme / Network providers
├── hooks/               # custom hooks como use-wallet y use-theme
├── services/            # Alchemy y Etherscan clients
├── store/               # Redux store y slices
├── types/               # Tipos TypeScript globales
└── utils/               # Formateos y helpers
```

## Cómo correr el proyecto

**Requisitos:** Node 20+, pnpm, Expo CLI, cuenta gratuita en [Alchemy](https://alchemy.com)

```bash
git clone https://github.com/EmanuelDiazOchoa/crypto-wallet.git
cd crypto-wallet
pnpm install

# Crear .env en la raíz:
echo "EXPO_PUBLIC_ALCHEMY_KEY=tu_key_aqui" > .env
echo "EXPO_PUBLIC_ETHERSCAN_KEY=tu_key_aqui" >> .env

pnpm expo start
```

Escanear el QR con Expo Go (iOS/Android) o presionar `i` para iOS simulator.

## Funcionalidades

- **Crear/importar wallet** — genera wallet nueva o importa desde clave privada
- **Balance real on-chain** — ETH + tokens ERC-20 via Alchemy API
- **Enviar transacciones** — firma local, estimación de gas en tiempo real
- **Recibir tokens** — QR con dirección + share nativo
- **Historial on-chain** — transacciones reales via Etherscan API
- **Precios en tiempo real** — CoinGecko API con variación 24h

## Capturas de pantalla

| Inicio                                                           | Enviar                                               | Recibir                                                  |
| ---------------------------------------------------------------- | ---------------------------------------------------- | -------------------------------------------------------- |
| ![Pantalla principal](assets/images/screenshots/home-screen.svg) | ![Enviar](assets/images/screenshots/send-screen.svg) | ![Recibir](assets/images/screenshots/receive-screen.svg) |

| Historial                                                  | Ajustes                                                   |
| ---------------------------------------------------------- | --------------------------------------------------------- |
| ![Historial](assets/images/screenshots/history-screen.svg) | ![Ajustes](assets/images/screenshots/settings-screen.svg) |

> Estas imágenes son placeholders; reemplázalas con capturas reales de cada pantalla del app.

## Git workflow y commits

Usamos un flujo basado en ramas de feature y commits limpios:

```
main               ← producción, siempre estable
develop            ← integración
feat/wallet-core   ← rama de feature para el core de wallet
feat/theme-system  ← rama de feature para el sistema de temas
feat/settings      ← rama de feature para ajustes y preferencias
```

- `main` es la rama deployable.
- `develop` es la integración de features en curso.
- `feat/<nombre>` es una rama por cada feature o corrección.

Ejemplos de ramas:


- `feat/wallet-core` — lógica de wallet, saldo y sync on-chain.
- `feat/theme-system` — onboarding de tema, modo oscuro y preferencias UI.
- `feat/settings` — ajustes de usuario, seguridad y configuración.

Cada rama debe contener commits atómicos y descriptivos. Al crear PR, se recomienda squash merge para mantener el historial limpio y claro.

## CI en GitHub Actions

El workflow `ci.yml` se ejecuta en pushes y pull requests sobre `main`, `develop` y ramas `feature/**`.

La CI incluye:

- instalación con `pnpm install --frozen-lockfile`
- lint con `pnpm lint`
- comprobación de tipos con `pnpm exec tsc --noEmit`

## Variables de entorno

| Variable                    | Dónde conseguirla                                         |
| --------------------------- | --------------------------------------------------------- |
| `EXPO_PUBLIC_ALCHEMY_KEY`   | [alchemy.com](https://alchemy.com) — plan gratuito        |
| `EXPO_PUBLIC_ETHERSCAN_KEY` | [etherscan.io/apis](https://etherscan.io/apis) — gratuito |

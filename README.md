# CryptoWallet — React Native + Web3

![CI](https://github.com/tu-usuario/crypto-wallet/actions/workflows/ci.yml/badge.svg)

Wallet móvil descentralizada construida con React Native/Expo y ethers.js. Conecta con la blockchain de Ethereum, muestra balances reales de tokens ERC-20 y permite enviar transacciones firmadas localmente.

---

## Stack

| Capa       | Tecnología                                |
| ---------- | ----------------------------------------- |
| Mobile     | React Native 0.74 + Expo 51               |
| Web3       | ethers.js v6                              |
| State      | Redux Toolkit                             |
| Navegación | React Navigation v6                       |
| Datos      | Alchemy API + CoinGecko API               |
| Seguridad  | expo-secure-store (clave privada cifrada) |
| Lenguaje   | TypeScript strict                         |

## Arquitectura

```
src/
├── screens/          # Una carpeta por pantalla
├── components/       # Componentes reutilizables
├── hooks/            # useWallet, useTokenPrices, useTransactions
├── store/            # Redux store + walletSlice
├── services/         # Alchemy, CoinGecko, Etherscan API clients
├── navigation/       # Stack + Tab navigators tipados
├── types/            # Interfaces TypeScript globales
├── constants/        # Network, colores, tokens soportados
└── utils/            # format.ts — USD, addresses, fechas
```

## Cómo correr el proyecto

**Requisitos:** Node 20+, Expo CLI, cuenta gratuita en [Alchemy](https://alchemy.com)

```bash
git clone https://github.com/tu-usuario/crypto-wallet
cd crypto-wallet
npm install

# Crear .env en la raíz:
echo "EXPO_PUBLIC_ALCHEMY_KEY=tu_key_aqui" > .env
echo "EXPO_PUBLIC_ETHERSCAN_KEY=tu_key_aqui" >> .env

npx expo start
```

Escanear el QR con Expo Go (iOS/Android) o presionar `i` para iOS simulator.

## Funcionalidades

- **Crear/importar wallet** — genera wallet nueva o importa desde clave privada
- **Balance real on-chain** — ETH + tokens ERC-20 via Alchemy API
- **Enviar transacciones** — firma local, estimación de gas en tiempo real
- **Recibir tokens** — QR con dirección + share nativo
- **Historial on-chain** — transacciones reales via Etherscan API
- **Precios en tiempo real** — CoinGecko API con variación 24h

## Workflow de desarrollo

Seguimos [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow):

```
main          ← producción, siempre deployable
develop       ← integración
feature/xxx   ← una rama por feature, PR hacia develop
```

Cada PR incluye descripción, screenshots y checklist antes del merge.

## Variables de entorno

| Variable                    | Dónde conseguirla                                         |
| --------------------------- | --------------------------------------------------------- |
| `EXPO_PUBLIC_ALCHEMY_KEY`   | [alchemy.com](https://alchemy.com) — plan gratuito        |
| `EXPO_PUBLIC_ETHERSCAN_KEY` | [etherscan.io/apis](https://etherscan.io/apis) — gratuito |


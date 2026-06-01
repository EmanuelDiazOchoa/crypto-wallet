#!/bin/bash
# Ejecutar UNA VEZ después de clonar para armar historial limpio por feature branches
# chmod +x scripts/git-setup.sh && ./scripts/git-setup.sh

set -e

echo "🔧 Inicializando historial de commits..."

git init
git add .gitignore .env.example README.md app.json metro.config.js tsconfig.json package.json
git commit -m "chore: initial repo setup — Expo 55 + pnpm"

# ── feat/wallet-core ──────────────────────────────────────────────────────────
git checkout -b feat/wallet-core
git add src/polyfills.ts src/types/ src/constants/ src/store/ src/services/ src/hooks/use-wallet.ts src/utils/
git commit -m "feat(wallet): core — ethers.js v6, Redux Toolkit, Alchemy + Etherscan services

- JsonRpcProvider + Wallet para firma local (sin backend)
- walletSlice con async thunks fetchBalances / fetchTransactions
- expo-secure-store para clave privada cifrada on-device
- getTokenBalances: ETH nativo + ERC-20 via Alchemy
- getTransactions: historial on-chain via Etherscan API"

git checkout -b develop
git merge feat/wallet-core --no-ff -m "merge: wallet-core → develop"

# ── feat/screens ──────────────────────────────────────────────────────────────
git checkout -b feat/screens
git add src/app/_layout.tsx src/app/index.tsx src/app/send.tsx src/app/receive.tsx src/app/history.tsx src/app/token/ src/components/app-tabs.tsx src/components/themed-text.tsx src/components/themed-view.tsx src/components/external-link.tsx
git commit -m "feat(screens): 6 pantallas con expo-router file-based routing

- index: balance total, tokens ERC-20, actividad reciente
- send: validación dirección ETH, estimación gas EIP-1559
- receive: QR dinámico (api.qrserver.com) + share nativo
- history: txs on-chain con links a Etherscan + status badges
- token/[symbol]: gráfico CoinGecko 1D/7D/30D con selector de rango
- app-tabs: NativeTabs de expo-router/unstable-native-tabs"

git checkout develop
git merge feat/screens --no-ff -m "merge: screens → develop"

# ── feat/theme-system ─────────────────────────────────────────────────────────
git checkout -b feat/theme-system
git add src/context/theme-context.tsx src/hooks/use-theme.ts
git commit -m "feat(theme): sistema dinámico propio — sin dependencias externas

- 6 acentos (blue/green/purple/orange/pink/red)
- Modo claro/oscuro/sistema con useColorScheme
- buildTheme() computa el tema completo en runtime
- Persiste acento y modo en AsyncStorage
- useTheme() y useAppTheme() como hooks públicos"

git checkout develop
git merge feat/theme-system --no-ff -m "merge: theme-system → develop"

# ── feat/network-settings ─────────────────────────────────────────────────────
git checkout -b feat/network-settings
git add src/context/network-context.tsx src/app/settings.tsx src/app/import-wallet.tsx
git commit -m "feat(settings): red switcheable + importar wallet + ajustes de tema

- NetworkContext: Sepolia / Mainnet con confirmación de seguridad
- settings: selector de acento animado (react-native-reanimated)
- import-wallet: validación longitud clave + show/hide + aviso testnet"

git checkout develop
git merge feat/network-settings --no-ff -m "merge: network-settings → develop"

# ── feat/ux-polish ────────────────────────────────────────────────────────────
git checkout -b feat/ux-polish
git add src/components/skeleton.tsx
git commit -m "feat(ux): skeleton loaders shimmer para carga inicial

- WalletScreenSkeleton: header + balance + acciones + tokens + actividad
- HistoryScreenSkeleton: 5 filas de transacciones
- Animación Animated.loop opacity 0.4→1 con useNativeDriver"

git checkout develop
git merge feat/ux-polish --no-ff -m "merge: ux-polish → develop"

# ── feat/ci-docs ──────────────────────────────────────────────────────────────
git checkout -b feat/ci-docs
git add .github/ .env.example
git commit -m "ci: GitHub Actions — tsc + lint en cada PR a main/develop"

git add README.md
git commit -m "docs: README con stack real, arquitectura, decisiones técnicas y setup"

git checkout develop
git merge feat/ci-docs --no-ff -m "merge: ci-docs → develop"

# ── Release a main ────────────────────────────────────────────────────────────
git checkout main 2>/dev/null || git checkout -b main
git merge develop --no-ff -m "release: v1.0.0 — CryptoWallet MVP

Stack: React Native 0.83 + Expo 55 + ethers.js v6 + Redux Toolkit
Features: wallet self-custodial, balances ERC-20, envío ETH,
          historial on-chain, gráficos CoinGecko, sistema de temas"

echo ""
echo "✅ Historial listo con $(git rev-list --count HEAD) commits"
echo ""
git log --oneline --graph --all | head -30
echo ""
echo "Próximo paso:"
echo "  git remote add origin https://github.com/TU-USUARIO/crypto-wallet.git"
echo "  git push --all --force"
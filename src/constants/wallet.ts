export const NETWORK = "sepolia" as const;
export const ALCHEMY_KEY = process.env.EXPO_PUBLIC_ALCHEMY_KEY ?? "";
export const ETHERSCAN_KEY = process.env.EXPO_PUBLIC_ETHERSCAN_KEY ?? "";
export const ALCHEMY_RPC = `https://eth-${NETWORK}.g.alchemy.com/v2/${ALCHEMY_KEY}`;
export const COINGECKO_BASE = "https://api.coingecko.com/api/v3";
export const ETHERSCAN_BASE = `https://api-sepolia.etherscan.io/api`;

export const SUPPORTED_TOKENS = [
  {
    symbol: "ETH",
    name: "Ethereum",
    contractAddress: "0x0000000000000000000000000000000000000000",
    decimals: 18,
    coingeckoId: "ethereum",
  },
  {
    symbol: "USDC",
    name: "USD Coin",
    contractAddress: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238",
    decimals: 6,
    coingeckoId: "usd-coin",
  },
  {
    symbol: "LINK",
    name: "Chainlink",
    contractAddress: "0x779877A7B0D9E8603169DdbD7836e478b4624789",
    decimals: 18,
    coingeckoId: "chainlink",
  },
] as const;

export const WalletColors = {
  success: "#1D9E75",
  successBg: "#E1F5EE",
  danger: "#E24B4A",
  dangerBg: "#FCEBEB",
  ethereum: "#185FA5",
  ethereumBg: "#E6F1FB",
  uniswap: "#993556",
  uniswapBg: "#FBEAF0",
  chainlink: "#534AB7",
  chainlinkBg: "#EEEDFE",
} as const;

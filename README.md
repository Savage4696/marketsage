# MarketSage — AI Financial Intelligence & Market Terminal

MarketSage is an advanced, multi-asset financial intelligence terminal that integrates real-time market data with proprietary AI workflows. Designed for active traders, analysts, and fund managers, MarketSage delivers automated market intelligence, visual chart analysis, portfolio risk analytics, and multi-chain Web3 tracking within a unified SaaS terminal.

---

## High-Level Capabilities

### 1. AI Market Copilot, Live Web Research & Vision Analysis
- Real-Time Live Web Research (Exa & Multi-Engine): Grounded financial research powered by Exa AI neural search, DuckDuckGo, and Finnhub with live citation extraction.
- Dual-Model Zero-Fault Failover: Bi-directional orchestration between Alibaba Qwen 3.8 (`qwen/qwen3.8-flash`) and Google Gemini 2.5 Flash (`gemini-2.5-flash`) ensuring 100% operational resilience.
- Automated Investment Theses: Generates multi-asset trend analysis, macroeconomic drivers, and contrarian risk viewpoints.
- Multimodal Chart Analysis: Analyzes uploaded market chart images for pattern recognition and technical indicator interpretation.
- MarketSage Copilot: In-app conversational assistant for platform navigation, breaking news queries, and real-time research.

### 2. Market Terminal & Charting Suite
- Interactive Technical Charts: Dynamic multi-timeframe price action visualization.
- Trade Setup Generator: Calculates automated entry, stop-loss, and target exit levels.
- Order Book Depth: Level 2 bid/ask liquidity visualization.
- Fundamental Reports: Automated financial performance summaries.

### 3. Macro Risk & Portfolio Analytics
- Quantitative Risk Metrics: Value at Risk (VaR), Sharpe Ratio, and Maximum Drawdown analysis.
- Scenario Backtesting: Simulates portfolio resilience across major historical market regimes.

### 4. Multi-Chain Web3 & Digital Assets
- Wallet & Token Intelligence: Real-time multi-chain cryptocurrency balance and price tracking.
- Digital Asset Overview: Live pricing feeds across major cryptocurrencies.

### 5. E-Learning Hub & Trading Academy
- **Curated High-Quality Trader Education:** A dedicated educational academy designed to elevate beginner, intermediate, and advanced market participants.
- **YouTube Data API v3 Integration:** Direct, real-time connectivity to YouTube Data API v3 to query, filter, and stream top-tier educational masterclasses with authentic high-resolution thumbnails.
- **Four Core Curricular Pillars:**
  - *Trading Psychology & Mental Discipline:* Emotional equilibrium, mitigating FOMO, eliminating revenge trading, and fostering execution discipline.
  - *Advanced Technical Analysis:* Price action mastery, multi-timeframe candlestick patterns, trendline breakouts, and indicator divergence (RSI, MACD, Volume Profile).
  - *Quantitative Risk Management:* Institutional position sizing models, Value at Risk (VaR) principles, disciplined stop-loss placement, and risk-to-reward optimization.
  - *Fundamental & Macroeconomics:* Interest rate cycles, central bank policies, inflation data (CPI/PPI), corporate earnings, and cross-asset correlations.
- **Privacy-Enhanced In-Terminal Video Player:** Seamless playback modal powered by YouTube's privacy-enhanced embed player (`youtube-nocookie.com`), keeping traders focused inside the terminal without disruptive third-party trackers or distractions.
- **AI-Powered Recommendation Flow:** Context-aware Genkit flow that pairs trading topics with AI-curated video reasoning, explaining *why* each lesson is critical to risk-adjusted profitability.
- **Live Market News:** Real-time news feeds powered by Finnhub categorized across global equities, forex, and cryptocurrency markets.

### 6. Terminal Productivity Suite
- Command Palette (⌘K): Keyboard-driven navigation dialog for symbol search and view switching.
- Live Market Ticker: Header ticker strip displaying real-time price movements.

---

## Platform Architecture

```mermaid
graph TD
    Client[MarketSage SaaS Terminal UI] --> AI[AI Processing Layer]
    Client --> Data[Multi-Provider Market Data Pipeline]
    AI --> Models[LLM Engine & Vision Models]
    Data --> Providers[Market Feeds & Web3 Data API Layer]
```

---

## Tech Stack Overview

- Framework: Next.js (App Router)
- AI Layer: Genkit AI, Google Gemini 2.5 & OpenRouter (Alibaba Qwen 3.8)
- UI & Motion: React, TailwindCSS, Framer Motion
- Language: TypeScript

---

## Setup & Running Locally

### 1. Clone Repository & Install Dependencies
```bash
git clone https://github.com/Savage4696/marketsage.git
cd marketsage
npm install
```

### 2. Environment Configuration
Create a `.env.local` file in the root directory:
```bash
# Google Gemini & Genkit AI
GEMINI_API_KEY=your_gemini_api_key

# YouTube Data API v3 (E-Learning Hub)
YOUTUBE_API_KEY=your_youtube_api_key

# OpenRouter (Qwen 3.8 & Multi-Model LLM Inference)
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=qwen/qwen3.8-flash

# Exa AI Neural Web Search (Real-Time Market Research)
EXA_API_KEY=your_exa_api_key

# Financial & Web3 Providers
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key
FINNHUB_API_KEY=your_finnhub_api_key
FXAPI_API_KEY=your_fxapi_api_key
ANKR_API_KEY=your_ankr_api_key
```

### 3. Launch Development Server
```bash
npm run dev -- -p 9002
```
Open http://localhost:9002 in your browser.

---

## License

All rights reserved. Proprietary software. Built for high-performance financial intelligence.

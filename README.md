# MarketSage — AI Financial Intelligence & Market Terminal

MarketSage is an advanced, multi-asset financial intelligence terminal that integrates real-time market data with proprietary AI workflows. Designed for active traders, analysts, and fund managers, MarketSage delivers automated market intelligence, visual chart analysis, portfolio risk analytics, and multi-chain Web3 tracking within a unified SaaS terminal.

---

## High-Level Capabilities

### 1. AI Market Copilot & Vision Analysis
- Automated Investment Theses: Generates market trend analysis, macroeconomic drivers, and risk assessments.
- Multimodal Chart Analysis: Analyzes uploaded market chart images for pattern recognition and technical indicator interpretation.
- AI Assistant: In-app conversational copilot for platform navigation and analysis support.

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

### 5. News & Educational Academy
- Live Market News: Aggregated real-time news feeds categorized by market asset classes.
- Video Learning Hub: Curated educational library for technical analysis and trading strategies.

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
- AI Layer: Genkit AI & Google Gemini Models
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

### 2. Launch Development Server
```bash
npm run dev -- -p 9002
```
Open http://localhost:9002 in your browser.

---

## License

All rights reserved. Proprietary software. Built for high-performance financial intelligence.

import WebSocket from 'ws';
import { pricepublisher } from './redisService.js';
const BACKPACK_WS_URL = "wss://ws.backpack.exchange";

const MARKETS = ["SOL_USDC", "BTC_USDC", "ETH_USDC"];

const prices: Record<string, { price: number; decimal: number }> = {};

export function startPoller() {
  const ws = new WebSocket(BACKPACK_WS_URL);

  ws.on("open", () => {
    console.log("✅ Connected to Backpack WebSocket");

    
    const subscribeMsg = {
      method: "SUBSCRIBE",
      params: MARKETS.map((market) => `ticker.${market}`)
    };

    ws.send(JSON.stringify(subscribeMsg));
    console.log(" Subscribed to:", subscribeMsg.params);
  });

  ws.on("message", (data) => {
    try {
      const str = data.toString();
      const msg = JSON.parse(str);

      
      if (msg.result === null) {
        console.log("Subscription confirmed");
        return;
      }

     
      if (msg.stream && msg.data) {
        const { stream, data: tickerData } = msg;

       
        if (stream.startsWith("ticker.")) {
          const symbol = tickerData.s;           
          const asset = symbol.split("_")[0];    
          const lastPrice = parseFloat(tickerData.c); 

          
          const decimal = asset === "SOL" ? 6 : 4;

          
          prices[asset] = {
            price: Math.round(lastPrice * Math.pow(10, decimal)),
            decimal
          };

          console.log(` ${asset}: $${lastPrice.toFixed(2)}`);
        }
      }
    } catch (err) {
      console.error(" Error parsing message:", err);
    }
  });

  ws.on("close", () => {
    console.log("🔌 Backpack WebSocket closed. Reconnecting in 5s...");
    setTimeout(startPoller, 5000);
  });

  ws.on("error", (err) => {
    console.error(" Backpack WebSocket error:", err);
  });

  
  setInterval(() => {
    if (Object.keys(prices).length > 0) {

      const priceformat= {
        price_updates: Object.entries(prices).map(([asset, data]) => ({
          asset,
          price: data.price,  
          decimal: data.decimal
      }))
    };
      console.log("📊 Current prices:", priceformat);
      pricepublisher(priceformat);
    }
  }, 1000);
}
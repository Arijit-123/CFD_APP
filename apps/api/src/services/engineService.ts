import { create } from "domain";
import { createClient } from "redis";
export const PRICES:Record<string,{price:number;decimal:number}>={};
export async function startEngine(){
    const subscriber=createClient();
    subscriber.on('error', (err)=>{
        console.log("Redis Subscriber Client Error", err);
    })

    await subscriber.connect();
    console.log("Engine connected to Redis for subscribing");


    await subscriber.subscribe("price_updates", (message)=>{

        try{
                const data=JSON.parse(message);
                console.log("Engine received price updates:", data);
                if(data.price_updates && Array.isArray(data.price_updates)){
                    for(const update of data.price_updates){

                        PRICES[update.asset]={price:update.price, decimal:update.decimal};
                    }
                }
                console.log("Engine updated PRICES:", PRICES);  
        }
        catch(err){
            console.error("Engine error parsing price updates:", err);
        }
    })
}
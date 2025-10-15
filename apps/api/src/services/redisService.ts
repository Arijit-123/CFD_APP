import { create } from "domain";
import { createClient } from "redis";


const redisClient=createClient();

redisClient.on('error', (err)=>{
console.log("Redis Client Error", err);
})

await redisClient.connect();
console.log("connected to Redis");

export async function pricepublisher( data:
    {price_updates: Array<{
        asset:string;
        price:number;
        decimal:number;
    }>}
){


    console.log("inside price publisher", data);

    try{
        await redisClient.publish("price_updates", JSON.stringify(data));
        console.log("published price updates to Redis");    
    }
    catch(err){
        console.error("Error publishing price updates to Redis", err);

    }
}

export {redisClient};
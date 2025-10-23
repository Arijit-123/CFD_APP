import express from "express";
import { randomUUID } from "crypto";
import { PRICES } from "./engineService";
import { time } from "console";

const router = express.Router();
const ORDERS:Record<string, any>= {};
router.post("/create", (req, res)=>{
    const {asset, type, margin, leverage, slippage}= req.body;
    if(!asset || !type || !margin || !leverage || !slippage)
        return  res.status(400).json({error: "Missing required fields"});
    const Assetdata= PRICES[asset];
    if(!Assetdata){
           return res.status(400).json({error:"Asset price data not available"});

    }

    const orderId = randomUUID();
    const exposure=(margin/100)*leverage;
    
    ORDERS[orderId]={
        orderId,
        asset,
        type,
        margin,
        leverage,
        slippage,
        exposure,
        entryPrice:Assetdata.price,
        time: Date.now(),
    }
    
    return res.json({orderId});
})

router.post("/close", (req, res)=>{


    const {orderId}= req.body;
    const order= ORDERS[orderId];

    if(!order){
        return res.status(400).json({error:"Invalid orderId"});

    }

    const Assetdata= PRICES[order.asset];
    const currentPrice= Assetdata?.price || order.entryPrice;
    const priceDiff=currentPrice - order.entryPrice;
    const pnl=(priceDiff/order.entryPrice) * order.exposure;
    delete ORDERS[orderId];
    return res.json({status:"closed", orderId, pnl}); 
})

router.get("/balance/usd", (req, res)=>{
const {balance}= req.body;




})
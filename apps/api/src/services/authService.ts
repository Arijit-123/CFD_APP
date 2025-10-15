import prisma from "../lib/prisma.js";
import crypto from "crypto";
import { Resend } from "resend";
import { Response, Request } from "express";
import jwt from "jsonwebtoken";
import { Console } from "console";

// const Prisma= new PrismaClient();
const resend = new Resend(process.env.RESEND_API_KEY!);
const TOKEN_TTL_MIN=10;
const SESSION_TTL_DAYS=7;

export async function createMagictokenAndsendEmail(email: string, code: string) {

    const token= crypto.randomBytes(32).toString("hex");
    const expiresAt= new Date(Date.now() + TOKEN_TTL_MIN * 60 * 1000);
    await prisma.magicToken.create({
        data: {
            email,
            token,
            expiresAt,
        },
    });
    // const link=`http://localhost:3000/api/v1/signin/post?token=${token}`;

    if(process.env.NODE_ENV !== "development") {

            console.log("Magic link is " );
    }

    else{

        if(code== "signup"){
            console.log("control comes her 123");
      (async function () {
  const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: ['arijit.karan.chasing.excellence@gmail.com'],
    subject: 'Hello World',
    html: '<strong>It works!</strong>',
  });

  if (error) {
    return console.error({ error });
  }

  console.log({ data });
})();
    }
    else if(code==="signin"){
           await resend.emails.send({
                from:"arijitkaran240@gmail.com",
                to: "arijit.karan.chasing.excellence@gmail.com",
                subject: "Alert you have signed in",
                html: `<p>Hi you have signed in.</p>`,

        })
    
    }
}
}
export const generateSessionToken = (userId: string) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET!, {
    expiresIn: "7d",
  });
};

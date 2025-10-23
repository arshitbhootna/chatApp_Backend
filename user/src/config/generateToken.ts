import jwt from 'jsonwebtoken';
import dotenv from 'dotenv' 
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET  as string 

export const generateToken = (user:any)=>{
    console.log("Generating token") ;
    return jwt.sign({
        user
    } , JWT_SECRET , {
        expiresIn:"15D"
    });
}
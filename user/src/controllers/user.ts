import { generateToken } from "../config/generateToken.js";
import { publishToQueue } from "../config/rabbitmq.js";
import TryCatch from "../config/TryCatch.js";
import { redisClient } from "../index.js";
import type { AuthenticatedRequest } from "../middleware/isAuth.js";
import { User } from "../model/User.js";

export const loginUser = TryCatch(async (req, res) => {
    console.log(req.body) ;
    const { email } = req.body;
    const rateLimitKey = `otp:ratelimit:${email}`; // Corrected spacing

    // 1. CRITICAL FIX: Check the retrieved value 'rate', not the key name string.
    const rate = await redisClient.get(rateLimitKey);
    if (rate) { 
        res.status(429).json({
            message: "Too many requests. Please wait before requesting a new OTP."
        });
        return;
    }

    // 2. BEST PRACTICE: Add MongoDB check here to ensure the user exists.
    // e.g., const user = await UserModel.findOne({ email });
    // if (!user) { return res.status(404).json({ message: "User not found" }); }


    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Set OTP key (valid for 5 minutes / 300 seconds)
    const otpKey = `otp:${email}`;
    await redisClient.set(otpKey, otp, {
        EX: 300
    });
    
    // Set Rate Limit key (prevents new requests for 1 minute / 60 seconds)
    await redisClient.set(rateLimitKey, "true", {
        EX: 60
    });

    // Publish message to the RabbitMQ consumer
    const message = {
        to: email,
        subject: "Your OTP Code",
        body: `Your OTP is ${otp}. It is valid for only 5 minutes.`
    }
    await publishToQueue("send-otp", message);
    
    res.status(200).json({
        message: "OTP sent to your mail"
    });
});
// object.originalName  →  renamedVariable
//      ↓                        ↓
// {originalName    :    newName}
export const verifyUser = TryCatch(async(req,res)=>{
    const {email , otp: enteredOtp} = req.body ;

    if(!email || !enteredOtp){
        res.status(400).json({
            message : "Email and OTP required"  
        })
        return ;
    }
    const otpKey = `otp:${email}`
    const storedKey = await redisClient.get(otpKey) ;
    if(!storedKey || storedKey != enteredOtp){
        res.status(400).json({
           message: "Invalid or Expired Otp" 
        })
        return ;
    }

    await redisClient.del(otpKey);
    let user = await User.findOne({email});

    if(!user){
        // create user 
        const name = email.slice(0,8);
        user = await User.create({name , email}) ;

        const token = generateToken(user);
        console.log("Received token" , token ) ;
        res.json({
            message : "User verified" ,
            user , 
            token , 
        });
        return ;

    }
    const token = generateToken(user);

    res.json({
        message :"User already present ",
        user,
        token 
    })
    return ; 
})

export const myProfile = TryCatch(async(req: AuthenticatedRequest , res)=>{
    const user = req.user ;

    res.json(user) ;
});

export const updateName = TryCatch(async(req: AuthenticatedRequest , res) =>{
    console.log(req.user) ;
    const user = await User.findById(req.user?._id) ;
    if(!user){
        res.status(404).json({
            message : "No user found . Please login .",
        })
        return ;
    }
    user.name = req.body.name;
    await user.save();

    const token = generateToken(user);
    res.json({
        message :"User name updated",
        user , 
        token 
    })
});

export const getAllUsers = TryCatch(async(req: AuthenticatedRequest , res) =>{
    const users = await User.find() ;
    res.json(users);
});

export const getAUser = TryCatch(async(req: AuthenticatedRequest , res )=>{
    const user = await User.findById(req.params.id);

    res.json(user)
});


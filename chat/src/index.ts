import express from "express" ;
import dotenv from 'dotenv' 
import connectDb from "./config/db.js";
import chatRoutes from "./routes/chat.js"
import cors from 'cors'
import { app, server } from "./config/socket.js";
dotenv.config(); 

connectDb();

// const app = express();

const port = process.env.PORT || 5003 ;

app.use(express.json());
app.use(cors());
app.get('/', (req, res) => {
    res.json({ message: 'Server is working!' });
});
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// routes
app.use("/api/v1" , chatRoutes)


server.listen(port,()=>{
    console.log(`Server running at PORT NO : ${port}`) 
});
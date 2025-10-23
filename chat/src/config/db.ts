import mongoose, { mongo } from "mongoose";
const connectDb = async() =>{
    const url = process.env.MONGO_URL;
    if(!url){
        throw new Error("MongoURL not defined in enironment variable ");
    }
    try{
        await mongoose.connect(url , {
            dbName : "Chatappmicroserviceapp"
        });
        console.log("Connected to DB");
    }
    catch(error){
        console.error("Failed to connect to MongoDB " + Error);
        process.exit(1);
    }
}
export default connectDb ;
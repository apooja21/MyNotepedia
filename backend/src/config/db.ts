import mongoose from "mongoose";

async function connectDB(): Promise<void> {
    const uri = process.env.MONGO_URI;

    if (!uri) {
        console.error("MONGO_URI is not set. Check your .env file.");
        process.exit(1);
        return;
    }

    try {
        await mongoose.connect(uri);
        console.log("MongoDB connected");
    } catch (err) {
        console.error("MongoDB connection failed:", (err as Error).message);
        process.exit(1);
    }
}

export default connectDB;
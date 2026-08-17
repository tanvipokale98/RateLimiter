import {createClient} from 'redis';
import dotenv from 'dotenv';
dotenv.config();

const redisClient= createClient({
url: process.env.REDIS_URL
})

redisClient.on('error', (err) => console.log('Redis Client Error', err));

let connecting: Promise<typeof redisClient> | null = null;
export const getRedisClient = async()=>{

    if(redisClient.isReady){
        return redisClient;
    }
    
    if(!connecting){
    connecting = redisClient.connect();
    }

    try {
        await connecting;
        return redisClient;
    } finally {
        connecting = null;
    }
}

export default redisClient;



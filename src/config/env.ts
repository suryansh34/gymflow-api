import dotenv from 'dotenv'
dotenv.config()

export const env = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000',10),
    mongodbUri: process.env.MONGODB_URI,
    jwt:{
        secret: process.env.JWT_SECRET || 'dev secret change this',
        refreshSecret: process.env.REFRESH_SECRET || 'Refresh Secret',
        expiresIn:process.env.EXPIRES_IN || '15m',
        refreshExpiresIn:process.env.REFRESH_EXPIRES_IN || '15d',
    },
    clientUrl: process.env.CLIENT_URL
}

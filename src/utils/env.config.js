const envConfig = {
    NODE_ENV: import.meta.env.NODE_ENV || 'development',
    BACKEND_URL: import.meta.env.BACKEND_URL || 'https://taja-grocery-backend.vercel.app/api/vi',
}

export default envConfig
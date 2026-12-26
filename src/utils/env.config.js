const envConfig = {
    NODE_ENV: import.meta.env.NODE_ENV || 'development',
    BACKEND_URL: import.meta.env.BACKEND_URL || 'http://localhost:5050/api/v1',
}

export default envConfig
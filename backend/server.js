import app from './app.js';
import dotenv from 'dotenv';
import { initDatabase } from './config/initialdatabase.js';

dotenv.config();

const PORT = process.env.PORT || 10000;

const startServer = async () => {
    try {
        await initDatabase();
        app.listen(PORT, () => {
            console.log(`server running on http://127.0.0.1:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();

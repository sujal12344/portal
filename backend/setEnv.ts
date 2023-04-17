import dotenv from 'dotenv';
import 'dotenv-expand';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, `./.env.${process.env.NODE_ENV || 'development'}`) });

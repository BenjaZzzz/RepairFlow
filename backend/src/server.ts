import app from './app';
import { env } from './config/env';
import prisma from './prisma/prisma.service';

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log('✅ Conectado a la base de datos');

    app.listen(env.port, () => {
      console.log(`🚀 Server corriendo en http://localhost:${env.port}`);
      console.log(`📡 API en http://localhost:${env.port}/api/v1`);
      console.log(`🌍 Ambiente: ${env.nodeEnv}`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar:', error);
    process.exit(1);
  }
}

bootstrap();
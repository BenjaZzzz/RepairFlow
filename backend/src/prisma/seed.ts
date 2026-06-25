import prisma from './prisma.service';
import bcrypt from 'bcryptjs';

async function main() {
  const passwordAdmin = await bcrypt.hash('123456', 10);

  await prisma.usuario.upsert({
    where: { email: 'admin@repairflow.com' },
    update: {},
    create: {
      nombre: 'Administrador',
      email: 'admin@repairflow.com',
      password: passwordAdmin,
      rol: 'ADMIN',
    },
  });

  await prisma.usuario.upsert({
    where: { email: 'felix@repairflow.com' },
    update: {},
    create: {
      nombre: 'Félix',
      email: 'felix@repairflow.com',
      password: await bcrypt.hash('123456', 10),
      rol: 'TECNICO',
    },
  });

  await prisma.usuario.upsert({
    where: { email: 'recepcion@repairflow.com' },
    update: {},
    create: {
      nombre: 'María Recepción',
      email: 'recepcion@repairflow.com',
      password: await bcrypt.hash('123456', 10),
      rol: 'RECEPCION',
    },
  });

  console.log('✅ Seed completado');
  console.log('📧 admin@repairflow.com / 123456 (ADMIN)');
  console.log('📧 felix@repairflow.com / 123456 (TECNICO)');
  console.log('📧 recepcion@repairflow.com / 123456 (RECEPCION)');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
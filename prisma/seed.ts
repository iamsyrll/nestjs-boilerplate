import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const now = Math.floor(Date.now() / 1000);

  const superadminRole = await prisma.role.upsert({
    where: { name: 'superadmin' },
    update: {},
    create: { name: 'superadmin', created_at: now, updated_at: now },
  });

  const permissions = [
    'user',
    'create_user',
    'read_user',
    'update_user',
    'delete_user',
    'role',
    'create_role',
    'read_role',
    'update_role',
    'delete_role',
    'permissioin',
    'create_permission',
    'read_permission',
    'update_permission',
    'delete_permission',
  ];

  const permRecords = [];
  for (const permName of permissions) {
    const perm = await prisma.permission.upsert({
      where: { name: permName },
      update: {},
      create: { name: permName, created_at: now, updated_at: now },
    });
    permRecords.push(perm);
  }

  for (const perm of permRecords) {
    await prisma.rolePermission.upsert({
      where: {
        role_id_permission_id: {
          role_id: superadminRole.id,
          permission_id: perm.id,
        },
      },
      update: {},
      create: {
        role_id: superadminRole.id,
        permission_id: perm.id,
        created_at: now,
        updated_at: now,
      },
    });
  }

  const superadminUser = await prisma.user.upsert({
    where: { username: 'superadmin' },
    update: {},
    create: {
      username: 'superadmin',
      email: 'superadmin@example.com',
      name: 'Super Admin',
      password: await bcrypt.hash('superadmin123', 10),
      is_active: 1,
      token: null,
      created_at: now,
      updated_at: now,
    },
  });

  await prisma.userRole.upsert({
    where: {
      user_id_role_id: {
        user_id: superadminUser.id,
        role_id: superadminRole.id,
      },
    },
    update: {},
    create: {
      user_id: superadminUser.id,
      role_id: superadminRole.id,
      created_at: now,
      updated_at: now,
    },
  });

  console.log('Superadmin seed selesai');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

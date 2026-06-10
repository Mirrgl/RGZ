import { prisma, disconnectPrisma } from "../db/prisma.js";
import { verifyPassword, normalizePasswordInput } from "../utils/auth.js";
const [username, password] = process.argv.slice(2);
if (!username || password === undefined) {
  console.error("Использование: npm run check-password -- <login> <password>");
  process.exit(1);
}
try {
  const user = await prisma.user.findFirst({
    where: {
      username: {
        equals: username.trim(),
        mode: "insensitive"
      }
    },
    select: {
      username: true,
      passwordHash: true
    }
  });
  if (!user) {
    console.log("NO_USER");
    process.exit(1);
  }
  const ok = await verifyPassword(normalizePasswordInput(password), user.passwordHash);
  console.log(ok ? "PASSWORD_OK" : "PASSWORD_MISMATCH");
  process.exit(ok ? 0 : 2);
} catch (err) {
  console.error(`Ошибка проверки пароля: ${err.message}`);
  process.exitCode = 1;
} finally {
  await disconnectPrisma();
}
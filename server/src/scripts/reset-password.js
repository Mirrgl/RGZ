import { prisma, disconnectPrisma } from "../db/prisma.js";
import { generatePassword, hashPassword } from "../utils/auth.js";
import { sendCredentials } from "../utils/mailer.js";
function usage() {
  console.error("Использование: npm run reset-password -- <login> [newPassword] [--send-email]");
}
const args = process.argv.slice(2);
const shouldSendEmail = args.includes("--send-email");
const positional = args.filter(arg => !arg.startsWith("--"));
const [usernameArg, explicitPassword] = positional;
if (!usernameArg) {
  usage();
  process.exit(1);
}
try {
  const user = await prisma.user.findFirst({
    where: {
      username: {
        equals: usernameArg.trim(),
        mode: "insensitive"
      }
    },
    select: {
      id: true,
      username: true,
      email: true
    }
  });
  if (!user) {
    console.error(`Пользователь не найден: ${usernameArg}`);
    process.exit(1);
  }
  const password = explicitPassword || generatePassword();
  const passwordHash = await hashPassword(password);
  await prisma.user.update({
    where: {
      id: user.id
    },
    data: {
      passwordHash
    }
  });
  if (shouldSendEmail) {
    await sendCredentials(user.email, user.username, password);
    console.log(`Пароль сброшен и отправлен на ${user.email}`);
  } else {
    console.log(`Пароль сброшен для пользователя ${user.username}`);
    console.log(`Новый пароль: ${password}`);
  }
} catch (err) {
  console.error(`Ошибка сброса пароля: ${err.message}`);
  process.exitCode = 1;
} finally {
  await disconnectPrisma();
}
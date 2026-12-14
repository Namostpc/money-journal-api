import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (
  pw: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

export async function hashPassword(password: string): Promise<string> {
  // random 16 bytes everytimes call salt
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  // result hashing is store randomBytes and hash together as hex string
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(
    password,
    Buffer.from(saltHex, "hex"),
    expected.length,
  );
  // timingSafeEqual is used for comparing actual result and expected hash result. ( actual === expected)
  // if it equal pass.
  return timingSafeEqual(actual, expected);
}

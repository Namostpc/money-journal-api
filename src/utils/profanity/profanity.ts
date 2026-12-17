const words = ["fuck", "shit", "bitch", "เหี้ย", "สัส", "ควย", "เย็ด"];
const pattern = new RegExp(words.join("|"), "gi");

export const maskProfanity = (text: string) => text.replace(pattern, "***");
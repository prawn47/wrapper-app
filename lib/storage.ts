import fs from 'node:fs/promises';
import path from 'node:path';

export async function saveAvatar(file: File, userId: string) {
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadsDir, { recursive: true });
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/jpeg' ? 'jpg' : 'png';
  const filename = `${userId}-${Date.now()}.${extension}`;
  const target = path.join(uploadsDir, filename);
  await fs.writeFile(target, buffer);
  return `/uploads/${filename}`;
}

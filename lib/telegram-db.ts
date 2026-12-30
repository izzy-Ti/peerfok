import { query } from "./db";
import type { VerifiedTelegramUser } from "./telegram";

export async function upsertTelegramUser(
  tgUser: VerifiedTelegramUser,
): Promise<{ id: string; profileCompleted: boolean }> {
  const fullName = [tgUser.firstName, tgUser.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  const res = await query<{ id: string; profile_completed: boolean }>(
    `INSERT INTO users (
       telegram_id,
       telegram_username,
       telegram_photo_url,
       first_name,
       last_name,
       display_name,
       updated_at
     ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT (telegram_id) DO UPDATE SET
       telegram_username = EXCLUDED.telegram_username,
       telegram_photo_url = EXCLUDED.telegram_photo_url,
       first_name = EXCLUDED.first_name,
       last_name = EXCLUDED.last_name,
       updated_at = NOW()
     RETURNING id, profile_completed`,
    [
      tgUser.id.toString(),
      tgUser.username,
      tgUser.photoUrl,
      tgUser.firstName,
      tgUser.lastName,
      fullName || tgUser.firstName,
    ],
  );

  return {
    id: res.rows[0].id,
    profileCompleted: res.rows[0].profile_completed,
  };
}

export async function recordTelegramAuthReplay(
  hash: string,
  authDate: number,
): Promise<boolean> {
  const res = await query<{ hash: string }>(
    `INSERT INTO telegram_auth_replays (hash, auth_date)
     VALUES ($1, $2)
     ON CONFLICT (hash) DO NOTHING
     RETURNING hash`,
    [hash, authDate],
  );
  const cutoff = Math.floor(Date.now() / 1000) - 172_800;
  query(`DELETE FROM telegram_auth_replays WHERE auth_date < $1`, [cutoff]).catch(
    () => {},
  );
  return res.rows.length > 0;
}

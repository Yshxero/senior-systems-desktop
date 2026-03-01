import Database from '@tauri-apps/plugin-sql';

export interface SeniorRecord {
    id: number;
    last_name: string;
    first_name: string;
    middle_name: string;
    ext_name: string;
    birthday_month: string;
    birthday_day: string;
    birthday_year: string;
    sex: string;
    civil_status: string;
    cellphone_number: string;
    national_id: string;
    occupation: string;
    pension: string;
    created_at: string;
}

export type NewSeniorRecord = Omit<SeniorRecord, 'id' | 'created_at'>;

export async function getDatabase(): Promise<Database> {
    const db = await Database.load('sqlite:seniors1.db');

    await db.execute(`
    CREATE TABLE IF NOT EXISTS seniors (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      last_name       TEXT NOT NULL,
      first_name      TEXT NOT NULL,
      middle_name     TEXT DEFAULT '',
      ext_name        TEXT DEFAULT '',
      birthday_month  TEXT NOT NULL,
      birthday_day    TEXT NOT NULL,
      birthday_year   TEXT NOT NULL,
      sex             TEXT NOT NULL,
      civil_status    TEXT NOT NULL,
      cellphone_number TEXT DEFAULT '',
      national_id     TEXT DEFAULT '',
      occupation      TEXT DEFAULT '',
      pension         TEXT DEFAULT '',
      created_at      TEXT DEFAULT (datetime('now', 'localtime'))
    );
  `);

    try {
        await db.execute(`ALTER TABLE seniors ADD COLUMN pension TEXT DEFAULT ''`);
    } catch {
        // Column already exists
    }

    return db;
}

export async function insertSenior(
    db: Database,
    record: NewSeniorRecord
): Promise<number> {
    const result = await db.execute(
        `INSERT INTO seniors (
      last_name, first_name, middle_name, ext_name,
      birthday_month, birthday_day, birthday_year,
      sex, civil_status, cellphone_number, national_id, occupation, pension
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
            record.last_name,
            record.first_name,
            record.middle_name,
            record.ext_name,
            record.birthday_month,
            record.birthday_day,
            record.birthday_year,
            record.sex,
            record.civil_status,
            record.cellphone_number,
            record.national_id,
            record.occupation,
            record.pension,
        ]
    );

    return result.lastInsertId as number;
}

export async function getAllSeniors(
    db: Database
): Promise<SeniorRecord[]> {
    const rows = await db.select<SeniorRecord[]>(
        'SELECT * FROM seniors ORDER BY last_name ASC, first_name ASC'
    );
    return rows;
}

export async function searchSeniors(
    db: Database,
    query: string
): Promise<SeniorRecord[]> {
    const wildcard = `%${query}%`;
    const rows = await db.select<SeniorRecord[]>(
        `SELECT * FROM seniors
         WHERE last_name LIKE $1
            OR first_name LIKE $2
            OR middle_name LIKE $3
            OR cellphone_number LIKE $4
            OR national_id LIKE $5
            OR pension LIKE $6
         ORDER BY last_name ASC, first_name ASC`,
        [wildcard, wildcard, wildcard, wildcard, wildcard, wildcard]
    );
    return rows;
}

export async function deleteSenior(
    db: Database,
    id: number
): Promise<void> {
    await db.execute('DELETE FROM seniors WHERE id = $1', [id]);
}

export async function getRecordCount(
    db: Database
): Promise<number> {
    const result = await db.select<{ count: number }[]>(
        'SELECT COUNT(*) as count FROM seniors'
    );
    return result[0]?.count ?? 0;
}

export async function resetSeniorSequence(
    db: Database
): Promise<void> {
    const count = await getRecordCount(db);
    if (count === 0) {
        await db.execute(
            `DELETE FROM sqlite_sequence WHERE name = 'seniors'`
        );
    }
}

export async function getSeniorById(
    db: Database,
    id: number
): Promise<SeniorRecord | null> {
    const rows = await db.select<SeniorRecord[]>(
        'SELECT * FROM seniors WHERE id = $1',
        [id]
    );
    return rows.length > 0 ? rows[0] : null;
}

export async function seniorExists(
    db: Database,
    firstName: string,
    lastName: string
): Promise<boolean> {
    const rows = await db.select<{ count: number }[]>(
        `SELECT COUNT(*) as count FROM seniors
         WHERE LOWER(first_name) = LOWER($1) AND LOWER(last_name) = LOWER($2)`,
        [firstName.trim(), lastName.trim()]
    );
    return (rows[0]?.count ?? 0) > 0;
}

export async function getSeniorByName(
    db: Database,
    firstName: string,
    lastName: string
): Promise<SeniorRecord | null> {
    const rows = await db.select<SeniorRecord[]>(
        `SELECT * FROM seniors
         WHERE LOWER(first_name) = LOWER($1) AND LOWER(last_name) = LOWER($2)`,
        [firstName.trim(), lastName.trim()]
    );
    return rows.length > 0 ? rows[0] : null;
}

export async function updateSenior(
    db: Database,
    id: number,
    record: NewSeniorRecord
): Promise<void> {
    await db.execute(
        `UPDATE seniors SET
            last_name = $1,
            first_name = $2,
            middle_name = $3,
            ext_name = $4,
            birthday_month = $5,
            birthday_day = $6,
            birthday_year = $7,
            sex = $8,
            civil_status = $9,
            cellphone_number = $10,
            national_id = $11,
            occupation = $12,
            pension = $13
         WHERE id = $14`,
        [
            record.last_name,
            record.first_name,
            record.middle_name,
            record.ext_name,
            record.birthday_month,
            record.birthday_day,
            record.birthday_year,
            record.sex,
            record.civil_status,
            record.cellphone_number,
            record.national_id,
            record.occupation,
            record.pension,
            id,
        ]
    );
}

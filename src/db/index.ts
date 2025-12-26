import * as SQLite from 'expo-sqlite';
import { ITrack, CarrierType } from '../types';

const DB_NAME = 'mailtracker.db';

export const getDBConnection = async () => {
    return await SQLite.openDatabaseAsync(DB_NAME);
};

export const createTable = async (db: SQLite.SQLiteDatabase) => {
    const query = `
    CREATE TABLE IF NOT EXISTS tracks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tracking_code TEXT NOT NULL,
      name TEXT NOT NULL,
      carrier TEXT NOT NULL,
      is_pickup INTEGER NOT NULL DEFAULT 0,
      last_status TEXT,
      last_track TEXT,
      last_track_datetime TEXT
    );
  `;
    await db.execAsync(query);
};

export const saveTrack = async (db: SQLite.SQLiteDatabase, track: Omit<ITrack, 'id'>) => {
    const {
        tracking_code,
        name,
        carrier,
        is_pickup,
        last_status,
        last_track,
        last_track_datetime,
    } = track;

    const result = await db.runAsync(
        `INSERT INTO tracks (tracking_code, name, carrier, is_pickup, last_status, last_track, last_track_datetime)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            tracking_code,
            name,
            carrier,
            is_pickup ? 1 : 0,
            last_status || null,
            last_track || null,
            last_track_datetime || null,
        ]
    );
    return result.lastInsertRowId;
};

export const getTracks = async (db: SQLite.SQLiteDatabase): Promise<ITrack[]> => {
    const result = await db.getAllAsync<any>('SELECT * FROM tracks ORDER BY last_track_datetime DESC');

    return result.map((row) => ({
        id: row.id,
        tracking_code: row.tracking_code,
        name: row.name,
        carrier: row.carrier as CarrierType,
        is_pickup: !!row.is_pickup,
        last_status: row.last_status,
        last_track: row.last_track,
        last_track_datetime: row.last_track_datetime,
    }));
};

export const updateTrackInfo = async (
    db: SQLite.SQLiteDatabase,
    id: number,
    last_status: string,
    last_track: string,
    last_track_datetime: string
) => {
    await db.runAsync(
        `UPDATE tracks SET last_status = ?, last_track = ?, last_track_datetime = ? WHERE id = ?`,
        [last_status, last_track, last_track_datetime, id]
    );
};

export const deleteTrack = async (db: SQLite.SQLiteDatabase, id: number) => {
    await db.runAsync('DELETE FROM tracks WHERE id = ?', [id]);
};

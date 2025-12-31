import * as SQLite from "expo-sqlite";

export const db = SQLite.openDatabaseSync("medication_tracker.db");

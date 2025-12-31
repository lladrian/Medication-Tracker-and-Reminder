import { db } from "./connect";

export const initDB = () => {
  //   db.execSync(`
  //   DROP TABLE IF EXISTS medications;
  // `);
  //   db.execSync(`
  //   DROP TABLE IF EXISTS schedules;
  // `);
  //     db.execSync(`
  //   DROP TABLE IF EXISTS medication_logs;
  // `);
  db.getAllSync(`
    CREATE TABLE IF NOT EXISTS medications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      dosage TEXT,
      image_url TEXT,
      is_hide INTEGER DEFAULT 0,
      status TEXT,
      created_at TEXT
    );
  `);
  db.execSync(`
    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT,
      status TEXT,
      schedule_name TEXT,
      medicine TEXT DEFAULT '[]',
      recurring_days TEXT DEFAULT '[]',
      medication_reminder TEXT DEFAULT '[]' 
    );
  `);
  db.execSync(`
      CREATE TABLE IF NOT EXISTS medication_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        schedule_name TEXT,
        schedule_status TEXT,
        status TEXT,
        created_at TEXT,
        image_url TEXT DEFAULT '[]',
        medicine TEXT DEFAULT '[]',
        recurring_days TEXT DEFAULT '[]',
        medication_reminder TEXT DEFAULT '[]'
      );
  `);
  //  db.execSync(`
  //     CREATE TABLE IF NOT EXISTS medication_logs (
  //       id INTEGER PRIMARY KEY AUTOINCREMENT,
  //       status TEXT,
  //       image_url TEXT,
  //       schedule_id INTEGER,
  //       created_at TEXT,
  //       FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE SET NULL
  //     );
  // `);

  //   db.execSync(`
  //   INSERT INTO medication_logs (schedule_name, schedule_status, status, created_at, image_url, medicine, recurring_days, medication_reminder) 
  //   VALUES ('Test', 'Active', 'Completed', '2025-12-30 09:49:02', '["file:///data/user/0/host.exp.exponent/cache/ImagePicker/8c459644-88c5-4aea-aefa-9d3acccb6473.jpeg", "file:///data/user/0/host.exp.exponent/cache/ImagePicker/8c459644-88c5-4aea-aefa-9d3acccb6473.jpeg", "file:///data/user/0/host.exp.exponent/cache/ImagePicker/8c459644-88c5-4aea-aefa-9d3acccb6473.jpeg"]', '[1,2,3]', '["monday"]', '["22:00"]');
  // `);

  // "INSERT INTO medication_logs (status, image_url, created_at, schedule_id) VALUES (?, ?, ?, ?);"
  //   db.execSync(`
  //   ALTER TABLE medications ADD COLUMN recurring_days TEXT DEFAULT '[]';
  // `);
  //   db.execSync(`
  //   ALTER TABLE medications ADD COLUMN image_url TEXT;
  // `);
  // db.execSync(`
  // ALTER TABLE medications DROP COLUMN test;
  // `);
};

// schema
const getTableInfo = () => {
  return db.getAllSync("PRAGMA table_info(medications);");
};

//db list
const getDBList = () => {
  return db.getAllSync("PRAGMA database_list;");
};

//schema
const getSchema = () => {
  return db.getAllSync("PRAGMA main.table_info(medications);");
};

//table list
const getTableList = () => {
  return db.getAllSync("SELECT name FROM sqlite_master WHERE type='table';");
};

//schema table
const getSchemaTable = () => {
  return db.getAllSync("SELECT sql FROM sqlite_master WHERE type='table';");
};

//schema table
const getAllDataFromTable = () => {
    return db.getAllSync("SELECT * FROM medications;");
};

const getAllDataFromTable2 = () => {
    return db.getAllSync("SELECT * FROM schedules;");
};
const getAllDataFromTable3 = () => {
    return db.getAllSync("SELECT * FROM medication_logs;");
};

const delete_all_medication_log = () => {
  return db.getAllSync("DELETE FROM medication_logs;");
};

// delete_all_medication_log()
// console.log(getAllDataFromTable2());
// console.log(getAllDataFromTable2());
// console.log(getAllDataFromTable3());
// console.log(getSchema());
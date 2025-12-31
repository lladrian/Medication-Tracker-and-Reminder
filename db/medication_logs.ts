import { db } from "./connect";


export interface MedicationLogs {
  schedule_name: string;
  schedule_status: string;
  status: string;
  created_at: string;
  image_url: string[];
  medicine: number[];
  recurring_days: string[];
  medication_reminder: string[];
}


export const add_medication_log = (data: MedicationLogs) => {
  const recurringDaysJson = JSON.stringify(data.recurring_days || []);
  const medicationReminderJson = JSON.stringify(data.medication_reminder || []);
  const imageURLJson = JSON.stringify(data.image_url || []);
  const medicineJson = JSON.stringify(data.medicine || []);

  db.runSync(
    "INSERT INTO medication_logs (schedule_name, schedule_status, status, created_at, image_url, medicine, recurring_days, medication_reminder) VALUES (?, ?, ?, ?, ?, ?, ?, ?);",
    [data.schedule_name, data.schedule_status, data.status, data.created_at, imageURLJson, medicineJson, recurringDaysJson, medicationReminderJson]
  );
};

export const get_all_medication_log = () => {
  return db.getAllSync("SELECT * FROM medication_logs;");
};


export const delete_medication_log = (id: number) => {
  return db.runSync("DELETE FROM medication_logs WHERE id = ?;", [id]);
};


export const update_schedule_medication_log = (id: number, data: MedicationLogs) => {
  const recurringDaysJson = JSON.stringify(data.recurring_days || []);
  const medicationReminderJson = JSON.stringify(data.medication_reminder || []);
  const imageURLJson = JSON.stringify(data.image_url || []);
  const medicineJson = JSON.stringify(data.medicine || []);

  return db.runSync(
    "UPDATE medication_logs SET schedule_name = ?, schedule_status = ?, status = ?, image_url = ?, medicine = ?, recurring_days = ?, medication_reminder = ? WHERE id = ?;",
    [data.schedule_name, data.schedule_status, data.status, imageURLJson, medicineJson, recurringDaysJson, medicationReminderJson, id]
  );
};

export const delete_all_medication_log = () => {
  return db.getAllSync("DELETE FROM medication_logs;");
};
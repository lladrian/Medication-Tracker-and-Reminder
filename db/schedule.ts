import { db } from "./connect";


export interface Schedule {
  status: string;
  schedule_name: string;
  created_at: string;
  medicine: number[];
  recurring_days: string[];
  medication_reminder: string[];
}

 

export const add_schedule = (data: Schedule) => {
  // Convert arrays to JSON strings
  const recurringDaysJson = JSON.stringify(data.recurring_days || []);
  const medicationReminderJson = JSON.stringify(data.medication_reminder || []);
  // const imageURLJson = JSON.stringify(data.image_url || []);
  const medicineJson = JSON.stringify(data.medicine || []);
  
  db.runSync(
    "INSERT INTO schedules (schedule_name, status, created_at, medicine, recurring_days, medication_reminder) VALUES (?, ?, ?, ?, ?, ?);",
    [data.schedule_name, data.status, data.created_at, medicineJson, recurringDaysJson, medicationReminderJson]
  );
};

export const get_all_schedule = () => {
  return db.getAllSync("SELECT * FROM schedules;");
};

export const delete_schedule = (id: number) => {
  return db.runSync("DELETE FROM schedules WHERE id = ?;", [id]);
};


export const update_schedule = (id: number, data: Schedule) => {
  // Convert arrays to JSON strings
  const recurringDaysJson = JSON.stringify(data.recurring_days || []);
  const medicationReminderJson = JSON.stringify(data.medication_reminder || []);
  const medicineJson = JSON.stringify(data.medicine || []);

  return db.runSync(
    "UPDATE schedules SET status = ?, schedule_name = ?, medicine = ?, recurring_days = ?,  medication_reminder = ?  WHERE id = ?;",
    [data.status, data.schedule_name, medicineJson, recurringDaysJson, medicationReminderJson, id]
  );
};


export const delete_all_schedule = () => {
  return db.getAllSync("DELETE FROM schedules;");
};
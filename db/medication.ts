import { db } from "./connect";


export interface Medication {
  name: string;
  dosage: string;
  image_url: string;
  created_at: string;
  status: string;
}

const is_medication_used_in_schedule = (medication_id: string | number): boolean => {
  const result: { medicine: string }[] = db.getAllSync(`
    SELECT medicine FROM schedules
  `);
  
  const idNum = typeof medication_id === 'string' ? parseInt(medication_id) : medication_id;
  
  for (const row of result) {
    try {
      const medicineArray: number[] = JSON.parse(row.medicine || '[]');
      if (medicineArray.includes(idNum)) {
        return true;
      }
    } catch (e) {
      console.error('Error parsing medicine JSON:', e);
    }
  }
  
  return false;
};

export const add_medication = (data: Medication) => {
  
  db.runSync(
    "INSERT INTO medications (name, dosage, created_at, status, image_url) VALUES (?, ?, ?, ?, ?);",
    [data.name, data.dosage, data.created_at, data.status, data.image_url]
  );
};

export const get_all_medication = () => {
  return db.getAllSync("SELECT * FROM medications WHERE is_hide = 0;");
};

export const get_all_medication_for_logs = () => {
  return db.getAllSync("SELECT * FROM medications;");
};

export const delete_medication = (id: number) => {
  if(!is_medication_used_in_schedule(id)) {
    return db.runSync("DELETE FROM medications WHERE id = ?;", [id]);
  } 

  return db.runSync(
    "UPDATE medications SET is_hide = ? WHERE id = ?;",
    [1, id]
  );
};

export const update_medication = (id: number, data: Medication) => {
  return db.runSync(
    "UPDATE medications SET name = ?, dosage = ?, image_url = ?, status = ?  WHERE id = ?;",
    [data.name, data.dosage, data.image_url, data.status, id]
  );
};

export const delete_all_medication = () => {
  return db.getAllSync("DELETE FROM medications;");
};
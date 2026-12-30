import express from "express";
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("employees.db");
db.exec(`CREATE TABLE IF NOT EXISTS employees(
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  department TEXT NOT NULL, designation TEXT NOT NULL, salary REAL NOT NULL, joiningDate TEXT NOT NULL)`);

const app = express();
app.use(express.json());
const fields = ["name", "email", "department", "designation", "salary", "joiningDate"];
const values = (b = {}) => fields.map(f => String(b[f] ?? "").trim());
const invalid = v => v.some(x => !x) || !/^\S+@\S+\.\S+$/.test(v[1]) || !(Number(v[4]) > 0);

app.get("/api/employees", (req, res) =>
  res.json(db.prepare("SELECT * FROM employees ORDER BY id DESC").all()));

function save(req, res) {
  const v = values(req.body), id = req.params.id;
  if (invalid(v)) return res.status(400).json({ message: "Fill all fields with a valid email and salary." });
  try {
    if (id) {
      const r = db.prepare(`UPDATE employees SET ${fields.map(f => f + "=?")} WHERE id=?`).run(...v, id);
      if (!r.changes) return res.status(404).json({ message: "Employee not found." });
      return res.json({ message: "Employee updated." });
    }
    db.prepare(`INSERT INTO employees(${fields}) VALUES(?,?,?,?,?,?)`).run(...v);
    res.status(201).json({ message: "Employee added." });
  } catch (e) {
    const dup = e.message.includes("UNIQUE");
    res.status(dup ? 409 : 500).json({ message: dup ? "This email already exists." : "Could not save." });
  }
}
app.post("/api/employees", save);
app.put("/api/employees/:id", save);

app.delete("/api/employees/:id", (req, res) => {
  const r = db.prepare("DELETE FROM employees WHERE id=?").run(req.params.id);
  res.status(r.changes ? 200 : 404).json({ message: r.changes ? "Employee removed." : "Employee not found." });
});

app.listen(5000, () => console.log("API: http://localhost:5000"));

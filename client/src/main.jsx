import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const empty = { name: "", email: "", department: "", designation: "", salary: "", joiningDate: "" };
const labels = { name: "Name", email: "Email", department: "Department", designation: "Designation", salary: "Salary (₹)", joiningDate: "Joining date" };
const types = { email: "email", salary: "number", joiningDate: "date" };

async function api(path = "", method = "GET", body) {
  const r = await fetch("/api/employees" + path, {
    method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body)
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.message || "Server is not responding.");
  return data;
}

function App() {
  const [form, setForm] = useState(empty);
  const [list, setList] = useState([]);
  const [id, setId] = useState(null);
  const [msg, setMsg] = useState("");

  const load = () => api().then(setList).catch(e => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const reset = () => { setForm(empty); setId(null); };

  async function run(action) {
    try { const d = await action(); setMsg(d.message); await load(); return true; }
    catch (e) { setMsg(e.message); return false; }
  }
  async function submit(e) {
    e.preventDefault();
    if (await run(() => api(id ? "/" + id : "", id ? "PUT" : "POST", form))) reset();
  }

  return (
    <main>
      <div className="moon" />
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} className="petal" style={{ left: (i * 37) % 100 + "%", animationDelay: -i * 1.3 + "s", animationDuration: 10 + (i % 6) * 2 + "s" }} />
      ))}

      <h1>Corps Register</h1>
      <p>Enlist your warriors under the wisteria moon.</p>
      <form onSubmit={submit}>
        {Object.keys(empty).map(k => (
          <label key={k}>{labels[k]}
            <input required type={types[k] || "text"} min={k === "salary" ? 1 : undefined}
              value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
          </label>
        ))}
        <button>{id ? "Save changes" : "Add employee"}</button>
        {id && <button type="button" className="ghost" onClick={reset}>Cancel</button>}
      </form>
      <output>{msg}</output>
      <section>
        {!list.length && <p>No employees yet. Add the first one above.</p>}
        {list.map(x => (
          <article key={x.id}>
            <h2>{x.name}</h2>
            <span>{x.designation}, {x.department}<br />{x.email}<br />₹{x.salary}, joined {x.joiningDate}</span>
            <div>
              <button className="ghost" onClick={() => { setId(x.id); setForm(Object.fromEntries(Object.keys(empty).map(k => [k, x[k]]))); scrollTo(0, 0); }}>Edit</button>
              <button className="ghost" onClick={() => confirm("Delete " + x.name + "?") && run(() => api("/" + x.id, "DELETE"))}>Delete</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);

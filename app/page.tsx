"use client";
import { useState, useEffect } from "react";

interface Student {
  id: string;
  name: string;
  email: string;
  joinDate: string;
  status: "active" | "churned" | "trial";
  notes: string;
  tags: string[];
  lastActivity: string;
}

const uid = () => Math.random().toString(36).slice(2, 9);
const STORAGE_KEY = "student-crm-data";

const statusColors: Record<string, string> = {
  active: "bg-green-500/20 text-green-400",
  churned: "bg-red-500/20 text-red-400",
  trial: "bg-yellow-500/20 text-yellow-400",
};

export default function Home() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState({ name: "", email: "", status: "active" as Student["status"], notes: "", tags: "" });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setStudents(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (students.length > 0) localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  const save = () => {
    if (!form.name) return;
    const student: Student = {
      id: editing?.id || uid(),
      name: form.name,
      email: form.email,
      joinDate: editing?.joinDate || new Date().toISOString().split("T")[0],
      status: form.status,
      notes: form.notes,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      lastActivity: new Date().toISOString().split("T")[0],
    };
    if (editing) {
      setStudents(students.map((s) => (s.id === editing.id ? student : s)));
    } else {
      setStudents([student, ...students]);
    }
    setForm({ name: "", email: "", status: "active", notes: "", tags: "" });
    setShowForm(false);
    setEditing(null);
  };

  const edit = (s: Student) => {
    setForm({ name: s.name, email: s.email, status: s.status, notes: s.notes, tags: s.tags.join(", ") });
    setEditing(s);
    setShowForm(true);
  };

  const remove = (id: string) => {
    setStudents(students.filter((s) => s.id !== id));
  };

  const filtered = students.filter((s) => {
    if (filterStatus !== "all" && s.status !== filterStatus) return false;
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.email.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = {
    all: students.length,
    active: students.filter((s) => s.status === "active").length,
    trial: students.filter((s) => s.status === "trial").length,
    churned: students.filter((s) => s.status === "churned").length,
  };

  const exportCSV = () => {
    const header = "Name,Email,Status,Join Date,Tags,Notes\n";
    const rows = students.map((s) => `"${s.name}","${s.email}","${s.status}","${s.joinDate}","${s.tags.join(";")}","${s.notes}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "students.csv";
    a.click();
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">👥 Student CRM</h1>
          <p className="text-gray-400">Manage your Skool community members</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg text-sm">📥 Export CSV</button>
          <button onClick={() => { setShowForm(!showForm); setEditing(null); setForm({ name: "", email: "", status: "active", notes: "", tags: "" }); }} className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm">+ Add Student</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {(["all", "active", "trial", "churned"] as const).map((s) => (
          <button key={s} onClick={() => setFilterStatus(s)} className={`rounded-xl p-4 border text-left ${filterStatus === s ? "border-blue-500 bg-gray-900" : "border-gray-800 bg-gray-900/50"}`}>
            <div className="text-2xl font-bold">{counts[s]}</div>
            <div className="text-gray-400 text-sm capitalize">{s}</div>
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 mb-6">
          <h2 className="font-semibold mb-4">{editing ? "Edit Student" : "Add Student"}</h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-gray-800 rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-gray-800 rounded-lg px-3 py-2 text-sm" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Student["status"] })} className="bg-gray-800 rounded-lg px-3 py-2 text-sm">
              <option value="active">Active</option>
              <option value="trial">Trial</option>
              <option value="churned">Churned</option>
            </select>
            <input placeholder="Tags (comma-separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="bg-gray-800 rounded-lg px-3 py-2 text-sm" />
          </div>
          <textarea placeholder="Notes..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full bg-gray-800 rounded-lg px-3 py-2 text-sm mb-4 min-h-[60px]" />
          <div className="flex gap-2">
            <button onClick={save} className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm">Save</button>
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="bg-gray-700 px-4 py-2 rounded-lg text-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* Search */}
      <input type="text" placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-sm mb-4" />

      {/* Table */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 text-gray-400">
              <th className="text-left px-4 py-3">Name</th>
              <th className="text-left px-4 py-3">Email</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Joined</th>
              <th className="text-left px-4 py-3">Tags</th>
              <th className="text-right px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                <td className="px-4 py-3 font-medium">{s.name}</td>
                <td className="px-4 py-3 text-gray-400">{s.email}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs ${statusColors[s.status]}`}>{s.status}</span></td>
                <td className="px-4 py-3 text-gray-400">{s.joinDate}</td>
                <td className="px-4 py-3">{s.tags.map((t) => <span key={t} className="bg-gray-800 px-2 py-0.5 rounded text-xs mr-1">{t}</span>)}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => edit(s)} className="text-blue-400 hover:text-blue-300 mr-2">Edit</button>
                  <button onClick={() => remove(s.id)} className="text-red-400 hover:text-red-300">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No students found</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}

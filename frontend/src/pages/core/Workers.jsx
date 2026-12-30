import React, { useState, useMemo, useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import {
  Search,
  Plus,
  ExternalLink,
  Users,
  X,
  ChevronDown,
  Calendar,
  Clock,
  Info,
} from "lucide-react";

import api from "../../utils/api";

export default function Workers({ role }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [typeFilter, setTypeFilter] = useState("All Labour");
  const [isLoading, setIsLoading] = useState(true);

  const [workers, setWorkers] = useState([]);

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/workers");
      setWorkers(response.data);
    } catch (err) {
      console.error("Failed to fetch workers:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchNextWorkerId = async () => {
    try {
      const response = await api.get("/workers/next-id");
      setNewWorker((prev) => ({ ...prev, worker_id: response.data.nextId }));
    } catch (err) {
      console.error("Failed to fetch next worker ID:", err);
    }
  };

  const handleOpenAddModal = () => {
    fetchNextWorkerId();
    setShowAddModal(true);
  };

  const [newWorker, setNewWorker] = useState({
    name: "",
    worker_id: "",
    type: "Own",
    category: "Electrician",
    nationality: "Pakistani",
    salary: "",
    expiry: "",
    emirates_id: "",
    hr_allowance: "",
    da_allowance: "",
    wage_type: "Monthly",
    daily_wage: "",
    monthly_wage: "",
  });

  const filteredWorkers = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return workers.filter((w) => {
      const matchesSearch =
        (w.name || "").toLowerCase().includes(query) ||
        String(w.id ?? "").toLowerCase().includes(query) ||
        (w.worker_id || "").toLowerCase().includes(query) ||
        (w.category || "").toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === "All Status" || w.status === statusFilter;
      const matchesType =
        typeFilter === "All Labour" ||
        (typeFilter === "Own Labour"
          ? w.type === "Own"
          : w.type === "Outsourced");
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [workers, searchQuery, statusFilter, typeFilter]);

  const handleAddWorker = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...newWorker, status: "Available" };
      if (payload.wage_type === "Daily") {
        payload.monthly_wage = 0;
      } else {
        payload.daily_wage = 0;
      }
      delete payload.wage_type;

      await api.post("/workers", payload);
      setShowAddModal(false);
      fetchWorkers();
      setNewWorker({
        name: "",
        worker_id: "",
        type: "Own",
        category: "Electrician",
        nationality: "Pakistani",
        salary: "",
        expiry: "",
        emirates_id: "",
        hr_allowance: "",
        da_allowance: "",
        wage_type: "Monthly",
        daily_wage: "",
        monthly_wage: "",
      });
    } catch (err) {
      console.error("Failed to add worker:", err);
      alert("Failed to add worker. Please check the data.");
    }
  };

  return (
    <DashboardLayout role={role}>
      <div className="space-y-6">
        {/* --- ACTIONS BAR --- */}
        <div className="flex items-center gap-4 bg-white p-3 rounded-xl shadow-sm border border-slate-100">
          <div className="flex-1 flex items-center bg-slate-50 px-4 py-2 rounded-lg border border-slate-200 focus-within:border-brand-gold transition-all">
            <Search size={16} className="text-slate-400 mr-3" />
            <input
              type="text"
              placeholder="Search by name, ID, category..."
              className="bg-transparent border-none outline-none text-sm w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-[11px] font-bold text-slate-600 outline-none cursor-pointer"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All Status</option>
              <option>Deployed</option>
              <option>Available</option>
              <option>On Leave</option>
            </select>
            <button
              onClick={handleOpenAddModal}
              className="bg-brand-gold text-white px-4 py-2 rounded-lg text-[11px] font-bold flex items-center gap-2 hover:brightness-110 shadow-lg ml-2 transition-all cursor-pointer"
            >
              <Plus size={16} /> Add Worker
            </button>
          </div>
        </div>

        {/* --- TABLES --- */}
        <WorkerTableSection
          title="Own Labour"
          workers={filteredWorkers.filter((w) => w.type === "Own")}
          icon={Users}
          desc="Directly employed workers"
          onView={(w) => {
            setSelectedWorker(w);
            setShowViewModal(true);
          }}
        />

        {/* --- MODALS (Add & View) --- */}
        {showAddModal && (
          /* Modal logic same as before, ensuring Visa Expiry input and OT section match screenshot exactly */
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-y-auto max-h-[90vh] animate-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-50 flex justify-between items-center sticky top-0 bg-white z-10">
                <h3 className="text-lg font-bold text-slate-800">
                  Add New Worker
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-slate-100 rounded-full cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
              <form
                onSubmit={handleAddWorker}
                className="p-8 space-y-6 text-left"
              >
                <div className="grid grid-cols-2 gap-5">
                  <ModalInput
                    label="Full Name"
                    value={newWorker.name}
                    onChange={(e) =>
                      setNewWorker({ ...newWorker, name: e.target.value })
                    }
                    placeholder="Mohammed Al Hassan"
                  />
                  <ModalInput
                    label="Worker ID"
                    value={newWorker.worker_id}
                    disabled={true}
                    placeholder="W00X"
                  />
                  <ModalSelect
                    label="Labour Type"
                    value={newWorker.type}
                    onChange={(e) =>
                      setNewWorker({ ...newWorker, type: e.target.value })
                    }
                    options={["Own", "Outsourced"]}
                  />
                  <ModalSelectEditable
                    label="Category"
                    value={newWorker.category}
                    onChange={(val) =>
                      setNewWorker({ ...newWorker, category: val })
                    }
                    options={["Electrician", "Plumber", "Mason", "Foreman"]}
                  />
                  <ModalSelectEditable
                    label="Nationality"
                    value={newWorker.nationality}
                    onChange={(val) =>
                      setNewWorker({ ...newWorker, nationality: val })
                    }
                    options={["Pakistani", "Indian", "Filipino", "Egyptian"]}
                  />
                  <ModalInput
                    label="Basic Salary (AED)"
                    value={newWorker.salary}
                    onChange={(e) =>
                      setNewWorker({ ...newWorker, salary: e.target.value })
                    }
                    placeholder="2500"
                  />
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Visa Expiry
                    </label>
                    <input
                      type="date"
                      value={newWorker.expiry}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-gold text-sm"
                      onChange={(e) =>
                        setNewWorker({ ...newWorker, expiry: e.target.value })
                      }
                    />
                  </div>
                  <ModalInput
                    label="Emirates ID"
                    value={newWorker.emirates_id}
                    onChange={(e) =>
                      setNewWorker({
                        ...newWorker,
                        emirates_id: e.target.value,
                      })
                    }
                    placeholder="784-YYYY-XXXXXXX-X"
                  />
                </div>
                <div className="pt-4 space-y-4">
                  <h4 className="text-[10px] font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
                    <Info size={14} /> Allowances (AED)
                  </h4>
                  <div className="grid grid-cols-2 gap-5">
                    <ModalInput
                      label="HR Allowance"
                      value={newWorker.hr_allowance}
                      onChange={(e) =>
                        setNewWorker({
                          ...newWorker,
                          hr_allowance: e.target.value,
                        })
                      }
                      placeholder="e.g. 500"
                      optional={true}
                    />
                    <ModalInput
                      label="DA Allowance"
                      value={newWorker.da_allowance}
                      onChange={(e) =>
                        setNewWorker({
                          ...newWorker,
                          da_allowance: e.target.value,
                        })
                      }
                      placeholder="e.g. 200"
                      optional={true}
                    />
                  </div>
                </div>

                <div className="pt-4 space-y-4">
                  <h4 className="text-[10px] font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
                    <Calendar size={14} /> Wage Details (AED)
                  </h4>
                  <div className="grid grid-cols-2 gap-5">
                    <ModalSelect
                      label="Wage Type"
                      value={newWorker.wage_type}
                      onChange={(e) =>
                        setNewWorker({ ...newWorker, wage_type: e.target.value })
                      }
                      options={["Daily", "Monthly"]}
                    />
                    <ModalInput
                      label="Wage Amount"
                      value={newWorker.wage_type === "Daily" ? newWorker.daily_wage : newWorker.monthly_wage}
                      onChange={(e) =>
                        setNewWorker({
                          ...newWorker,
                          [newWorker.wage_type === "Daily" ? "daily_wage" : "monthly_wage"]: e.target.value,
                        })
                      }
                      placeholder="e.g. 3000"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-6">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-3 border border-slate-200 text-slate-500 rounded-xl font-bold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-brand-gold text-white rounded-xl font-bold text-xs shadow-lg cursor-pointer"
                  >
                    Save Worker Profile
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showViewModal && selectedWorker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-700">
                  Worker — {selectedWorker.name}
                </h3>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="p-2 hover:bg-slate-100 rounded-full cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-8 space-y-6">
                <div className="bg-brand-navy rounded-2xl p-6 text-center text-white relative overflow-hidden">
                  <div className="w-16 h-16 rounded-full bg-brand-gold mx-auto flex items-center justify-center text-xl font-bold mb-3 shadow-lg">
                    {(selectedWorker.name || "")
                      .split(" ")
                      .filter(Boolean)
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <h4 className="text-lg font-bold">{selectedWorker.name}</h4>
                  <p className="text-[10px] text-brand-gold font-medium mt-1 uppercase tracking-wider">
                    {selectedWorker.id} · {selectedWorker.category}
                  </p>
                  <div className="mt-4 inline-block bg-white/20 backdrop-blur-md px-4 py-1 rounded-full text-[10px] font-bold border border-white/20">
                    {selectedWorker.status}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <DetailBox
                    label="Nationality"
                    value={selectedWorker.nationality}
                  />
                  <DetailBox
                    label="Salary"
                    value={`AED ${selectedWorker.salary}`}
                  />
                  <DetailBox
                    label="HR Allowance"
                    value={`AED ${selectedWorker.hr_allowance || 0}`}
                  />
                  <DetailBox
                    label="DA Allowance"
                    value={`AED ${selectedWorker.da_allowance || 0}`}
                  />
                  <DetailBox
                    label="Daily Wage"
                    value={`AED ${selectedWorker.daily_wage || 0}`}
                  />
                  <DetailBox
                    label="Monthly Wage"
                    value={`AED ${selectedWorker.monthly_wage || 0}`}
                  />
                  <DetailBox label="Labour Type" value={selectedWorker.type} />
                  <DetailBox label="Status" value={selectedWorker.status} />
                  <DetailBox
                    label="Visa Expiry"
                    value={
                      selectedWorker.expiry
                        ? selectedWorker.expiry.split("T")[0]
                        : "N/A"
                    }
                  />
                  <DetailBox
                    label="Emirates ID"
                    value={selectedWorker.emirates_id}
                  />
                  <DetailBox
                    label="Client"
                    value={selectedWorker.client_name || "N/A"}
                  />
                  <DetailBox
                    label="Site"
                    value={selectedWorker.site || "N/A"}
                  />
                </div>
                <div className="flex justify-end pt-4">
                  <button
                    onClick={() => setShowViewModal(false)}
                    className="px-6 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

// --- TABLE SECTION COMPONENT ---
function WorkerTableSection({ title, workers, icon: Icon, desc, onView }) {
  if (workers.length === 0) return null;
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-8">
      <div className="p-5 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
        <div className="flex items-center gap-3">
          <Icon size={18} className="text-slate-400" />
          <h3 className="text-[13px] font-bold text-slate-800 uppercase tracking-wider">
            {title}
          </h3>
          <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full">
            {workers.length}
          </span>
        </div>
        <p className="text-[10px] text-slate-400 font-medium italic">{desc}</p>
      </div>
      <table className="w-full text-left">
        <thead className="bg-[#FAF9F6] text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
          <tr>
            <th className="px-6 py-4">Worker</th>
            <th className="px-6 py-4">Category</th>
            <th className="px-6 py-4">Labour Type</th>
            <th className="px-6 py-4">Nationality</th>
            <th className="px-6 py-4">Salary (AED)</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Visa Expiry</th>
            <th className="px-6 py-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 text-[11px]">
          {workers.map((w, i) => (
            <tr key={i} className="hover:bg-slate-50/30 transition-colors">
              <td className="px-6 py-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-navy flex items-center justify-center text-white font-bold text-[10px] uppercase">
                  {(w.name || "")
                    .split(" ")
                    .filter(Boolean)
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-slate-800">{w.name}</span>
                  <span className="text-[9px] text-slate-400">
                    {w.worker_id}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4 text-slate-500">{w.category}</td>
              <td className="px-6 py-4">
                <span
                  className={`px-2 py-0.5 rounded font-bold border text-[9px] uppercase ${w.type === "Own" ? "bg-slate-100 text-slate-600 border-slate-200" : "bg-amber-50 text-amber-600 border-amber-100"}`}
                >
                  {w.type}
                </span>
              </td>
              <td className="px-6 py-4 text-slate-500">{w.nationality}</td>
              <td className="px-6 py-4 font-bold text-slate-700">{w.salary}</td>
              <td className="px-6 py-4">
                <span
                  className={`px-2 py-1 rounded text-[10px] font-bold border ${w.status === "Deployed" ? "bg-blue-50 text-blue-600" : w.status === "Available" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
                >
                  {w.status}
                </span>
              </td>
              <td
                className={`px-6 py-4 font-mono font-bold ${new Date(w.expiry) < new Date() ? "text-red-500" : "text-slate-500"}`}
              >
                {w.expiry ? w.expiry.split("T")[0] : "N/A"}
              </td>
              <td className="px-6 py-4 text-right">
                <button
                  onClick={() => onView(w)}
                  className="text-[11px] font-bold text-slate-500 border border-slate-200 px-4 py-1.5 rounded-lg hover:bg-brand-navy hover:text-white transition-all cursor-pointer"
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- HELPERS ---
function ModalInput({ label, value, onChange, placeholder, disabled, optional }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          {label}
        </label>
        {optional && (
          <span className="text-[9px] font-medium text-slate-300 italic">Optional</span>
        )}
      </div>
      <input
        disabled={disabled}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-gold text-sm ${disabled ? "bg-slate-100 cursor-not-allowed text-slate-400" : ""}`}
      />
    </div>
  );
}

function ModalSelect({ label, value, onChange, options }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-gold text-sm appearance-none cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt}>{opt}</option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
      </div>
    </div>
  );
}

function ModalSelectEditable({ label, value, onChange, options }) {
  const listId = `list-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
        {label}
      </label>
      <div className="relative">
        <input
          list={listId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-gold text-sm transition-all"
          placeholder={`Select or type ${label.toLowerCase()}...`}
        />
        <datalist id={listId}>
          {options.map((opt) => (
            <option key={opt} value={opt} />
          ))}
        </datalist>
      </div>
    </div>
  );
}

function DetailBox({ label, value }) {
  return (
    <div className="bg-[#FAF9F6] p-3 rounded-xl border border-slate-100">
      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
        {label}
      </p>
      <p className="text-xs font-bold text-slate-700">{value}</p>
    </div>
  );
}

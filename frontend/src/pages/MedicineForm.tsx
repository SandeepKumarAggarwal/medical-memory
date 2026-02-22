import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { createMedicine, getMember, type Member } from "../api/client";
import ImageUploader from "../components/ImageUploader";

export default function MedicineForm() {
  const { id: memberId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [member, setMember] = useState<Member | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    dosage: "",
    frequency: "",
    reason: "",
    startDate: "",
    endDate: "",
    status: "current",
    prescribedBy: "",
    notes: "",
  });

  useEffect(() => {
    if (memberId) getMember(memberId).then(setMember);
  }, [memberId]);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId || !member) return;
    setSaving(true);
    await createMedicine(
      {
        memberId,
        memberName: member.name,
        ...form,
        status: form.status as "current" | "past",
      },
      images
    );
    navigate(`/member/${memberId}`);
  };

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link
          to={`/member/${memberId}`}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Add Medicine</h1>
        {member && (
          <span className="text-sm text-gray-500">for {member.name}</span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <Field label="Medicine Name *" required>
            <input
              required
              value={form.name}
              onChange={set("name")}
              placeholder="e.g. Paracetamol"
              className={inputClass}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Dosage">
              <input
                value={form.dosage}
                onChange={set("dosage")}
                placeholder="e.g. 500mg"
                className={inputClass}
              />
            </Field>
            <Field label="Frequency">
              <input
                value={form.frequency}
                onChange={set("frequency")}
                placeholder="e.g. Twice daily"
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Status">
            <select
              value={form.status}
              onChange={set("status")}
              className={inputClass}
            >
              <option value="current">Current</option>
              <option value="past">Past</option>
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start Date">
              <input
                type="date"
                value={form.startDate}
                onChange={set("startDate")}
                className={inputClass}
              />
            </Field>
            <Field label="End Date">
              <input
                type="date"
                value={form.endDate}
                onChange={set("endDate")}
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Reason / Condition">
            <input
              value={form.reason}
              onChange={set("reason")}
              placeholder="e.g. Fever, Hypertension"
              className={inputClass}
            />
          </Field>
          <Field label="Prescribed By">
            <input
              value={form.prescribedBy}
              onChange={set("prescribedBy")}
              placeholder="e.g. Dr. Sharma"
              className={inputClass}
            />
          </Field>
          <Field label="Notes">
            <textarea
              value={form.notes}
              onChange={set("notes")}
              rows={2}
              placeholder="Any additional notes..."
              className={inputClass}
            />
          </Field>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm font-medium text-gray-700 mb-3">
            Upload Images (prescription / medicine label)
          </p>
          <ImageUploader onFilesChange={setImages} />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium shadow-sm"
        >
          <Save size={16} />
          {saving ? "Saving..." : "Save Medicine"}
        </button>
      </form>
    </div>
  );
}

const inputClass =
  "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

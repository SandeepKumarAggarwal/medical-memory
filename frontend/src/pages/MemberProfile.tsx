import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Pill,
  Stethoscope,
  Plus,
  User,
} from "lucide-react";
import {
  getMember,
  getMedicines,
  getVisits,
  type Member,
  type Medicine,
  type Visit,
} from "../api/client";
import MedicineCard from "../components/MedicineCard";
import VisitCard from "../components/VisitCard";

type Tab = "medicines" | "visits";

function calcAge(dob: string) {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export default function MemberProfile() {
  const { id } = useParams<{ id: string }>();
  const [member, setMember] = useState<Member | null>(null);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [tab, setTab] = useState<Tab>("medicines");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([getMember(id), getMedicines(id), getVisits(id)]).then(
      ([m, meds, vis]) => {
        setMember(m);
        setMedicines(meds);
        setVisits(vis);
        setLoading(false);
      }
    );
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!member) return <p>Member not found.</p>;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          to="/"
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow">
            {member.name[0]}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{member.name}</h1>
            <p className="text-sm text-gray-500">
              {member.relationship} · {calcAge(member.dateOfBirth)} years old
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-5 w-fit">
        <button
          onClick={() => setTab("medicines")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            tab === "medicines"
              ? "bg-white shadow text-blue-700"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <Pill size={15} /> Medicines ({medicines.length})
        </button>
        <button
          onClick={() => setTab("visits")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            tab === "visits"
              ? "bg-white shadow text-blue-700"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <Stethoscope size={15} /> Doctor Visits ({visits.length})
        </button>
      </div>

      {/* Add button */}
      <div className="flex justify-end mb-4">
        <Link
          to={
            tab === "medicines"
              ? `/member/${id}/add-medicine`
              : `/member/${id}/add-visit`
          }
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm"
        >
          <Plus size={16} />
          Add {tab === "medicines" ? "Medicine" : "Visit"}
        </Link>
      </div>

      {/* Content */}
      {tab === "medicines" && (
        <div className="space-y-3">
          {medicines.length === 0 ? (
            <EmptyState
              icon={<Pill size={28} className="text-gray-300" />}
              text="No medicines recorded yet."
            />
          ) : (
            medicines.map((m) => (
              <MedicineCard
                key={m.id}
                medicine={m}
                onDeleted={(deletedId) =>
                  setMedicines((prev) => prev.filter((x) => x.id !== deletedId))
                }
              />
            ))
          )}
        </div>
      )}

      {tab === "visits" && (
        <div className="space-y-3">
          {visits.length === 0 ? (
            <EmptyState
              icon={<Stethoscope size={28} className="text-gray-300" />}
              text="No doctor visits recorded yet."
            />
          ) : (
            visits.map((v) => (
              <VisitCard
                key={v.id}
                visit={v}
                onDeleted={(deletedId) =>
                  setVisits((prev) => prev.filter((x) => x.id !== deletedId))
                }
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="bg-white rounded-xl border border-dashed border-gray-200 p-10 text-center">
      <div className="flex justify-center mb-3">{icon}</div>
      <p className="text-gray-400 text-sm">{text}</p>
    </div>
  );
}

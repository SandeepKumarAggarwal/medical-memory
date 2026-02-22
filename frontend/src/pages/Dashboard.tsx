import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  Pill,
  Stethoscope,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { getMembers, getMedicines, getVisits, initData, type Member } from "../api/client";

function calcAge(dob: string) {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export default function Dashboard() {
  const [members, setMembers] = useState<Member[]>([]);
  const [medCounts, setMedCounts] = useState<Record<string, number>>({});
  const [lastVisit, setLastVisit] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const ms = await getMembers();
      setMembers(ms);
      const allMeds = await getMedicines();
      const allVisits = await getVisits();

      const counts: Record<string, number> = {};
      const visits: Record<string, string> = {};
      ms.forEach((m) => {
        counts[m.id] = allMeds.filter(
          (med) => med.memberId === m.id && med.status === "current"
        ).length;
        const memberVisits = allVisits
          .filter((v) => v.memberId === m.id)
          .sort((a, b) => b.visitDate.localeCompare(a.visitDate));
        if (memberVisits.length) visits[m.id] = memberVisits[0].visitDate;
      });
      setMedCounts(counts);
      setLastVisit(visits);
    } catch {
      // ES might not be ready yet
    } finally {
      setLoading(false);
    }
  };

  const handleInit = async () => {
    setInitializing(true);
    await initData();
    setInitializing(false);
    load();
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Family Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Medical memory for the Aggarwal family</p>
        </div>
        {members.length === 0 && (
          <button
            onClick={handleInit}
            disabled={initializing}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
          >
            <RefreshCw size={16} className={initializing ? "animate-spin" : ""} />
            Initialize Data
          </button>
        )}
      </div>

      {members.length === 0 ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
          <Heart className="mx-auto text-amber-400 mb-3" size={32} />
          <p className="text-amber-800 font-medium">No family members found.</p>
          <p className="text-amber-600 text-sm mt-1">
            Click "Initialize Data" to set up the family profiles.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {members.map((member) => (
            <Link
              key={member.id}
              to={`/member/${member.id}`}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all group p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow">
                    {member.name[0]}
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900 leading-tight">
                      {member.name}
                    </h2>
                    <p className="text-xs text-gray-500">
                      {member.relationship} · {calcAge(member.dateOfBirth)} yrs
                    </p>
                  </div>
                </div>
                <ChevronRight
                  size={18}
                  className="text-gray-300 group-hover:text-blue-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-green-50 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-green-700">
                    <Pill size={14} />
                    <span className="text-xs font-medium">Current Meds</span>
                  </div>
                  <p className="text-2xl font-bold text-green-700 mt-1">
                    {medCounts[member.id] ?? 0}
                  </p>
                </div>
                <div className="bg-blue-50 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-blue-700">
                    <Stethoscope size={14} />
                    <span className="text-xs font-medium">Last Visit</span>
                  </div>
                  <p className="text-sm font-medium text-blue-700 mt-1">
                    {lastVisit[member.id] ?? "—"}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

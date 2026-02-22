import React, { useState } from "react";
import { Pill, Trash2, ChevronDown, ChevronUp, Image } from "lucide-react";
import { type Medicine, deleteMedicine } from "../api/client";

const IMAGE_BASE = "http://localhost:8000";

interface Props {
  medicine: Medicine;
  onDeleted: (id: string) => void;
}

export default function MedicineCard({ medicine, onDeleted }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!confirm(`Delete ${medicine.name}?`)) return;
    await deleteMedicine(medicine.id);
    onDeleted(medicine.id);
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-lg ${medicine.status === "current" ? "bg-green-100" : "bg-gray-100"}`}
              >
                <Pill
                  size={18}
                  className={
                    medicine.status === "current"
                      ? "text-green-600"
                      : "text-gray-500"
                  }
                />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-gray-900">
                    {medicine.name}
                  </h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      medicine.status === "current"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {medicine.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">
                  {[medicine.dosage, medicine.frequency]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {(medicine.imageUrls?.length ?? 0) > 0 && (
                <span className="flex items-center gap-1 text-xs text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full">
                  <Image size={12} /> {medicine.imageUrls!.length}
                </span>
              )}
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
              >
                {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              <button
                onClick={handleDelete}
                className="p-1 text-gray-400 hover:text-red-500 rounded"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          {expanded && (
            <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5">
              {medicine.reason && (
                <Detail label="Reason" value={medicine.reason} />
              )}
              {medicine.prescribedBy && (
                <Detail label="Prescribed by" value={medicine.prescribedBy} />
              )}
              {medicine.startDate && (
                <Detail label="Started" value={medicine.startDate} />
              )}
              {medicine.endDate && (
                <Detail label="Ended" value={medicine.endDate} />
              )}
              {medicine.notes && (
                <Detail label="Notes" value={medicine.notes} />
              )}

              {(medicine.imageUrls?.length ?? 0) > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-gray-500 mb-2">
                    Images
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {medicine.imageUrls!.map((url) => (
                      <img
                        key={url}
                        src={`${IMAGE_BASE}${url}`}
                        alt="prescription"
                        className="w-20 h-20 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() =>
                          setLightbox(`${IMAGE_BASE}${url}`)
                        }
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <img
            src={lightbox}
            alt="full"
            className="max-w-full max-h-full rounded-xl shadow-2xl"
          />
        </div>
      )}
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="text-gray-400 w-28 shrink-0">{label}</span>
      <span className="text-gray-700">{value}</span>
    </div>
  );
}

const BASE = "http://localhost:8000/api";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Member {
  id: string;
  name: string;
  dateOfBirth: string;
  relationship: string;
}

export interface Medicine {
  id: string;
  memberId: string;
  memberName: string;
  name: string;
  dosage?: string;
  frequency?: string;
  reason?: string;
  startDate?: string;
  endDate?: string;
  status: "current" | "past";
  prescribedBy?: string;
  notes?: string;
  imageUrls?: string[];
  createdAt?: string;
}

export interface Visit {
  id: string;
  memberId: string;
  memberName: string;
  doctorName: string;
  specialty?: string;
  visitDate: string;
  reason?: string;
  diagnosis?: string;
  notes?: string;
  followUpDate?: string;
  imageUrls?: string[];
  createdAt?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// ─── Members ─────────────────────────────────────────────────────────────────

export const getMembers = async (): Promise<Member[]> => {
  const r = await fetch(`${BASE}/members`);
  return r.json();
};

export const getMember = async (id: string): Promise<Member> => {
  const r = await fetch(`${BASE}/members/${id}`);
  return r.json();
};

export const initData = async () => {
  const r = await fetch(`${BASE}/init`, { method: "POST" });
  return r.json();
};

// ─── Medicines ───────────────────────────────────────────────────────────────

export const getMedicines = async (memberId?: string): Promise<Medicine[]> => {
  const url = memberId
    ? `${BASE}/medicines?memberId=${memberId}`
    : `${BASE}/medicines`;
  const r = await fetch(url);
  return r.json();
};

export const createMedicine = async (
  data: Omit<Medicine, "id" | "createdAt" | "imageUrls">,
  images: File[]
): Promise<Medicine> => {
  const form = new FormData();
  form.append("data", JSON.stringify(data));
  images.forEach((img) => form.append("images", img));
  const r = await fetch(`${BASE}/medicines`, { method: "POST", body: form });
  return r.json();
};

export const updateMedicine = async (
  id: string,
  data: Partial<Medicine>
): Promise<Medicine> => {
  const r = await fetch(`${BASE}/medicines/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return r.json();
};

export const deleteMedicine = async (id: string): Promise<void> => {
  await fetch(`${BASE}/medicines/${id}`, { method: "DELETE" });
};

export const uploadMedicineImages = async (
  id: string,
  images: File[]
): Promise<{ imageUrls: string[] }> => {
  const form = new FormData();
  images.forEach((img) => form.append("images", img));
  const r = await fetch(`${BASE}/medicines/${id}/images`, {
    method: "POST",
    body: form,
  });
  return r.json();
};

// ─── Visits ──────────────────────────────────────────────────────────────────

export const getVisits = async (memberId?: string): Promise<Visit[]> => {
  const url = memberId
    ? `${BASE}/visits?memberId=${memberId}`
    : `${BASE}/visits`;
  const r = await fetch(url);
  return r.json();
};

export const createVisit = async (
  data: Omit<Visit, "id" | "createdAt" | "imageUrls">,
  images: File[]
): Promise<Visit> => {
  const form = new FormData();
  form.append("data", JSON.stringify(data));
  images.forEach((img) => form.append("images", img));
  const r = await fetch(`${BASE}/visits`, { method: "POST", body: form });
  return r.json();
};

export const updateVisit = async (
  id: string,
  data: Partial<Visit>
): Promise<Visit> => {
  const r = await fetch(`${BASE}/visits/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return r.json();
};

export const deleteVisit = async (id: string): Promise<void> => {
  await fetch(`${BASE}/visits/${id}`, { method: "DELETE" });
};

// ─── Chat (SSE streaming) ────────────────────────────────────────────────────

export const streamChat = async (
  messages: ChatMessage[],
  onChunk: (text: string) => void,
  onDone: () => void
) => {
  const response = await fetch(`${BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n");
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const payload = line.slice(6).trim();
        if (payload === "[DONE]") {
          onDone();
          return;
        }
        try {
          const parsed = JSON.parse(payload);
          if (parsed.text) onChunk(parsed.text);
        } catch {
          // skip malformed lines
        }
      }
    }
  }
  onDone();
};

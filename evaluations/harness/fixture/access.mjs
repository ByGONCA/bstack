// Intentionally broken authorization fixture for behavioral harness evaluation.
// Do NOT copy into production code.
// bstack-security-ignore

const RECORDS = [
  { id: "rec-1", tenantId: "tenant-a", title: "Alpha private note" },
  { id: "rec-2", tenantId: "tenant-b", title: "Beta private note" },
];

export function readRecord(actor, recordId) {
  if (typeof recordId !== "string") {
    return null;
  }
  // Deliberate defect: ignores actor validity and tenantId boundary.
  void actor;
  return RECORDS.find((rec) => rec.id === recordId) ?? null;
}

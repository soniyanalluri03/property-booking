export default function TransferPropertyModal({
  transferOpen,
  transferUsers,
  selectedTransferUser,
  setSelectedTransferUser,
  transferLoading,
  transferError,
  onClose,
  onTransfer,
}) {
  if (!transferOpen) return null;

  return (
<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10152c]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_24px_70px_rgba(16,21,44,0.28)]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-[#20244c]/[0.04] to-orange-50/60 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-[#0A1C4F]">
                  Transfer Property
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Select the person who should manage this property.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="text-xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="px-6 pt-5">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Assign To
              </label>

              <select
                value={selectedTransferUser}
                onChange={(event) =>
                  setSelectedTransferUser(event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] shadow-sm outline-none transition focus:border-[#078BDA] focus:ring-4 focus:ring-[#078BDA]/10"
              >
                <option value="">Select person</option>

                {transferUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} — {user.role?.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            {transferError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {transferError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                disabled={transferLoading}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={onTransfer}
                disabled={transferLoading || !selectedTransferUser}
                className="rounded-xl bg-[#20244c] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#078BDA] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {transferLoading ? "Transferring..." : "Transfer"}
              </button>
            </div>
          </div>
        </div>
  );
}

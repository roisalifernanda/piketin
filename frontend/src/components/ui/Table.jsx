export default function Table({ columns, children, emptyMessage = 'Belum ada data.' }) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border-3 border-main-deep bg-main-light shadow-[4px_4px_0_0_#140B2E]">
      <table className="w-full border-collapse text-left text-sm text-paper">
        <thead>
          <tr className="border-b-2 border-main-deep bg-second text-ink">
            {columns.map((col) => (
              <th key={col} className="whitespace-nowrap px-4 py-3 font-display font-extrabold">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-main-deep/60">
          {children || (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-paper/65">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

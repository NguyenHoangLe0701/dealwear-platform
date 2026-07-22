/**
 * Reusable data Table with header, rows, empty state.
 * Professional styling with better contrast and hover states.
 */
export default function Table({ columns, data, onRowClick, emptyMessage = 'Không có dữ liệu' }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-surface-700/40">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b border-surface-700/40 bg-surface-800/60">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3.5 text-xs font-semibold text-surface-400 uppercase tracking-wider whitespace-nowrap ${col.className || ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-700/25">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-surface-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr
                key={row.id || Object.values(row).join('-')}
                onClick={() => onRowClick?.(row)}
                className={`
                  bg-transparent hover:bg-surface-700/30 transition-colors duration-150
                  ${onRowClick ? 'cursor-pointer' : ''}
                `}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3.5 whitespace-nowrap ${col.cellClassName || ''}`}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

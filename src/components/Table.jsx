export default function Table({ columns, data, onEdit, onDelete }) {
  if (data.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="inline-block p-8 glass-card rounded-3xl">
          <div className="text-8xl mb-6 animate-bounce">📋</div>
          <p className="text-2xl font-semibold text-gray-700">No data available</p>
          <p className="text-gray-500 mt-2">Add new records to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-white/30 shadow-2xl">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider"
                >
                  {column.label}
                </th>
              ))}
              <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white/95 backdrop-blur-sm divide-y divide-gray-200">
            {data.map((row) => (
              <tr key={row[Object.keys(row)[0]]} className="hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 transition-all duration-200 group">
                {columns.map((column) => (
                  <td key={column.key} className="px-6 py-4 text-sm text-gray-800 font-medium">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
                <td className="px-6 py-4 text-right text-sm">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => onEdit(row)}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 font-semibold"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => onDelete(row[Object.keys(row)[0]])}
                      className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg hover:from-red-600 hover:to-pink-600 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 font-semibold"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React from 'react';

type Column<T> = { key: string; title: string; render?: (row: T) => React.ReactNode };

type Props<T> = {
  columns: Column<T>[];
  data: T[];
  rowKey?: (row: T) => string;
};

export function DataTable<T>({ columns, data, rowKey }: Props<T>) {
  return (
    <div className="rounded-lg border bg-card overflow-x-auto">
      <table className="w-full table-auto">
        <thead>
          <tr>
            {columns.map(c => <th key={c.key} className="text-left px-4 py-2 text-sm font-medium text-muted-foreground">{c.title}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowKey ? rowKey(row) : (row as any).id} className="border-t">
              {columns.map(c => (
                <td key={c.key} className="px-4 py-3 align-top text-sm">{c.render ? c.render(row) : (row as any)[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;

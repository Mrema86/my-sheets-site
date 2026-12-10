'use client';

import { useEffect, useState } from 'react';

export default function Home() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/sheets')
      .then((res) => res.json())
      .then((json) => {
        if (json.error) throw new Error(json.error);
        setData(json.data || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>Загрузка данных из Google Таблиц...</div>;
  if (error) return <div style={{ padding: '20px', color: 'red', fontFamily: 'sans-serif' }}>Ошибка: {error}</div>;
  if (!data || data.length === 0) return <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>Данные не найдены.</div>;

  // Первая строка массива — это заголовки
  const headers = data[0];
  // Остальные строки — это данные
  const rows = data.slice(1);

  return (
    <main style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1 style={{ marginBottom: '20px' }}>Данные из Google Таблицы</h1>
      
      <div style={{ overflowX: 'auto', border: '1px solid #ddd', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          
          {/* Заголовок таблицы */}
          <thead style={{ backgroundColor: '#f4f7f6', borderBottom: '2px solid #ddd' }}>
            <tr>
              {headers.map((header, index) => (
                <th key={index} style={{ padding: '12px 15px', fontWeight: 'bold', color: '#333', whiteSpace: 'nowrap' }}>
                  {header || '-'}
                </th>
              ))}
            </tr>
          </thead>
          
          {/* Тело таблицы */}
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} style={{ borderBottom: '1px solid #eee', backgroundColor: rowIndex % 2 === 0 ? '#fff' : '#fafafa' }}>
                {headers.map((_, colIndex) => (
                  <td key={colIndex} style={{ padding: '10px 15px', color: '#555' }}>
                    {row[colIndex] || ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          
        </table>
      </div>
      
      <div style={{ marginTop: '20px', color: '#888', fontSize: '14px' }}>
        Всего строк: {rows.length}
      </div>
    </main>
  );
}
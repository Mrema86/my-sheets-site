'use client';

import { useEffect, useState } from 'react';

export default function Home() {
  const [availableSheets, setAvailableSheets] = useState([]);
  const [activeSheet, setActiveSheet] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. При загрузке страницы получаем список всех листов
  useEffect(() => {
    fetch('/api/sheets')
      .then(res => res.json())
      .then(json => {
        if (json.sheets && json.sheets.length > 0) {
          setAvailableSheets(json.sheets);
          setActiveSheet(json.sheets[0]);
        } else {
          setError('Не удалось загрузить список листов');
          setLoading(false);
        }
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // 2. Когда выбран активный лист, загружаем его данные
  useEffect(() => {
    if (!activeSheet) return;
    
    setLoading(true);
    setError(null);
    
    fetch(`/api/sheets/${encodeURIComponent(activeSheet)}`)
      .then(res => res.json())
      .then(json => {
        if (json.error) throw new Error(json.error);
        setData(json.data || []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [activeSheet]);

  if (error) return <div style={{ padding: '40px', color: 'red' }}>Ошибка: {error}</div>;

  // 3. Отрисовка таблицы
  const renderTable = () => {
    if (loading) return <div style={{ padding: '20px' }}>Загрузка данных...</div>;
    if (data.length === 0) return <div style={{ padding: '20px' }}>На этом листе нет данных.</div>;

    const headers = data[0];
    const rows = data.slice(1);

    return (
      <div style={{ overflowX: 'auto', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: 'white', maxHeight: '75vh', overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px', fontFamily: 'Arial, sans-serif' }}>
          <thead style={{ backgroundColor: '#f0f0f0', position: 'sticky', top: 0, zIndex: 1 }}>
            <tr>
              {headers.map((header, index) => (
                <th key={index} style={{ 
                  padding: '10px', 
                  fontWeight: 'bold', 
                  border: '1px solid #ccc', 
                  whiteSpace: 'nowrap',
                  backgroundColor: '#f0f0f0'
                }}>
                  {header || '-'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} style={{ backgroundColor: rowIndex % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                {headers.map((_, colIndex) => (
                  <td key={colIndex} style={{ 
                    padding: '8px 10px', 
                    border: '1px solid #ccc', 
                    verticalAlign: 'top'
                  }}>
                    {row[colIndex] || ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <main style={{ padding: '20px', fontFamily: 'sans-serif', backgroundColor: '#f9fafb', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Панель навигации по листам */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {availableSheets.map(sheetName => (
          <button
            key={sheetName}
            onClick={() => setActiveSheet(sheetName)}
            style={{
              padding: '8px 14px',
              border: '1px solid #1a73e8',
              borderRadius: '4px',
              backgroundColor: activeSheet === sheetName ? '#1a73e8' : '#e8f0fe',
              color: activeSheet === sheetName ? 'white' : '#1a73e8',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '13px',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap'
            }}
          >
            {sheetName}
          </button>
        ))}
      </div>

      {/* Блок с таблицей */}
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h2 style={{ marginTop: 0, marginBottom: '15px', color: '#111827', fontSize: '20px' }}>{activeSheet || 'Выберите лист'}</h2>
        {renderTable()}
      </div>
    </main>
  );
}
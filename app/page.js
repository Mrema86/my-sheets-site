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
          setActiveSheet(json.sheets[0]); // Выбираем первый лист по умолчанию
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

  // Рендеринг таблицы (аналогично тому, что мы делали ранее)
  const renderTable = () => {
    if (loading) return <div style={{ padding: '20px' }}>Загрузка данных...</div>;
    if (data.length === 0) return <div style={{ padding: '20px' }}>На этом листе нет данных.</div>;

    const headers = data[0];
    const rows = data.slice(1);

    return (
      <div style={{ overflowX: 'auto', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: 'white' }}>
          <thead style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #e5e7eb' }}>
            <tr>
              {headers.map((header, index) => (
                <th key={index} style={{ padding: '12px 16px', fontWeight: '600', color: '#374151', whiteSpace: 'nowrap' }}>
                  {header || '-'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: rowIndex % 2 === 0 ? '#fff' : '#f9fafb' }}>
                {headers.map((_, colIndex) => (
                  <td key={colIndex} style={{ padding: '10px 16px', color: '#4b5563' }}>
                    {row[colIndex] || ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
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
          setActiveSheet(json.sheets[0]); // Выбираем первый лист по умолчанию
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

  // Рендеринг таблицы (аналогично тому, что мы делали ранее)
  const renderTable = () => {
    if (loading) return <div style={{ padding: '20px' }}>Загрузка данных...</div>;
    if (data.length === 0) return <div style={{ padding: '20px' }}>На этом листе нет данных.</div>;

    const headers = data[0];
    const rows = data.slice(1);

    return (
      <div style={{ overflowX: 'auto', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: 'white' }}>
          <thead style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #e5e7eb' }}>
            <tr>
              {headers.map((header, index) => (
                <th key={index} style={{ padding: '12px 16px', fontWeight: '600', color: '#374151', whiteSpace: 'nowrap' }}>
                  {header || '-'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: rowIndex % 2 === 0 ? '#fff' : '#f9fafb' }}>
                {headers.map((_, colIndex) => (
                  <td key={colIndex} style={{ padding: '10px 16px', color: '#4b5563' }}>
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
    <main style={{ padding: '20px', fontFamily: 'sans-serif', backgroundColor: '#f9fafb', minHeight: '100vh' }}>
      
      {/* Панель навигации по листам */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
        {availableSheets.map(sheetName => (
          <button
            key={sheetName}
            onClick={() => setActiveSheet(sheetName)}
            style={{
              padding: '8px 16px',
              border: '1px solid #1a73e8',
              borderRadius: '4px',
              backgroundColor: activeSheet === sheetName ? '#1a73e8' : '#e8f0fe',
              color: activeSheet === sheetName ? 'white' : '#1a73e8',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'all 0.2s'
            }}
          >
            {sheetName}
          </button>
        ))}
      </div>

      {/* Отображение таблицы */}
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h2 style={{ marginTop: 0, marginBottom: '15px', color: '#111827' }}>{activeSheet || 'Выберите лист'}</h2>
        {renderTable()}
      </div>
    </main>
  );
}
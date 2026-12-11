'use client';

import { useEffect, useState } from 'react';

export default function Home() {
  const [availableSheets, setAvailableSheets] = useState([]);
  const [activeSheet, setActiveSheet] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Состояние для редактирования
  const [editingCell, setEditingCell] = useState(null); // { row: number, col: number }
  const [editValue, setEditValue] = useState('');

  // 1. Получаем список листов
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

  // 2. Загружаем данные выбранного листа
  useEffect(() => {
    if (!activeSheet) return;
    
    setLoading(true);
    setError(null);
    setEditingCell(null); // Сбрасываем редактирование при смене листа
    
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

  // 3. Функция сохранения изменения
  const saveCell = async (rowIndex, colIndex) => {
    if (!editingCell) return;
    
    // Оптимистично обновляем данные на экране (чтобы не было задержки)
    const newData = [...data];
    // rowIndex и colIndex здесь — это индексы в массиве data
    // Но нам нужно передать индексы в таблице Google (с учетом заголовков)
    // Поэтому к rowIndex прибавляем 1, так как data[0] — это заголовки
    newData[rowIndex][colIndex] = editValue;
    setData(newData);

    try {
      await fetch(`/api/sheets/${encodeURIComponent(activeSheet)}/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rowIndex: rowIndex, // Индекс строки в data (0 — заголовки, 1 — первая строка данных)
          colIndex: colIndex,
          value: editValue,
        }),
      });
    } catch (err) {
      console.error('Ошибка сохранения:', err);
      // Если ошибка — можно показать уведомление или откатить изменения
      alert('Не удалось сохранить изменение. Проверьте консоль.');
    } finally {
      setEditingCell(null);
      setEditValue('');
    }
  };

  // Обработка клика по ячейке
  const handleCellClick = (rowIndex, colIndex, currentValue) => {
    // Не даем редактировать заголовки (rowIndex 0)
    if (rowIndex === 0) return;
    setEditingCell({ row: rowIndex, col: colIndex });
    setEditValue(currentValue || '');
  };

  // Отрисовка таблицы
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
                <th key={index} style={{ padding: '10px', fontWeight: 'bold', border: '1px solid #ccc', whiteSpace: 'nowrap', backgroundColor: '#f0f0f0' }}>
                  {header || '-'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => {
              // rowIndex здесь начинается с 0 для первой строки данных
              // Но в общем массиве data эта строка имеет индекс rowIndex + 1
              const dataRowIndex = rowIndex + 1;
              
              return (
                <tr key={rowIndex} style={{ backgroundColor: rowIndex % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                  {headers.map((_, colIndex) => {
                    const isEditing = editingCell?.row === dataRowIndex && editingCell?.col === colIndex;
                    const cellValue = row[colIndex] || '';

                    return (
                      <td 
                        key={colIndex} 
                        style={{ padding: '8px 10px', border: '1px solid #ccc', verticalAlign: 'top', cursor: 'pointer' }}
                        onClick={() => !isEditing && handleCellClick(dataRowIndex, colIndex, cellValue)}
                      >
                        {isEditing ? (
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={() => saveCell(dataRowIndex, colIndex)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveCell(dataRowIndex, colIndex);
                              if (e.key === 'Escape') {
                                setEditingCell(null);
                                setEditValue('');
                              }
                            }}
                            autoFocus
                            style={{ width: '100%', padding: '4px', boxSizing: 'border-box' }}
                          />
                        ) : (
                          cellValue
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <main style={{ padding: '20px', fontFamily: 'sans-serif', backgroundColor: '#f9fafb', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '20px' }}>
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

      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h2 style={{ marginTop: 0, marginBottom: '15px', color: '#111827', fontSize: '20px' }}>{activeSheet || 'Выберите лист'}</h2>
        {renderTable()}
      </div>
    </main>
  );
}
'use client';

import { useEffect, useState } from 'react';

export default function Home() {
  const [availableSheets, setAvailableSheets] = useState([]);
  const [activeSheet, setActiveSheet] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [editingCell, setEditingCell] = useState(null);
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
    setEditingCell(null);
    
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

  // 3. Сохранение изменения ячейки
  const saveCell = async (rowIndex, colIndex) => {
    if (!editingCell) return;
    
    const newData = [...data];
    if (!newData[rowIndex][colIndex]) {
      newData[rowIndex][colIndex] = { value: '', style: {} };
    }
    newData[rowIndex][colIndex] = { ...newData[rowIndex][colIndex], value: editValue };
    setData(newData);

    try {
      await fetch(`/api/sheets/${encodeURIComponent(activeSheet)}/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rowIndex: rowIndex,
          colIndex: colIndex,
          value: editValue,
        }),
      });
    } catch (err) {
      console.error('Ошибка сохранения:', err);
      alert('Не удалось сохранить изменение.');
    } finally {
      setEditingCell(null);
      setEditValue('');
    }
  };

  const handleCellClick = (rowIndex, colIndex, currentValue) => {
    if (rowIndex === 0) return; // Заголовки не редактируем
    setEditingCell({ row: rowIndex, col: colIndex });
    setEditValue(currentValue || '');
  };

  // 4. Отрисовка таблицы
  const renderTable = () => {
    if (loading) return <div style={{ padding: '20px' }}>Загрузка данных...</div>;
    if (data.length === 0) return <div style={{ padding: '20px' }}>На этом листе нет данных.</div>;

    const headers = data[0];
    const rows = data.slice(1);

    return (
      // Убрали жесткое ограничение maxHeight, чтобы таблица занимала доступное место
      <div style={{ overflow: 'auto', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: 'white', height: 'calc(100vh - 200px)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px', fontFamily: 'Arial, sans-serif' }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
            <tr>
              {headers.map((cell, index) => (
                <th key={index} style={{ 
                  padding: '10px', 
                  fontWeight: 'bold', 
                  border: '1px solid #ccc', 
                  whiteSpace: 'nowrap',
                  backgroundColor: cell.style.backgroundColor || '#f0f0f0',
                  color: cell.style.color || '#000',
                  textAlign: cell.style.textAlign || 'left'
                }}>
                  {cell.value || '-'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => {
              const dataRowIndex = rowIndex + 1;
              
              return (
                <tr key={rowIndex} style={{ transition: 'background-color 0.2s' }} className="table-row">
                  {row.map((cell, colIndex) => {
                    const isEditing = editingCell?.row === dataRowIndex && editingCell?.col === colIndex;
                    const cellValue = cell.value || '';

                    return (
                      <td 
                        key={colIndex} 
                        style={{ 
                          padding: '8px 10px', 
                          border: '1px solid #ccc', 
                          verticalAlign: 'top', 
                          cursor: 'pointer',
                          backgroundColor: cell.style.backgroundColor,
                          color: cell.style.color,
                          fontWeight: cell.style.fontWeight,
                          textAlign: cell.style.textAlign
                        }}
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
    <main style={{ padding: '20px', fontFamily: 'sans-serif', backgroundColor: '#f9fafb', height: '100vh', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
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

      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <h2 style={{ marginTop: 0, marginBottom: '15px', color: '#111827', fontSize: '20px' }}>{activeSheet || 'Выберите лист'}</h2>
        <div style={{ flex: 1, overflow: 'hidden' }}>
           {renderTable()}
        </div>
      </div>
      
      {/* Добавляем CSS для подсветки строки при наведении */}
      <style dangerouslySetInnerHTML={{__html: `
        .table-row:hover td {
          background-color: #f0f7ff !important;
        }
      `}} />
    </main>
  );
}
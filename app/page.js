// ... (начало файла без изменений, состояние data теперь хранит объекты) ...

  // Функция сохранения (адаптирована под новую структуру data)
  const saveCell = async (rowIndex, colIndex) => {
    if (!editingCell) return;
    
    // Оптимистично обновляем данные на экране
    const newData = [...data];
    // В новой структуре data[row][col] — это объект {value, style}
    // Нам нужно обновить только value, сохранив style
    if (!newData[rowIndex][colIndex]) newData[rowIndex][colIndex] = { value: '', style: {} };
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
    } finally {
      setEditingCell(null);
      setEditValue('');
    }
  };

  // Отрисовка таблицы (с применением стилей)
  const renderTable = () => {
    if (loading) return <div style={{ padding: '20px' }}>Загрузка данных...</div>;
    if (data.length === 0) return <div style={{ padding: '20px' }}>На этом листе нет данных.</div>;

    const headers = data[0]; // Теперь это массив объектов {value, style}
    const rows = data.slice(1);

    return (
      <div style={{ overflowX: 'auto', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: 'white', maxHeight: '75vh', overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px', fontFamily: 'Arial, sans-serif' }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
            <tr>
              {headers.map((cell, index) => (
                <th key={index} style={{ 
                  padding: '10px', 
                  fontWeight: 'bold', 
                  border: '1px solid #ccc', 
                  whiteSpace: 'nowrap',
                  // Применяем стили заголовка из Google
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
                <tr key={rowIndex}>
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
                          // Применяем стили ячейки из Google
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
// ... (остальной return без изменений) ...
import { google } from 'googleapis';

// Функция для конвертации цвета Google (0..1) в CSS rgb()
function googleColorToCss(color) {
  if (!color) return null;
  const r = Math.floor((color.red || 0) * 255);
  const g = Math.floor((color.green || 0) * 255);
  const b = Math.floor((color.blue || 0) * 255);
  return `rgb(${r}, ${g}, ${b})`;
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const sheetName = decodeURIComponent(url.pathname.split('/').pop());
    
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.SPREADSHEET_ID;

    // 1. Получаем ID листа (gid) по его имени
    const spreadsheetInfo = await sheets.spreadsheets.get({
      spreadsheetId: spreadsheetId,
      fields: 'sheets.properties',
    });
    
    const sheet = spreadsheetInfo.data.sheets.find(s => s.properties.title === sheetName);
    if (!sheet) {
      return Response.json({ error: 'Лист не найден' }, { status: 404 });
    }
    const sheetId = sheet.properties.sheetId;

    // 2. Запрашиваем данные с форматированием (includeGridData: true)
    const response = await sheets.spreadsheets.get({
      spreadsheetId: spreadsheetId,
      ranges: [`'${sheetName}'!A1:Z1000`],
      includeGridData: true,
    });

    const gridData = response.data.sheets[0].data[0];
    if (!gridData || !gridData.rowData) {
      return Response.json({ data: [] });
    }

    // 3. Парсим строки и форматируем их для фронтенда
    const rows = [];
    gridData.rowData.forEach(row => {
      if (!row.values) return;
      
      const rowCells = row.values.map(cell => {
        const value = cell.formattedValue || '';
        const format = cell.userEnteredFormat || {};
        
        // Собираем стили для ячейки
        const style = {
          backgroundColor: googleColorToCss(format.backgroundColor),
          color: googleColorToCss(format.textFormat?.foregroundColor),
          fontWeight: format.textFormat?.bold ? 'bold' : 'normal',
          textAlign: (format.horizontalAlignment || 'left').toLowerCase(),
          // Можно добавить границы, но это усложнит код. Пока пропустим.
        };

        return { value, style };
      });
      
      // Фильтруем пустые строки (как раньше)
      if (rowCells.some(c => c.value && c.value.trim() !== '' && c.value !== 'FALSE')) {
        rows.push(rowCells);
      }
    });

    // Убираем первую строку, если это просто название листа
    if (rows.length > 0 && rows[0].filter(c => c.value).length === 1) {
      rows.shift();
    }

    return Response.json({ data: rows });

  } catch (error) {
    console.error('Ошибка API с форматированием:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
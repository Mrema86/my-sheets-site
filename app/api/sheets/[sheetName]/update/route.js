import { google } from 'googleapis';

export async function PUT(request, { params }) {
  try {
    // Получаем имя листа из URL
    const sheetName = decodeURIComponent(params.sheetName);
    
    // Получаем данные из тела запроса (какую ячейку и на что менять)
    const body = await request.json();
    const { rowIndex, colIndex, value } = body;

    // Если индексы не переданы, возвращаем ошибку
    if (rowIndex === undefined || colIndex === undefined) {
      return Response.json({ error: 'Не указаны координаты ячейки' }, { status: 400 });
    }

    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.SPREADSHEET_ID;

    // Формируем A1-нотацию для конкретной ячейки
    // Например, если rowIndex = 2, colIndex = 1, то это будет "B3" (строки и колонки в Sheets начинаются с 1)
    const columnLetter = String.fromCharCode(65 + colIndex); // 0 -> A, 1 -> B и т.д.
    const cellRange = `'${sheetName}'!${columnLetter}${rowIndex + 1}`;

    // Отправляем запрос на обновление
    const response = await sheets.spreadsheets.values.update({
      spreadsheetId: spreadsheetId,
      range: cellRange,
      valueInputOption: 'USER_ENTERED', // Важно: позволяет Google интерпретировать ввод (числа, даты)
      requestBody: {
        values: [[value]], // Значение должно быть двумерным массивом
      },
    });

    return Response.json({ success: true, updatedRange: response.data.updatedRange });

  } catch (error) {
    console.error('Ошибка записи в Google Sheets:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
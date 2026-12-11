import { google } from 'googleapis';

export async function GET(request) {
  try {
    // Получаем имя листа из URL (например, /api/sheets/План -> "План")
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

    // Читаем данные с конкретного листа
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: spreadsheetId,
      range: `'${sheetName}'!A1:Z1000`,
    });

    const values = response.data.values || [];
    
    // Фильтруем пустые строки
    const cleanValues = values.filter(row => row.some(cell => cell && cell.trim() !== ''));

    return Response.json({ data: cleanValues });

  } catch (error) {
    console.error('Ошибка API:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
import { google } from 'googleapis';

export async function GET() {
  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.SPREADSHEET_ID;

    // 1. Получаем список всех листов
    const spreadsheetInfo = await sheets.spreadsheets.get({
      spreadsheetId: spreadsheetId,
    });

    // 2. Вытаскиваем названия (исключаем служебный лист, если он есть)
    const sheetNames = spreadsheetInfo.data.sheets
      .map(s => s.properties.title)
      .filter(name => name !== '_Пользователи');

    return Response.json({ sheets: sheetNames });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
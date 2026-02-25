import * as XLSX from 'xlsx';
import fs from 'fs';

const filePath = 'dashboard/public/Reko_Diq_Project_Data (4) (1).xlsx';
const buf = fs.readFileSync(filePath);
const wb = XLSX.read(buf, { type: 'buffer' });

console.log('Sheets:', wb.SheetNames);

for (const sheetName of wb.SheetNames) {
    console.log(`\n--- ${sheetName} ---`);
    const ws = wb.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
    if (data.length > 0) {
        console.log('Headers:', data[0]);
        console.log('Sample Row:', data[1] || 'Empty');
    }
}

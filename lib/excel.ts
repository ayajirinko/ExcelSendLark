import * as XLSX from "xlsx";

export interface ExcelData {
    headers: string[];
    data: Record<string, any>[];
}

export const parseExcel = (file: File, headerRow: number = 1): Promise<ExcelData> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: "binary", cellDates: true });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                // raw: false forces xlsx to return the formatted string (what looks like in Excel)
                // dateNF sets a default format if the cell doesn't have one
                const jsonData = XLSX.utils.sheet_to_json(sheet, {
                    header: 1,
                    raw: false,
                    dateNF: 'yyyy-mm-dd'
                });

                const headerIndex = headerRow - 1; // Convert 1-based to 0-based
                if (jsonData.length <= headerIndex) {
                    resolve({ headers: [], data: [] });
                    return;
                }

                const headers = jsonData[headerIndex] as string[];
                const rows = jsonData.slice(headerIndex + 1);

                const formattedData = rows.map((row: any) => {
                    const obj: Record<string, any> = {};
                    headers.forEach((header, index) => {
                        // Only add if header is not empty/undefined
                        if (header) {
                            obj[header] = row[index];
                        }
                    });
                    return obj;
                });

                resolve({ headers, data: formattedData });
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsBinaryString(file);
    });
};

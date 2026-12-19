import * as XLSX from 'xlsx';
import { Student } from '../types';

export interface ParsedExcelResult {
  students: Omit<Student, 'id'>[];
  errors: string[];
}

export const excelService = {
  async parseStudentsFile(file: File): Promise<ParsedExcelResult> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      const students: Omit<Student, 'id'>[] = [];
      const errors: string[] = [];

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

          if (jsonRows.length === 0) {
            errors.push('El archivo Excel está vacío o no contiene filas válidas.');
            return resolve({ students, errors });
          }

          jsonRows.forEach((row, index) => {
            const rut = String(row['RUT'] || row['rut'] || row['DNI'] || row['dni'] || '').trim();
            const firstName = String(row['Nombre'] || row['nombre'] || row['First Name'] || '').trim();
            const lastName = String(row['Apellido'] || row['apellido'] || row['Last Name'] || '').trim();
            const grade = String(row['Curso'] || row['curso'] || row['Grado'] || '3° Medio A').trim();
            const genderStr = String(row['Genero'] || row['género'] || row['Sexo'] || row['sexo'] || 'M').trim().toUpperCase();
            const gender = genderStr.startsWith('F') ? 'F' : genderStr.startsWith('M') ? 'M' : 'Other';

            if (!rut || !firstName || !lastName) {
              errors.push(`Fila ${index + 2}: Faltan datos obligatorios (RUT, Nombre o Apellido).`);
              return;
            }

            students.push({
              rut_or_dni: rut,
              first_name: firstName,
              last_name: lastName,
              grade,
              gender,
              active: true,
            });
          });

          resolve({ students, errors });
        } catch (err: any) {
          errors.push(`Error al procesar el archivo Excel: ${err.message || 'Formato inválido'}`);
          resolve({ students, errors });
        }
      };

      reader.onerror = () => {
        errors.push('No se pudo leer el archivo seleccionado.');
        resolve({ students, errors });
      };

      reader.readAsArrayBuffer(file);
    });
  },

  exportToExcel(data: any[], filename: string, sheetName: string = 'Datos') {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  }
};

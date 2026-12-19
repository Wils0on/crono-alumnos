import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { excelService, ParsedExcelResult } from '../services/excelService';
import { studentsService } from '../services/studentsService';

export function ImportarExcelPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedExcelResult | null>(null);
  const [importResult, setImportResult] = useState<{ success: boolean; count?: number; message?: string } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setParsing(true);
    setImportResult(null);

    try {
      const result = await excelService.parseStudentsFile(selectedFile);
      setParsedData(result);
    } catch (err: any) {
      setParsedData({
        students: [],
        errors: [err.message || 'Error al leer el archivo.'],
      });
    } finally {
      setParsing(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!parsedData || parsedData.students.length === 0) return;

    setLoading(true);
    setImportResult(null);

    try {
      const count = await studentsService.importBulk(parsedData.students);
      setImportResult({
        success: true,
        count,
        message: `¡Se importaron ${count} estudiantes exitosamente!`,
      });
      setParsedData(null);
      setFile(null);
    } catch (err: any) {
      setImportResult({
        success: false,
        message: err.message || 'Ocurrió un error al guardar los estudiantes en la base de datos.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        RUT: '12345678-9',
        Nombre: 'Juan',
        Apellido: 'Pérez',
        Curso: '3° Medio A',
        Genero: 'M',
      },
      {
        RUT: '98765432-1',
        Nombre: 'María',
        Apellido: 'González',
        Curso: '3° Medio B',
        Genero: 'F',
      },
    ];
    excelService.exportToExcel(templateData, 'plantilla_estudiantes', 'Estudiantes');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-4 border-b border-slate-800">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Importar Estudiantes desde Excel / CSV
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Carga masiva de alumnos para el sistema de cronómetro y rankings.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin/cronometro')}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-colors border border-slate-700"
            >
              Volver al Cronómetro
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              Ver Ranking
            </button>
          </div>
        </header>

        {/* Template download & instructions */}
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-5 mb-6 backdrop-blur-sm">
          <h2 className="text-lg font-semibold text-white mb-2">Instrucciones de formato</h2>
          <p className="text-sm text-slate-300 mb-4">
            El archivo Excel o CSV debe contener las siguientes columnas (mayúsculas o minúsculas):
            <strong className="text-indigo-400"> RUT </strong> (o DNI),
            <strong className="text-indigo-400"> Nombre </strong>,
            <strong className="text-indigo-400"> Apellido </strong>,
            <strong className="text-indigo-400"> Curso </strong> (opcional, ej. 3° Medio A) y
            <strong className="text-indigo-400"> Genero </strong> (M/F).
          </p>
          <button
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-100 text-sm font-medium rounded-lg transition-colors border border-slate-600"
          >
            📥 Descargar Plantilla de Ejemplo (.xlsx)
          </button>
        </div>

        {/* File Upload Box */}
        <div className="bg-slate-800 border-2 border-dashed border-slate-700 rounded-2xl p-8 text-center mb-6 transition-all hover:border-indigo-500/50">
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleFileChange}
            id="excel-file-input"
            className="hidden"
          />
          <label
            htmlFor="excel-file-input"
            className="cursor-pointer flex flex-col items-center justify-center gap-3"
          >
            <div className="w-16 h-16 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-2xl font-bold">
              📊
            </div>
            <div>
              <span className="text-indigo-400 font-semibold hover:underline">
                Haz clic para seleccionar un archivo
              </span>
              <span className="text-slate-400"> o arrástralo aquí</span>
            </div>
            <p className="text-xs text-slate-500">Formatos soportados: .xlsx, .xls, .csv</p>
          </label>
          {file && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-slate-900 text-slate-300 rounded-lg text-sm border border-slate-700">
              <span>Archivo seleccionado:</span>
              <strong className="text-white">{file.name}</strong>
            </div>
          )}
        </div>

        {/* Loading state */}
        {parsing && (
          <div className="text-center py-12 text-slate-400 animate-pulse">
            Procesando archivo...
          </div>
        )}

        {/* Import Feedback */}
        {importResult && (
          <div
            className={`p-4 rounded-xl mb-6 border text-sm font-medium ${
              importResult.success
                ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
            }`}
          >
            {importResult.message}
          </div>
        )}

        {/* Preview Section */}
        {parsedData && !parsing && (
          <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-xl mb-8">
            <div className="p-5 border-b border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white">Previsualización de Estudiantes</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Se encontraron <span className="text-emerald-400 font-semibold">{parsedData.students.length}</span> estudiantes válidos listos para importar.
                </p>
              </div>
              <button
                onClick={handleConfirmImport}
                disabled={loading || parsedData.students.length === 0}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-emerald-900/20"
              >
                {loading ? 'Guardando...' : `Confirmar e Importar (${parsedData.students.length})`}
              </button>
            </div>

            {/* Parsing Errors if any */}
            {parsedData.errors.length > 0 && (
              <div className="bg-amber-950/30 border-b border-amber-800/40 p-4">
                <h4 className="text-sm font-semibold text-amber-400 mb-1">
                  Advertencias / Errores en filas ({parsedData.errors.length}):
                </h4>
                <ul className="list-disc list-inside text-xs text-amber-200/80 space-y-1 max-h-32 overflow-y-auto">
                  {parsedData.errors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Table */}
            {parsedData.students.length > 0 ? (
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="bg-slate-900/80 sticky top-0 text-xs uppercase text-slate-400 font-semibold border-b border-slate-700">
                    <tr>
                      <th className="p-3">#</th>
                      <th className="p-3">RUT / DNI</th>
                      <th className="p-3">Nombre</th>
                      <th className="p-3">Apellido</th>
                      <th className="p-3">Curso</th>
                      <th className="p-3">Género</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {parsedData.students.map((student, idx) => (
                      <tr key={idx} className="hover:bg-slate-700/30 transition-colors">
                        <td className="p-3 text-slate-500 font-mono text-xs">{idx + 1}</td>
                        <td className="p-3 font-mono text-indigo-300">{student.rut_or_dni}</td>
                        <td className="p-3 text-white font-medium">{student.first_name}</td>
                        <td className="p-3 text-white font-medium">{student.last_name}</td>
                        <td className="p-3 text-slate-300">{student.grade}</td>
                        <td className="p-3 text-slate-300">{student.gender}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-sm">
                No hay estudiantes válidos para mostrar. Revisa el archivo e inténtalo de nuevo.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

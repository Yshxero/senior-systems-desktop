"use client";

import { useState } from "react";
import { Upload, Download, FileText, AlertCircle, CheckCircle } from "lucide-react";
import { open, save } from '@tauri-apps/plugin-dialog';
import { readTextFile, writeTextFile } from '@tauri-apps/plugin-fs';
import Papa from "papaparse";
import { getDatabase, getAllSeniors, insertSenior, seniorExists, NewSeniorRecord } from "@/lib/database";

export default function ImportExport() {
    const [isExporting, setIsExporting] = useState(false);
    const [isImporting, setIsImporting] = useState(false);

    const [importStats, setImportStats] = useState<{
        total: number;
        imported: number;
        skipped: number;
        errors: number;
    } | null>(null);

    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const handleExport = async () => {
        setIsExporting(true);
        setMessage(null);
        setImportStats(null);

        try {
            const db = await getDatabase();
            const records = await getAllSeniors(db);

            if (records.length === 0) {
                setMessage({ type: 'error', text: "No records to export." });
                setIsExporting(false);
                return;
            }

            // Convert records to CSV format
            const csvData = Papa.unparse(records, {
                header: true,
            });

            const today = new Date();
            const defaultFilename = `Senior_Records_${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}${today.getDate().toString().padStart(2, '0')}.csv`;

            // Use Tauri dialog to ask the user where to save
            const filePath = await save({
                filters: [{
                    name: 'CSV Files',
                    extensions: ['csv']
                }],
                defaultPath: defaultFilename,
            });

            if (!filePath) {
                // User cancelled
                setIsExporting(false);
                return;
            }

            // Write file using Tauri fs plugin
            await writeTextFile(filePath, csvData);

            setMessage({ type: 'success', text: `Successfully exported ${records.length} records to ${filePath}` });

        } catch (error) {
            console.error("Export failed:", error);
            setMessage({ type: 'error', text: "Failed to export records. Please try again." });
        } finally {
            setIsExporting(false);
        }
    };

    const handleImport = async () => {
        setIsImporting(true);
        setMessage(null);
        setImportStats(null);

        try {
            const filePath = await open({
                multiple: false,
                filters: [{
                    name: 'CSV Files',
                    extensions: ['csv']
                }]
            });

            if (!filePath || typeof filePath !== 'string') {
                // User cancelled
                setIsImporting(false);
                return;
            }

            const fileContents = await readTextFile(filePath);

            Papa.parse(fileContents, {
                header: true,
                skipEmptyLines: true,
                complete: async (results) => {
                    const data = results.data as any[];
                    let imported = 0;
                    let skipped = 0;
                    let errors = 0;

                    const db = await getDatabase();

                    // Process sequentially to handle SQLite correctly
                    for (const row of data) {
                        try {
                            // Normalize fields
                            const lastName = (row.last_name || row['Last Name'] || '').trim();
                            const firstName = (row.first_name || row['First Name'] || '').trim();

                            if (!lastName || !firstName) {
                                errors++;
                                continue;
                            }

                            // Check for duplicates
                            const exists = await seniorExists(db, firstName, lastName);
                            if (exists) {
                                skipped++;
                                continue;
                            }

                            const newRecord: NewSeniorRecord = {
                                last_name: lastName,
                                first_name: firstName,
                                middle_name: (row.middle_name || row['Middle Name'] || '').trim(),
                                ext_name: (row.ext_name || row['Ext.'] || row['Ext Name'] || '').trim(),
                                birthday_month: (row.birthday_month || row['Birth Month'] || 'January').trim(),
                                birthday_day: (row.birthday_day || row['Birth Day'] || '1').trim(),
                                birthday_year: (row.birthday_year || row['Birth Year'] || '1950').trim(),
                                sex: (row.sex || row['Sex'] || row['Gender'] || 'Male').trim(),
                                civil_status: (row.civil_status || row['Civil Status'] || 'Single').trim(),
                                cellphone_number: (row.cellphone_number || row['Cellphone'] || row['Contact Number'] || '').trim(),
                                national_id: (row.national_id || row['OSCA ID'] || row['National ID'] || '').trim(),
                                occupation: (row.occupation || row['Occupation'] || '').trim(),
                                pension: (row.pension || row['Pension'] || row['Pension Info'] || '').trim(),
                            };

                            await insertSenior(db, newRecord);
                            imported++;
                        } catch (err) {
                            console.error("Error importing row:", row, err);
                            errors++;
                        }
                    }

                    setImportStats({
                        total: data.length,
                        imported,
                        skipped,
                        errors
                    });

                    if (imported > 0) {
                        setMessage({ type: 'success', text: `Import complete. Added ${imported} new records.` });
                    } else if (skipped > 0 && imported === 0) {
                        setMessage({ type: 'error', text: `Import finished, but all ${data.length} records were duplicates and skipped.` });
                    } else if (errors > 0) {
                        setMessage({ type: 'error', text: `Import failed or encountered errors processing rows.` });
                    }
                    setIsImporting(false);
                },
                error: (error: any) => {
                    console.error("PapaParse error:", error);
                    setMessage({ type: 'error', text: "Failed to parse CSV file." });
                    setIsImporting(false);
                }
            });

        } catch (error) {
            console.error("Import failed:", error);
            setMessage({ type: 'error', text: "Failed to read file for import." });
            setIsImporting(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                    Import & Export
                </h1>
                <p className="text-gray-500 mt-1">
                    Backup your senior citizen records or bulk import new entries using CSV files.
                </p>
            </div>

            {message && (
                <div className={`p-4 rounded-lg flex items-center gap-3 border ${message.type === 'success' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'}`}>
                    {message.type === 'success' ? <CheckCircle className="w-5 h-5 text-green-600" /> : <AlertCircle className="w-5 h-5 text-red-600" />}
                    <p className="font-medium text-sm">{message.text}</p>
                </div>
            )}

            {importStats && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Import Results</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                            <div className="text-2xl font-bold text-gray-900">{importStats.total}</div>
                            <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Total Found</div>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                            <div className="text-2xl font-bold text-green-700">{importStats.imported}</div>
                            <div className="text-xs text-green-600 uppercase tracking-widest mt-1">Imported</div>
                        </div>
                        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100">
                            <div className="text-2xl font-bold text-yellow-700">{importStats.skipped}</div>
                            <div className="text-xs text-yellow-600 uppercase tracking-widest mt-1">Duplicates Skipped</div>
                        </div>
                        <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                            <div className="text-2xl font-bold text-red-700">{importStats.errors}</div>
                            <div className="text-xs text-red-600 uppercase tracking-widest mt-1">Errors</div>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Export Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 flex flex-col items-center text-center gap-4">
                    <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-2">
                        <Download className="w-8 h-8" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Export Records</h2>
                    <p className="text-gray-500 text-sm mb-4">
                        Download all current database records into a CSV file. This is useful for backups or generating reports in Excel.
                    </p>
                    <button
                        onClick={handleExport}
                        disabled={isExporting || isImporting}
                        className="mt-auto w-full inline-flex justify-center items-center gap-2 px-4 py-2.5 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {isExporting ? "Exporting..." : "Export to CSV"}
                    </button>
                </div>

                {/* Import Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 flex flex-col items-center text-center gap-4">
                    <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-600 mb-2">
                        <Upload className="w-8 h-8" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Import Records</h2>
                    <p className="text-gray-500 text-sm mb-4">
                        Bulk add records from an existing CSV file. Records with the exact same first and last name will be skipped to prevent duplicates.
                    </p>
                    <button
                        onClick={handleImport}
                        disabled={isExporting || isImporting}
                        className="mt-auto w-full inline-flex justify-center items-center gap-2 px-4 py-2.5 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {isImporting ? "Importing..." : "Import from CSV"}
                    </button>
                </div>

            </div>

            <div className="bg-blue-50/50 rounded-xl border border-blue-100 p-6 mt-4">
                <h3 className="flex items-center gap-2 font-semibold text-blue-900 mb-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    CSV Format Guidelines
                </h3>
                <p className="text-sm text-blue-800 mb-3">
                    When importing, your CSV file should preferably have columns matching these headers:
                </p>
                <div className="flex flex-wrap gap-2">
                    {['last_name', 'first_name', 'middle_name', 'ext_name', 'birthday_month', 'birthday_day', 'birthday_year', 'sex', 'civil_status', 'cellphone_number', 'national_id', 'occupation', 'pension'].map(h => (
                        <span key={h} className="px-2 py-1 bg-white border border-blue-200 rounded text-xs text-blue-700 font-mono">
                            {h}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}

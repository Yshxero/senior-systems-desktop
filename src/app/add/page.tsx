"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { getDatabase, insertSenior, seniorExists, NewSeniorRecord } from "@/lib/database";

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

const DAYS = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
const YEARS = Array.from({ length: 100 }, (_, i) => (new Date().getFullYear() - i).toString());

export default function AddSenior() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState<NewSeniorRecord>({
        last_name: "",
        first_name: "",
        middle_name: "",
        ext_name: "",
        birthday_month: MONTHS[0],
        birthday_day: "1",
        birthday_year: YEARS[60],
        sex: "Male",
        civil_status: "Single",
        cellphone_number: "",
        national_id: "",
        occupation: "",
        pension: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError("");

        try {
            const db = await getDatabase();
            const exists = await seniorExists(db, formData.first_name, formData.last_name);

            if (exists) {
                setError("A senior citizen with this exact First and Last name already exists.");
                setIsSubmitting(false);
                return;
            }

            await insertSenior(db, formData);
            router.push("/");
        } catch (err: unknown) {
            console.error(err);
            setError("Failed to save the record. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-6">
            <div className="flex items-center gap-4">
                <Link
                    href="/"
                    className="p-2 -ml-2 rounded-full hover:bg-gray-200 text-gray-600 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                        Add Senior Citizen
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Fill in the details below to register a new record.
                    </p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-8 space-y-8">

                    {/* Section: Personal Information */}
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Personal Information</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                                <input
                                    required
                                    type="text"
                                    name="last_name"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                                <input
                                    required
                                    type="text"
                                    name="first_name"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Middle Name</label>
                                <input
                                    type="text"
                                    name="middle_name"
                                    value={formData.middle_name}
                                    onChange={handleChange}
                                    className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Extension Name (e.g. Jr, Sr)</label>
                                <input
                                    type="text"
                                    name="ext_name"
                                    value={formData.ext_name}
                                    onChange={handleChange}
                                    className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section: Demographics */}
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Demographics</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-3">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                                <div className="grid grid-cols-3 gap-4">
                                    <select
                                        name="birthday_month"
                                        value={formData.birthday_month}
                                        onChange={handleChange}
                                        className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                    >
                                        {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                    <select
                                        name="birthday_day"
                                        value={formData.birthday_day}
                                        onChange={handleChange}
                                        className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                    >
                                        {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                    <input
                                        required
                                        type="number"
                                        name="birthday_year"
                                        value={formData.birthday_year}
                                        onChange={handleChange}
                                        min="1900"
                                        max={new Date().getFullYear()}
                                        placeholder="Year"
                                        className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Sex *</label>
                                <select
                                    required
                                    name="sex"
                                    value={formData.sex}
                                    onChange={handleChange}
                                    className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                >
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Civil Status *</label>
                                <select
                                    required
                                    name="civil_status"
                                    value={formData.civil_status}
                                    onChange={handleChange}
                                    className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                >
                                    <option value="Single">Single</option>
                                    <option value="Married">Married</option>
                                    <option value="Widowed">Widowed</option>
                                    <option value="Separated">Separated</option>
                                    <option value="Divorced">Divorced</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Section: Additional Details */}
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Additional Details</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Cellphone Number</label>
                                <input
                                    type="text"
                                    name="cellphone_number"
                                    value={formData.cellphone_number}
                                    onChange={handleChange}
                                    className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">National/OSCA ID</label>
                                <input
                                    type="text"
                                    name="national_id"
                                    value={formData.national_id}
                                    onChange={handleChange}
                                    className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
                                <input
                                    type="text"
                                    name="occupation"
                                    value={formData.occupation}
                                    onChange={handleChange}
                                    className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Pension Info</label>
                                <input
                                    type="text"
                                    name="pension"
                                    value={formData.pension}
                                    onChange={handleChange}
                                    className="w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 p-2.5 border"
                                    placeholder="e.g. SSS, GSIS, None"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-8 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                    <Link
                        href="/"
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Save className="w-4 h-4" />
                        {isSubmitting ? "Saving..." : "Save Record"}
                    </button>
                </div>
            </form>
        </div>
    );
}

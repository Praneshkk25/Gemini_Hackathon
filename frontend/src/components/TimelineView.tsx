"use client";

import { useEffect, useState } from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

interface VitalData {
    date: string;
    source: string;
    blood_sugar_fasting: number | null;
    blood_sugar_post_prandial: number | null;
    heart_rate: number | null;
    systolic: number | null;
    diastolic: number | null;
}

export default function TimelineView() {
    const [data, setData] = useState<VitalData[]>([]);

    const fetchData = async () => {
        try {
            const response = await fetch("http://localhost:8000/history");
            const history = await response.json();

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const processedData = history.map((item: any) => ({
                date: item.date || "Unknown",
                source: item.type,
                blood_sugar_fasting: item.vitals?.blood_sugar_fasting || null,
                blood_sugar_post_prandial: item.vitals?.blood_sugar_post_prandial || null,
                heart_rate: item.vitals?.heart_rate || null,
                systolic: item.vitals?.blood_pressure_systolic || null,
                diastolic: item.vitals?.blood_pressure_diastolic || null,
            }))
                // Filter out items with no vitals to avoid clutter (optional)
                //For demo, keep all to show timeline
                .sort((a: VitalData, b: VitalData) => new Date(a.date).getTime() - new Date(b.date).getTime());

            setData(processedData);
        } catch (error) {
            console.error("Error fetching history:", error);
        }
    };

    useEffect(() => {
        fetchData(); // Fetch on mount
        const interval = setInterval(fetchData, 5000); // Poll every 5s for updates
        return () => clearInterval(interval);
    }, []);

    if (data.length === 0) {
        return null;
    }

    return (
        <div className="w-full max-w-4xl mx-auto p-4 mt-8">
            <h2 className="text-2xl font-bold text-center text-black dark:text-white mb-6">Health Timeline</h2>

            <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm h-96">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={data}
                        margin={{
                            top: 5,
                            right: 30,
                            left: 20,
                            bottom: 5,
                        }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" stroke="#888888" />
                        <YAxis stroke="#888888" />
                        <Tooltip
                            contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            itemStyle={{ color: '#333' }}
                        />
                        <Legend />
                        <Line type="monotone" connectNulls dataKey="blood_sugar_fasting" stroke="#8884d8" name="Fasting Sugar" strokeWidth={2} />
                        <Line type="monotone" connectNulls dataKey="blood_sugar_post_prandial" stroke="#82ca9d" name="PP Sugar" strokeWidth={2} />
                        <Line type="monotone" connectNulls dataKey="systolic" stroke="#ff7300" name="BP (Sys)" strokeWidth={2} />
                        <Line type="monotone" connectNulls dataKey="diastolic" stroke="#ff0000" name="BP (Dia)" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.map((item, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 dark:bg-zinc-900/50 rounded-lg border border-gray-100 dark:border-zinc-800">
                        <div className="text-sm text-gray-400">{item.date}</div>
                        <div className="font-semibold text-blue-600 dark:text-blue-400">{item.source}</div>
                        <div className="text-xs text-gray-500 mt-2">
                            {item.blood_sugar_fasting && <div>Fasting Sugar: {item.blood_sugar_fasting}</div>}
                            {item.systolic && <div>BP: {item.systolic}/{item.diastolic}</div>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

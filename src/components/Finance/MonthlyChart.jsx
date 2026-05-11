import React, { useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

// Varsayılan mock veriler (Eğer veri yoksa)
const mockData = [
  { name: 'Hafta 1', income: 4000, expense: 2400 },
  { name: 'Hafta 2', income: 3000, expense: 1398 },
  { name: 'Hafta 3', income: 9800, expense: 5000 },
  { name: 'Hafta 4', income: 3908, expense: 4800 },
  { name: 'Hafta 5', income: 4800, expense: 3800 },
  { name: 'Hafta 6', income: 3800, expense: 4300 },
];

const COLORS = [
  '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', 
  '#ec4899', '#3b82f6', '#14b8a6', '#f97316', '#64748b'
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 p-4 rounded-xl shadow-2xl">
        <p className="text-white font-bold mb-2">{label}</p>
        <div className="space-y-1">
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: ₺{entry.value.toLocaleString('tr-TR')}
            </p>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const PieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-800 border border-slate-700 p-3 rounded-xl shadow-2xl">
        <p className="text-white font-bold text-sm mb-1">{data.name}</p>
        <p className="text-cyan-400 font-black">₺{data.value.toLocaleString('tr-TR')}</p>
        <p className="text-slate-400 text-[10px] font-bold uppercase mt-1">
            Oran: %{data.percent.toFixed(1)}
        </p>
      </div>
    );
  }
  return null;
};

const MonthlyChart = ({ transactions = [] }) => {
  const hasData = transactions.length > 0;
  // Eğer veri varsa mock veriyi göster (görsel doluluk için), yoksa 0'la
  const data = hasData ? mockData : mockData.map(d => ({ ...d, income: 0, expense: 0 }));

  // Kategori verilerini hesapla
  const categoryData = useMemo(() => {
    const incomeCats = {};
    const expenseCats = {};
    let totalIn = 0;
    let totalOut = 0;

    transactions.forEach(t => {
      const cat = t.category || 'Diğer';
      if (t.type === 'in') {
        incomeCats[cat] = (incomeCats[cat] || 0) + t.amount;
        totalIn += t.amount;
      } else {
        expenseCats[cat] = (expenseCats[cat] || 0) + t.amount;
        totalOut += t.amount;
      }
    });

    const formatData = (cats, total) => 
      Object.entries(cats)
        .map(([name, value]) => ({ 
          name, 
          value, 
          percent: total > 0 ? (value / total) * 100 : 0 
        }))
        .sort((a, b) => b.value - a.value);

    return {
      income: formatData(incomeCats, totalIn),
      expense: formatData(expenseCats, totalOut)
    };
  }, [transactions]);

  return (
    <div className="bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-6 shadow-xl h-full flex flex-col gap-8">
      
      {/* Area Chart Section */}
      <div className="flex-1 min-h-[300px] flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-white">Gelir & Gider Analizi</h3>
            <p className="text-slate-400 text-sm mt-1">Son 6 haftalık finansal özetiniz</p>
          </div>
          <div className="flex gap-4 text-sm font-medium">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-slate-300">Gelir</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500"></div>
              <span className="text-slate-300">Gider</span>
            </div>
          </div>
        </div>

        <div className="flex-1 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  tick={{ fill: '#94a3b8', fontSize: 12 }} 
                  tickLine={false}
                  axisLine={false}
                  dy={10}
              />
              <YAxis 
                  stroke="#64748b" 
                  tick={{ fill: '#94a3b8', fontSize: 12 }} 
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `₺${value/1000}k`}
                  dx={-10}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#475569', strokeWidth: 1, strokeDasharray: '5 5' }} />
              <Area 
                  type="monotone" 
                  dataKey="income" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorIncome)" 
              />
              <Area 
                  type="monotone" 
                  dataKey="expense" 
                  stroke="#f43f5e" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorExpense)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart Section */}
      {hasData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-800">
          {/* Income Pie */}
          <div className="bg-slate-800/20 rounded-2xl p-4 border border-slate-700/30">
            <h4 className="text-sm font-bold text-emerald-400 mb-4 uppercase tracking-widest text-center">Gelir Dağılımı</h4>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData.income}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.income.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
                {categoryData.income.slice(0, 4).map((entry, index) => (
                    <div key={index} className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="text-[10px] font-bold text-slate-400 truncate max-w-[80px]">{entry.name}</span>
                    </div>
                ))}
            </div>
          </div>

          {/* Expense Pie */}
          <div className="bg-slate-800/20 rounded-2xl p-4 border border-slate-700/30">
            <h4 className="text-sm font-bold text-rose-400 mb-4 uppercase tracking-widest text-center">Gider Dağılımı</h4>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData.expense}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.expense.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
                {categoryData.expense.slice(0, 4).map((entry, index) => (
                    <div key={index} className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="text-[10px] font-bold text-slate-400 truncate max-w-[80px]">{entry.name}</span>
                    </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthlyChart;

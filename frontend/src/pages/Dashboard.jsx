import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { TrendingUp, Activity, Package, AlertCircle } from 'lucide-react';
import { apiFetch } from '../utils/api';

const revenueDataWeekly = [
  { name: 'Mon', revenue: 4000, profit: 2400 },
  { name: 'Tue', revenue: 3000, profit: 1398 },
  { name: 'Wed', revenue: 2000, profit: 9800 },
  { name: 'Thu', revenue: 2780, profit: 3908 },
  { name: 'Fri', revenue: 1890, profit: 4800 },
  { name: 'Sat', revenue: 2390, profit: 3800 },
  { name: 'Sun', revenue: 3490, profit: 4300 },
];

const revenueDataMonthly = [
  { name: 'Week 1', revenue: 14000, profit: 6400 },
  { name: 'Week 2', revenue: 13000, profit: 5398 },
  { name: 'Week 3', revenue: 22000, profit: 11800 },
  { name: 'Week 4', revenue: 19780, profit: 9908 },
];

const revenueDataDaily = [
  { name: '8am', revenue: 400, profit: 240 },
  { name: '10am', revenue: 300, profit: 139 },
  { name: '12pm', revenue: 200, profit: 98 },
  { name: '2pm', revenue: 278, profit: 390 },
  { name: '4pm', revenue: 189, profit: 480 },
  { name: '6pm', revenue: 239, profit: 380 },
];

const StatCard = ({ title, value, icon, trend, type }) => (
  <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    <div className="flex justify-between items-center">
      <h3 style={{ fontSize: '0.9rem', color: 'var(--text-tertiary)', margin: 0 }}>{title}</h3>
      <div style={{ 
        padding: '0.5rem', 
        borderRadius: 'var(--radius-sm)', 
        background: type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 
                    type === 'warning' ? 'rgba(245, 158, 11, 0.1)' : 
                    type === 'danger' ? 'rgba(239, 68, 68, 0.1)' : 
                    'var(--accent-bg)', 
        color: type === 'success' ? 'var(--status-success)' : 
               type === 'warning' ? 'var(--status-warning)' : 
               type === 'danger' ? 'var(--status-danger)' : 
               'var(--accent-primary)' 
      }}>
        {icon}
      </div>
    </div>
    <div className="flex items-center gap-2">
      <span style={{ fontSize: '1.8rem', fontWeight: 700 }}>{value}</span>
      {trend && (
        <span className="badge badge-success flex items-center gap-1" style={{ fontSize: '0.7rem' }}>
          <TrendingUp size={12} /> {trend}
        </span>
      )}
    </div>
  </div>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState('Monthly');
  const [salesSummary, setSalesSummary] = useState({ daily: 0, weekly: 0, monthly: 0 });
  const [topProducts, setTopProducts] = useState([]);
  const [stockValue, setStockValue] = useState({ totalCostValue: 0, totalSellingValue: 0 });
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [salesRes, topRes, stockRes] = await Promise.all([
          apiFetch('/reports/sales'),
          apiFetch('/reports/top-products'),
          apiFetch('/reports/stock-value')
        ]);

        if (salesRes.data?.success) setSalesSummary(salesRes.data.data);
        if (topRes.data?.success) setTopProducts(topRes.data.data);
        if (stockRes.data?.success) setStockValue(stockRes.data.data);
        
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const getChartData = () => {
    if (timeRange === 'Daily') return revenueDataDaily;
    if (timeRange === 'Weekly') return revenueDataWeekly;
    return revenueDataMonthly;
  };

  const getStats = () => {
    const formatter = new Intl.NumberFormat('en-US');
    
    // Use the exact profit margin dynamically calculated by the backend over the last 30 days
    const profitMargin = salesSummary.profitMargin ? salesSummary.profitMargin + '%' : '0%';
      
    // Use the actual count of products hitting their reorder level
    const lowStockCount = salesSummary.lowStockCount || 0;
    
    if (timeRange === 'Daily') {
      return { rev: `RS ${formatter.format(Number(salesSummary.daily))}`, prof: profitMargin, stock: lowStockCount, val: `RS ${formatter.format(Number(stockValue.totalSellingValue))}` };
    }
    if (timeRange === 'Weekly') {
      return { rev: `RS ${formatter.format(Number(salesSummary.weekly))}`, prof: profitMargin, stock: lowStockCount, val: `RS ${formatter.format(Number(stockValue.totalSellingValue))}` };
    }
    return { rev: `RS ${formatter.format(Number(salesSummary.monthly))}`, prof: profitMargin, stock: lowStockCount, val: `RS ${formatter.format(Number(stockValue.totalSellingValue))}` };
  };

  const stats = getStats();

  return (
    <div style={{ paddingBottom: '2rem' }}>
      <div className="flex justify-between items-center mb-6">
        <h1 style={{ fontSize: '1.8rem' }}>Analytics Overview</h1>
        <div className="flex gap-2">
          {['Daily', 'Weekly', 'Monthly'].map(range => (
            <button 
              key={range}
              className={`btn ${timeRange === range ? 'btn-primary' : 'btn-glass'}`}
              onClick={() => setTimeRange(range)}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-cards mb-6">
        <StatCard title="Total Revenue" value={stats.rev} icon={<TrendingUp size={20} />} trend="+14.5%" type="primary" />
        <StatCard title="Profit Margin" value={stats.prof} icon={<Activity size={20} />} trend="+2.1%" type="success" />
        <StatCard title="Low Stock Alerts" value={stats.stock.toString()} icon={<AlertCircle size={20} />} type="danger" />
        <StatCard title="Total Inventory Value" value={stats.val} icon={<Package size={20} />} type="warning" />
      </div>

      <div className="grid-cards mb-6" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', height: '400px' }}>
          <h3 className="mb-4">Revenue vs Profit ({timeRange})</h3>
          <ResponsiveContainer width="100%" height="85%">
            <AreaChart data={getChartData()} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-tertiary)" />
              <YAxis stroke="var(--text-tertiary)" />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-light)', borderRadius: '8px' }}
                itemStyle={{ color: 'var(--text-primary)' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="var(--accent-primary)" fillOpacity={1} fill="url(#colorRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          <h3 className="mb-4">Fast-Moving Stock</h3>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {topProducts.length > 0 ? (
              topProducts.map((item, i) => {
                const maxSold = topProducts[0]?.total_sold || 100;
                return (
                  <div key={i}>
                    <div className="flex justify-between mb-2">
                      <span style={{ fontSize: '0.85rem' }}>{item.name}</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--accent-primary)' }}>{item.total_sold} sold</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'var(--bg-glass)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${(item.total_sold / maxSold) * 100}%`, height: '100%', background: 'var(--accent-gradient)' }}></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-secondary" style={{fontSize: '0.85rem'}}>No sales data available</p>
            )}
          </div>
          <button className="btn btn-glass w-full mt-4" onClick={() => navigate('/inventory')}>
            View All Items
          </button>
        </div>
      </div>
    </div>
  );
}

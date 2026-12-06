import { useEffect, useMemo, useState } from 'react';

const monthly = [
  { month: 'Jan', revenue: 32, orders: 24 }, { month: 'Feb', revenue: 43, orders: 31 },
  { month: 'Mar', revenue: 38, orders: 28 }, { month: 'Apr', revenue: 56, orders: 40 },
  { month: 'May', revenue: 49, orders: 35 }, { month: 'Jun', revenue: 68, orders: 48 },
  { month: 'Jul', revenue: 61, orders: 44 }, { month: 'Aug', revenue: 76, orders: 53 },
  { month: 'Sep', revenue: 70, orders: 49 }, { month: 'Oct', revenue: 88, orders: 62 },
  { month: 'Nov', revenue: 81, orders: 58 }, { month: 'Dec', revenue: 96, orders: 70 }
];
const transactions = [
  { id: 'TR-2048', customer: 'Aarav Sharma', date: '05 Dec 2026', amount: 12400, status: 'Completed' },
  { id: 'TR-2047', customer: 'Maya Patel', date: '04 Dec 2026', amount: 8750, status: 'Pending' },
  { id: 'TR-2046', customer: 'Rohan Das', date: '04 Dec 2026', amount: 15300, status: 'Completed' },
  { id: 'TR-2045', customer: 'Isha Roy', date: '03 Dec 2026', amount: 6200, status: 'Failed' },
  { id: 'TR-2044', customer: 'Kabir Sen', date: '02 Dec 2026', amount: 9900, status: 'Completed' }
];
export default function App() {
  const [period, setPeriod] = useState('Year');
  const [activePage, setActivePage] = useState('Dashboard');
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const [showRevenue, setShowRevenue] = useState(
    () => localStorage.getItem('bi-show-revenue') !== 'false'
  );

  const [showOrders, setShowOrders] = useState(
    () => localStorage.getItem('bi-show-orders') !== 'false'
  );

  const [showComparison, setShowComparison] = useState(
    () => localStorage.getItem('bi-show-comparison') !== 'false'
  );
  const [status, setStatus] = useState('All');
  const [allTransactions, setAllTransactions] = useState(() => {
    const saved = localStorage.getItem('bi-transactions');
    return saved ? JSON.parse(saved) : transactions;
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [currency, setCurrency] = useState(
    () => localStorage.getItem('bi-currency') || 'INR'
  );

  const [adminName, setAdminName] = useState(
    () => localStorage.getItem('bi-admin-name') || 'Jordan Davis'
  );

  const [notifications, setNotifications] = useState(
    () => localStorage.getItem('bi-notifications') !== 'false'
  );

  const [autoRefresh, setAutoRefresh] = useState(
    () => localStorage.getItem('bi-auto-refresh') === 'true'
  );
  useEffect(() => {
    localStorage.setItem('bi-currency', currency);
    localStorage.setItem('bi-admin-name', adminName);
    localStorage.setItem('bi-notifications', notifications);
    localStorage.setItem('bi-auto-refresh', autoRefresh);
  }, [currency, adminName, notifications, autoRefresh]);
  useEffect(() => {
    localStorage.setItem('bi-show-revenue', showRevenue);
    localStorage.setItem('bi-show-orders', showOrders);
    localStorage.setItem('bi-show-comparison', showComparison);
  }, [showRevenue, showOrders, showComparison]);
  useEffect(() => {
    localStorage.setItem(
      'bi-transactions',
      JSON.stringify(allTransactions)
    );
  }, [allTransactions]);
  const data = useMemo(() => period === '6 months' ? monthly.slice(6) : period === '3 months' ? monthly.slice(9) : monthly, [period]);
  const rows = allTransactions.filter(t =>
    (status === 'All' || t.status === status) &&
    (t.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.id.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (!selectedDate || t.date === selectedDate)
  );
  const completedTransactions = allTransactions.filter(
    t => t.status === 'Completed'
  );

  const totalRevenue = completedTransactions.reduce(
    (sum, t) => sum + t.amount, 0
  );

  const totalOrders = allTransactions.length;

  const completedCount = allTransactions.filter(
    t => t.status === 'Completed'
  ).length;

  const pendingCount = allTransactions.filter(
    t => t.status === 'Pending'
  ).length;

  const failedCount = allTransactions.filter(
    t => t.status === 'Failed'
  ).length;

  const completedPercent = totalOrders
    ? Math.round(completedCount / totalOrders * 100)
    : 0;

  const pendingPercent = totalOrders
    ? Math.round(pendingCount / totalOrders * 100)
    : 0;

  const failedPercent = totalOrders
    ? 100 - completedPercent - pendingPercent
    : 0;

  const totalCustomers = new Set(
    allTransactions.map(t => t.customer)
  ).size;

  const averageOrderValue = completedTransactions.length
    ? Math.round(totalRevenue / completedTransactions.length)
    : 0;
  const max = Math.max(...data.map(d => d.revenue));
  function exportCSV() {
    const csv = ['Transaction,Customer,Date,Amount,Status', ...rows.map(t => [t.id, t.customer, t.date, t.amount, t.status].join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'business-report.csv'; a.click(); URL.revokeObjectURL(url);
  }
  function importCSV(event) {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = e => {
      const lines = e.target.result.trim().split(/\r?\n/);

      const expectedHeader = [
        'Transaction',
        'Customer',
        'Date',
        'Amount',
        'Status'
      ];

      const headers = lines[0].split(',').map(h => h.trim());

      if (JSON.stringify(headers) !== JSON.stringify(expectedHeader)) {
        alert('Invalid CSV format. Please use the correct column headers.');
        return;
      }

      const imported = lines.slice(1).map(line => {
        const [id, customer, date, amount, status] =
          line.split(',').map(value => value.trim());

        return {
          id,
          customer,
          date,
          amount: Number(amount),
          status
        };
      });

      const validStatuses = ['Completed', 'Pending', 'Failed'];

      const valid = imported.length > 0 && imported.every(t =>
        t.id &&
        t.customer &&
        t.date &&
        Number.isFinite(t.amount) &&
        t.amount > 0 &&
        validStatuses.includes(t.status)
      );

      if (!valid) {
        alert('CSV contains invalid or missing transaction data.');
        return;
      }

      setAllTransactions(imported);
      setStatus('All');
      setSearchTerm('');

      alert('CSV imported successfully!');
    };

    reader.readAsText(file);
    event.target.value = '';
  }
  return <div className="layout">
    <aside className="sidebar">
      <div className="logo">insight <span>BI</span></div>

      <div className="workspace">MAIN MENU</div>

      <button
        className={`menu ${activePage === 'Dashboard' ? 'selected' : ''}`}
        onClick={() => setActivePage('Dashboard')}
      >
        ▦ &nbsp; Dashboard
      </button>

      <button
        className={`menu ${activePage === 'Analytics' ? 'selected' : ''}`}
        onClick={() => setActivePage('Analytics')}
      >
        ▥ &nbsp; Analytics
      </button>

      <button
        className={`menu ${activePage === 'Transactions' ? 'selected' : ''}`}
        onClick={() => setActivePage('Transactions')}
      >
        ◷ &nbsp; Transactions
      </button>

      <button
        className={`menu ${activePage === 'Settings' ? 'selected' : ''}`}
        onClick={() => setActivePage('Settings')}
      >
        ⚙ &nbsp; Settings
      </button>

      <div className="profile">
        <div className="profile-pic">JD</div>
        <div>
          <b>{adminName}</b>
          <small>Administrator</small>
        </div>
      </div>
    </aside>
    <main className="content">
      {activePage === 'Analytics' ? (
        <>
          <header>
            <div>
              <div className="crumb">ANALYTICS / PERFORMANCE</div>
              <h1>Business Analytics</h1>
              <p>Detailed revenue and order performance.</p>
            </div>
            <button className="export" onClick={exportCSV}>
              ↓ &nbsp; Export report
            </button>
          </header>

          <div className="filters">
            <span>Performance overview</span>
            <div className="periods">
              {['3 months', '6 months', 'Year'].map(p => (
                <button
                  key={p}
                  className={period === p ? 'chosen' : ''}
                  onClick={() => setPeriod(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <section className="kpis">
            <article>
              <div className="kpi-top">Revenue</div>
              <strong>₹{data.reduce((sum, d) => sum + d.revenue, 0).toLocaleString('en-IN')}k</strong>
              <small className="positive">Selected period</small>
            </article>

            <article>
              <div className="kpi-top">Total orders</div>
              <strong>{data.reduce((sum, d) => sum + d.orders, 0).toLocaleString('en-IN')}</strong>
              <small className="positive">Selected period</small>
            </article>

            <article>
              <div className="kpi-top">Average monthly revenue</div>
              <strong>₹{Math.round(data.reduce((sum, d) => sum + d.revenue, 0) / data.length)}k</strong>
              <small>Per month</small>
            </article>

            <article>
              <div className="kpi-top">Best performing month</div>
              <strong>{data.reduce((best, d) => d.revenue > best.revenue ? d : best, data[0]).month}</strong>
              <small className="positive">Highest revenue</small>
            </article>
          </section>

          <section className="card transactions">
            <div className="card-head">
              <div>
                <h2>Monthly performance</h2>
                <p>Revenue and orders breakdown</p>
              </div>
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>MONTH</th>
                    <th>REVENUE</th>
                    <th>ORDERS</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(d => (
                    <tr key={d.month}>
                      <td><b>{d.month}</b></td>
                      <td>₹{d.revenue},000</td>
                      <td>{d.orders}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <footer>Insight BI · Business analytics</footer>
        </>
      ) : activePage === 'Transactions' ? (
        <>
          <header>
            <div>
              <div className="crumb">BUSINESS / TRANSACTIONS</div>
              <h1>Transactions</h1>
              <p>Manage and monitor your business transactions.</p>
            </div>
            <div className="transaction-actions">
              <label className="import-btn">
                ↑ Import CSV
                <input
                  type="file"
                  accept=".csv"
                  onChange={importCSV}
                  hidden
                />
              </label>

              <button className="export" onClick={exportCSV}>
                ↓ Export report
              </button>
            </div>
          </header>

          <section className="card transactions">
            <div className="card-head">
              <div>
                <h2>All transactions</h2>
                <p>{rows.length} transactions found</p>
              </div>
              <select value={status} onChange={e => setStatus(e.target.value)}>
                <option>All</option>
                <option>Completed</option>
                <option>Pending</option>
                <option>Failed</option>
              </select>
            </div>

            <input
              className="transaction-search"
              type="text"
              placeholder="Search by customer or transaction ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>TRANSACTION ID</th>
                    <th>CUSTOMER</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(t => (
                    <tr key={t.id}>
                      <td><b>{t.id}</b></td>
                      <td>{t.customer}</td>
                      <td>{t.date}</td>
                      <td>₹{t.amount.toLocaleString('en-IN')}</td>
                      <td>
                        <span className={'status ' + t.status.toLowerCase()}>
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {rows.length === 0 && (
                <p className="no-data">No matching transactions found.</p>
              )}
            </div>
          </section>

          <footer>Insight BI · Transaction management</footer>
        </>
      ) : activePage === 'Settings' ? (
        <>
          <header>
            <div>
              <div className="crumb">SYSTEM / SETTINGS</div>
              <h1>Settings</h1>
              <p>Manage your dashboard preferences.</p>
            </div>
          </header>

          <section className="card settings-card">
            <h2>Profile settings</h2>
            <p>Manage your administrator details.</p>

            <label>Administrator name</label>
            <input
              type="text"
              value={adminName}
              onChange={e => setAdminName(e.target.value)}
            />

            <div className="settings-divider"></div>

            <h2>Regional preferences</h2>
            <p>Choose your preferred display currency.</p>

            <label>Currency</label>
            <select
              value={currency}
              onChange={e => setCurrency(e.target.value)}
            >
              <option value="INR">Indian Rupee (₹)</option>
              <option value="USD">US Dollar ($)</option>
              <option value="EUR">Euro (€)</option>
            </select>

            <div className="settings-divider"></div>

            <h2>Notifications</h2>
            <div className="setting-option">
              <div>
                <b>Email notifications</b>
                <small>Receive updates about business activity.</small>
              </div>
              <input
                type="checkbox"
                checked={notifications}
                onChange={e => setNotifications(e.target.checked)}
              />
            </div>

            <div className="setting-option">
              <div>
                <b>Automatic data refresh</b>
                <small>Enable automatic dashboard data refresh preference.</small>
              </div>
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={e => setAutoRefresh(e.target.checked)}
              />
            </div>
          </section>

          <footer>Insight BI · Dashboard settings</footer>
        </>
      ) : (
        <>
          <header>
            <div>
              <div className="crumb">ANALYTICS / OVERVIEW</div>
              <h1>Business dashboard</h1>
              <p>Welcome back! Here's what's happening with your business.</p>
            </div>

            <div className="transaction-actions">
              <button
                className="export"
                onClick={() => setCustomizeOpen(!customizeOpen)}
              >
                ⚙ Customize Dashboard
              </button>

              <button className="export" onClick={exportCSV}>
                ↓ Export report
              </button>
            </div>
          </header>
          {customizeOpen && (
            <section className="card dashboard-customize">
              <h2>Customize Dashboard</h2>
              <p>Choose which sections you want to display.</p>

              <label>
                <input
                  type="checkbox"
                  checked={showRevenue}
                  onChange={e => setShowRevenue(e.target.checked)}
                />
                Revenue Overview
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={showOrders}
                  onChange={e => setShowOrders(e.target.checked)}
                />
                Order Summary
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={showComparison}
                  onChange={e => setShowComparison(e.target.checked)}
                />
                Revenue vs Orders
              </label>
            </section>
          )}
          <div className="filters"><span>Overview</span><div className="periods">{['3 months','6 months','Year'].map(p => <button key={p} className={period===p?'chosen':''} onClick={()=>setPeriod(p)}>{p}</button>)}</div></div>
          <section className="kpis">
            <article>
              <div className="kpi-top">Total revenue <span>↗</span></div>
              <strong>₹{totalRevenue.toLocaleString('en-IN')}</strong>
              <small className="positive">Completed transactions</small>
            </article>

            <article>
              <div className="kpi-top">Total orders <span>▤</span></div>
              <strong>{totalOrders.toLocaleString('en-IN')}</strong>
              <small className="positive">All transactions</small>
            </article>

            <article>
              <div className="kpi-top">Customers <span>♙</span></div>
              <strong>{totalCustomers.toLocaleString('en-IN')}</strong>
              <small className="positive">Unique customers</small>
            </article>

            <article>
              <div className="kpi-top">Avg. order value <span>₹</span></div>
              <strong>₹{averageOrderValue.toLocaleString('en-IN')}</strong>
              <small className="positive">Completed orders only</small>
            </article>
          </section>
          <section className="charts">
            {showRevenue && (
              <article className="card revenue"><div className="card-head"><div><h2>Revenue overview</h2><p>Monthly revenue performance (₹ thousands)</p></div><span className="legend"><i></i> Revenue</span></div>
                <div className="chart-area"><div className="y-labels"><span>100k</span><span>75k</span><span>50k</span><span>25k</span><span>0</span></div><div className="bars">{data.map(d=><div className="bar-column" key={d.month}><div className="bar" style={{height:`${d.revenue/max*100}%`}} title={`₹${d.revenue},000`}></div><small>{d.month}</small></div>)}</div></div>
              </article>
            )}
            {showOrders && (
              <article className="card orders">
                <div className="card-head">
                  <div>
                    <h2>Order summary</h2>
                    <p>Current order distribution</p>
                  </div>
                </div>

                <div className="donut-wrap">
                  <div
                    className="donut"
                    style={{
                      background: `conic-gradient(
                        #5969e9 0% ${completedPercent}%,
                        #f5b94c ${completedPercent}% ${completedPercent + pendingPercent}%,
                        #ed7185 ${completedPercent + pendingPercent}% 100%
                      )`
                    }}
                  >
                    <div>
                      <strong>{totalOrders.toLocaleString('en-IN')}</strong>
                      <small>Total orders</small>
                    </div>
                  </div>
                </div>

                <div className="key">
                  <span>
                    <i className="complete"></i>
                    Completed <b>{completedPercent}%</b>
                  </span>
                  <span>
                    <i className="pending"></i>
                    Pending <b>{pendingPercent}%</b>
                  </span>
                  <span>
                    <i className="cancel"></i>
                    Failed <b>{failedPercent}%</b>
                  </span>
                </div>
              </article>
            )}
          </section>
          {showComparison && (
            <section className="card comparison">
              <div className="card-head">
                <div>
                  <h2>Revenue vs Orders</h2>
                  <p>Monthly comparison</p>
                </div>
                <span className="legend"><i></i> Revenue</span>
              </div>

              <div className="comparison-chart">
                {data.map(d => (
                  <div className="comparison-column" key={d.month}>
                    <div className="comparison-bars">
                      <div
                        className="comparison-revenue"
                        style={{ height: `${d.revenue / max * 100}%` }}
                        title={`Revenue: ₹${d.revenue},000`}
                      ></div>

                      <div
                        className="comparison-orders"
                        style={{ height: `${d.orders / Math.max(...data.map(item => item.orders)) * 100}%` }}
                        title={`Orders: ${d.orders}`}
                      ></div>
                    </div>
                    <small>{d.month}</small>
                  </div>
                ))}
              </div>

              <div className="comparison-legend">
                <span><i className="revenue-dot"></i> Revenue</span>
                <span><i className="orders-dot"></i> Orders</span>
              </div>
            </section>
          )}
          <section className="card transactions"><div className="card-head"><div><h2>Recent transactions</h2><p>Latest activity across your business</p></div><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>Completed</option><option>Pending</option><option>Failed</option></select></div>
            <div className="table-scroll"><table><thead><tr><th>TRANSACTION ID</th><th>CUSTOMER</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{rows.map(t=><tr key={t.id}><td><b>{t.id}</b></td><td>{t.customer}</td><td>{t.date}</td><td>₹{t.amount.toLocaleString('en-IN')}</td><td><span className={'status '+t.status.toLowerCase()}>{t.status}</span></td></tr>)}</tbody></table>{rows.length===0&&<p className="no-data">No transactions for this status.</p>}</div>
          </section>
          <footer>Insight BI · Sample business data for demonstration</footer>
      </>
      )}
    </main>
  </div>;
}

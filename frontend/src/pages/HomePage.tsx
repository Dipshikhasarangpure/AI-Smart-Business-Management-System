import { useState, type ComponentType } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  Download,
  Ellipsis,
  Plus,
  Users,
  Wallet,
  Zap,
} from "lucide-react";

type Metric = {
  label: string;
  value: string;
  change: string;
  note: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  tone: string;
  positive: boolean;
};

const metrics: Metric[] = [
  {
    label: "Total customers",
    value: "2,840",
    change: "+12.8%",
    note: "vs. last month",
    icon: Users,
    tone: "blue",
    positive: true,
  },
  {
    label: "Total employees",
    value: "48",
    change: "+4.2%",
    note: "vs. last month",
    icon: BriefcaseBusiness,
    tone: "violet",
    positive: true,
  },
  {
    label: "Total revenue",
    value: "$84,250",
    change: "+18.6%",
    note: "vs. last month",
    icon: CircleDollarSign,
    tone: "green",
    positive: true,
  },
  {
    label: "Pending payments",
    value: "$12,480",
    change: "8 invoices",
    note: "awaiting payment",
    icon: Wallet,
    tone: "orange",
    positive: false,
  },
  {
    label: "Monthly expenses",
    value: "$28,640",
    change: "-3.2%",
    note: "vs. last month",
    icon: ArrowDownLeft,
    tone: "pink",
    positive: true,
  },
  {
    label: "Active tasks",
    value: "24",
    change: "8 due soon",
    note: "across your team",
    icon: Zap,
    tone: "yellow",
    positive: false,
  },
];

const revenueData = [38, 48, 42, 63, 54, 74, 69, 84, 72, 92, 82, 100];
const customerData = [42, 54, 48, 67, 59, 73, 68, 87, 77, 94, 84, 100];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const transactions = [
  {
    name: "Northstar Studio",
    initials: "NS",
    color: "lavender",
    email: "hello@northstar.studio",
    date: "Today, 10:42 AM",
    amount: "$2,400.00",
    status: "Paid",
    method: "Visa ···· 4242",
  },
  {
    name: "Olive & Oak Co.",
    initials: "OO",
    color: "mint",
    email: "accounts@oliveandoak.co",
    date: "Today, 9:18 AM",
    amount: "$1,850.00",
    status: "Pending",
    method: "Bank transfer",
  },
  {
    name: "Forma Creative",
    initials: "FC",
    color: "peach",
    email: "finance@formacreative.com",
    date: "Yesterday",
    amount: "$3,200.00",
    status: "Paid",
    method: "Mastercard ···· 8810",
  },
  {
    name: "Sunday Supply",
    initials: "SS",
    color: "sky",
    email: "team@sundaysupply.co",
    date: "Yesterday",
    amount: "$960.00",
    status: "Overdue",
    method: "Bank transfer",
  },
];

const activities = [
  {
    icon: Users,
    tone: "blue",
    title: "New customer added",
    detail: "Maya Patel joined your workspace",
    time: "12 min ago",
  },
  {
    icon: CircleDollarSign,
    tone: "green",
    title: "Payment received",
    detail: "$2,400 from Northstar Studio",
    time: "48 min ago",
  },
  {
    icon: Check,
    tone: "violet",
    title: "Task completed",
    detail: "Brand guidelines review",
    time: "2 hours ago",
  },
  {
    icon: BriefcaseBusiness,
    tone: "orange",
    title: "Team update",
    detail: "Olivia Chen joined Product",
    time: "Yesterday",
  },
];

const initialTasks = [
  { title: "Review Q4 marketing campaign", date: "Today · 2:30 PM", tag: "Marketing", done: false },
  { title: "Send proposal to Bloom Studio", date: "Today · 4:00 PM", tag: "Sales", done: false },
  { title: "Approve October timesheets", date: "Tomorrow · 11:00 AM", tag: "Operations", done: false },
];

const todayLabel = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
})
  .format(new Date())
  .toUpperCase();

export function HomePage() {
  const [period, setPeriod] = useState("Last 12 months");
  const [tasks, setTasks] = useState(initialTasks);

  function cyclePeriod() {
    const periods = ["Last 12 months", "Last 30 days", "This year"];
    setPeriod(periods[(periods.indexOf(period) + 1) % periods.length]);
  }

  function toggleTask(index: number) {
    setTasks((current) =>
      current.map((task, taskIndex) =>
        taskIndex === index ? { ...task, done: !task.done } : task,
      ),
    );
  }

  return (
    <div className="dashboard">
      <section className="page-heading dashboard-heading">
        <div>
          <div className="eyebrow">{todayLabel}</div>
          <h1>Good morning, Alex <span className="wave">✦</span></h1>
          <p>Here&apos;s what&apos;s happening with your business today.</p>
        </div>
        <div className="heading-actions">
          <button className="button button-secondary">
            <Download size={15} /> Export report
          </button>
          <button className="button button-primary">
            <Plus size={16} /> Create new
          </button>
        </div>
      </section>

      <section className="metrics-grid" aria-label="Business summary">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="analytics-grid">
        <div className="panel revenue-panel">
          <div className="panel-heading">
            <div>
              <h2>Revenue overview</h2>
              <p>Track how your business is performing</p>
            </div>
            <button className="select-button" onClick={cyclePeriod}>
              <CalendarDays size={14} /> {period} <ChevronDown size={14} />
            </button>
          </div>
          <div className="revenue-totals">
            <strong>$84,250<span>.00</span></strong>
            <span className="growth-pill"><ArrowUpRight size={13} /> 18.6%</span>
            <span className="revenue-comparison">vs. $71,020 last year</span>
          </div>
          <RevenueChart />
          <div className="chart-legend">
            <span><i className="legend-dot legend-revenue" /> Revenue</span>
            <span><i className="legend-dot legend-expenses" /> Expenses</span>
          </div>
        </div>
        <div className="panel growth-panel">
          <div className="panel-heading">
            <div>
              <h2>Customer growth</h2>
              <p>Your audience is growing</p>
            </div>
            <button className="icon-button panel-more" aria-label="More customer growth options">
              <Ellipsis size={19} />
            </button>
          </div>
          <div className="customer-total">
            <strong>2,840</strong>
            <span className="growth-pill"><ArrowUpRight size={13} /> 12.8%</span>
          </div>
          <span className="customer-caption">total customers this year</span>
          <CustomerChart />
          <div className="chart-legend growth-legend">
            <span><i className="legend-dot legend-customers" /> New customers</span>
            <span className="growth-target">+324 this year</span>
          </div>
        </div>
      </section>

      <section className="panel transactions-panel">
        <div className="panel-heading transactions-heading">
          <div>
            <h2>Recent transactions</h2>
            <p>A snapshot of your latest business activity</p>
          </div>
          <button className="text-button">View all <ArrowRight size={14} /></button>
        </div>
        <div className="table-scroll">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Payment method</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.name}>
                  <td>
                    <div className="customer-cell">
                      <span className={`customer-avatar ${transaction.color}`}>{transaction.initials}</span>
                      <span className="customer-identity">
                        <strong>{transaction.name}</strong>
                        <small>{transaction.email}</small>
                      </span>
                    </div>
                  </td>
                  <td className="date-cell">{transaction.date}</td>
                  <td className="amount-cell">{transaction.amount}</td>
                  <td><span className={`status-pill status-${transaction.status.toLowerCase()}`}>{transaction.status}</span></td>
                  <td className="method-cell">{transaction.method}</td>
                  <td><button className="icon-button row-more" aria-label={`More options for ${transaction.name}`}><Ellipsis size={18} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bottom-grid">
        <div className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent activity</h2>
              <p>The latest updates across your workspace</p>
            </div>
            <button className="icon-button panel-more" aria-label="More recent activity options">
              <Ellipsis size={19} />
            </button>
          </div>
          <div className="activity-list">
            {activities.map(({ icon: Icon, tone, title, detail, time }) => (
              <div className="activity-item" key={title}>
                <span className={`activity-icon tone-${tone}`}><Icon size={15} /></span>
                <div className="activity-copy">
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </div>
                <time>{time}</time>
              </div>
            ))}
          </div>
          <button className="text-button activity-link">View activity log <ArrowRight size={14} /></button>
        </div>

        <div className="panel tasks-panel">
          <div className="panel-heading">
            <div>
              <h2>Upcoming tasks</h2>
              <p>Stay on top of what&apos;s next</p>
            </div>
            <button className="text-button">View all <ArrowRight size={14} /></button>
          </div>
          <div className="task-list">
            {tasks.length ? tasks.map((task, index) => (
              <div className={`task-item ${task.done ? "task-done" : ""}`} key={task.title}>
                <button
                  aria-label={`${task.done ? "Mark incomplete" : "Complete"} ${task.title}`}
                  aria-pressed={task.done}
                  className="task-check"
                  onClick={() => toggleTask(index)}
                >
                  {task.done && <Check size={12} />}
                </button>
                <div className="task-copy">
                  <strong>{task.title}</strong>
                  <span><Clock3 size={12} /> {task.date}</span>
                </div>
                <span className={`task-tag tag-${task.tag.toLowerCase()}`}>{task.tag}</span>
              </div>
            )) : (
              <div className="task-empty">
                <span className="empty-icon"><Check size={20} /></span>
                <strong>All caught up!</strong>
                <span>You&apos;ve completed every task.</span>
              </div>
            )}
          </div>
          <button className="add-task-button"><Plus size={15} /> Add a task</button>
        </div>
      </section>
      <footer className="dashboard-footer">
        <span>Made for teams that do more.</span>
        <span className="footer-status"><i /> All systems operational</span>
      </footer>
    </div>
  );
}

function MetricCard({ metric }: { metric: Metric }) {
  const Icon = metric.icon;
  return (
    <article className="metric-card">
      <div className={`metric-icon metric-${metric.tone}`}><Icon size={18} strokeWidth={1.9} /></div>
      <span className="metric-label">{metric.label}</span>
      <strong className="metric-value">{metric.value}</strong>
      <div className="metric-foot">
        <span className={`metric-change ${metric.positive ? "change-positive" : "change-neutral"}`}>
          {metric.positive && <ArrowUpRight size={13} />}
          {metric.change}
        </span>
        <span>{metric.note}</span>
      </div>
    </article>
  );
}

function RevenueChart() {
  const points = revenueData.map((value, index) => {
    const x = 40 + (index * 600) / (revenueData.length - 1);
    const y = 172 - (value * 1.38);
    return `${x},${y}`;
  });
  const line = `M ${points.join(" L ")}`;
  const area = `${line} L 640,184 L 40,184 Z`;
  const expensePoints = [22, 32, 27, 38, 33, 45, 37, 49, 45, 57, 48, 61].map((value, index) => {
    const x = 40 + (index * 600) / 11;
    const y = 172 - value * 1.38;
    return `${x},${y}`;
  });

  return (
    <div className="revenue-chart">
      <div className="chart-y-labels"><span>$10k</span><span>$7.5k</span><span>$5k</span><span>$2.5k</span><span>$0</span></div>
      <svg viewBox="0 0 680 198" role="img" aria-label="Revenue chart showing an upward trend from January through December">
        <defs>
          <linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#7559e8" stopOpacity=".17" />
            <stop offset="100%" stopColor="#7559e8" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[20, 58, 96, 134, 172].map((y) => <line key={y} x1="40" x2="640" y1={y} y2={y} className="chart-grid-line" />)}
        <path d={area} fill="url(#revenue-fill)" />
        <path d={`M ${expensePoints.join(" L ")}`} className="chart-expense-line" />
        <path d={line} className="chart-revenue-line" />
        <circle cx="640" cy={172 - revenueData[11] * 1.38} r="4.3" className="chart-last-point" />
        {months.map((month, index) => (
          <text key={month} x={40 + (index * 600) / 11} y="195" textAnchor="middle" className="chart-month-label">{month}</text>
        ))}
      </svg>
    </div>
  );
}

function CustomerChart() {
  return (
    <div className="customer-chart">
      <div className="customer-y-labels"><span>300</span><span>225</span><span>150</span><span>75</span><span>0</span></div>
      <div className="customer-chart-plot">
        {[0, 1, 2, 3, 4].map((line) => <span className="customer-grid-line" key={line} style={{ top: `${line * 25}%` }} />)}
        <div className="customer-bars">
          {customerData.map((value, index) => (
            <div className="customer-bar-group" key={months[index]}>
              <span className="customer-bar" style={{ height: `${value}%` }} />
            </div>
          ))}
        </div>
        <div className="customer-months">
          {months.map((month, index) => <span key={month}>{index % 2 === 0 ? month : ""}</span>)}
        </div>
      </div>
    </div>
  );
}

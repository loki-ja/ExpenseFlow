import { useEffect, useState } from "react";
import API from "../services/api";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const categoryColors = [
  "#9366f5",
  "#f59e8b",
  "#38bdf8",
  "#34d399",
  "#facc15",
  "#fb7185",
  "#a78bfa",
  "#94a3b8",
];

function Dashboard() {
  const currency = localStorage.getItem("currency") || "₹";

  const [transactions, setTransactions] = useState([]);
const [payments, setPayments] = useState([]);
const [salary, setSalary] = useState(null);
const [savingsGoals, setSavingsGoals] = useState([]);
const [loading, setLoading] = useState(true);

  const formatAmount = (amount) => {
    return `${currency}${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      const [
        transactionResponse,
        paymentResponse,
        salaryResponse,
        savingsGoalResponse,
      ] = await Promise.all([
        API.get("/transactions"),
        API.get("/payments"),
        API.get("/salary"),
        API.get("/savings-goals"),
      ]);

      setTransactions(transactionResponse.data);
      setPayments(paymentResponse.data);
      setSalary(salaryResponse.data);
      setSavingsGoals(savingsGoalResponse.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardData();
}, []);

  // Current calendar month
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const isCurrentMonth = (transaction) => {
    const date = new Date(transaction.date);

    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    );
  };

  // Current month transactions
  const currentMonthTransactions = transactions.filter(isCurrentMonth);

  // Monthly income (preserves old income records)
  const salaryHistory = salary?.paymentHistory || [];

const currentMonthSalary = salaryHistory
  .filter((payment) => {
    const date = new Date(payment.paidDate);

    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    );
  })
  .reduce((total, payment) => total + Number(payment.amount), 0);

const legacyIncome = currentMonthTransactions
  .filter((t) => t.type === "income")
  .reduce((total, t) => total + Number(t.amount), 0);

const monthlyIncome =
  currentMonthSalary > 0 ? currentMonthSalary : legacyIncome;

  // Current month expenses
  const totalExpenses = currentMonthTransactions
    .filter((t) => t.type === "expense")
    .reduce((total, t) => total + Number(t.amount), 0);

  // Savings contributed this month
  const monthlySavings = currentMonthTransactions
    .filter((t) => t.type === "saving")
    .reduce((total, t) => total + Number(t.amount), 0);

  // Cumulative savings across all months
  const totalSavings = transactions
    .filter((t) => t.type === "saving")
    .reduce((total, t) => total + Number(t.amount), 0);

  // Available balance for the current month
  const currentBalance = monthlyIncome - totalExpenses - monthlySavings;

  // Expense categories for current month
  const categoryData = Object.values(
    currentMonthTransactions
      .filter((t) => t.type === "expense")
      .reduce((result, transaction) => {
        const category = transaction.category || "Other";

        if (!result[category]) {
          result[category] = {
            name: category,
            value: 0,
          };
        }

        result[category].value += Number(transaction.amount);

        return result;
      }, {})
  );

  // Last 6 calendar months
  const monthlyData = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(currentYear, currentMonth - i, 1);

    monthlyData.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: date.toLocaleString("en-IN", { month: "short" }),
      label: date.toLocaleString("en-IN", { month: "short", year: "2-digit" }),
      year: date.getFullYear(),
      income: 0,
      expenses: 0,
    });
  }

  transactions.forEach((transaction) => {
    const date = new Date(transaction.date);

    if (isNaN(date.getTime())) return;

    const monthRecord = monthlyData.find(
      (item) =>
        item.year === date.getFullYear() &&
        Number(item.key.split("-")[1]) === date.getMonth()
    );

    if (!monthRecord) return;

    if (transaction.type === "income") {
      monthRecord.income += Number(transaction.amount);
    }

    if (transaction.type === "expense") {
      monthRecord.expenses += Number(transaction.amount);
    }
  });

  // Upcoming payments used by the dashboard and financial score
  const upcomingPayments = payments
    .filter((payment) => payment.status !== "completed")
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  const overduePayments = payments.filter(
    (payment) =>
      payment.status !== "completed" &&
      new Date(payment.dueDate) < new Date()
  ).length;

// Financial Health Score (0–10)
const savingsRate =
  monthlyIncome > 0
    ? Math.max(
        0,
        ((monthlyIncome - totalExpenses - monthlySavings) / monthlyIncome) * 100
      )
    : 0;

const financialHealthScore =
  monthlyIncome > 0
    ? Math.min(
        10,
        Math.round(
          Math.min(savingsRate / 20, 1) * 5 +
          (currentBalance > 0 ? 3 : 0) +
          (overduePayments === 0 ? 2 : 0)
        )
      )
    : 0;

const financialHealthLabel =
  financialHealthScore >= 8
    ? "Excellent"
    : financialHealthScore >= 6
    ? "Good"
    : financialHealthScore >= 4
    ? "Fair"
    : "Needs Improvement";

  // Recent five transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="dashboard">

      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome back! Here's your financial overview.</p>
        </div>
      </div>

      {loading ? (
        <p>Loading your financial overview...</p>
      ) : (
        <>
          {/* Financial Summary */}
          <div className="summary-cards">

            <div className="summary-card">
              <h3>Monthly Income</h3>
              <h2>{formatAmount(monthlyIncome)}</h2>
              <p>Your income this month</p>
            </div>

            <div className="summary-card">
              <h3>Total Expenses</h3>
              <h2>{formatAmount(totalExpenses)}</h2>
              <p>Your expenses this month</p>
            </div>

            <div className="summary-card">
              <h3>Current Balance</h3>
              <h2>{formatAmount(currentBalance)}</h2>
              <p>Available balance this month</p>
            </div>

            <div className="summary-card">
              <h3>Total Savings</h3>
              <h2>{formatAmount(totalSavings)}</h2>
              <p>Your accumulated savings</p>
            </div>

          </div>

          {/* Charts: six-month graph and square category chart */}
          <div className="dashboard-two-column dashboard-chart-row">
            <div className="chart-card dashboard-income-chart">
              <h2>Income vs Expenses</h2>
              <p>Monthly financial comparison · Last 6 months</p>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#302b43" />
                    <XAxis dataKey="label" stroke="#9993ad" />
                    <YAxis stroke="#9993ad" />
                    <Tooltip
                      formatter={(value) => formatAmount(value)}
                      labelFormatter={(_, payload) =>
                        payload?.[0]?.payload
                          ? `${payload[0].payload.month} ${payload[0].payload.year}`
                          : ""
                      }
                      contentStyle={{
                        backgroundColor: "#1c1929",
                        border: "1px solid #403653",
                        borderRadius: "10px",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="income" fill="#9366f5" name="Income" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expenses" fill="#f59e8b" name="Expenses" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="category-card dashboard-category-card">
              <h2>Spending by Category</h2>
              <p>Your expense breakdown this month</p>

              {categoryData.length === 0 ? (
                <div className="dashboard-empty-state">No expenses recorded this month.</div>
              ) : (
                <div className="category-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="46%"
                        innerRadius={48}
                        outerRadius={88}
                        paddingAngle={4}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={categoryColors[index % categoryColors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatAmount(value)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Payments and Savings Goals */}
          <div className="dashboard-two-column dashboard-planning-row">
            <div className="upcoming-payments dashboard-upcoming-card">
              <div className="section-heading">
                <div>
                  <h2>Upcoming Payments</h2>
                  <p>Your scheduled bills and payments</p>
                </div>
                <span>{upcomingPayments.length} Upcoming</span>
              </div>

              <div className="payment-list">
                {upcomingPayments.length === 0 ? (
                  <p className="dashboard-empty-state">No upcoming payments found.</p>
                ) : (
                  upcomingPayments.map((payment) => (
                    <div className="payment-item" key={payment._id}>
                      <div>
                        <h3>{payment.title}</h3>
                        <p>Due: {new Date(payment.dueDate).toLocaleDateString("en-IN")}</p>
                      </div>
                      <h3>{formatAmount(payment.amount)}</h3>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="category-card dashboard-savings-card">
              <div className="section-heading">
                <div>
                  <h2>Savings Goal Tracker</h2>
                  <p>Track your progress towards financial goals</p>
                </div>
                <span>{savingsGoals.length} Goals</span>
              </div>

              {savingsGoals.length === 0 ? (
                <div className="dashboard-empty-state">
                  No savings goals yet. Create a goal in Savings Goals to see it here.
                </div>
              ) : (
                <div className="dashboard-savings-list">
                  {savingsGoals.slice(0, 3).map((goal) => {
                    const target = Number(goal.targetAmount || 0);
                    const saved = Number(goal.savedAmount || 0);
                    const progress = target > 0
                      ? Math.min(100, Math.max(0, (saved / target) * 100))
                      : 0;

                    return (
                      <div className="dashboard-savings-item" key={goal._id}>
                        <div className="dashboard-savings-title">
                          <strong>{goal.title}</strong>
                          <span>{progress.toFixed(0)}%</span>
                        </div>
                        <div className="dashboard-savings-progress">
                          <div style={{ width: `${progress}%` }} />
                        </div>
                        <p>{formatAmount(saved)} saved of {formatAmount(target)}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Financial Health and Recent Transactions */}
<div className="dashboard-two-column dashboard-insights-row">

          {/* Financial Health Score */}
<div className="category-card dashboard-health-card">

  <div className="dashboard-health-icon">
    <svg viewBox="0 0 24 24" fill="none">
      <rect x="3" y="13" width="4" height="8" rx="1" fill="currentColor" />
      <rect x="10" y="8" width="4" height="13" rx="1" fill="currentColor" />
      <rect x="17" y="3" width="4" height="18" rx="1" fill="currentColor" />
    </svg>
  </div>

  <h2>Financial Health Score</h2>

  <p className="dashboard-health-description">
    Based on your savings rate, monthly balance and overdue payments.
  </p>

  <div className="dashboard-health-award">
    <span className="dashboard-laurel">❧</span>

    <strong>{financialHealthScore}</strong>

    <span className="dashboard-health-out-of">/ 10</span>

    <span className="dashboard-laurel dashboard-laurel-right">❧</span>
  </div>

  <div className="dashboard-health-label">
    {financialHealthLabel}
  </div>

  <div className="dashboard-health-track">
    <div
      style={{
        width: `${financialHealthScore * 10}%`
      }}
    />
  </div>

  <div className="dashboard-health-metrics">

    <div className="dashboard-health-metric">
      <span className="dashboard-metric-icon">♧</span>
      <div>
        <span>Savings Rate</span>
        <strong>{savingsRate.toFixed(1)}%</strong>
      </div>
    </div>

    <div className="dashboard-health-metric">
      <span className="dashboard-metric-icon">▣</span>
      <div>
        <span>Overdue Payments</span>
        <strong>{overduePayments}</strong>
      </div>
    </div>

  </div>

</div>

          {/* Recent Transactions */}
          <div className="recent-transactions">
            <div className="section-heading">
              <div>
                <h2>Recent Transactions</h2>
                <p>Your latest financial activities</p>
              </div>

              <span>Latest Activity</span>
            </div>

            {recentTransactions.length === 0 ? (
              <p>No transactions found.</p>
            ) : (
              <div className="transaction-table-wrapper">
                <table className="transaction-table">
                  <thead>
                    <tr>
                      <th>Transaction</th>
                      <th>Category / Description</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Type</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentTransactions.map((transaction) => (
                      <tr key={transaction._id}>
                        <td>{transaction.title}</td>

                        <td>
                          {transaction.category ||
                            transaction.description ||
                            "-"}
                        </td>

                        <td>
                          {new Date(transaction.date).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </td>

                        <td className={transaction.type}>
                          {transaction.type === "expense" ? "-" : "+"}
                          {formatAmount(transaction.amount)}
                        </td>

                        <td>
                          <span
                            className={`status-badge ${transaction.type}`}
                          >
                            {transaction.type === "income"
                              ? "Income (Old)"
                              : transaction.type}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
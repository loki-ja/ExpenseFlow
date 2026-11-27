import { useEffect, useState } from "react";
import API from "../services/api";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const getCurrentMonth = () => {
  const today = new Date();

  return `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}`;
};

const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
const [selectedType, setSelectedType] = useState("all");

  const initialForm = {
    amount: "",
    type: "expense",
    category: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
  };

  const [form, setForm] = useState(initialForm);

  const fetchTransactions = async () => {
    try {
      const response = await API.get("/transactions");
      setTransactions(response.data);
      setError("");
    } catch (err) {
      setError("Unable to load transactions. Please login again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleTypeChange = (e) => {
    setForm({
      ...form,
      type: e.target.value,
      category: "",
      description: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = {
        amount: Number(form.amount),
        type: form.type,
        date: form.date,
        category: form.type === "expense" ? form.category : "",
        description: form.type === "saving" ? form.description : "",
      };

      if (editingId) {
        await API.put(`/transactions/${editingId}`, data);
      } else {
        await API.post("/transactions", data);
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchTransactions();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save transaction."
      );
    }
  };

  const handleEdit = (transaction) => {
    setEditingId(transaction._id);

    setForm({
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category || "",
      date: new Date(transaction.date).toISOString().split("T")[0],
      description: transaction.description || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/transactions/${id}`);
      await fetchTransactions();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete transaction."
      );
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  // Filter transactions by selected month
const monthlyTransactions = transactions.filter((transaction) => {
  const date = new Date(transaction.date);

  const transactionMonth = `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;

  return transactionMonth === selectedMonth;
});

// Filter by transaction type
const filteredTransactions =
  selectedType === "all"
    ? monthlyTransactions
    : monthlyTransactions.filter(
        (transaction) => transaction.type === selectedType
      );

// Calculate monthly totals
const monthlyIncome = monthlyTransactions
  .filter((t) => t.type === "income")
  .reduce((total, t) => total + Number(t.amount), 0);

const monthlyExpenses = monthlyTransactions
  .filter((t) => t.type === "expense")
  .reduce((total, t) => total + Number(t.amount), 0);

const monthlySavings = monthlyTransactions
  .filter((t) => t.type === "saving")
  .reduce((total, t) => total + Number(t.amount), 0);

  // Generate available months from transaction history
const monthOptions = [
  ...new Set([
    getCurrentMonth(),
    ...transactions.map((transaction) => {
      const date = new Date(transaction.date);

      return `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;
    }),
  ]),
].sort((a, b) => b.localeCompare(a));

// Format month for display
const formatMonth = (month) => {
  const [year, monthNumber] = month.split("-");

  return new Date(
    Number(year),
    Number(monthNumber) - 1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

  const currencySymbol = localStorage.getItem("currency") || "₹";

const formatAmount = (transaction) => {
  const sign = transaction.type === "expense" ? "-" : "+";

  return `${sign}${currencySymbol}${Number(transaction.amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

  return (
    <div className="dashboard transactions-page">
      <div className="dashboard-header">
        <div>
          <h1>Transactions</h1>
          <p>Manage your expenses and savings.</p>
        </div>
      </div>

      {error && <div className="auth-error">{error}</div>}

      <div className="category-card transaction-form-card">
        <h2>{editingId ? "Edit Transaction" : "Add New Transaction"}</h2>
        <p>Enter your financial transaction details.</p>

        <form className="transaction-form" onSubmit={handleSubmit}>
          <div className="form-grid">

            <div>
              <label>Amount ({currencySymbol})</label>
              <input
                name="amount"
                type="number"
                placeholder="Enter amount"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Transaction Type</label>
              <select
                name="type"
                value={form.type}
                onChange={handleTypeChange}
                disabled={editingId && form.type === "income"}
              >
                <option value="expense">Expense</option>
                <option value="saving">Saving</option>

                {editingId && form.type === "income" && (
                  <option value="income">Income (Old Record)</option>
                )}
              </select>
            </div>

            {form.type === "expense" && (
              <div>
                <label>Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Food">Food</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Transport">Transport</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Health">Health</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            )}

            {form.type === "saving" && (
              <div>
                <label>Saving Description</label>
                <input
                  name="description"
                  type="text"
                  placeholder="e.g. Monthly Savings"
                  value={form.description}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            {form.type === "income" && (
              <div>
                <label>Old Income Record</label>
                <input
                  type="text"
                  value="Existing income record"
                  disabled
                />
              </div>
            )}

            <div>
              <label>Date</label>
              <input
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <div className="form-buttons">
            <button type="submit">
              {editingId ? "Update Transaction" : "Add Transaction"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-button"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

     <div className="recent-transactions transaction-history-section">

  {/* HISTORY HEADER */}
  <div className="section-heading transaction-history-heading">
    <div>
      <h2>Transaction History</h2>
      <p>Your monthly financial archive</p>
    </div>

    <div className="history-controls">
      <select
        value={selectedMonth}
        onChange={(e) => setSelectedMonth(e.target.value)}
      >
        {monthOptions.map((month) => (
          <option key={month} value={month}>
            {formatMonth(month)}
          </option>
        ))}
      </select>

      <span>{monthlyTransactions.length} Transactions</span>
    </div>
  </div>

  {/* MONTHLY SUMMARY */}
  <div className="monthly-transaction-summary">

    <div className="monthly-summary-card">
      <h3>Total Income</h3>
      <h2 className="income">
  {currencySymbol}{monthlyIncome.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}
</h2>
    </div>

    <div className="monthly-summary-card">
      <h3>Total Expenses</h3>
      <h2 className="expense">
  {currencySymbol}{monthlyExpenses.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}
</h2>
    </div>

    <div className="monthly-summary-card">
      <h3>Total Savings</h3>
      <h2 className="saving">
  {currencySymbol}{monthlySavings.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}
</h2>
    </div>

    <div className="monthly-summary-card">
      <h3>Total Transactions</h3>
      <h2>{monthlyTransactions.length}</h2>
    </div>

  </div>

  {/* TRANSACTION TYPE FILTERS */}
<div className="transaction-type-filters">
  {[
    { label: "All", value: "all" },
    { label: "Income", value: "income" },
    { label: "Expenses", value: "expense" },
    { label: "Savings", value: "saving" },
  ].map((filter) => (
    <button
      key={filter.value}
      type="button"
      className={selectedType === filter.value ? "active" : ""}
      onClick={() => setSelectedType(filter.value)}
    >
      {filter.label}
    </button>
  ))}
</div>

        {loading ? (
          <p>Loading transactions...</p>
        ) : filteredTransactions.length === 0 ? (
  <p>No transactions found for {formatMonth(selectedMonth)}.</p>
        ) : (
          <div className="transaction-table-wrapper">
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Type</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction._id}>
                    <td data-label="Title">{transaction.title}</td>

                    <td data-label="Category">
                      {transaction.category || "-"}
                    </td>

                    <td data-label="Date">
                      {new Date(transaction.date).toLocaleDateString("en-IN")}
                    </td>

                    <td
                      data-label="Amount"
                      className={transaction.type}
                    >
                      {formatAmount(transaction)}
                    </td>

                    <td data-label="Type">
                      <span className={`status-badge ${transaction.type}`}>
                        {transaction.type === "income"
                          ? "Income (Old)"
                          : transaction.type}
                      </span>
                    </td>

                    <td data-label="Actions">
                      <div className="transaction-actions">
                        <button
                          className="edit-button"
                          onClick={() => handleEdit(transaction)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDelete(transaction._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Transactions;
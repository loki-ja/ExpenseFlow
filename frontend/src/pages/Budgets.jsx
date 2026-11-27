import { useEffect, useState } from "react";
import API from "../services/api";

function Budgets() {
  const currency = localStorage.getItem("currency") || "₹";

  // Salary states
  const [salary, setSalary] = useState(null);
  const [salaryLoading, setSalaryLoading] = useState(true);
  const [salaryEditing, setSalaryEditing] = useState(false);

  // Salary history year filter
const [selectedSalaryYear, setSelectedSalaryYear] = useState(
  new Date().getFullYear()
);

  const [salaryForm, setSalaryForm] = useState({
    amount: "",
    salaryType: "fixed_date",
    salaryDay: "1",
    firstPaymentDate: "",
  });

  // Payment states
  const [payments, setPayments] = useState([]);
  // Monthly payments archive filter
const [selectedPaymentMonth, setSelectedPaymentMonth] = useState(() => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
});
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [editingPaymentId, setEditingPaymentId] = useState(null);

  const [paymentForm, setPaymentForm] = useState({
    title: "",
    amount: "",
    dueDate: "",
    duration: "1",
  });

  // Messages
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch salary settings
  const fetchSalary = async () => {
    try {
      const response = await API.get("/salary");
      setSalary(response.data);

      if (response.data) {
        setSalaryForm({
          amount: response.data.amount,
          salaryType: response.data.salaryType,
          salaryDay: response.data.salaryDay || "1",
          firstPaymentDate: response.data.firstPaymentDate
            ? new Date(response.data.firstPaymentDate)
                .toISOString()
                .split("T")[0]
            : "",
        });
      }
    } catch (err) {
      setError("Unable to load salary settings.");
    } finally {
      setSalaryLoading(false);
    }
  };

  // Fetch monthly payments
  const fetchPayments = async () => {
    try {
      const response = await API.get("/payments");
      setPayments(response.data);
    } catch (err) {
      setError("Unable to load monthly payments.");
    } finally {
      setPaymentLoading(false);
    }
  };

  // Save salary settings
const handleSalarySubmit = async (e) => {
  e.preventDefault();
  setMessage("");
  setError("");

  try {
    const data = {
      ...salaryForm,
      amount: Number(salaryForm.amount),
      salaryDay:
        salaryForm.salaryType === "fixed_date"
          ? Number(salaryForm.salaryDay)
          : undefined,
    };

    if (salary) {
      await API.put("/salary", data);
      setMessage("Salary settings updated successfully!");
    } else {
      await API.post("/salary", data);
      setMessage("Salary settings added successfully!");
    }

    setSalaryEditing(false);
    await fetchSalary();
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to save salary settings."
    );
  }
};

// Record salary payment
const handleRecordSalary = async () => {
  const confirmed = window.confirm(
    "Are you sure you want to record this salary payment?"
  );

  if (!confirmed) return;

  try {
    await API.post("/salary/record-payment", {
  paidDate: new Date(salary.nextPaymentDate)
    .toISOString()
    .split("T")[0],
});

    setMessage("Salary payment recorded successfully!");
    await fetchSalary();
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to record salary payment."
    );
  }
};

// Add or update monthly payment
const handlePaymentSubmit = async (e) => {
  e.preventDefault();
  setMessage("");
  setError("");

  const data = {
    ...paymentForm,
    amount: Number(paymentForm.amount),
    duration: Number(paymentForm.duration),
  };

  try {
    if (editingPaymentId) {
      await API.put(`/payments/${editingPaymentId}`, data);
      setMessage("Payment updated successfully!");
    } else {
      await API.post("/payments", data);
      setMessage("Payment added successfully!");
    }

    resetPaymentForm();
    await fetchPayments();
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to save payment."
    );
  }
};

// Reset payment form
const resetPaymentForm = () => {
  setPaymentForm({
    title: "",
    amount: "",
    dueDate: "",
    duration: "1",
  });

  setEditingPaymentId(null);
};

// Edit payment
const handleEditPayment = (payment) => {
  console.log("Edit button clicked:", payment);
  setPaymentForm({
    title: payment.title,
    amount: payment.amount,
    dueDate: new Date(payment.dueDate).toISOString().split("T")[0],
    duration: String(payment.duration),
  });

  setEditingPaymentId(payment._id);

  window.scrollTo({ top: 0, behavior: "smooth" });
};

// Mark payment as paid
const handlePayPayment = async (id) => {
  const confirmed = window.confirm(
    "Have you paid this bill? This will add an expense transaction."
  );

  if (!confirmed) return;

  try {
    await API.patch(`/payments/${id}/pay`, {
      paidDate: new Date().toISOString().split("T")[0],
    });

    setMessage("Payment recorded successfully!");
    await fetchPayments();
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to record payment."
    );
  }
};

// Delete payment
const handleDeletePayment = async (id) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this payment?"
  );

  if (!confirmed) return;

  try {
    await API.delete(`/payments/${id}`);

    setMessage("Payment deleted successfully!");
    await fetchPayments();

    if (editingPaymentId === id) {
      resetPaymentForm();
    }
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to delete payment."
    );
  }
};

  useEffect(() => {
    fetchSalary();
    fetchPayments();
  }, []);

  // Available years in salary history
const salaryYears = [
  ...new Set([
    new Date().getFullYear(),
    ...(salary?.paymentHistory || []).map(
      (payment) => payment.periodYear
    ),
  ]),
].sort((a, b) => b - a);

// Filter salary payments by selected year
const yearlySalaryPayments = (salary?.paymentHistory || [])
  .filter(
    (payment) => payment.periodYear === Number(selectedSalaryYear)
  )
  .sort(
    (a, b) => new Date(b.paidDate) - new Date(a.paidDate)
  );

// Calculate yearly total
const yearlySalaryTotal = yearlySalaryPayments.reduce(
  (total, payment) => total + Number(payment.amount),
  0
);

// Available months in payment history
const paymentMonthOptions = [
  ...new Set([
    `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`,
    ...payments.flatMap((payment) =>
      (payment.paymentHistory || []).map((history) =>
        `${history.periodYear}-${String(history.periodMonth).padStart(2, "0")}`
      )
    ),
  ]),
].sort((a, b) => b.localeCompare(a));

// Filter payment history by selected month
const monthlyPaymentHistory = payments
  .flatMap((payment) =>
    (payment.paymentHistory || [])
      .filter(
        (history) =>
          `${history.periodYear}-${String(history.periodMonth).padStart(2, "0")}` ===
          selectedPaymentMonth
      )
      .map((history) => ({
        ...history,
        paymentTitle: payment.title,
      }))
  )
  .sort((a, b) => new Date(b.paidDate) - new Date(a.paidDate));

// Calculate monthly payment totals
const monthlyPaidTotal = monthlyPaymentHistory.reduce(
  (total, payment) => total + Number(payment.amount),
  0
);

  const formatAmount = (amount) =>
    `${currency}${Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="budgets-page">

      <div className="dashboard-header">
        <div>
          <h1>Budget & Payments</h1>
          <p>Manage your monthly salary and recurring payments.</p>
        </div>
      </div>

      {message && <div className="budget-success">{message}</div>}
      {error && <div className="auth-error">{error}</div>}

      {/* MONTHLY SALARY SECTION */}
<div className="category-card salary-section">
<div className="section-heading salary-section-heading">
    <div>
      <h2>Monthly Salary</h2>
      <p>Manage your salary settings and payment history.</p>
    </div>
    {salary && !salaryEditing && (
  <button
    className="edit-button"
    onClick={() => setSalaryEditing(true)}
  >
    Edit Settings
  </button>
)}
  </div>

  {salaryLoading ? (
    <p>Loading salary information...</p>
  ) : (
    <>
      {!salaryEditing && salary ? (
        <>
          <div className="salary-details salary-details-card">
            <h2>{formatAmount(salary.amount)}</h2>

            <p>
              Salary Type:{" "}
              {salary.salaryType === "fixed_date"
                ? `Fixed Date (Every Month, Day ${salary.salaryDay})`
                : "Every 30 Days"}
            </p>

            <p>
              Next Payment:{" "}
              {new Date(salary.nextPaymentDate).toLocaleDateString("en-IN")}
            </p>

            <button
              type="button"
              onClick={handleRecordSalary}
            >
              Record Salary Payment
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={handleSalarySubmit} className="budget-form">
          <h3>{salary ? "Update Salary Settings" : "Add Salary Settings"}</h3>

          <div className="budget-form-grid">
            <div>
              <label>Salary Amount ({currency})</label>
              <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                placeholder="Enter salary amount"
                value={salaryForm.amount}
                onChange={(e) =>
                  setSalaryForm({
                    ...salaryForm,
                    amount: e.target.value,
                  })
                }
                required
              />
            </div>

            <div>
              <label>Salary Type</label>
              <select
                value={salaryForm.salaryType}
                onChange={(e) =>
                  setSalaryForm({
                    ...salaryForm,
                    salaryType: e.target.value,
                  })
                }
              >
                <option value="fixed_date">Fixed Date Every Month</option>
                <option value="every_30_days">Every 30 Days</option>
              </select>
            </div>

            {salaryForm.salaryType === "fixed_date" && (
              <div>
                <label>Salary Day</label>
                <select
                  value={salaryForm.salaryDay}
                  onChange={(e) =>
                    setSalaryForm({
                      ...salaryForm,
                      salaryDay: e.target.value,
                    })
                  }
                >
                  {Array.from({ length: 31 }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      {index + 1}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {salaryForm.salaryType === "every_30_days" && (
  <div>
    <label>Starting Payment Date</label>
    <input
      type="date"
      value={salaryForm.firstPaymentDate}
      onChange={(e) =>
        setSalaryForm({
          ...salaryForm,
          firstPaymentDate: e.target.value,
        })
      }
      required
    />
  </div>
)}
          </div>

          <div className="budget-buttons">
            <button type="submit">
              {salary ? "Update Salary" : "Save Salary"}
            </button>

            {salary && (
              <button
                type="button"
                className="cancel-button"
                onClick={() => setSalaryEditing(false)}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {/* SALARY PAYMENT HISTORY */}
      {salary && (
        <div className="recent-transactions salary-history-card">
          <div className="section-heading salary-history-heading">
  <div>
    <h3>Salary Payment History</h3>
    <p>Your yearly salary archive.</p>
  </div>

  <div className="salary-history-controls">
    <select
      value={selectedSalaryYear}
      onChange={(e) => setSelectedSalaryYear(Number(e.target.value))}
    >
      {salaryYears.map((year) => (
        <option key={year} value={year}>
          {year}
        </option>
      ))}
    </select>

    <span>{yearlySalaryPayments.length} Payments</span>
  </div>
</div>

          {!yearlySalaryPayments.length ? (
  <p>No salary payments recorded for {selectedSalaryYear}.</p>
) : (
  <>
  <div className="salary-yearly-summary">
    <div>
      <span>Total Salary Received</span>
      <h3>{formatAmount(yearlySalaryTotal)}</h3>
    </div>
    <div>
      <span>Payments Recorded</span>
      <h3>{yearlySalaryPayments.length}</h3>
    </div>
  </div>
            <div className="transaction-table-wrapper">
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th>Payment Date</th>
                    <th>Salary Period</th>
                    <th>Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {yearlySalaryPayments.map((payment, index) => (
                    <tr key={index}>
                      <td>
                        {new Date(payment.paidDate).toLocaleDateString("en-IN")}
                      </td>

                      <td>
                        {new Date(
                          payment.periodYear,
                          payment.periodMonth - 1
                        ).toLocaleString("en-IN", {
                          month: "long",
                          year: "numeric",
                        })}
                      </td>

                      <td className="income">
                        +{formatAmount(payment.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
              </>
          )}
        </div>
      )}
    </>
  )}
</div>

      
     {/* MONTHLY PAYMENTS SECTION */}
<div className="category-card monthly-payments-section">
  <div className="section-heading monthly-payments-heading">
    <div>
      <h2>Monthly Payments</h2>
      <p>Manage rent, Wi-Fi, EMI and other recurring payments.</p>
    </div>

    <span>{payments.length} Payments</span>
  </div>

  {/* ADD / EDIT PAYMENT FORM */}
  <div className="payment-form-card monthly-payment-form-card">
    <h3>
      {editingPaymentId ? "Edit Payment" : "Add New Payment"}
    </h3>

    <form onSubmit={handlePaymentSubmit} className="budget-form">
      <div className="budget-form-grid">

        <div>
          <label>Payment Name</label>
          <input
            type="text"
            placeholder="e.g. House Rent, Wi-Fi, EMI"
            value={paymentForm.title}
            onChange={(e) =>
              setPaymentForm({
                ...paymentForm,
                title: e.target.value,
              })
            }
            required
          />
        </div>

        <div>
          <label>Amount ({currency})</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter amount"
            value={paymentForm.amount}
            onChange={(e) =>
              setPaymentForm({
                ...paymentForm,
                amount: e.target.value,
              })
            }
            required
          />
        </div>

        <div>
          <label>First Due Date</label>
          <input
            type="date"
            value={paymentForm.dueDate}
            onChange={(e) =>
              setPaymentForm({
                ...paymentForm,
                dueDate: e.target.value,
              })
            }
            required
          />
        </div>

        <div>
          <label>Duration</label>
          <select
            value={paymentForm.duration}
            onChange={(e) =>
              setPaymentForm({
                ...paymentForm,
                duration: e.target.value,
              })
            }
          >
            {Array.from({ length: 12 }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                {index + 1} {index === 0 ? "Month" : "Months"}
              </option>
            ))}
          </select>
        </div>

      </div>

      <div className="budget-buttons">
        <button type="submit">
          {editingPaymentId ? "Update Payment" : "Add Payment"}
        </button>

        {editingPaymentId && (
          <button
            type="button"
            className="cancel-button"
            onClick={resetPaymentForm}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  </div>

  {/* PAYMENT LIST */}
  <div className="recent-transactions scheduled-payments-card">
    <div className="section-heading">
      <div>
        <h3>Your Scheduled Payments</h3>
        <p>Track your upcoming and completed payments.</p>
      </div>
    </div>

    {paymentLoading ? (
      <p>Loading payments...</p>
    ) : payments.length === 0 ? (
      <p>No monthly payments found. Add your first payment above.</p>
    ) : (
      <div className="transaction-table-wrapper">
        <table className="transaction-table">
          <thead>
            <tr>
              <th>Payment</th>
              <th>Amount</th>
              <th>Next Due Date</th>
              <th>Duration</th>
              <th>Progress</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {payments.map((payment) => (
              <tr key={payment._id}>
                <td>{payment.title}</td>

                <td>{formatAmount(payment.amount)}</td>

                <td>
                  {payment.status === "completed"
                    ? "Completed"
                    : new Date(payment.dueDate).toLocaleDateString("en-IN")}
                </td>

                <td>{payment.duration} Months</td>

                <td>
                  {payment.paymentHistory?.length || 0} / {payment.duration}
                </td>

                <td>
                  <span className={`status-badge ${payment.status}`}>
                    {payment.status}
                  </span>
                </td>

                <td>
                  <div className="transaction-actions">
                    {payment.status !== "completed" && (
                      <>
                        <button
                          className="edit-button"
                          onClick={() => handlePayPayment(payment._id)}
                        >
                          Mark Paid
                        </button>

                        <button
                          className="edit-button"
                          onClick={() => handleEditPayment(payment)}
                        >
                          Edit
                        </button>
                      </>
                    )}

                    <button
                      className="delete-button"
                      onClick={() => handleDeletePayment(payment._id)}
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

  {/* MONTHLY PAYMENT HISTORY */}
<div className="recent-transactions monthly-payment-history-card">
  <div className="section-heading monthly-payment-history-heading">
    <div>
      <h3>Monthly Payment History</h3>
      <p>Your monthly payment archive.</p>
    </div>

    <div className="monthly-payment-history-controls">
      <select
        value={selectedPaymentMonth}
        onChange={(e) => setSelectedPaymentMonth(e.target.value)}
      >
        {paymentMonthOptions.map((month) => {
          const [year, monthNumber] = month.split("-");
          const label = new Date(
            Number(year),
            Number(monthNumber) - 1
          ).toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
          });

          return (
            <option key={month} value={month}>
              {label}
            </option>
          );
        })}
      </select>

      <span>{monthlyPaymentHistory.length} Payments</span>
    </div>
  </div>

  <div className="monthly-payment-summary">
    <div className="monthly-payment-summary-card">
      <span>Total Paid</span>
      <h3>{formatAmount(monthlyPaidTotal)}</h3>
    </div>

    <div className="monthly-payment-summary-card">
      <span>Payments Made</span>
      <h3>{monthlyPaymentHistory.length}</h3>
    </div>
  </div>

  {monthlyPaymentHistory.length === 0 ? (
    <p>No payment history found for this month.</p>
  ) : (
    <div className="transaction-table-wrapper monthly-payment-history-table">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Payment</th>
            <th>Payment Date</th>
            <th>Amount</th>
          </tr>
        </thead>

        <tbody>
          {monthlyPaymentHistory.map((payment, index) => (
            <tr key={`${payment._id || payment.paymentTitle}-${index}`}>
              <td>{payment.paymentTitle}</td>
              <td>
                {new Date(payment.paidDate).toLocaleDateString("en-IN")}
              </td>
              <td>{formatAmount(payment.amount)}</td>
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

export default Budgets;
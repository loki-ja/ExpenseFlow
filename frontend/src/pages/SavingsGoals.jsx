import { useEffect, useState } from "react";
import API from "../services/api";

function SavingsGoals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [contributingId, setContributingId] = useState(null);

  const emptyForm = {
    title: "",
    targetAmount: "",
    savedAmount: "",
    targetDate: "",
    description: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [contributionAmount, setContributionAmount] = useState("");

  const fetchGoals = async () => {
    try {
      const response = await API.get("/savings-goals");
      setGoals(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load savings goals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const currencySymbol = localStorage.getItem("currency") || "₹";

const formatAmount = (amount) => {
  return `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const handleChange = (e) => {
  setForm({ ...form, [e.target.name]: e.target.value });
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const goalData = {
        ...form,
        targetAmount: Number(form.targetAmount),
        savedAmount: Number(form.savedAmount || 0),
        targetDate: form.targetDate || null,
      };

      if (editingId) {
        await API.put(`/savings-goals/${editingId}`, goalData);
        setMessage("Savings goal updated successfully!");
      } else {
        await API.post("/savings-goals", goalData);
        setMessage("Savings goal created successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      fetchGoals();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    }
  };

  const handleEdit = (goal) => {
    setEditingId(goal._id);
    setForm({
      title: goal.title,
      targetAmount: goal.targetAmount,
      savedAmount: goal.savedAmount,
      targetDate: goal.targetDate
        ? goal.targetDate.substring(0, 10)
        : "",
      description: goal.description || "",
    });
    setContributingId(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this goal?")) {
      return;
    }

    try {
      await API.delete(`/savings-goals/${id}`);
      setMessage("Savings goal deleted successfully!");
      fetchGoals();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete goal.");
    }
  };

  const handleContribution = async (id) => {
    if (!contributionAmount || Number(contributionAmount) <= 0) {
      setError("Please enter a valid contribution amount.");
      return;
    }

    try {
      await API.post(`/savings-goals/${id}/contribute`, {
        amount: Number(contributionAmount),
      });

      setContributionAmount("");
      setContributingId(null);
      setMessage("Money added to your savings goal!");
      fetchGoals();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add money.");
    }
  };

  const totalSaved = goals.reduce(
    (sum, goal) => sum + goal.savedAmount,
    0
  );

  const totalTarget = goals.reduce(
    (sum, goal) => sum + goal.targetAmount,
    0
  );

  const completedGoals = goals.filter(
    (goal) => goal.savedAmount >= goal.targetAmount
  ).length;

  return (
    <div className="savings-goals-page">
      <div className="page-header">
        <h1>Savings Goals</h1>
        <p>Plan your future and track your savings progress.</p>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <div className="savings-summary">
        <div className="summary-card">
          <h3>Total Goals</h3>
          <h2>{goals.length}</h2>
        </div>

        <div className="summary-card">
          <h3>Total Saved</h3>
          <h2>{formatAmount(totalSaved)}</h2>
        </div>

        <div className="summary-card">
          <h3>Total Target</h3>
          <h2>{formatAmount(totalTarget)}</h2>
        </div>

        <div className="summary-card">
          <h3>Completed Goals</h3>
          <h2>{completedGoals}</h2>
        </div>
      </div>

      <div className="savings-form-section">
        <h2>{editingId ? "Edit Savings Goal" : "Create New Goal"}</h2>

        <form onSubmit={handleSubmit} className="savings-form">
          <input
            type="text"
            name="title"
            placeholder="Goal title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="targetAmount"
            placeholder="Target amount"
            value={form.targetAmount}
            onChange={handleChange}
            min="1"
            required
          />

          {!editingId && (
            <input
              type="number"
              name="savedAmount"
              placeholder="Initial saved amount"
              value={form.savedAmount}
              onChange={handleChange}
              min="0"
            />
          )}

          <label>Target Date (Optional)</label>
          <input
            type="date"
            name="targetDate"
            value={form.targetDate}
            onChange={handleChange}
          />

          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
          />

          <div className="form-actions">
  <button type="submit">
    {editingId ? "Update Goal" : "Create Goal"}
  </button>

  {editingId && (
    <button
      type="button"
      onClick={() => {
        setEditingId(null);
        setForm(emptyForm);
      }}
    >
      Cancel
    </button>
  )}
</div>
        </form>
      </div>

      <div className="savings-goals-section">
        <h2>Your Savings Goals</h2>

        {loading ? (
          <p>Loading savings goals...</p>
        ) : goals.length === 0 ? (
          <p>No savings goals yet. Create your first goal above!</p>
        ) : (
          <div className="savings-goals-grid">
            {goals.map((goal) => {
              const progress = Math.min(
                (goal.savedAmount / goal.targetAmount) * 100,
                100
              );

              const completed = progress >= 100;

              return (
                <div className="goal-card" key={goal._id}>
                  <div className="goal-card-header">
                    <h3>{goal.title}</h3>
                    <span>{completed ? "Completed" : "In Progress"}</span>
                  </div>

                  <p>{goal.description}</p>

                  <div className="goal-amounts">
                    <span>Saved: {formatAmount(goal.savedAmount)}</span>
                    <span>Target: {formatAmount(goal.targetAmount)}</span>
                  </div>

                  <div className="goal-progress-track">
                    <div
                      className="goal-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <p>{progress.toFixed(1)}% completed</p>

                  <p>
                    Remaining:{" "}
                    {formatAmount(
                      Math.max(goal.targetAmount - goal.savedAmount, 0)
                    )}
                  </p>

                  {goal.targetDate && (
                    <p>
                      Target Date:{" "}
                      {new Date(goal.targetDate).toLocaleDateString("en-IN")}
                    </p>
                  )}

                  <details className="contribution-history">
  <summary>
    Contribution History ({goal.contributions?.length || 0})
  </summary>

  <div className="contribution-history-content">
    <p>
      Total Contributions: {goal.contributions?.length || 0}
    </p>

    <p>
      Total Amount: {formatAmount(
        (goal.contributions || []).reduce(
          (sum, item) => sum + item.amount,
          0
        )
      )}
    </p>

    {(goal.contributions || []).length === 0 ? (
      <p>No contributions yet.</p>
    ) : (
      [...goal.contributions].reverse().map((item, index) => (
        <div className="contribution-item" key={item._id || index}>
          <span>
            {new Date(item.date).toLocaleDateString("en-IN")}
          </span>
          <strong>{formatAmount(item.amount)}</strong>
        </div>
      ))
    )}
  </div>
</details>

                  {contributingId === goal._id && (
                    <div>
                      <input
                        type="number"
                        placeholder="Enter amount"
                        value={contributionAmount}
                        min="1"
                        onChange={(e) =>
                          setContributionAmount(e.target.value)
                        }
                      />

                      <button
                        onClick={() => handleContribution(goal._id)}
                      >
                        Add Money
                      </button>

                      <button
                        onClick={() => {
                          setContributingId(null);
                          setContributionAmount("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {contributingId !== goal._id && (
  <div className="goal-actions">
    {!completed && (
      <button
        onClick={() => {
          setContributingId(goal._id);
          setEditingId(null);
          setForm(emptyForm);
        }}
      >
        Add Money
      </button>
    )}

    <button onClick={() => handleEdit(goal)}>
      Edit
    </button>

    <button onClick={() => handleDelete(goal._id)}>
      Delete
    </button>
  </div>
)}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default SavingsGoals;
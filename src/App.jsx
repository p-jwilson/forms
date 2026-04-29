import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:3001";

const initialFields = {
  name: "",
  email: "",
  phone: "",
  category: "",
};

function validateField(name, value) {
  const trimmed = String(value || "").trim();

  if (name === "name") {
    if (!trimmed) return "Name is required.";
    if (trimmed.length > 50) return "Name must be 50 characters or fewer.";
  }

  if (name === "email") {
    if (!trimmed) return "Email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return "Enter a valid email address.";
    }
  }

  if (name === "phone") {
    const digits = trimmed.replace(/\D/g, "");
    if (!digits) return "Phone number is required.";
    if (!/^\d{10}$/.test(digits)) {
      return "Phone number must contain exactly 10 digits.";
    }
  }

  if (name === "category") {
    if (!trimmed) return "Category is required.";
  }

  return "";
}

function validateForm(fields) {
  const errors = {};

  Object.keys(fields).forEach((fieldName) => {
    const error = validateField(fieldName, fields[fieldName]);
    if (error) {
      errors[fieldName] = error;
    }
  });

  return errors;
}

export default function App() {
  const [fields, setFields] = useState(initialFields);
  const [fieldErrors, setFieldErrors] = useState({});
  const [signups, setSignups] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [saveStatus, setSaveStatus] = useState("READY");

  async function loadSignups(category = "") {
    const endpoint = category
      ? `${API_URL}/signups/category/${category}`
      : `${API_URL}/signups`;

    const res = await fetch(endpoint);
    const data = await res.json();

    setSignups(data);
  }

  useEffect(() => {
    loadSignups();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFields((currentFields) => ({
      ...currentFields,
      [name]: value,
    }));

    setFieldErrors((currentErrors) => ({
      ...currentErrors,
      [name]: validateField(name, value),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const errors = validateForm(fields);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setSaveStatus("ERROR");
      return;
    }

    try {
      setSaveStatus("SAVING");

      const res = await fetch(`${API_URL}/signups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(fields),
      });

      const data = await res.json();

      if (!res.ok) {
        setFieldErrors(data.errors || {});
        setSaveStatus("ERROR");
        return;
      }

      setFields(initialFields);
      setFieldErrors({});
      setSaveStatus("SUCCESS");
      await loadSignups(selectedCategory);
    } catch (error) {
      setSaveStatus("ERROR");
    }
  }

  async function handleCategoryFilter(event) {
    const category = event.target.value;
    setSelectedCategory(category);
    await loadSignups(category);
  }

  const formErrors = validateForm(fields);
  const isFormValid = Object.keys(formErrors).length === 0;

  return (
    <main className="page">
      <section className="card">
        <h1>Signup Form</h1>
        <p>
          Enter your information below. The form dynamically validates user input and will permit submission once all criteria have been satisfied.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label>
            Name
            <input
              name="name"
              value={fields.name}
              onChange={handleChange}
              placeholder="Paul Wilson"
            />
            {fieldErrors.name && (
              <span className="error">{fieldErrors.name}</span>
            )}
          </label>

          <label>
            Email
            <input
              name="email"
              value={fields.email}
              onChange={handleChange}
              placeholder="paul@example.com"
            />
            {fieldErrors.email && (
              <span className="error">{fieldErrors.email}</span>
            )}
          </label>

          <label>
            Phone
            <input
              name="phone"
              value={fields.phone}
              onChange={handleChange}
              placeholder="4045551234"
            />
            {fieldErrors.phone && (
              <span className="error">{fieldErrors.phone}</span>
            )}
          </label>

          <label>
            Category
            <select
              name="category"
              value={fields.category}
              onChange={handleChange}
            >
              <option value="">Select a category</option>
              <option value="school">School</option>
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="other">Other</option>
            </select>
            {fieldErrors.category && (
              <span className="error">{fieldErrors.category}</span>
            )}
          </label>

          <button disabled={!isFormValid || saveStatus === "SAVING"}>
            {saveStatus === "SAVING" ? "Saving..." : "Submit"}
          </button>
        </form>

        <p className={`status ${saveStatus.toLowerCase()}`}>
          Status: {saveStatus}
        </p>
      </section>

      <section className="card">
        <h2>Saved Signups</h2>

        <label>
          Filter by category
          <select value={selectedCategory} onChange={handleCategoryFilter}>
            <option value="">All</option>
            <option value="school">School</option>
            <option value="work">Work</option>
            <option value="personal">Personal</option>
            <option value="other">Other</option>
          </select>
        </label>

        {signups.length === 0 ? (
          <p>No signups found.</p>
        ) : (
          <ul className="signup-list">
            {signups.map((signup) => (
              <li key={signup.id}>
                <strong>{signup.name}</strong>
                <span>{signup.email}</span>
                <span>{signup.phone}</span>
                <span>{signup.category}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

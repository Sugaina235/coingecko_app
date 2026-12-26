import React, { useState } from "react";

export default function App() {
  const [pincode, setPincode] = useState("");
  const [postOffices, setPostOffices] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLookup = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setPostOffices([]);
    setFilterText("");

    // 1. Validate 6-digit pincode
    if (!/^\d{6}$/.test(pincode.trim())) {
      setError("Please enter a valid 6-digit postal code.");
      return;
    }

    // 2. Fetch data from API
    setLoading(true);
    try {
      const res = await fetch(
        `https://api.postalpincode.in/pincode/${pincode.trim()}`
      );
      if (!res.ok) throw new Error("Failed to fetch data from the server.");

      const data = await res.json();
      const result = data[0];

      if (result.Status !== "Success" || !result.PostOffice) {
        setError(result.Message || "No records found for this pincode.");
      } else {
        setPostOffices(result.PostOffice);
        setMessage(result.Message);
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Real-time filter by Post Office Name
  const filteredOffices = postOffices.filter((office) =>
    office.Name.toLowerCase().includes(filterText.trim().toLowerCase())
  );

  return (
    <div style={styles.container}>
      {postOffices.length === 0 ? (
        <form onSubmit={handleLookup}>
          <h2 style={styles.heading}>Enter Pincode</h2>
          <input
            type="text"
            placeholder="Pincode"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            maxLength={6}
            style={styles.input}
          />
          <br />
          <button type="submit" style={styles.button}>
            Lookup
          </button>
        </form>
      ) : (
        <div>
          <h2 style={styles.heading}>Pincode: {pincode}</h2>
          <p>
            <strong>Message:</strong> {message}
          </p>

          <input
            type="text"
            placeholder="Filter by post office name..."
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            style={styles.filterInput}
          />

          <button
            onClick={() => {
              setPostOffices([]);
              setPincode("");
              setFilterText("");
              setMessage("");
            }}
            style={styles.resetButton}
          >
            Search Another Pincode
          </button>

          {filteredOffices.length === 0 ? (
            <p style={styles.error}>
              Couldn’t find the postal data you’re looking for…
            </p>
          ) : (
            <div style={styles.grid}>
              {filteredOffices.map((office, index) => (
                <div key={`${office.Name}-${index}`} style={styles.card}>
                  <p>
                    <strong>Name:</strong> {office.Name}
                  </p>
                  <p>
                    <strong>Branch Type:</strong> {office.BranchType}
                  </p>
                  <p>
                    <strong>Delivery Status:</strong> {office.DeliveryStatus}
                  </p>
                  <p>
                    <strong>District:</strong> {office.District}
                  </p>
                  <p>
                    <strong>Division:</strong> {office.Division}
                  </p>
                  <p>
                    <strong>State:</strong> {office.State}
                  </p>
                  <p>
                    <strong>Pincode:</strong> {office.Pincode}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Loader */}
      {loading && (
        <div style={styles.loaderWrapper}>
          <div style={styles.spinner} />
          <p>Fetching pincode details...</p>
        </div>
      )}

      {/* Error Message */}
      {error && <p style={styles.error}>{error}</p>}

      {/* Keyframe animation for loader */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
    maxWidth: "850px",
    margin: "40px auto",
    padding: "20px",
  },
  heading: {
    marginBottom: "12px",
  },
  input: {
    width: "100%",
    maxWidth: "500px",
    padding: "10px 12px",
    fontSize: "16px",
    border: "2px solid #000",
    borderRadius: "4px",
    marginBottom: "12px",
  },
  filterInput: {
    width: "100%",
    padding: "10px 12px",
    fontSize: "15px",
    border: "2px solid #000",
    borderRadius: "4px",
    margin: "16px 0",
    boxSizing: "border-box",
  },
  button: {
    padding: "10px 36px",
    fontSize: "16px",
    backgroundColor: "#221414",
    color: "#a77575",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  resetButton: {
    padding: "8px 16px",
    fontSize: "14px",
    backgroundColor: "#fff",
    color: "#000",
    border: "2px solid #000",
    borderRadius: "4px",
    cursor: "pointer",
    marginBottom: "16px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "16px",
  },
  card: {
    border: "2px solid #000",
    borderRadius: "4px",
    padding: "14px",
    lineHeight: "1.6",
  },
  loaderWrapper: {
    marginTop: "28px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },
  spinner: {
    width: "28px",
    height: "28px",
    border: "4px solid #ddd",
    borderTop: "4px solid #000",
    borderRadius: "60%",
    animation: "spin 0.8s linear infinite",
  },
  error: {
    color: "#fe0a0a",
    marginTop: "14px",
    fontWeight: "bold",
  },
};
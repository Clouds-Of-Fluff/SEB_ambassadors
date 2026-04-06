import React from "react";

export function Settings({ language, onLanguageChange }) {
  return (
    <div className="card">
      <h2>Settings</h2>
      <div className="form">
        <label>
          Language
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
          >
            <option value="en">English</option>
            <option value="lt">Lietuvių</option>
          </select>
        </label>

        <label>
          Privacy policy
          <textarea
            readOnly
            rows={6}
            value={
              "The SEB Ambassadors programme collects lesson and feedback data to support ambassadors and measure impact. Data is retained for one year after the start of the programme, after which it is automatically deleted or anonymised in line with GDPR."
            }
          />
        </label>

        <button type="button" className="danger-button">
          Erase all my data (demo)
        </button>
      </div>
    </div>
  );
}


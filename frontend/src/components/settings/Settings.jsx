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
            rows={22}
            value={
              `1. Data Controller

SEB Bank (the "Programme Organiser") operates the SEB Ambassadors platform as part of an internal financial literacy programme.

2. What Data We Collect

Full name and email address (from your account login)
Lesson records: dates, student counts, themes, photos, reflections
Performance metrics: points earned, lesson ratings
Anonymous student feedback ratings and comments (no student personal data is stored)
Team membership and profile information

3. Lawful Basis

Processing is based on legitimate interest as part of the SEB Ambassador internal programme. Participation is voluntary and data is used solely to administer the programme.

4. Data Retention

All personal data and activity records are retained for one (1) year from the start of the Ambassador programme. After this period, data will be permanently deleted in line with this policy.

5. Who Has Access

Only SEB programme moderators (administrators) have access to full personal data including names and lesson records. Ambassador participants see only anonymised leaderboard data.

6. Your Rights (GDPR)

Right of Access: Contact the programme administrator to request a copy of your data.
Right to Erasure: Delete all your data at any time using the "Erase My Data" button in this Settings page.
Right to Rectification: Contact an administrator to correct inaccurate data.
Right to Object: Contact the programme organiser to object to data processing.

7. Cookies & Sessions

This application uses essential authentication session cookies to maintain your logged-in state. No tracking or advertising cookies are used.

8. Contact

For data protection queries, contact the SEB programme administrator or the SEB Data Protection Officer.`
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


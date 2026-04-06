import React, { useState } from "react";
import { createLesson } from "../../api";

export function LessonPostForm({ ambassadorId, onSubmitted }) {
  const [form, setForm] = useState({
    date: "",
    studentCount: "",
    theme: "",
    photo: null,
    socialLink: "",
    facebookLink: "",
    reflection: ""
  });
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!ambassadorId) {
      alert("Ambassador profile not loaded yet. Please try again.");
      return;
    }

    setSubmitting(true);
    try {
      await createLesson({
        ambassadorId,
        date: form.date,
        studentCount: form.studentCount,
        theme: form.theme,
        photo: form.photo ? form.photo.name : "",
        socialLink: form.socialLink,
        facebookLink: form.facebookLink,
        reflection: form.reflection
      });
      setForm({
        date: "",
        studentCount: "",
        theme: "",
        photo: null,
        socialLink: "",
        facebookLink: "",
        reflection: ""
      });
      onSubmitted?.();
      alert("Lesson submitted successfully.");
    } catch (error) {
      alert(`Could not submit lesson: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setForm((prev) => ({ ...prev, photo: file }));
    }
  }

  function handleDragOver(e) {
    e.preventDefault();
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        Lesson date
        <input
          type="date"
          name="date"
          required
          value={form.date}
          onChange={handleChange}
        />
      </label>

      <label>
        Students in class
        <input
          type="number"
          min="1"
          name="studentCount"
          required
          value={form.studentCount}
          onChange={handleChange}
        />
      </label>

      <label>
        Lesson theme
        <input
          type="text"
          name="theme"
          required
          value={form.theme}
          onChange={handleChange}
          placeholder="Financial literacy, careers, etc."
        />
      </label>

      <div
        className="dropzone"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <span>
          Drag &amp; drop a class photo here, or click to upload
        </span>
        <input
          type="file"
          accept="image/*"
          name="photo"
          onChange={handleChange}
        />
        {form.photo && <p className="muted">Selected: {form.photo.name}</p>}
      </div>

      <label>
        Social media link
        <input
          type="url"
          name="socialLink"
          value={form.socialLink}
          onChange={handleChange}
          placeholder="https://instagram.com/..."
        />
      </label>

      <label>
        Facebook group link
        <input
          type="url"
          name="facebookLink"
          value={form.facebookLink}
          onChange={handleChange}
          placeholder="https://facebook.com/..."
        />
      </label>

      <label>
        Private reflection (visible only to moderators)
        <textarea
          name="reflection"
          rows={4}
          value={form.reflection}
          onChange={handleChange}
          placeholder="What went well? What could be improved?"
        />
      </label>

      <button type="submit" className="primary-button" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit for approval"}
      </button>
    </form>
  );
}


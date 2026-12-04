"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { dateField } from "../../lib/dates.ts";
import { addTask } from "../../lib/store.ts";

export function AddTask({ courses }: { courses: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(0);

  function open() {
    setError(null);
    setOpened(opened + 1);
    dialog.current?.showModal();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name)).trim();
    const due = `${field("date")}T${field("time")}`;
    if (!field("title")) return setError("Give the task a title.");
    if (!(new Date(due) > new Date())) return setError("Choose a date and time in the future.");
    addTask({ title: field("title"), course: field("course") || "Other", due });
    dialog.current?.close();
  }

  return (
    <>
      <button className="add" onClick={open}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        Add
      </button>
      <dialog ref={dialog} aria-labelledby="add-title">
        {/* A new key empties the form each time it opens. */}
        <form key={opened} onSubmit={submit} noValidate>
          <h2 id="add-title">Add a task</h2>
          <label>Title<input name="title" autoComplete="off" /></label>
          <label>
            Course
            <input name="course" list="courses" autoComplete="off" />
            <datalist id="courses">{courses.map((course) => <option key={course} value={course} />)}</datalist>
          </label>
          <div className="pair">
            <label>Date<input name="date" type="date" defaultValue={dateField(new Date())} /></label>
            <label>Time<input name="time" type="time" defaultValue="23:59" /></label>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary">Add task</button>
          <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
        </form>
      </dialog>
    </>
  );
}

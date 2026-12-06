from __future__ import annotations

import json
import uuid
from pathlib import Path

from flask import Flask, flash, redirect, render_template, request, url_for

app = Flask(__name__)
app.secret_key = "список-дел-учебный-проект"

DATA_DIR = Path(__file__).parent / "data"
DATA_FILE = DATA_DIR / "todos.json"


def load_tasks() -> list[dict]:
    if not DATA_FILE.exists():
        return []
    try:
        with DATA_FILE.open(encoding="utf-8") as file:
            data = json.load(file)
        if isinstance(data, list):
            return data
    except (OSError, json.JSONDecodeError):
        pass
    return []


def save_tasks(tasks: list[dict]) -> None:
    DATA_DIR.mkdir(exist_ok=True)
    with DATA_FILE.open("w", encoding="utf-8") as file:
        json.dump(tasks, file, ensure_ascii=False, indent=2)


@app.route("/")
def index():
    return render_template("index.html", tasks=load_tasks())


@app.post("/add")
def add_task():
    text = request.form.get("task", "").strip()
    if not text:
        flash("Нужно что-то написать!")
        return redirect(url_for("index"))

    tasks = load_tasks()
    tasks.append({"id": uuid.uuid4().hex, "text": text, "done": False})
    save_tasks(tasks)
    return redirect(url_for("index"))


@app.post("/toggle/<task_id>")
def toggle_task(task_id: str):
    tasks = load_tasks()
    for task in tasks:
        if task.get("id") == task_id:
            task["done"] = not task.get("done", False)
            break
    save_tasks(tasks)
    return redirect(url_for("index"))


@app.post("/delete/<task_id>")
def delete_task(task_id: str):
    tasks = [task for task in load_tasks() if task.get("id") != task_id]
    save_tasks(tasks)
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)
